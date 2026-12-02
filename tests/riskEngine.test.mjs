import test from "node:test";
import assert from "node:assert/strict";
import {
  evaluateReleaseReadiness,
  detectRunbookDrift,
  buildMcpToolResponse,
} from "../src/riskEngine.mjs";

test("approves a clean low-risk release with full runbook and tests", () => {
  const res = evaluateReleaseReadiness({
    issue: { key: "ENG-402" },
    linkedIncidents: [{ id: "INC-10", severity: "p2", status: "resolved" }],
    prStats: {
      linesChanged: 120,
      testsAdded: 4,
      changedPaths: ["src/search/autocomplete.ts"],
    },
    runbook: {
      url: "https://example.atlassian.net/wiki/spaces/OPS/pages/123",
      hasRollbackPlan: true,
      sections: ["Search Service Overview", "Rollback Steps"],
    },
  });

  assert.equal(res.decision, "READY_TO_SHIP");
  assert.equal(res.blastRadius, "LOW");
  assert.equal(res.confidenceScore, 100);
  assert.equal(res.blockers.length, 0);
  assert.equal(res.drift.hasDrift, false);
});

test("blocks release on unresolved P1 Teamwork Graph incident and missing rollback", () => {
  const res = evaluateReleaseReadiness({
    issue: { key: "ENG-409" },
    linkedIncidents: [{ id: "INC-99", severity: "p1", status: "investigating" }],
    prStats: {
      linesChanged: 180,
      testsAdded: 2,
      changedPaths: ["services/auth/session.ts"],
    },
    runbook: {
      url: "https://example.atlassian.net/wiki/spaces/OPS/pages/555",
      hasRollbackPlan: false,
      sections: ["Auth Token Rotation"],
    },
  });

  assert.equal(res.decision, "HOLD_FOR_REVIEW");
  assert.equal(res.blastRadius, "CRITICAL");
  assert.ok(res.confidenceScore <= 40);
  assert.equal(res.blockers.length, 2);
});

test("flags large untested changes touching migrations as high/critical risk", () => {
  const res = evaluateReleaseReadiness({
    issue: { key: "DATA-18" },
    linkedIncidents: [],
    prStats: {
      linesChanged: 420,
      testsAdded: 0,
      changedPaths: ["services/billing/migrations/004_ledger.sql"],
    },
    runbook: {
      url: "https://example.atlassian.net/wiki/spaces/OPS/pages/777",
      hasRollbackPlan: true,
      sections: ["Billing Database Rollback"],
    },
  });

  assert.equal(res.decision, "HOLD_FOR_REVIEW");
  assert.ok(res.blockers.some((b) => b.includes("0 added or updated tests")));
  assert.ok(res.contextSignals.some((s) => s.includes("Database schema/migration")));
});

test("detectRunbookDrift identifies modified modules absent from Confluence sections", () => {
  const drift = detectRunbookDrift({
    changedPaths: ["src/payments/stripe.ts", "services/notifications/mailer.ts"],
    runbookSections: ["Payments Webhook Recovery", "On-Call Escalation"],
  });

  assert.equal(drift.hasDrift, true);
  assert.deepEqual(drift.coveredComponents, ["payments"]);
  assert.deepEqual(drift.uncoveredComponents, ["notifications"]);
});

test("buildMcpToolResponse emits Rovo/MCP compatible markdown summary and data", () => {
  const assessment = evaluateReleaseReadiness({
    issue: { key: "REL-77" },
    linkedIncidents: [],
    prStats: { linesChanged: 50, testsAdded: 2, changedPaths: ["src/api/health.ts"] },
    runbook: { url: "https://wiki.local/runbook", hasRollbackPlan: true, sections: ["API Service"] },
  });

  const payload = buildMcpToolResponse(assessment);
  assert.equal(payload.contentType, "application/json");
  assert.match(payload.summaryMarkdown, /ShipGuard Release Audit: REL-77/);
  assert.match(payload.summaryMarkdown, /READY_TO_SHIP/);
  assert.equal(payload.data.issueKey, "REL-77");
});

test("handles empty or malformed input defensively without throwing", () => {
  const res = evaluateReleaseReadiness(null);
  assert.equal(res.issueKey, "UNKNOWN");
  assert.equal(res.decision, "HOLD_FOR_REVIEW");
  assert.ok(res.confidenceScore >= 0 && res.confidenceScore <= 100);
});

test("penalizes high Teamwork Graph downstream service fan-out", () => {
  const res = evaluateReleaseReadiness({
    issue: { key: "ENG-512" },
    linkedIncidents: [],
    downstreamDeps: 6,
    prStats: { linesChanged: 80, testsAdded: 3, changedPaths: ["src/search/ranker.ts"] },
    runbook: { url: "https://wiki.local/runbook", hasRollbackPlan: true, sections: ["Search Ranker"] },
  });

  assert.equal(res.confidenceScore, 88);
  assert.equal(res.blastRadius, "LOW");
  assert.ok(res.warnings.some((w) => w.includes("6 downstream dependent services")));
});

test("detectRunbookDrift normalizes Windows backslashes and nested service roots", () => {
  const drift = detectRunbookDrift({
    changedPaths: ["services\\billing\\webhooks.ts", "checkout\\retry.ts"],
    runbookSections: ["Billing Service Playbook"],
  });

  assert.equal(drift.hasDrift, true);
  assert.deepEqual(drift.coveredComponents, ["billing"]);
  assert.deepEqual(drift.uncoveredComponents, ["checkout"]);
});
