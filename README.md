# ShipGuard Rovo — Context-Aware Release Readiness & Blast-Radius Gate

> Built for **Atlassian Codegeist 2026** (`Apps for Software Teams` + `Best Agents` + `Best Atlassian MCP App` + `Best Teamwork Graph Integration`)

**ShipGuard Rovo** prevents risky production deployments before they happen by fusing **Jira release metadata**, **Confluence operational runbooks**, **Teamwork Graph incidents & service fan-out**, and **PR change blast radius** into one deterministic confidence gate.

## Live Demo & Media
- **Devpost Submission (`Codegeist 2026 · Submitted`):** `https://devpost.com/software/shipguard-rovo`
- **Atlassian Forge App ID (`production v2.0.0`, Runs on Atlassian eligible):** `260724c1-fb71-4bed-bbaa-d7cdee13ea3c`
- **Forge Installation Sharing Link (for Jira Cloud Admins/Judges):** [Install ShipGuard Rovo on Jira](https://developer.atlassian.com/console/install/260724c1-fb71-4bed-bbaa-d7cdee13ea3c?signature=AYABeAvIujq4mEiu%2BOWo2cwKOasAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBnv%2BbS9tb95p0cLDn9OgZAQAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDH1RoDxvaxwUKv%2BnHQIBEIA728KyLAnH6GqyTARhsSI5xGwWZzUk7ycbAq04fxrIehL%2BDjkReFuFFe7FHxFCUDyksqc%2B3K16V%2BpoagMAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgEWZCruSJKgTdwTdQSHzkP0AAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMGMpxpelxIe7EcBvRAgEQgDtEafQAScW4czwYVQN1F3kf7bRIR9OlpB5ASU%2B1LokF4PCf%2BROxkW87XPjOtzuoIBHrHrldxvNMkV2RRQAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEATmeCYrWgW2OwT9NqeOsSx8AAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAxjvzAPq%2BpXjRhf%2BAkCARCAOx0u27ylHWpTMRx3b3PSBSu20jBuDxl9FWItS6HrDMHVJVb775xPQvVU1%2BiQRbfqH3XVcORED2SIDJauAgAAAAAMAAAQAAAAAAAAAAAAAAAAABGXRy%2Fn0b8ZgHjXW3ksWXH%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADKQXWJiv7X4%2B7ME29KDnLsmoERqw%2F51CN%2B0DcGJqTVugwXcBeo0QtqzfVtzdRLiyNkz5HsvJPEA2cjAdUS42oz09Ek%3D&product=jira)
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
