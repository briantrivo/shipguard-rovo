# ShipGuard Rovo — Atlassian Codegeist 2026 Mission Spec

- **Hackathon:** Codegeist 2026: *Build with context. Ship with confidence.* (`https://codegeist2026.devpost.com/`)
- **Total Prize Pool:** **$120,000+ USD**
  - **Main Track (`Apps for Software Teams`):** `$15,000` (1st + Team 2027 tickets) / `$8,000` (2nd) / `$5,000` (3rd)
  - **Bonus Tracks (`$1,500` each, stackable):** Best Agents (`rovo:agent`), Best Atlassian MCP App (`rovo:mcp`), Best Teamwork Graph Integration
- **Deadline:** `2026-12-22 12:00 PM PT` (`2026-12-23 03:00 sáng VN`)
- **Capital Required:** `$0` (free Atlassian Cloud Developer site + Forge CLI serverless hosting)

## Architecture

```mermaid
flowchart LR
    Jira["Jira Issue / Release Ticket"] --> Engine["ShipGuard Risk Engine (Forge Serverless)"]
    Confluence["Confluence Ops Runbook"] --> Engine
    Graph["Teamwork Graph (Blockers & Incidents)"] --> Engine
    PR["Bitbucket / PR Diff Metadata"] --> Engine
    Engine --> Panel["jira:issuePanel Confidence Score"]
    Engine --> Rovo["rovo:agent Release Auditor"]
    Engine --> MCP["rovo:mcp Context Readiness Tools"]
```

## Deliverable Roadmap
1. **Phase 1 (Initialized 01/12/2026):** Forge `manifest.yml`, deterministic `src/riskEngine.mjs` (confidence scoring, blast-radius tiers, runbook drift detection, MCP/Rovo structured response formatter), and Node unit tests (`node --test`).
2. **Phase 2 (After Solana `$101K` closes 08/12):** Register free Atlassian Cloud Developer instance, wire live `@forge/api` Jira/Confluence/Teamwork Graph resolvers, `forge deploy`, publish <= 5m YouTube demo & submit cleanly before `22/12`.
