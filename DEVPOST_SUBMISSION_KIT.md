# ShipGuard Rovo — Atlassian Codegeist 2026 ($120,000+) Devpost Submission Kit

- **Project Name:** ShipGuard Rovo
- **Tagline:** Context-aware Forge release gate combining Jira tickets, Confluence runbook drift, Teamwork Graph incidents, and Rovo/MCP tools.
- **Hackathon:** Codegeist 2026 (`https://codegeist2026.devpost.com/`, **$120,000+ USD**, Deadline: `2026-12-22 12:00 PM PT`)
- **Target Tracks:** `Apps for Software Teams` + `Best Agents (rovo:agent)` + `Best Atlassian MCP App (rovo:mcp)` + `Best Teamwork Graph Integration`
- **Devpost Draft URL (`#1333670`, `3/5` saved):** `https://devpost.com/submit-to/31572-codegeist-2026-build-with-context-ship-with-confidence/manage/submissions/1333670-shipguard-rovo/additional-info/edit`
- **Atlassian Forge App ID (`production v2.0.0`, `nodejs24.x`, `Runs on Atlassian` eligible):** `260724c1-fb71-4bed-bbaa-d7cdee13ea3c`
- **Official Forge Installation Sharing Link:**
  `https://developer.atlassian.com/console/install/260724c1-fb71-4bed-bbaa-d7cdee13ea3c?signature=AYABeAvIujq4mEiu%2BOWo2cwKOasAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBnv%2BbS9tb95p0cLDn9OgZAQAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDH1RoDxvaxwUKv%2BnHQIBEIA728KyLAnH6GqyTARhsSI5xGwWZzUk7ycbAq04fxrIehL%2BDjkReFuFFe7FHxFCUDyksqc%2B3K16V%2BpoagMAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgEWZCruSJKgTdwTdQSHzkP0AAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMGMpxpelxIe7EcBvRAgEQgDtEafQAScW4czwYVQN1F3kf7bRIR9OlpB5ASU%2B1LokF4PCf%2BROxkW87XPjOtzuoIBHrHrldxvNMkV2RRQAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEATmeCYrWgW2OwT9NqeOsSx8AAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAxjvzAPq%2BpXjRhf%2BAkCARCAOx0u27ylHWpTMRx3b3PSBSu20jBuDxl9FWItS6HrDMHVJVb775xPQvVU1%2BiQRbfqH3XVcORED2SIDJauAgAAAAAMAAAQAAAAAAAAAAAAAAAAABGXRy%2Fn0b8ZgHjXW3ksWXH%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADKQXWJiv7X4%2B7ME29KDnLsmoERqw%2F51CN%2B0DcGJqTVugwXcBeo0QtqzfVtzdRLiyNkz5HsvJPEA2cjAdUS42oz09Ek%3D&product=jira`
- **Gallery Screenshots Ready Locally:** `demo/jira_live_panel.png`, `demo/frames/slide_01_clean.png`, `demo/frames/slide_03_blocked.png`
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
