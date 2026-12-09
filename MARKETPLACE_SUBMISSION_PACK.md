# Atlassian Marketplace Submission Pack — ShipGuard for Rovo

- **Submission Status (`2026-12-09`):** **`PENDING APPROVAL` by Atlassian** (`This app is pending approval by Atlassian and cannot be edited`)
- **Marketplace Review Ticket URL:** `https://ecosystem.atlassian.net/browse/ECOHELP-195124`
- **Public Marketplace App URL:** `https://marketplace.atlassian.com/apps/4188673522`
- **Manage Versions URL:** `https://marketplace.atlassian.com/manage/apps/4188673522/versions`
- **Forge App ID:** `260724c1-fb71-4bed-bbaa-d7cdee13ea3c`
- **Distribution Console URL:** `https://developer.atlassian.com/console/myapps/260724c1-fb71-4bed-bbaa-d7cdee13ea3c/manage/distribution`
- **Developer Space:** `OhanaBountySpace` (`d1aafd88-d094-4ef6-944a-289265a1c0a9` — Public)
- **Marketplace Vendor:** `OhanaBountySpace` (`545713973`)
- **App Name / Key:** `ShipGuard for Rovo` (`com.ohanalabs.shipguard.rovo`, Marketplace ID `4188673522`, Version `2.0.0` Build `2000000` `PUBLIC` `Cloud`)
- **Tagline:** `Automated Jira release readiness gate, Confluence runbook drift checker, and Rovo MCP Server`
- **Summary:** `ShipGuard is a serverless Atlassian Forge app (Runs on Atlassian) combining an interactive Jira Release Readiness gate, Confluence runbook drift auditor, Rovo AI agent, and Rovo MCP server with deterministic guardrails and zero external egress.`
- **Pricing:** `Free` (`Commercial - no charge`, `Runs on Atlassian` serverless `nodejs24.x`)
- **Compliance & Support URLs (Live GitHub Pages):**
  - **Privacy Policy URL:** `https://briantrivo.github.io/shipguard-rovo/privacy.html`
  - **EULA / Terms URL:** `https://briantrivo.github.io/shipguard-rovo/terms.html`
  - **Support URL / Email:** `https://briantrivo.github.io/shipguard-rovo/support.html` (`trivomanulife@gmail.com`)
- **Visual Assets:**
  - **Marketplace Logo (`144x144`):** `assets/shipguard_logo_144x144.png`
  - **Hi-Res Logo (`512x512`):** `assets/shipguard_logo_512x512.png`
  - **Banner (`1120x548`):** `assets/shipguard_banner_1120x548.png`
  - **Screenshots:** `demo/jira_live_panel.png`, `demo/frames/slide_01_clean.png`, `demo/frames/slide_03_blocked.png`
- **Exact Scope Justification (3 Scopes in `manifest.yml`):**
  `ShipGuard runs 100% natively on Atlassian Forge (Runs on Atlassian) with zero external network egress and zero third-party data storage. It requests only 3 least-privilege scopes defined in manifest.yml: (1) read:jira-work to evaluate the active Jira release ticket context inside the ShipGuard Release Readiness issue panel and evaluate-release-readiness Rovo action; (2) read:confluence-content.summary to inspect linked Confluence runbook summaries in check-runbook-drift; and (3) storage:app to cache deterministic release readiness and drift snapshots strictly inside tenant-scoped Atlassian Forge Storage.`
