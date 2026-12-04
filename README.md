# ShipGuard Rovo — Context-Aware Release Readiness & Blast-Radius Gate

> Built for **Atlassian Codegeist 2026** (`Apps for Software Teams` + `Best Agents` + `Best Atlassian MCP App` + `Best Teamwork Graph Integration`)

**ShipGuard Rovo** prevents risky production deployments before they happen by fusing **Jira release metadata**, **Confluence operational runbooks**, **Teamwork Graph incidents & service fan-out**, and **PR change blast radius** into one deterministic confidence gate.

## Live Demo & Media
- **Live Custom UI Preview (GitHub Pages):** `https://briantrivo.github.io/shipguard-rovo/`
- **YouTube 1080p Demo (Public):** `https://youtu.be/e4ditLWGnjY`
- **GitHub Repository:** `https://github.com/briantrivo/shipguard-rovo`

## Modules (`manifest.yml`)
- `jira:issuePanel` (`shipguard-release-panel` + `src/ui/index.html`): Visual release confidence gauge (`0–100`), blocker list, and runbook drift diff directly inside Jira tickets.
- `rovo:agent` (`shipguard-release-auditor`): Rovo AI agent that autonomously runs `evaluate-release-readiness` and `check-runbook-drift` when engineers ask *"Is this release ticket safe to deploy?"*.
- `rovo:mcp` (`shipguard-mcp-server`): Model Context Protocol server exposing structured release readiness audits (`buildMcpToolResponse`) for IDE and CI coding agents.

## Run Locally & Test
```bash
npm test       # 10/10 deterministic Forge / Rovo / MCP contract tests PASS
npm run demo   # Run CLI audit across clean, P1-blocked, and runbook-drift scenarios
```
All deterministic scoring, Confluence runbook drift normalization, Teamwork Graph fan-out penalties, and MCP formatter contracts are covered by Node built-in unit tests (`node --test tests/riskEngine.test.mjs`).
