/**
 * ShipGuard Rovo — Deterministic Rovo & Atlassian MCP Simulation CLI
 * Demonstrates evaluateReleaseReadiness() and buildMcpToolResponse() across
 * clean, Teamwork-Graph-blocked, and Confluence-drift release scenarios.
 */

import { pathToFileURL } from "node:url";
import { buildMcpToolResponse, evaluateReleaseReadiness } from "./riskEngine.mjs";

export const DEMO_PRESETS = [
  {
    issue: { key: "ENG-402" },
    linkedIncidents: [{ id: "INC-10", severity: "p2", status: "resolved" }],
    downstreamDeps: 2,
    prStats: { linesChanged: 120, testsAdded: 4, changedPaths: ["src/search/autocomplete.ts"] },
    runbook: {
      url: "https://example.atlassian.net/wiki/spaces/OPS/pages/123",
      hasRollbackPlan: true,
      sections: ["Search Service Overview", "Rollback Steps"],
    },
  },
  {
    issue: { key: "ENG-409" },
    linkedIncidents: [{ id: "INC-99", severity: "p1", status: "investigating" }],
    downstreamDeps: 7,
    prStats: { linesChanged: 460, testsAdded: 0, changedPaths: ["services/auth/session.ts", "services/billing/ledger.ts"] },
    runbook: {
      url: "https://example.atlassian.net/wiki/spaces/OPS/pages/555",
      hasRollbackPlan: false,
      sections: ["Core Service Notes"],
    },
  },
  {
    issue: { key: "DATA-18" },
    linkedIncidents: [],
    downstreamDeps: 4,
    prStats: { linesChanged: 340, testsAdded: 1, changedPaths: ["services/payments/migrations/009_escrow.sql"] },
    runbook: {
      url: "https://example.atlassian.net/wiki/spaces/OPS/pages/777",
      hasRollbackPlan: true,
      sections: ["Analytics Warehouse ETL"],
    },
  },
];

export function runMcpAuditDemo(presets = DEMO_PRESETS) {
  return presets.map((preset) => {
    const assessment = evaluateReleaseReadiness(preset);
    return {
      issueKey: assessment.issueKey,
      decision: assessment.decision,
      confidenceScore: assessment.confidenceScore,
      blastRadius: assessment.blastRadius,
      mcpPayload: buildMcpToolResponse(assessment),
    };
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(JSON.stringify({ generatedAt: new Date().toISOString(), audits: runMcpAuditDemo() }, null, 2));
}
