import { invoke, view } from "@forge/bridge";
import React, { useEffect, useMemo, useState } from "react";

function ruleLabel(rule) {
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
      return rule;
  }
}

function percent(confidence) {
  return Math.round((confidence ?? 0) * 100);
}

export default function App() {
  const [surface, setSurface] = useState("panel");
  const [phase, setPhase] = useState("boot");
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [note, setNote] = useState({ phase: "idle", message: null });

  async function load() {
    setPhase("boot");
    setError(null);
    try {
      const context = await view.getContext();
      setSurface(
        context.moduleKey === "overruled-context" ||
          context.extension?.type === "jira:issueContext"
          ? "context"
          : "panel",
      );
      const payload = await invoke("inspectIssue");
      setResult(payload);
      setPhase("ready");
    } catch (loadError) {
      setError(
        loadError instanceof Error ? loadError.message : String(loadError),
      );
      setPhase("error");
    }
  }

  useEffect(() => {
    load();
  }, []);

  const overruled = result?.verdict === "OVERRULED";
  const compact = surface === "context";
  const graphLine = useMemo(() => {
    if (!result?.findings?.length) {
      return "Nothing in the graph contradicts this ticket.";
    }
    const native = result.findings.find((item) => item.graphNative);
    return (native ?? result.findings[0]).headline;
  }, [result]);

  async function postNote() {
    setNote({ phase: "busy", message: null });
    try {
      await invoke("postOverruledNote");
      setNote({
        phase: "done",
        message: "Posted an Overruled note on this issue as you.",
      });
    } catch (postError) {
      setNote({
        phase: "error",
        message:
          postError instanceof Error ? postError.message : String(postError),
      });
    }
  }

  if (phase === "boot") {
    return (
      <div className="shell">
        <div className="boot">
          <div className="spinner" aria-hidden="true" />
          Walking Teamwork Graph and Jira around this work item.
        </div>
      </div>
    );
  }

  if (phase === "error") {
    return (
      <div className="shell">
        <div className="err">{error}</div>
        <div className="actions">
          <button className="primary" type="button" onClick={load}>
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={compact ? "shell compact" : "shell"}>
      <section className={overruled ? "banner kill" : "banner clear"}>
        <div className="kicker">
          {overruled ? "Pre-flight failed" : "Pre-flight clear"}
        </div>
        <h1 className="stamp">{result.verdict}</h1>
        <p className="lede">
          {overruled
            ? "The ticket still looks alive. The rest of the org already killed it."
            : "Nothing linked to this item says stop. Quiet graph — not permission to skip the human."}
        </p>
        <div className="meta">
          <span className="pill">
            Confidence {percent(result.confidence)}%
          </span>
          {result.graphQueried ? (
            <span className="pill graph">
              Teamwork Graph · {result.graphNativeCount} graph-native
            </span>
          ) : null}
        </div>
      </section>

      <div className="meter">
        <div className="meter-track">
          <div
            className={overruled ? "meter-fill kill" : "meter-fill clear"}
            style={{ width: `${percent(result.confidence)}%` }}
          />
        </div>
      </div>

      {compact ? (
        <p className="lede">{result.findings[0]?.headline ?? result.ticketLine}</p>
      ) : (
        <div className="split">
          <article className="card">
            <h3>Ticket still says</h3>
            <p>{result.ticketLine}</p>
          </article>
          <article className={overruled ? "card kill" : "card"}>
            <h3>Graph already decided</h3>
            <p>{graphLine}</p>
          </article>
        </div>
      )}

      {!compact && overruled ? (
        <div className="findings">
          {result.findings.map((finding) => (
            <article
              className={finding.graphNative ? "finding graph" : "finding"}
              key={`${finding.rule}:${finding.headline}`}
            >
              <div className="meta">
                <span className="pill">{ruleLabel(finding.rule)}</span>
                <span
                  className={finding.graphNative ? "pill graph" : "pill jira"}
                >
                  {finding.source}
                </span>
              </div>
              <h3>
                {finding.href ? (
                  <a href={finding.href} target="_blank" rel="noreferrer">
                    {finding.headline}
                  </a>
                ) : (
                  finding.headline
                )}
              </h3>
              <p>{finding.detail}</p>
            </article>
          ))}
        </div>
      ) : null}

      {!compact ? (
        <ol className="steps">
          {result.nextSteps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      ) : null}

      {result.graphError ? (
        <div className="warn">
          Teamwork Graph returned a partial view. Jira evidence still counts.{" "}
          {result.graphError}
        </div>
      ) : null}

      {note.phase === "done" ? <div className="ok">{note.message}</div> : null}
      {note.phase === "error" ? <div className="err">{note.message}</div> : null}

      <div className="actions">
        {overruled ? (
          <button
            className="primary"
            type="button"
            disabled={note.phase === "busy" || note.phase === "done"}
            onClick={postNote}
          >
            {note.phase === "busy" ? "Posting…" : "Post overruled note"}
          </button>
        ) : null}
        <button className="quiet" type="button" onClick={load}>
          Re-check
        </button>
      </div>
    </div>
  );
}
