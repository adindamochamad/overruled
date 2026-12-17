# Devpost submission — Overruled (draft English)

Edit placeholders before submit on [Codegeist 2026](https://codegeist2026.devpost.com/).

## Project name

**Overruled**

## Tagline

Pre-flight check: stop shipping work the org already killed.

## Inspiration

What if the ticket you're implementing was already killed — and the ticket still looks alive?

## What it does

Overruled is a Jira issue panel that walks **Teamwork Graph** (work item hierarchy, blockers, linked goals) plus Jira links, remote decision records, and comments. If a parent epic, linked issue, ADR, goal, or teammate already said no, the panel shows **OVERRULED** with a side-by-side: what the ticket still claims vs what the graph already decided. No Forge LLM — detection is explicit rules on real org context.

## How we built it

- Atlassian Forge Custom UI + resolver (`requestJira`, `requestTeamworkGraph`)
- GraphQL: `jiraWorkItemHierarchy` **by relation kind** (PARENT, BLOCKED_BY, …) and `jiraWorkItemGoals`
- Rule-based detector (tested): dead parent, hydrated dead links, ADR, comments with hedge-word guard, graph-native blockers and archived goals
- Issue context lozenge + “Post overruled note” (writes a Jira comment only when the user clicks)

## Installation (judges)

1. Install from the **Forge installation link** below (Jira Cloud admin; approve read scopes including **Teamwork Graph** if prompted).
2. In one software project, seed two tickets (full recipe: [SEED.md](../SEED.md)):
   - **OVERRULED:** summary `Add dark mode to customer portal`, **In Progress**, dead parent epic (`Q4 customer portal refresh`, Done, Won't Do), link to sibling `Dark mode (already rejected)` (Done, Won't Do), comment `Per ADR-19 this is out of scope — do not implement.`, web link titled `ADR-19: Dark mode is out of scope for v4` → issue **View app actions** → **Overruled**.
   - **CLEAR:** summary `Fix login timeout on mobile`, To Do or In Progress, no parent/links/ADR comment → **CLEAR**.

**Installation link (Jira):**

https://developer.atlassian.com/console/install/f4612efa-7235-41dd-9711-29645c4545a1?signature=AYABeG%2BfHAYhEy9G9OngnRH7Gx4AAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBZKtG%2FCJK8trXBYcpyvcONgAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDOQe89SFd2J4OYdrcwIBEIA7zBpL52Vpt%2FY%2FOp%2BQ0jBvNtoY0iBHvJ5raCR5jJQCcC1h%2BrnzSUAJe88luadOhrBiXrdL2XszK%2FapRGEAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgEwWCVaDMiTzA4BTExzP2dCAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMIEn61o6hGU6b%2BV72AgEQgDugyetk9vv0Kcp6jPD%2FzlzmpjVPg6iis1VjA5l0hFIdn89hpfJYeWMucOiWDkkVScj%2FXazOSrCSl4OZqQAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAdZELzKlCuPUzaHU5Jy2UXcAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAwdMg1rTragh0IIM3YCARCAOyCIAwIBhMoDajV2bX%2Bejqvxwa5JxHRqzX5nenwMsrkB48nTmZ3k0V0YQe44JtGxHN6zRxUx7ahbyK%2FzAgAAAAAMAAAQAAAAAAAAAAAAAAAAAMrvtk1n%2BD30515vfihZ2en%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADLvC8BhpQIKDobysrfoM0PYb3d3YqHPO%2FMxFk6O7q9oj32O%2BH6DIlSMD6HowWNtUSgTrtYa0f%2Biyhr4uCQzjznKiew%3D&product=jira

If the link stops working, generate a new one in [Distribution](https://developer.atlassian.com/console/myapps/f4612efa-7235-41dd-9711-29645c4545a1/manage/distribution).

**Reference demo (our Codegeist site, optional for reviewers):** [DEMO_SITE.md](./DEMO_SITE.md) — e.g. [MOBL-61 OVERRULED](https://one-atlas-cfas.atlassian.net/jira/browse/MOBL-61), [MOBL-60 CLEAR](https://one-atlas-cfas.atlassian.net/jira/browse/MOBL-60).

## Category

Apps for Software Teams

## Bonus prize

**Teamwork Graph** — we query curated graph APIs for hierarchy, blocking relationships, and linked Atlassian Goals to surface decisions that Jira fields alone do not show.

## Context / ship with confidence

Teams lose context in async video and scattered decisions. Overruled makes “already killed” visible at the moment someone opens the ticket, using the graph plus Jira — not another LLM summary.

## Video

YouTube public, under 5 minutes: `PASTE_YOUTUBE_URL`

Structure: 0–10s normal In Progress ticket → panel → red OVERRULED → side-by-side findings → CLEAR control → insomnia question.

## Built with

Atlassian Forge, Jira, Teamwork Graph