const HIERARCHY_QUERY = `
query overruled_hierarchy($id: ID!, $kinds: [JiraWorkItemHierarchyKind!]) {
  jiraWorkItemHierarchy(id: $id, kinds: $kinds, first: 25) {
    edges {
      node {
        __typename
        ... on JiraWorkItem {
          id
          key
          summary
          description
          webUrl
          resolvedAt
          status {
            name
            statusCategory {
              key
              name
            }
          }
        }
      }
    }
  }
}
`;

const GOALS_QUERY = `
query overruled_goals($id: ID!) {
  jiraWorkItemGoals(id: $id, first: 25) {
    edges {
      node {
        __typename
        ... on AtlassianGoal {
          id
          key
          name
          description
          url
          archived
        }
      }
    }
  }
}
`;

const KINDS = ["PARENT", "CHILD", "BLOCKED_BY", "BLOCKS", "LINKED"];

function isIgnorableGraphError(error) {
  const text = `${error?.message ?? ""} ${error?.extensions?.code ?? ""}`;
  return /not implemented|evaluation not implemented/i.test(text);
}

function edges(data, field) {
  return data?.[field]?.edges ?? [];
}

function asWorkItem(node, kind) {
  if (!node || node.__typename !== "JiraWorkItem") {
    return null;
  }
  return {
    id: node.id,
    key: node.key,
    summary: node.summary,
    description: node.description,
    webUrl: node.webUrl,
    resolvedAt: node.resolvedAt,
    statusName: node.status?.name,
    statusCategoryKey: node.status?.statusCategory?.key,
    kind,
  };
}

function asGoal(node) {
  if (!node || node.__typename !== "AtlassianGoal") {
    return null;
  }
  return {
    id: node.id,
    key: node.key,
    name: node.name,
    description: node.description,
    url: node.url,
    archived: Boolean(node.archived),
  };
}

export function workItemAri(cloudId, issueId) {
  return `ari:cloud:jira:${cloudId}:issue/${issueId}`;
}

export async function loadGraphContext(ari, requestTwg) {
  const errors = [];

  const kindResults = await Promise.all(
    KINDS.map(async (kind) => {
      try {
        const { data, errors: queryErrors } = await requestTwg(
          HIERARCHY_QUERY,
          { id: ari, kinds: [kind] },
        );
        if (queryErrors?.length) {
          errors.push(
            ...queryErrors.filter((item) => !isIgnorableGraphError(item)),
          );
        }
        return edges(data, "jiraWorkItemHierarchy")
          .map((edge) => asWorkItem(edge.node, kind))
          .filter(Boolean);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        if (!isIgnorableGraphError({ message })) {
          errors.push({ message });
        }
        return [];
      }
    }),
  );

  let goals = [];
  try {
    const { data, errors: goalErrors } = await requestTwg(GOALS_QUERY, { id: ari });
    if (goalErrors?.length) {
      errors.push(
        ...goalErrors.filter((item) => !isIgnorableGraphError(item)),
      );
    }
    goals = edges(data, "jiraWorkItemGoals")
      .map((edge) => asGoal(edge.node))
      .filter(Boolean);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (!isIgnorableGraphError({ message })) {
      errors.push({ message });
    }
  }

  return {
    graphItems: kindResults.flat(),
    goals,
    errors,
    queried: true,
  };
}
