import React, { useEffect, useState } from "react";
import ForgeReconciler, {
  Box,
  Heading,
  Inline,
  Link,
  Lozenge,
  SectionMessage,
  Spinner,
  Stack,
  Strong,
  Text,
  useProductContext,
} from "@forge/react";
import { detectOverrule, ruleLabel } from "./detector";
import { loadGraphContext, workItemAri } from "./graph";
import { loadJiraIssue } from "./jira";

function sourceLozenge(source) {
  if (source === "Teamwork Graph") {
    return <Lozenge appearance="discovery">Teamwork Graph</Lozenge>;
  }
  return <Lozenge appearance="neutral">Jira</Lozenge>;
}

function FindingRow({ finding }) {
  return (
    <Box padding="space.100">
      <Stack space="space.050">
        <Inline space="space.100" alignBlock="center">
          <Lozenge appearance="danger">{ruleLabel(finding.rule)}</Lozenge>
          {sourceLozenge(finding.source)}
        </Inline>
        {finding.href ? (
          <Link href={finding.href} openNewTab>
            {finding.headline}
          </Link>
        ) : (
          <Text>
            <Strong>{finding.headline}</Strong>
          </Text>
        )}
        <Text>{finding.detail}</Text>
      </Stack>
    </Box>
  );
}

function SideBySide({ ticketLine, findings }) {
  const graphLine =
    findings[0]?.headline ?? "Nothing in the graph contradicts this ticket.";

  return (
    <Inline space="space.200" shouldWrap>
      <Box padding="space.150" backgroundColor="color.background.neutral">
        <Stack space="space.050">
          <Text>
            <Strong>Ticket still says</Strong>
          </Text>
          <Text>{ticketLine}</Text>
        </Stack>
      </Box>
      <Box padding="space.150" backgroundColor="color.background.danger">
        <Stack space="space.050">
          <Text>
            <Strong>Graph already decided</Strong>
          </Text>
          <Text>{graphLine}</Text>
        </Stack>
      </Box>
    </Inline>
  );
}

const App = () => {
  const context = useProductContext();
  const [state, setState] = useState({
    phase: "boot",
    result: null,
    graphQueried: false,
    graphError: null,
    error: null,
  });

  useEffect(() => {
    if (!context) {
      return undefined;
    }

    const issueKey = context.extension?.issue?.key;
    const issueId = context.extension?.issue?.id;
    const cloudId = context.cloudId;
    const siteUrl = context.siteUrl;

    if (!issueKey || !issueId || !cloudId) {
      setState({
        phase: "error",
        result: null,
        graphQueried: false,
        graphError: null,
        error: "This panel needs a Jira work item.",
      });
      return undefined;
    }

    let cancelled = false;

    (async () => {
      try {
        const [{ issue, remoteLinks }, graph] = await Promise.all([
          loadJiraIssue(issueKey),
          loadGraphContext(workItemAri(cloudId, issueId)).catch((error) => ({
            graphItems: [],
            goals: [],
            errors: [{ message: error.message }],
            queried: true,
          })),
        ]);

        if (cancelled) {
          return;
        }

        const result = detectOverrule({
          issue,
          siteUrl,
          graphItems: graph.graphItems,
          goals: graph.goals,
          remoteLinks,
        });

        const graphError =
          graph.errors.length > 0
            ? graph.errors.map((item) => item.message).filter(Boolean).join(" ")
            : null;

        setState({
          phase: "ready",
          result,
          graphQueried: graph.queried,
          graphError,
          error: null,
        });
      } catch (error) {
        if (cancelled) {
          return;
        }
        setState({
          phase: "error",
          result: null,
          graphQueried: false,
          graphError: null,
          error: error instanceof Error ? error.message : String(error),
        });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [context]);

  if (!context || state.phase === "boot") {
    return (
      <Box padding="space.200">
        <Inline space="space.100" alignBlock="center">
          <Spinner size="medium" />
          <Text>Walking the graph around this work item.</Text>
        </Inline>
      </Box>
    );
  }

  if (state.phase === "error") {
    return (
      <Box padding="space.200">
        <SectionMessage appearance="error" title="Could not inspect this item">
          <Text>{state.error}</Text>
        </SectionMessage>
      </Box>
    );
  }

  const { result, graphQueried, graphError } = state;
  const overruled = result.verdict === "OVERRULED";

  return (
    <Box padding="space.200">
      <Stack space="space.200">
        <Inline space="space.100" alignBlock="center">
          <Heading size="medium">
            {overruled ? "This work was overruled" : "No overruling decision"}
          </Heading>
          <Lozenge appearance={overruled ? "danger" : "success"}>
            {result.verdict}
          </Lozenge>
        </Inline>

        {overruled ? (
          <Text>
            The ticket still looks alive. The rest of the org already killed it.
          </Text>
        ) : (
          <Text>
            Nothing linked to this item says stop. That is not permission to skip
            the human — only that the graph is quiet.
          </Text>
        )}

        <SideBySide ticketLine={result.ticketLine} findings={result.findings} />

        {overruled
          ? result.findings.map((finding) => (
              <FindingRow
                key={`${finding.rule}:${finding.headline}`}
                finding={finding}
              />
            ))
          : null}

        {graphError ? (
          <SectionMessage appearance="warning" title="Graph returned a partial view">
            <Text>
              Teamwork Graph was queried and complained. Jira links still count.
              {` ${graphError}`}
            </Text>
          </SectionMessage>
        ) : null}

        {graphQueried && !graphError ? (
          <Text>
            Teamwork Graph queried for hierarchy, blockers, and linked goals.
          </Text>
        ) : null}
      </Stack>
    </Box>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
