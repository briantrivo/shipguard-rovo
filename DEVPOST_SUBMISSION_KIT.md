# ShipGuard Rovo — Atlassian Codegeist 2026 ($120,000+) Devpost Submission Kit

- **Project Name:** ShipGuard Rovo
- **Tagline:** Context-aware Forge release gate combining Jira tickets, Confluence runbook drift, Teamwork Graph incidents, and Rovo/MCP tools.
- **Hackathon:** Codegeist 2026 (`https://codegeist2026.devpost.com/`, **$120,000+ USD**, Deadline: `2026-12-22 12:00 PM PT`)
- **Target Tracks:** `Apps for Software Teams` + `Best Agents (rovo:agent)` + `Best Atlassian MCP App (rovo:mcp)` + `Best Teamwork Graph Integration`
- **GitHub Repository:** `https://github.com/briantrivo/shipguard-rovo`
- **Live Custom UI Preview (GitHub Pages):** `https://briantrivo.github.io/shipguard-rovo/`
- **YouTube Demo Video (1080p Public):** `https://youtu.be/e4ditLWGnjY`
- **Local 1080p Demo Video:** `d:\AGENT OHANA\solana-bounty-team\hackathon-codegeist-2026\demo\shipguard_demo_1080p.mp4` (`52.80s`, `1.42 MB`)

## Built With
`atlassian-forge`, `rovo-agent`, `rovo-mcp`, `teamwork-graph`, `jira`, `confluence`, `nodejs20`

## How to Verify
```bash
npm test       # 10/10 unit tests PASS (node --test tests/riskEngine.test.mjs)
npm run demo   # Prints ENG-402, ENG-409, and DATA-18 Rovo + MCP audit JSON payloads
```

## Codegeist 2026 Rubric Alignment
- **Tracks:** `Apps for Software Teams` + `Best Agents (rovo:agent)` + `Best Atlassian MCP App (rovo:mcp)` + `Best Teamwork Graph Integration`
- **Forge Manifest:** Declares `jira:issuePanel`, `rovo:agent` (`shipguard-release-auditor`), `rovo:mcp` (`shipguard-mcp-server`), and typed `action`/`function` resolvers on `nodejs20.x`.
- **Under-5m YouTube Demo:** `https://youtu.be/e4ditLWGnjY` (showcasing UI panel + blocker diagnostics across all 3 release presets).
