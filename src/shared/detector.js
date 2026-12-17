const DEAD_RESOLUTION =
  /\b(won't do|wont do|cancelled|canceled|declined|rejected|obsolete|duplicate)\b/i;

const DEAD_STATUS = /\b(cancelled|canceled|won't do|declined)\b/i;

const ADR_TITLE = /\b(adr|rfc|decision|dac)\b/i;

const OVERRULE_TEXT =
  /out of scope|won't (do|ship|build|implement)|will not (do|ship|build|implement)|overrule|overruled|killed|no-go|nogo|depriorit|dropped|do not (ship|build|implement)|rejected this|cancelled this/i;

const HEDGE =
  /\b(yet|for now|for later|next quarter|next sprint|temporarily|until|maybe later|not yet)\b/i;

const DONE_CATEGORY = "done";

const WEIGHT = {
  parent_dead: 0.95,
  linked_dead: 0.88,
  graph_dead: 0.82,
  adr: 0.93,
  goal_dead: 0.9,
  blocked: 0.78,
  comment: 0.72,
};

/**
 * @typedef {'parent_dead' | 'linked_dead' | 'graph_dead' | 'adr' | 'goal_dead' | 'blocked' | 'comment'} RuleId
 * @typedef {'Jira' | 'Teamwork Graph'} Source
 *
 * @typedef {object} Finding
 * @property {RuleId} rule
 * @property {Source} source
 * @property {string} headline
 * @property {string} detail
 * @property {string | null} href
 * @property {number} weight
 * @property {boolean} graphNative
 */

function assertNever(value) {
  throw new Error(`Unhandled detector value: ${String(value)}`);
}

export function ruleLabel(rule) {
  switch (rule) {
    case "parent_dead":
      return "Parent already dead";
    case "linked_dead":
      return "Linked work killed it";
    case "graph_dead":
      return "Graph neighbour is dead";
    case "adr":
      return "Decision record";
    case "goal_dead":
      return "Goal no longer wants this";
    case "blocked":
      return "Still blocked";
    case "comment":
      return "Someone already said no";
    default:
      return assertNever(rule);
  }
}

function resolutionName(issue) {
  return issue?.fields?.resolution?.name ?? "";
}

function statusName(issue) {
  return issue?.fields?.status?.name ?? "";
}

function statusCategoryKey(issue) {
  return issue?.fields?.status?.statusCategory?.key ?? "";
}

function isDeadIssue(issue) {
  if (!issue) {
    return false;
  }
  if (DEAD_RESOLUTION.test(resolutionName(issue))) {
    return true;
  }
  if (DEAD_STATUS.test(statusName(issue))) {
    return true;
  }
  return false;
}

function browseUrl(siteUrl, key) {
  if (!siteUrl || !key) {
    return null;
  }
  return `${siteUrl.replace(/\/$/, "")}/browse/${key}`;
}

function daysAgo(iso) {
  if (!iso) {
    return null;
  }
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) {
    return null;
  }
  return Math.max(0, Math.floor((Date.now() - then) / 86400000));
}

function isHedged(text) {
  return HEDGE.test(text ?? "");
}

function graphKeysByKind(graphItems, kind) {
  return new Set(
    (graphItems ?? [])
      .filter((item) => item.kind === kind)
      .map((item) => item.key)
      .filter(Boolean),
  );
}

function pushFinding(findings, finding) {
  findings.push({
    ...finding,
    weight: finding.weight ?? WEIGHT[finding.rule] ?? 0.5,
    graphNative: Boolean(finding.graphNative),
  });
}

function isGraphDeadItem(item) {
  const category = item.statusCategoryKey ?? "";
  const status = item.statusName ?? "";
  const resolved = Boolean(item.resolvedAt);
  const dead =
    DEAD_STATUS.test(status) ||
    DEAD_RESOLUTION.test(status) ||
    (category === DONE_CATEGORY &&
      resolved &&
      DEAD_RESOLUTION.test(`${item.summary ?? ""} ${status}`));
  const looksKilled =
    DEAD_RESOLUTION.test(item.summary ?? "") ||
    OVERRULE_TEXT.test(item.summary ?? "") ||
    OVERRULE_TEXT.test(item.description ?? "");
  return dead || looksKilled;
}

/**
 * @param {object} input
 * @returns {{ verdict: 'OVERRULED' | 'CLEAR', findings: Finding[], ticketLine: string, confidence: number }}
 */
export function detectOverrule({
  issue,
  siteUrl,
  graphItems,
  goals,
  remoteLinks,
}) {
  /** @type {Finding[]} */
  const findings = [];
  const fields = issue?.fields ?? {};
  const ticketLine = fields.summary
    ? `“${fields.summary}” · ${statusName(issue) || "No status"}`
    : "This work item has no summary.";

  const parentKeys = graphKeysByKind(graphItems, "PARENT");
  const parent = fields.parent;
  if (parent && isDeadIssue(parent)) {
    const key = parent.key;
    const fromGraph = parentKeys.has(key);
    pushFinding(findings, {
      rule: "parent_dead",
      source: fromGraph ? "Teamwork Graph" : "Jira",
      graphNative: fromGraph,
      headline: `${key} is ${resolutionName(parent) || statusName(parent)}`,
      detail: fromGraph
        ? "Teamwork Graph parent of this work item is already dead. The child still looks alive."
        : "You are implementing a child of a parent that already died. The ticket still looks alive.",
      href: browseUrl(siteUrl, key),
    });
  }

  for (const link of fields.issuelinks ?? []) {
    const other = link.inwardIssue ?? link.outwardIssue;
    if (!other || !isDeadIssue(other)) {
      continue;
    }
    const relation = link.inwardIssue
      ? link.type?.inward
      : link.type?.outward ?? "linked";
    pushFinding(findings, {
      rule: "linked_dead",
      source: "Jira",
      graphNative: false,
      headline: `${other.key} (${resolutionName(other) || statusName(other)})`,
      detail: `${relation || "Linked"} work already closed this idea.`,
      href: browseUrl(siteUrl, other.key),
    });
  }

  for (const item of graphItems ?? []) {
    if (item.key && item.key === issue?.key) {
      continue;
    }
    if (item.kind === "PARENT" && parent?.key === item.key) {
      continue;
    }
    if (!isGraphDeadItem(item)) {
      continue;
    }
    pushFinding(findings, {
      rule: "graph_dead",
      source: "Teamwork Graph",
      graphNative: true,
      headline: `${item.key || "Related work"} · ${item.statusName || "unknown status"}`,
      detail: item.summary
        ? `Graph ${item.kind?.toLowerCase() || "neighbour"}: ${item.summary}`
        : "A related work item in Teamwork Graph is already dead.",
      href: item.webUrl ?? browseUrl(siteUrl, item.key),
    });
  }

  for (const link of remoteLinks ?? []) {
    const title = link.object?.title ?? "";
    const url = link.object?.url ?? null;
    const blob = `${title} ${link.object?.summary ?? ""}`;
    if (!ADR_TITLE.test(blob) && !OVERRULE_TEXT.test(blob)) {
      continue;
    }
    pushFinding(findings, {
      rule: "adr",
      source: "Jira",
      graphNative: false,
      headline: title || "Linked decision",
      detail: OVERRULE_TEXT.test(blob)
        ? "A linked record already says this work is dead."
        : "A decision record is attached. Read it before you ship.",
      href: url,
      weight: OVERRULE_TEXT.test(blob) ? WEIGHT.adr : 0.7,
    });
  }

  for (const goal of goals ?? []) {
    const blob = `${goal.name ?? ""} ${goal.description ?? ""}`;
    if (!goal.archived && !OVERRULE_TEXT.test(blob) && !/cancel/i.test(blob)) {
      continue;
    }
    if (!goal.archived && isHedged(blob)) {
      continue;
    }
    pushFinding(findings, {
      rule: "goal_dead",
      source: "Teamwork Graph",
      graphNative: true,
      headline: goal.name || goal.key || "Linked goal",
      detail: goal.archived
        ? "The Atlassian Goal this work contributes to is archived — Teamwork Graph, not a Jira field."
        : "The linked goal no longer includes this work.",
      href: goal.url ?? null,
    });
  }

  const selfInProgress = statusCategoryKey(issue) === "indeterminate";
  if (selfInProgress) {
    for (const item of graphItems ?? []) {
      if (item.kind !== "BLOCKED_BY") {
        continue;
      }
      if (item.statusCategoryKey === DONE_CATEGORY) {
        continue;
      }
      pushFinding(findings, {
        rule: "blocked",
        source: "Teamwork Graph",
        graphNative: true,
        headline: `${item.key || "Work"} still open`,
        detail: `${item.summary || "Related work"} blocks this item in Teamwork Graph while you are In Progress.`,
        href: item.webUrl ?? browseUrl(siteUrl, item.key),
      });
    }
  }

  for (const comment of fields.comment?.comments ?? []) {
    const body = comment.bodyText ?? "";
    if (!OVERRULE_TEXT.test(body)) {
      continue;
    }
    if (isHedged(body)) {
      continue;
    }
    const ago = daysAgo(comment.created);
    pushFinding(findings, {
      rule: "comment",
      source: "Jira",
      graphNative: false,
      headline:
        ago == null
          ? "Comment already killed this"
          : `Comment killed this ${ago} day${ago === 1 ? "" : "s"} ago`,
      detail: body.slice(0, 180),
      href: browseUrl(siteUrl, issue?.key),
    });
  }

  const unique = [];
  const seen = new Set();
  for (const finding of findings) {
    const stamp = `${finding.rule}:${finding.headline}`;
    if (seen.has(stamp)) {
      continue;
    }
    seen.add(stamp);
    unique.push(finding);
  }

  unique.sort((a, b) => b.weight - a.weight);
  const confidence = unique.reduce(
    (max, finding) => Math.max(max, finding.weight),
    0,
  );

  return {
    verdict: unique.length > 0 ? "OVERRULED" : "CLEAR",
    findings: unique,
    ticketLine,
    confidence,
  };
}

export function nextSteps(result) {
  if (result.verdict === "CLEAR") {
    return [
      "Ship if the humans still want this — the graph is quiet, not a mandate.",
    ];
  }
  const steps = [
    "Stop implementing until a human reopens the parent, ADR, or goal.",
    "Post an Overruled note so the next assignee sees the same evidence.",
  ];
  const parent = result.findings.find((item) => item.rule === "parent_dead");
  if (parent?.href) {
    steps.push(`Open the dead parent (${parent.headline}) before touching code.`);
  }
  const adr = result.findings.find((item) => item.rule === "adr");
  if (adr) {
    steps.push("Read the linked decision record end to end.");
  }
  return steps;
}

export function noteBody(result) {
  const lines = [
    `Overruled verdict: ${result.verdict} (confidence ${Math.round(result.confidence * 100)}%).`,
    result.ticketLine,
    "",
    ...result.findings.map(
      (finding) =>
        `- [${finding.source}] ${ruleLabel(finding.rule)}: ${finding.headline} — ${finding.detail}`,
    ),
  ];
  return lines.join("\n");
}
