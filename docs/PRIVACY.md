# Privacy Policy — Overruled

**Last updated:** 17 December 2026  
**App:** Overruled (Atlassian Forge app for Jira Cloud)  
**Developer:** Adinda Panca (solo developer, Codegeist 2026 submission)  
**Contact:** adindacq@gmail.com

## Summary

Overruled is a Jira issue panel and issue-context glance. It helps users see whether work items conflict with decisions already recorded in Jira and Teamwork Graph. The app does **not** sell data, show ads, or use Forge LLM.

## What we access

When an authorized user opens the **Overruled** panel on a Jira issue, the app uses Atlassian Forge APIs to **read** data your site already stores, only as needed to run the check:

- Jira work items (for example summary, status, resolution, parent, issue links, comments, remote links)
- Jira user information needed to display issue metadata (for example assignee/reporter names via `read:jira-user`)
- Teamwork Graph data related to that work item (hierarchy, linked goals, and related graph entities permitted by the app’s scopes)

Scopes are declared in the app manifest and shown on the Forge installation screen.

## What we do not do

- We do **not** write to Jira unless you click **Post overruled note**, which creates a comment **as you** on that issue. We do not write to Confluence or Teamwork Graph.
- We do **not** maintain a separate database of your organization’s issues or users.
- We do **not** send issue content to third-party AI or analytics services as part of this app’s code path.
- We do **not** collect payment or billing information.

## Storage and retention

Overruled does not persist customer issue data in developer-operated storage. Processing happens when the user opens the panel; results are shown in the user’s browser session. Operational logs may be handled by **Atlassian Forge** under [Atlassian’s policies](https://www.atlassian.com/legal/privacy-policy).

## Who can see data

Only users who can already view the Jira issue (and who your site admin has allowed to use the app) can trigger reads for that issue through the panel.

## Your choices

Site administrators control installation, scopes, and user access to Forge apps. To stop using Overruled, uninstall the app from your Jira site in Atlassian administration.

## Children

This app is intended for workplace use on Atlassian Cloud products, not for children.

## Changes

We may update this policy for clarity or to match app behavior. The “Last updated” date will change when we do.

## Contact

Questions about this policy or Overruled: **adindacq@gmail.com**.