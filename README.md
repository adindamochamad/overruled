# Overruled

Forge app for [Codegeist 2026](https://codegeist2026.devpost.com/).

**Session baru?** Baca **[docs/HANDOFF.md](./docs/HANDOFF.md)** — konteks lengkap (keputusan, deadline, status, TODO, prompt untuk AI).

**Tinggal eksekusi submit?** Ikuti **[docs/RUNBOOK.md](./docs/RUNBOOK.md)** — seed Jira, panel, link juri, video, Devpost step-by-step.

The ticket still looks alive. The rest of the org already killed it.

Overruled walks **Teamwork Graph** (hierarchy, blockers, linked goals) plus Jira links, remote decisions, and comments. If a parent, sibling, ADR, or goal already said no, the issue panel says **OVERRULED** — with a side-by-side of what the ticket still claims vs what the graph decided.

- **Category:** Apps for Software Teams
- **Bonus:** Teamwork Graph
- **No Forge LLM.** Detection is rules on real org context.

## For judges

1. Install from the Forge installation link on the Devpost submission.
2. Open the **seed** work item from [SEED.md](./SEED.md) (the In Progress “dark mode” ticket).
3. Apps → **Overruled**.
4. Open the control ticket in the same project. It must stay **CLEAR**.

## Develop

Forge CLI wants Node 22 or 24.

```bash
export PATH="/opt/homebrew/opt/node@22/bin:$PATH"
npm install -g @forge/cli
forge login
cd overruled
npm install
forge register
forge deploy
forge install --demo-site
```

After install, create the two tickets in [SEED.md](./SEED.md).

## Stack

Custom UI (React) + Forge resolver. Teamwork Graph curated queries (`jiraWorkItemHierarchy` by kind, `jiraWorkItemGoals`) plus Jira REST. Rule-based detector with tests. Optional comment write on explicit click.
