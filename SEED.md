# Seed data (judges and demo video)

Create these in one Jira software project. Names matter — the detector keys off resolution, links, and decision titles, not magic IDs.

## Control (must stay CLEAR)

**Key you will remember:** e.g. `DEMO-1`

- Summary: `Fix login timeout on mobile`
- Status: To Do or In Progress
- No parent, no links, no remote links, no “out of scope” comments

## Overruled path (must go red)

### 1. Dead parent

- Type: Epic
- Summary: `Q4 customer portal refresh`
- Status: Done
- Resolution: **Won't Do** (or Cancelled / Declined)

### 2. Dead sibling

- Summary: `Dark mode (already rejected)`
- Status: Done
- Resolution: **Won't Do**

### 3. Live ticket that should not be live

- Summary: `Add dark mode to customer portal`
- Status: **In Progress**
- Parent: the epic above
- Issue link: **Relates to** / **Duplicates** → `Dark mode (already rejected)`
- Comment (exact spirit, wording can vary):

  `Per ADR-19 this is out of scope — do not implement.`

- Remote link:
  - Title: `ADR-19: Dark mode is out of scope for v4`
  - URL: any Confluence page, or `https://developer.atlassian.com/`

If Teamwork Graph is empty on a fresh site, Jira parent + link + comment + ADR still trip OVERRULED. Graph neighbours and goals add the Codegeist bonus proof when the site has them.

## Live demo (Codegeist site)

On https://one-atlas-cfas.atlassian.net project **MOBL**, see keys **MOBL-58**–**MOBL-61** in [docs/DEMO_SITE.md](docs/DEMO_SITE.md).

## Video hook (10 seconds)

Open the In Progress dark-mode ticket. Show it looking normal. Open **Overruled**. Cut on the red **OVERRULED** lozenge. Then the side-by-side.
