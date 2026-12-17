import api, { route } from "@forge/api";
import Resolver from "@forge/resolver";
import { noteBody } from "./shared/detector.js";
import { inspectIssue } from "./shared/inspect.js";
import { commentAdf } from "./shared/jira.js";

const resolver = new Resolver();

async function readJson(response, label) {
  if (!response.ok) {
    const body = await response.text();
    throw new Error(
      `${label} ${response.status}: ${body.slice(0, 200)}`,
    );
  }
  return response.json();
}

function jiraClient() {
  return {
    async getIssue(key, fields) {
      const response = await api.asUser().requestJira(
        route`/rest/api/3/issue/${key}?fields=${fields}`,
        { headers: { Accept: "application/json" } },
      );
      return readJson(response, `Jira issue ${key}`);
    },
    async getRemoteLinks(key) {
      const response = await api.asUser().requestJira(
        route`/rest/api/3/issue/${key}/remotelink`,
        { headers: { Accept: "application/json" } },
      );
      return readJson(response, `Jira remotelink ${key}`);
    },
    async postComment(key, adf) {
      const response = await api.asUser().requestJira(
        route`/rest/api/3/issue/${key}/comment`,
        {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ body: adf }),
        },
      );
      return readJson(response, `Jira comment ${key}`);
    },
  };
}

async function requestTwg(query, variables) {
  const response = await api.asUser().requestTeamworkGraph(query, variables);
  const body = await response.json();
  if (!response.ok && !body?.data) {
    throw new Error(
      `Teamwork Graph ${response.status}: ${JSON.stringify(body).slice(0, 200)}`,
    );
  }
  return { data: body.data, errors: body.errors ?? [] };
}

function siteUrlFromContext(context) {
  const location = context.extension?.location;
  if (typeof location === "string") {
    try {
      const url = new URL(location);
      return `${url.protocol}//${url.host}`;
    } catch {
      return "";
    }
  }
  return context.siteUrl ?? "";
}

function inspectArgs(context) {
  const issue = context.extension?.issue ?? {};
  return {
    issueKey: issue.key,
    issueId: issue.id,
    cloudId: context.cloudId,
    siteUrl: siteUrlFromContext(context),
    jira: jiraClient(),
    requestTwg,
  };
}

async function runInspect(context) {
  const args = inspectArgs(context);
  if (!args.issueKey || !args.issueId || !args.cloudId) {
    throw new Error("This surface needs a Jira work item.");
  }
  return inspectIssue(args);
}

resolver.define("inspectIssue", async ({ context }) => runInspect(context));

resolver.define("postOverruledNote", async ({ context }) => {
  const args = inspectArgs(context);
  const result = await inspectIssue(args);
  await args.jira.postComment(args.issueKey, commentAdf(noteBody(result)));
  return { ok: true, verdict: result.verdict };
});

export async function issueContextProps(payload) {
  try {
    const result = await inspectIssue({
      issueKey: payload.extension?.issue?.key,
      issueId: payload.extension?.issue?.id,
      cloudId: payload.cloudId,
      siteUrl: "",
      jira: jiraClient(),
      requestTwg,
    });
    return {
      status: {
        type: "lozenge",
        value: {
          label: result.verdict,
          type: result.verdict === "OVERRULED" ? "removed" : "success",
        },
      },
    };
  } catch {
    return {
      status: {
        type: "lozenge",
        value: { label: "—", type: "default" },
      },
    };
  }
}

export const handler = resolver.getDefinitions();
