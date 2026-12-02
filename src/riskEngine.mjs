/**
 * ShipGuard Rovo — Context-Aware Release Readiness & Blast-Radius Engine
 * Designed for Atlassian Forge (nodejs20.x), rovo:agent, and rovo:mcp actions.
 */

const SENSITIVE_PATH_PATTERNS = [
  { pattern: /(?:^|\/)(?:migrations?|schema|prisma|sql)\b/i, weight: 18, label: "Database schema/migration" },
  { pattern: /(?:^|\/)(?:auth|oauth|jwt|rbac|iam|security)\b/i, weight: 16, label: "Auth/access control" },
  { pattern: /(?:^|\/)(?:billing|payments?|checkout|ledger|settlement)\b/i, weight: 16, label: "Payment/settlement path" },
  { pattern: /(?:^|\/)(?:terraform|k8s|helm|deploy|\.github\/workflows)\b/i, weight: 14, label: "Infra/CI pipeline" },
];

/**
 * Derive drift findings by comparing changed code paths against Confluence runbook sections.
 * @param {object} input
 * @param {string[]} [input.changedPaths]
 * @param {string[]} [input.runbookSections]
 * @returns {{ hasDrift: boolean, uncoveredComponents: string[], coveredComponents: string[] }}
 */
export function detectRunbookDrift(input = {}) {
  const changedPaths = Array.isArray(input?.changedPaths) ? input.changedPaths.filter(Boolean) : [];
  const sectionsRaw = Array.isArray(input?.runbookSections) ? input.runbookSections.filter(Boolean) : [];
  const normalizedSections = sectionsRaw.map((s) => String(s).toLowerCase());

  const components = new Set();
  for (const rawPath of changedPaths) {
    const clean = String(rawPath).replace(/\\/g, "/").replace(/^\/+/, "");
    const parts = clean.split("/").filter(Boolean);
    if (parts.length === 0) continue;
    // Skip generic root wrappers to surface the owning service/module token.
    const candidate = parts[0] === "src" || parts[0] === "services" ? (parts[1] || parts[0]) : parts[0];
    components.add(candidate.toLowerCase());
  }

  const uncoveredComponents = [];
  const coveredComponents = [];
  for (const comp of components) {
    const matched = normalizedSections.some((sec) => sec.includes(comp));
    if (matched) {
      coveredComponents.push(comp);
    } else {
      uncoveredComponents.push(comp);
    }
  }

  return {
    hasDrift: uncoveredComponents.length > 0,
    uncoveredComponents,
    coveredComponents,
  };
}

/**
 * Evaluate release readiness using Jira ticket state, linked Teamwork Graph incidents,
 * PR change statistics, and Confluence operational runbook coverage.
 * @param {object} input
 * @returns {object}
 */
export function evaluateReleaseReadiness(input = {}) {
  const issue = input?.issue && typeof input.issue === "object" ? input.issue : {};
  const incidents = Array.isArray(input?.linkedIncidents) ? input.linkedIncidents : [];
  const prStats = input?.prStats && typeof input.prStats === "object" ? input.prStats : {};
  const runbook = input?.runbook && typeof input.runbook === "object" ? input.runbook : {};

  let score = 100;
  const blockers = [];
  const warnings = [];
  const contextSignals = [];

  if (!issue.key) {
    score -= 10;
    warnings.push("Missing Jira issue key metadata.");
  }

  // 1. Teamwork Graph linked incident evaluation.
  const openCritical = incidents.filter(
    (inc) => String(inc?.status || "").toLowerCase() !== "resolved" && ["p1", "critical", "blocker"].includes(String(inc?.severity || "").toLowerCase())
  );
  const openMinor = incidents.filter(
    (inc) => String(inc?.status || "").toLowerCase() !== "resolved" && !["p1", "critical", "blocker"].includes(String(inc?.severity || "").toLowerCase())
  );

  if (openCritical.length > 0) {
    score -= Math.min(45, openCritical.length * 30);
    blockers.push(`${openCritical.length} unresolved critical/P1 incident(s) linked in Teamwork Graph.`);
  }
  if (openMinor.length > 0) {
    score -= Math.min(20, openMinor.length * 8);
    warnings.push(`${openMinor.length} non-critical incident(s) still open.`);
  }

  // 2. Confluence runbook & rollback verification.
  if (!runbook.url) {
    score -= 18;
    blockers.push("No Confluence operational runbook linked to release ticket.");
  } else if (!runbook.hasRollbackPlan) {
    score -= 15;
    blockers.push("Linked Confluence runbook lacks an explicit rollback section.");
  } else {
    contextSignals.push("Verified Confluence runbook with rollback procedure.");
  }

  const changedPaths = Array.isArray(prStats.changedPaths) ? prStats.changedPaths : [];
  const drift = detectRunbookDrift({
    changedPaths,
    runbookSections: runbook.sections || [],
  });
  if (changedPaths.length > 0 && drift.hasDrift) {
    score -= Math.min(18, drift.uncoveredComponents.length * 9);
    warnings.push(`Runbook drift detected for components: ${drift.uncoveredComponents.join(", ")}.`);
  }

  // 3. Blast-radius evaluation on modified paths & test coverage delta.
  const matchedSensitive = new Set();
  for (const p of changedPaths) {
    for (const rule of SENSITIVE_PATH_PATTERNS) {
      if (rule.pattern.test(String(p))) {
        if (!matchedSensitive.has(rule.label)) {
          matchedSensitive.add(rule.label);
          score -= rule.weight;
        }
      }
    }
  }
  if (matchedSensitive.size > 0) {
    contextSignals.push(`High-impact surfaces touched: ${[...matchedSensitive].join(", ")}.`);
  }

  const linesChanged = Number(prStats.linesChanged || 0);
  const testsAdded = Number(prStats.testsAdded || 0);
  const downstreamDeps = Number(input?.downstreamDeps || prStats.downstreamDeps || 0);

  if (downstreamDeps >= 4) {
    const fanoutPenalty = Math.min(15, (downstreamDeps - 3) * 4);
    score -= fanoutPenalty;
    warnings.push(`High Teamwork Graph fan-out (${downstreamDeps} downstream dependent services).`);
  } else if (downstreamDeps > 0) {
    contextSignals.push(`Contained Teamwork Graph dependency surface (${downstreamDeps} downstream service(s)).`);
  }

  if (linesChanged >= 300 && testsAdded === 0) {
    score -= 15;
    blockers.push(`Large PR (${linesChanged} LOC) has 0 added or updated tests.`);
  } else if (linesChanged >= 500) {
    score -= 6;
    warnings.push(`Elevated change size (${linesChanged} LOC) increases deployment blast radius.`);
  }

  const confidenceScore = Math.max(0, Math.min(100, score));
  let blastRadius = "LOW";
  if (confidenceScore < 45 || blockers.length >= 2) {
    blastRadius = "CRITICAL";
  } else if (confidenceScore < 65 || blockers.length === 1) {
    blastRadius = "HIGH";
  } else if (confidenceScore < 85) {
    blastRadius = "MEDIUM";
  }

  const decision = blockers.length === 0 && confidenceScore >= 75 ? "READY_TO_SHIP" : "HOLD_FOR_REVIEW";

  return {
    issueKey: issue.key || "UNKNOWN",
    confidenceScore,
    blastRadius,
    decision,
    blockers,
    warnings,
    contextSignals,
    drift,
  };
}

/**
 * Format release evaluation payload for rovo:agent and rovo:mcp tool responses.
 * @param {object} assessment
 * @returns {{ contentType: string, summaryMarkdown: string, data: object }}
 */
export function buildMcpToolResponse(assessment) {
  const a = assessment && typeof assessment === "object" ? assessment : evaluateReleaseReadiness({});
  const lines = [
    `### ShipGuard Release Audit: ${a.issueKey}`,
    `- **Decision:** \`${a.decision}\` | **Confidence:** \`${a.confidenceScore}/100\` | **Blast Radius:** \`${a.blastRadius}\``,
  ];
  if (a.blockers.length > 0) {
    lines.push(`- **Blockers:** ${a.blockers.join(" ; ")}`);
  }
  if (a.warnings.length > 0) {
    lines.push(`- **Warnings:** ${a.warnings.join(" ; ")}`);
  }
  return {
    contentType: "application/json",
    summaryMarkdown: lines.join("\n"),
    data: a,
  };
}
