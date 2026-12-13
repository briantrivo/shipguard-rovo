const SENSITIVE = [
  { pattern: /(?:^|\/)(?:migrations?|schema|prisma|sql)\b/i, weight: 18, label: "Database schema/migration" },
  { pattern: /(?:^|\/)(?:auth|oauth|jwt|rbac|iam|security)\b/i, weight: 16, label: "Auth/access control" },
  { pattern: /(?:^|\/)(?:billing|payments?|checkout|ledger|settlement)\b/i, weight: 16, label: "Payment/settlement path" },
  { pattern: /(?:^|\/)(?:terraform|k8s|helm|deploy|\.github\/workflows)\b/i, weight: 14, label: "Infra/CI pipeline" },
];

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function detectRunbookDrift(changedPaths, runbookSections) {
  const normalized = runbookSections.map((s) => s.toLowerCase());
  const comps = new Set();
  for (const raw of changedPaths) {
    const parts = raw.replace(/\\/g, "/").replace(/^\/+/, "").split("/").filter(Boolean);
    if (!parts.length) continue;
    const tok = parts[0] === "src" || parts[0] === "services" ? (parts[1] || parts[0]) : parts[0];
    comps.add(tok.toLowerCase());
  }
  const uncoveredComponents = [];
  const coveredComponents = [];
  for (const c of comps) {
    (normalized.some((s) => s.includes(c)) ? coveredComponents : uncoveredComponents).push(c);
  }
  return { hasDrift: uncoveredComponents.length > 0, uncoveredComponents, coveredComponents };
}

function evaluate() {
  const issueKey = document.getElementById("issueKey").value.trim() || "UNKNOWN";
  const incidents = document.getElementById("incidents").value
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l, idx) => {
      const [sev = "p2", st = "open"] = l.split(":");
      return { id: `INC-${idx + 1}`, severity: sev.trim(), status: st.trim() };
    });
  const changedPaths = document.getElementById("paths").value.split("\n").map((s) => s.trim()).filter(Boolean);
  const linesChanged = Number(document.getElementById("linesChanged").value || 0);
  const testsAdded = Number(document.getElementById("testsAdded").value || 0);
  const downstreamDeps = Number(document.getElementById("downstreamDeps").value || 0);
  const runbookUrl = document.getElementById("runbookUrl").value.trim();
  const hasRollback = document.getElementById("hasRollback").value === "true";
  const sections = document.getElementById("sections").value.split("\n").map((s) => s.trim()).filter(Boolean);

  let score = 100;
  const blockers = [];
  const warnings = [];
  const signals = [];

  const openCrit = incidents.filter(
    (i) => i.status.toLowerCase() !== "resolved" && ["p1", "critical", "blocker"].includes(i.severity.toLowerCase())
  );
  const openMin = incidents.filter(
    (i) => i.status.toLowerCase() !== "resolved" && !["p1", "critical", "blocker"].includes(i.severity.toLowerCase())
  );

  if (openCrit.length) {
    score -= Math.min(45, openCrit.length * 30);
    blockers.push(`${openCrit.length} unresolved critical/P1 incident(s) linked in Teamwork Graph.`);
  }
  if (openMin.length) {
    score -= Math.min(20, openMin.length * 8);
    warnings.push(`${openMin.length} non-critical incident(s) still open.`);
  }
  if (!runbookUrl) {
    score -= 18;
    blockers.push("No Confluence operational runbook linked.");
  } else if (!hasRollback) {
    score -= 15;
    blockers.push("Linked Confluence runbook lacks rollback section.");
  } else {
    signals.push("Verified Confluence runbook with rollback procedure.");
  }

  const drift = detectRunbookDrift(changedPaths, sections);
  if (changedPaths.length && drift.hasDrift) {
    score -= Math.min(18, drift.uncoveredComponents.length * 9);
    warnings.push(`Runbook drift detected for components: ${drift.uncoveredComponents.join(", ")}.`);
  }

  const sens = new Set();
  for (const p of changedPaths) {
    for (const r of SENSITIVE) {
      if (r.pattern.test(p) && !sens.has(r.label)) {
        sens.add(r.label);
        score -= r.weight;
      }
    }
  }
  if (sens.size) {
    signals.push(`High-impact surfaces touched: ${[...sens].join(", ")}.`);
  }

  if (downstreamDeps >= 4) {
    const penalty = Math.min(15, (downstreamDeps - 3) * 4);
    score -= penalty;
    warnings.push(`High Teamwork Graph fan-out (${downstreamDeps} downstream dependent services).`);
  }
  if (linesChanged >= 300 && testsAdded === 0) {
    score -= 15;
    blockers.push(`Large PR (${linesChanged} LOC) has 0 added or updated tests.`);
  }

  const confidenceScore = Math.max(0, Math.min(100, score));
  let blastRadius = "LOW";
  if (confidenceScore < 45 || blockers.length >= 2) blastRadius = "CRITICAL";
  else if (confidenceScore < 65 || blockers.length === 1) blastRadius = "HIGH";
  else if (confidenceScore < 85) blastRadius = "MEDIUM";
  const decision = blockers.length === 0 && confidenceScore >= 75 ? "READY_TO_SHIP" : "HOLD_FOR_REVIEW";

  document.getElementById("scoreVal").textContent = `${confidenceScore}/100`;
  const pill = document.getElementById("decisionPill");
  pill.textContent = decision;
  pill.className = `pill ${decision}`;
  document.getElementById("blastText").textContent = `Blast Radius: ${blastRadius}`;
  document.getElementById("blockersList").innerHTML = (blockers.length ? blockers : ["None"])
    .map((x) => `<li>${escapeHtml(x)}</li>`)
    .join("");
  document.getElementById("warningsList").innerHTML = ([...warnings, ...signals].length ? [...warnings, ...signals] : ["All clear"])
    .map((x) => `<li>${escapeHtml(x)}</li>`)
    .join("");
  document.getElementById("mcpJson").textContent = JSON.stringify(
    { issueKey, confidenceScore, blastRadius, decision, blockers, warnings, signals, drift },
    null,
    2
  );
}

function loadPreset(kind) {
  const issueKey = document.getElementById("issueKey");
  const incidents = document.getElementById("incidents");
  const paths = document.getElementById("paths");
  const linesChanged = document.getElementById("linesChanged");
  const testsAdded = document.getElementById("testsAdded");
  const downstreamDeps = document.getElementById("downstreamDeps");
  const runbookUrl = document.getElementById("runbookUrl");
  const hasRollback = document.getElementById("hasRollback");
  const sections = document.getElementById("sections");

  if (kind === "clean") {
    issueKey.value = "ENG-402";
    incidents.value = "p2:resolved";
    paths.value = "src/search/autocomplete.ts";
    linesChanged.value = "120";
    testsAdded.value = "4";
    downstreamDeps.value = "1";
    runbookUrl.value = "https://example.atlassian.net/wiki/spaces/OPS/pages/123";
    hasRollback.value = "true";
    sections.value = "Search Service Overview\nRollback Steps";
  } else if (kind === "migration") {
    issueKey.value = "DATA-18";
    incidents.value = "";
    paths.value = "services/billing/migrations/004_ledger.sql";
    linesChanged.value = "420";
    testsAdded.value = "0";
    downstreamDeps.value = "5";
    runbookUrl.value = "https://example.atlassian.net/wiki/spaces/OPS/pages/777";
    hasRollback.value = "true";
    sections.value = "Billing Database Rollback";
  } else {
    issueKey.value = "ENG-409";
    incidents.value = "p1:investigating";
    paths.value = "services/auth/session.ts\nsrc/notifications/webhook.ts";
    linesChanged.value = "260";
    testsAdded.value = "1";
    downstreamDeps.value = "6";
    runbookUrl.value = "https://example.atlassian.net/wiki/spaces/OPS/pages/555";
    hasRollback.value = "false";
    sections.value = "Auth Token Rotation";
  }
  evaluate();
}

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      loadPreset(btn.getAttribute("data-preset"));
    });
  });
  const runBtn = document.getElementById("runAuditBtn");
  if (runBtn) {
    runBtn.addEventListener("click", evaluate);
  }
  evaluate();
});
