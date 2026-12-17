import { detectOverrule, nextSteps } from "./detector.js";
import { loadGraphContext, workItemAri } from "./graph.js";
import { loadJiraIssue } from "./jira.js";

export async function inspectIssue({
  issueKey,
  issueId,
  cloudId,
  siteUrl,
  jira,
  requestTwg,
}) {
  const [{ issue, remoteLinks }, graph] = await Promise.all([
    loadJiraIssue(issueKey, jira),
    loadGraphContext(workItemAri(cloudId, issueId), requestTwg).catch(
      (error) => ({
        graphItems: [],
        goals: [],
        errors: [
          {
            message: error instanceof Error ? error.message : String(error),
          },
        ],
        queried: true,
      }),
    ),
  ]);

  const result = detectOverrule({
    issue,
    siteUrl,
    graphItems: graph.graphItems,
    goals: graph.goals,
    remoteLinks,
  });

  const graphError =
    graph.errors.length > 0
      ? graph.errors
          .map((item) => item.message)
          .filter(Boolean)
          .join(" ")
      : null;

  return {
    ...result,
    nextSteps: nextSteps(result),
    graphQueried: graph.queried,
    graphError,
    graphNativeCount: result.findings.filter((item) => item.graphNative)
      .length,
  };
}
