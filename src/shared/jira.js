import { adfToText } from "./adf.js";

function linkedKeys(issue) {
  const keys = new Set();
  for (const link of issue.fields?.issuelinks ?? []) {
    const other = link.inwardIssue ?? link.outwardIssue;
    if (other?.key) {
      keys.add(other.key);
    }
  }
  return [...keys];
}

function mergeHydratedLink(stub, hydrated) {
  if (!stub || !hydrated) {
    return stub;
  }
  return {
    ...stub,
    fields: {
      ...stub.fields,
      ...hydrated.fields,
    },
  };
}

export async function loadJiraIssue(issueKey, jira) {
  const issue = await jira.getIssue(
    issueKey,
    "summary,status,resolution,parent,issuelinks,comment,issuetype,updated",
  );

  const comments = issue.fields?.comment?.comments ?? [];
  for (const comment of comments) {
    comment.bodyText = adfToText(comment.body);
  }

  const parentKey = issue.fields?.parent?.key;
  if (parentKey) {
    issue.fields.parent = await jira.getIssue(
      parentKey,
      "summary,status,resolution",
    );
  }

  const extras = await Promise.all(
    linkedKeys(issue).map(async (key) => {
      try {
        const hydrated = await jira.getIssue(key, "summary,status,resolution");
        return [key, hydrated];
      } catch {
        return [key, null];
      }
    }),
  );
  const byKey = Object.fromEntries(extras);

  issue.fields.issuelinks = (issue.fields.issuelinks ?? []).map((link) => {
    const next = { ...link };
    if (next.inwardIssue?.key) {
      next.inwardIssue = mergeHydratedLink(
        next.inwardIssue,
        byKey[next.inwardIssue.key],
      );
    }
    if (next.outwardIssue?.key) {
      next.outwardIssue = mergeHydratedLink(
        next.outwardIssue,
        byKey[next.outwardIssue.key],
      );
    }
    return next;
  });

  let remoteLinks = [];
  try {
    remoteLinks = await jira.getRemoteLinks(issueKey);
  } catch {
    remoteLinks = [];
  }

  return { issue, remoteLinks };
}

export function commentAdf(text) {
  const paragraphs = text.split("\n").map((line) => ({
    type: "paragraph",
    content: line ? [{ type: "text", text: line }] : [],
  }));
  return {
    type: "doc",
    version: 1,
    content:
      paragraphs.length > 0
        ? paragraphs
        : [{ type: "paragraph", content: [] }],
  };
}
