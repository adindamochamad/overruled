import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { detectOverrule, ruleLabel } from "../src/shared/detector.js";

function issue(overrides) {
  return {
    key: "MOBL-61",
    fields: {
      summary: "Add dark mode to customer portal",
      status: {
        name: "In Progress",
        statusCategory: { key: "indeterminate" },
      },
      resolution: null,
      parent: null,
      issuelinks: [],
      comment: { comments: [] },
      ...overrides.fields,
    },
    ...overrides,
  };
}

describe("detectOverrule", () => {
  it("returns CLEAR when the graph and Jira are quiet", () => {
    const result = detectOverrule({
      issue: issue({}),
      siteUrl: "https://example.atlassian.net",
      graphItems: [],
      goals: [],
      remoteLinks: [],
    });
    assert.equal(result.verdict, "CLEAR");
    assert.equal(result.findings.length, 0);
    assert.ok(result.confidence < 0.4);
  });

  it("flags a parent with Won't Do as OVERRULED", () => {
    const result = detectOverrule({
      issue: issue({
        fields: {
          summary: "Add dark mode to customer portal",
          status: {
            name: "In Progress",
            statusCategory: { key: "indeterminate" },
          },
          parent: {
            key: "MOBL-58",
            fields: {
              summary: "Q4 customer portal refresh",
              status: { name: "Done", statusCategory: { key: "done" } },
              resolution: { name: "Won't Do" },
            },
          },
        },
      }),
      siteUrl: "https://example.atlassian.net",
      graphItems: [],
      goals: [],
      remoteLinks: [],
    });
    assert.equal(result.verdict, "OVERRULED");
    assert.equal(result.findings[0].rule, "parent_dead");
    assert.match(result.findings[0].headline, /MOBL-58/);
    assert.ok(result.confidence >= 0.9);
  });

  it("uses hydrated linked-issue resolution, not the stub", () => {
    const result = detectOverrule({
      issue: issue({
        fields: {
          summary: "Add dark mode",
          status: {
            name: "In Progress",
            statusCategory: { key: "indeterminate" },
          },
          issuelinks: [
            {
              type: { inward: "relates to", outward: "relates to" },
              inwardIssue: {
                key: "MOBL-59",
                fields: {
                  summary: "Dark mode (already rejected)",
                  status: { name: "Done", statusCategory: { key: "done" } },
                  resolution: { name: "Won't Do" },
                },
              },
            },
          ],
        },
      }),
      siteUrl: "https://example.atlassian.net",
      graphItems: [],
      goals: [],
      remoteLinks: [],
    });
    assert.equal(result.verdict, "OVERRULED");
    assert.equal(result.findings[0].rule, "linked_dead");
  });

  it("does not treat a hedged 'won't do yet' comment as a kill", () => {
    const result = detectOverrule({
      issue: issue({
        fields: {
          summary: "Add dark mode",
          status: {
            name: "In Progress",
            statusCategory: { key: "indeterminate" },
          },
          comment: {
            comments: [
              {
                created: "2026-01-01T00:00:00.000Z",
                bodyText: "We won't do dark mode yet — maybe next quarter.",
              },
            ],
          },
        },
      }),
      siteUrl: "https://example.atlassian.net",
      graphItems: [],
      goals: [],
      remoteLinks: [],
    });
    assert.equal(result.verdict, "CLEAR");
  });

  it("flags an explicit out-of-scope comment", () => {
    const result = detectOverrule({
      issue: issue({
        fields: {
          summary: "Add dark mode",
          status: {
            name: "In Progress",
            statusCategory: { key: "indeterminate" },
          },
          comment: {
            comments: [
              {
                created: "2026-01-01T00:00:00.000Z",
                bodyText:
                  "Per ADR-19 this is out of scope — do not implement.",
              },
            ],
          },
        },
      }),
      siteUrl: "https://example.atlassian.net",
      graphItems: [],
      goals: [],
      remoteLinks: [],
    });
    assert.equal(result.verdict, "OVERRULED");
    assert.equal(result.findings[0].rule, "comment");
  });

  it("treats an archived goal as Teamwork Graph-native evidence", () => {
    const result = detectOverrule({
      issue: issue({}),
      siteUrl: "https://example.atlassian.net",
      graphItems: [],
      goals: [
        {
          key: "GOAL-1",
          name: "Portal v4",
          archived: true,
          url: "https://example.atlassian.net/goal/1",
        },
      ],
      remoteLinks: [],
    });
    assert.equal(result.verdict, "OVERRULED");
    assert.equal(result.findings[0].rule, "goal_dead");
    assert.equal(result.findings[0].source, "Teamwork Graph");
    assert.equal(result.findings[0].graphNative, true);
  });

  it("flags BLOCKED_BY neighbours from graph kind, not summary regex", () => {
    const result = detectOverrule({
      issue: issue({}),
      siteUrl: "https://example.atlassian.net",
      graphItems: [
        {
          key: "MOBL-10",
          summary: "Auth service rollout",
          statusName: "In Progress",
          statusCategoryKey: "indeterminate",
          kind: "BLOCKED_BY",
          webUrl: "https://example.atlassian.net/browse/MOBL-10",
        },
      ],
      goals: [],
      remoteLinks: [],
    });
    assert.equal(result.verdict, "OVERRULED");
    assert.equal(result.findings[0].rule, "blocked");
    assert.equal(result.findings[0].source, "Teamwork Graph");
    assert.equal(result.findings[0].graphNative, true);
  });

  it("promotes a Jira parent finding to Teamwork Graph when the parent is in the hierarchy", () => {
    const parent = {
      key: "MOBL-58",
      fields: {
        summary: "Q4 customer portal refresh",
        status: { name: "Done", statusCategory: { key: "done" } },
        resolution: { name: "Won't Do" },
      },
    };
    const result = detectOverrule({
      issue: issue({
        fields: {
          summary: "Add dark mode",
          status: {
            name: "In Progress",
            statusCategory: { key: "indeterminate" },
          },
          parent,
        },
      }),
      siteUrl: "https://example.atlassian.net",
      graphItems: [
        {
          key: "MOBL-58",
          summary: "Q4 customer portal refresh",
          statusName: "Done",
          statusCategoryKey: "done",
          resolvedAt: "2026-01-01T00:00:00.000Z",
          kind: "PARENT",
          webUrl: "https://example.atlassian.net/browse/MOBL-58",
        },
      ],
      goals: [],
      remoteLinks: [],
    });
    const parentFinding = result.findings.find((item) => item.rule === "parent_dead");
    assert.ok(parentFinding);
    assert.equal(parentFinding.source, "Teamwork Graph");
    assert.equal(parentFinding.graphNative, true);
    assert.equal(ruleLabel("parent_dead"), "Parent already dead");
  });

  it("attributes ADR remote links", () => {
    const result = detectOverrule({
      issue: issue({}),
      siteUrl: "https://example.atlassian.net",
      graphItems: [],
      goals: [],
      remoteLinks: [
        {
          object: {
            title: "ADR-19: Dark mode is out of scope for v4",
            url: "https://example.com/adr-19",
            summary: "out of scope",
          },
        },
      ],
    });
    assert.equal(result.findings[0].rule, "adr");
    assert.ok(result.confidence >= 0.9);
  });
});
