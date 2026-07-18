"use client";

import {
  ArrowDown,
  ArrowUp,
  Check,
  CheckCircle,
  DotsSixVertical,
  Lightbulb,
} from "@phosphor-icons/react";
import { useMemo, useState } from "react";
import { evaluateDeterministically, type StudentAnswer } from "@/lib/feedback";
import {
  feedbackSchema,
  type Activity,
  type Feedback,
  type StudentAttempt,
} from "@/lib/schemas";
import { FeedbackPanel } from "@/components/feedback-panel";

export function StudentActivity({ activity }: { activity: Activity }) {
  return (
    <article className="student-sheet">
      <header className="student-intro">
        <div className="activity-meta">
          <span>{activity.type}</span>
          <span>{activity.estimatedMinutes} minutes</span>
          <span>No sign-in</span>
        </div>
        <h1>{activity.title}</h1>
        <p className="student-instructions">{activity.instructions}</p>
      </header>
      {activity.type === "sort" ? (
        <SortInteraction key={activity.id} activity={activity} />
      ) : null}
      {activity.type === "rank" ? (
        <RankInteraction key={activity.id} activity={activity} />
      ) : null}
      {activity.type === "compare" ? (
        <CompareInteraction key={activity.id} activity={activity} />
      ) : null}
      {activity.type === "diagnose" ? (
        <DiagnoseInteraction key={activity.id} activity={activity} />
      ) : null}
    </article>
  );
}

function useSubmission(activity: Activity) {
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [revisionNumber, setRevisionNumber] = useState<0 | 1>(0);
  const [complete, setComplete] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [warning, setWarning] = useState<string | null>(null);

  async function submit(answer: StudentAnswer) {
    setSubmitting(true);
    setWarning(null);
    const deterministic = evaluateDeterministically(activity, answer);
    if (
      (activity.type === "compare" || activity.type === "diagnose") &&
      !activity.id.startsWith("sample-")
    ) {
      const attempt: StudentAttempt = {
        activityId: activity.id,
        answer,
        justification:
          answer.type === "compare"
            ? answer.justification
            : answer.type === "diagnose"
              ? answer.diagnosis
              : undefined,
        submittedAt: new Date().toISOString(),
        revisionNumber,
      };
      try {
        const response = await fetch("/api/feedback", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ activity, attempt }),
        });
        const data = (await response.json()) as {
          feedback?: unknown;
          error?: string;
        };
        if (!response.ok || !data.feedback)
          throw new Error(data.error || "Feedback service unavailable.");
        setFeedback(feedbackSchema.parse(data.feedback));
      } catch {
        setFeedback(deterministic);
        setWarning(
          "Semantic feedback was unavailable, so this feedback uses the teacher-approved criteria directly.",
        );
      }
    } else {
      setFeedback(deterministic);
    }
    if (revisionNumber === 1) setComplete(true);
    setSubmitting(false);
  }

  function revise() {
    setRevisionNumber(1);
    setFeedback(null);
    setWarning(null);
  }

  return {
    feedback,
    revisionNumber,
    complete,
    submitting,
    warning,
    submit,
    revise,
    finish: () => setComplete(true),
  };
}

function InteractionFooter({
  activity,
  value,
  onChange,
  onSubmit,
  disabled,
  submitting,
}: {
  activity: Activity;
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  disabled: boolean;
  submitting: boolean;
}) {
  return (
    <div className="response-block">
      <label htmlFor={`response-${activity.id}`}>
        {activity.responsePrompt || "Explain one decision."}
      </label>
      <textarea
        id={`response-${activity.id}`}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Write two or three focused sentences."
        rows={3}
      />
      <button
        className="primary-button submit-button"
        onClick={onSubmit}
        disabled={disabled || submitting}
      >
        <Check aria-hidden="true" weight="bold" />{" "}
        {submitting ? "Checking your response" : "Check my thinking"}
      </button>
    </div>
  );
}

function SortInteraction({
  activity,
}: {
  activity: Extract<Activity, { type: "sort" }>;
}) {
  const [placements, setPlacements] = useState<Record<string, string>>({});
  const [justification, setJustification] = useState("");
  const submission = useSubmission(activity);
  const unassigned = activity.items.filter((item) => !placements[item.id]);

  function move(itemId: string, categoryId: string) {
    if (submission.feedback) return;
    setPlacements((current) => ({ ...current, [itemId]: categoryId }));
  }

  const answer: StudentAnswer = { type: "sort", placements, justification };
  return (
    <div className="interaction-stack">
      {!submission.feedback ? (
        <>
          <section aria-labelledby="sort-items-title">
            <h2 id="sort-items-title">Examples to place</h2>
            <div className="sort-source" aria-live="polite">
              {unassigned.length ? (
                unassigned.map((item) => (
                  <div
                    className="sort-card"
                    key={item.id}
                    draggable
                    onDragStart={(event) =>
                      event.dataTransfer.setData("text/plain", item.id)
                    }
                  >
                    <p>
                      <DotsSixVertical aria-hidden="true" /> {item.text}
                    </p>
                    <div
                      className="compact-actions"
                      aria-label={`Move ${item.text}`}
                    >
                      {activity.categories.map((category) => (
                        <button
                          key={category.id}
                          onClick={() => move(item.id, category.id)}
                        >
                          Move to {category.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ))
              ) : (
                <p className="empty-note">
                  <CheckCircle aria-hidden="true" /> Every example has a place.
                  You can still move any card below.
                </p>
              )}
            </div>
          </section>
          <div className="category-grid">
            {activity.categories.map((category) => (
              <section
                className="category-column"
                key={category.id}
                aria-labelledby={`category-${category.id}`}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) =>
                  move(event.dataTransfer.getData("text/plain"), category.id)
                }
              >
                <h3 id={`category-${category.id}`}>{category.label}</h3>
                {category.description ? <p>{category.description}</p> : null}
                <div className="category-items">
                  {activity.items
                    .filter((item) => placements[item.id] === category.id)
                    .map((item) => (
                      <div className="placed-card" key={item.id}>
                        <p>{item.text}</p>
                        <div className="compact-actions">
                          {activity.categories
                            .filter((target) => target.id !== category.id)
                            .map((target) => (
                              <button
                                key={target.id}
                                onClick={() => move(item.id, target.id)}
                              >
                                Move to {target.label}
                              </button>
                            ))}
                        </div>
                      </div>
                    ))}
                </div>
              </section>
            ))}
          </div>
          <InteractionFooter
            activity={activity}
            value={justification}
            onChange={setJustification}
            onSubmit={() => submission.submit(answer)}
            disabled={
              Object.keys(placements).length !== activity.items.length ||
              justification.trim().length < 10
            }
            submitting={submission.submitting}
          />
        </>
      ) : (
        <AnswerReveal activity={activity} answer={answer} />
      )}
      {submission.feedback ? (
        <FeedbackPanel
          feedback={submission.feedback}
          canRevise={submission.revisionNumber === 0}
          complete={submission.complete}
          warning={submission.warning}
          onRevise={submission.revise}
          onFinish={submission.finish}
        />
      ) : null}
    </div>
  );
}

function RankInteraction({
  activity,
}: {
  activity: Extract<Activity, { type: "rank" }>;
}) {
  const [order, setOrder] = useState(() =>
    activity.items.map((item) => item.id).reverse(),
  );
  const [justification, setJustification] = useState("");
  const submission = useSubmission(activity);
  const itemsById = useMemo(
    () => Object.fromEntries(activity.items.map((item) => [item.id, item])),
    [activity.items],
  );

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= order.length || submission.feedback) return;
    setOrder((current) => {
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  const answer: StudentAnswer = { type: "rank", order, justification };
  return (
    <div className="interaction-stack">
      {!submission.feedback ? (
        <>
          <section aria-labelledby="criterion-title">
            <p className="criterion" id="criterion-title">
              <strong>Ranking criterion:</strong> {activity.criterion}
            </p>
            <ol className="rank-list">
              {order.map((id, index) => (
                <li key={id}>
                  <span className="rank-number">{index + 1}</span>
                  <span>{itemsById[id].text}</span>
                  <div className="rank-actions">
                    <button
                      onClick={() => move(index, -1)}
                      disabled={index === 0}
                      aria-label={`Move ${itemsById[id].text} up`}
                    >
                      <ArrowUp aria-hidden="true" />
                    </button>
                    <button
                      onClick={() => move(index, 1)}
                      disabled={index === order.length - 1}
                      aria-label={`Move ${itemsById[id].text} down`}
                    >
                      <ArrowDown aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ol>
          </section>
          <InteractionFooter
            activity={activity}
            value={justification}
            onChange={setJustification}
            onSubmit={() => submission.submit(answer)}
            disabled={justification.trim().length < 10}
            submitting={submission.submitting}
          />
        </>
      ) : (
        <AnswerReveal activity={activity} answer={answer} />
      )}
      {submission.feedback ? (
        <FeedbackPanel
          feedback={submission.feedback}
          canRevise={submission.revisionNumber === 0}
          complete={submission.complete}
          warning={submission.warning}
          onRevise={submission.revise}
          onFinish={submission.finish}
        />
      ) : null}
    </div>
  );
}

function CompareInteraction({
  activity,
}: {
  activity: Extract<Activity, { type: "compare" }>;
}) {
  const [choice, setChoice] = useState<"left" | "right" | "">("");
  const [justification, setJustification] = useState("");
  const submission = useSubmission(activity);
  const answer: StudentAnswer | null = choice
    ? { type: "compare", choice, justification }
    : null;
  return (
    <div className="interaction-stack">
      {!submission.feedback ? (
        <>
          <fieldset className="compare-fieldset">
            <legend>Choose the stronger item</legend>
            <div className="compare-grid">
              {(["left", "right"] as const).map((side) => (
                <label
                  className={`compare-option ${choice === side ? "selected" : ""}`}
                  key={side}
                >
                  <input
                    type="radio"
                    name={`compare-${activity.id}`}
                    value={side}
                    checked={choice === side}
                    onChange={() => setChoice(side)}
                  />
                  <strong>{activity[side].title}</strong>
                  <span>{activity[side].body}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <aside className="criteria-box">
            <Lightbulb aria-hidden="true" />
            <div>
              <h2>Use these criteria</h2>
              <ul>
                {activity.criteria.map((criterion) => (
                  <li key={criterion}>{criterion}</li>
                ))}
              </ul>
            </div>
          </aside>
          <InteractionFooter
            activity={activity}
            value={justification}
            onChange={setJustification}
            onSubmit={() => answer && submission.submit(answer)}
            disabled={!choice || justification.trim().length < 20}
            submitting={submission.submitting}
          />
        </>
      ) : answer ? (
        <AnswerReveal activity={activity} answer={answer} />
      ) : null}
      {submission.feedback ? (
        <FeedbackPanel
          feedback={submission.feedback}
          canRevise={submission.revisionNumber === 0}
          complete={submission.complete}
          warning={submission.warning}
          onRevise={submission.revise}
          onFinish={submission.finish}
        />
      ) : null}
    </div>
  );
}

function DiagnoseInteraction({
  activity,
}: {
  activity: Extract<Activity, { type: "diagnose" }>;
}) {
  const [label, setLabel] = useState("");
  const [diagnosis, setDiagnosis] = useState("");
  const submission = useSubmission(activity);
  const answer: StudentAnswer = {
    type: "diagnose",
    label: label || undefined,
    diagnosis,
  };
  return (
    <div className="interaction-stack">
      {!submission.feedback ? (
        <>
          <section className="scenario-block">
            <h2>Scenario</h2>
            <p>{activity.scenario}</p>
            <blockquote>{activity.flawedWork}</blockquote>
          </section>
          {activity.errorLabels ? (
            <fieldset className="diagnose-options">
              <legend>Identify the main error</legend>
              {activity.errorLabels.map((option) => (
                <label key={option}>
                  <input
                    type="radio"
                    name={`diagnose-${activity.id}`}
                    value={option}
                    checked={label === option}
                    onChange={() => setLabel(option)}
                  />
                  <span>{option}</span>
                </label>
              ))}
            </fieldset>
          ) : null}
          <InteractionFooter
            activity={activity}
            value={diagnosis}
            onChange={setDiagnosis}
            onSubmit={() => submission.submit(answer)}
            disabled={
              (activity.errorLabels ? !label : false) ||
              diagnosis.trim().length < 20
            }
            submitting={submission.submitting}
          />
        </>
      ) : (
        <AnswerReveal activity={activity} answer={answer} />
      )}
      {submission.feedback ? (
        <FeedbackPanel
          feedback={submission.feedback}
          canRevise={submission.revisionNumber === 0}
          complete={submission.complete}
          warning={submission.warning}
          onRevise={submission.revise}
          onFinish={submission.finish}
        />
      ) : null}
    </div>
  );
}

function AnswerReveal({
  activity,
  answer,
}: {
  activity: Activity;
  answer: StudentAnswer;
}) {
  return (
    <section className="answer-reveal" aria-labelledby="answer-reveal-title">
      <div className="reveal-heading">
        <CheckCircle weight="fill" aria-hidden="true" />
        <div>
          <p className="kicker">Answer reveal</p>
          <h2 id="answer-reveal-title">Compare your thinking</h2>
        </div>
      </div>
      {activity.type === "sort" && answer.type === "sort" ? (
        <div className="reveal-list">
          {activity.items.map((item) => {
            const category = activity.categories.find(
              (entry) => entry.id === item.correctCategoryId,
            );
            const correct =
              answer.placements[item.id] === item.correctCategoryId;
            return (
              <div
                key={item.id}
                className={correct ? "answer-correct" : "answer-review"}
              >
                <strong>
                  {correct ? "Matches" : "Review"}: {item.text}
                </strong>
                <p>
                  Best fit: {category?.label}. {item.explanation}
                </p>
              </div>
            );
          })}
        </div>
      ) : null}
      {activity.type === "rank" && answer.type === "rank" ? (
        <ol className="reveal-list numbered">
          {activity.canonicalOrder.map((id) => {
            const item = activity.items.find((entry) => entry.id === id)!;
            return (
              <li key={id}>
                <strong>{item.text}</strong>
                <p>{item.rationale}</p>
              </li>
            );
          })}
        </ol>
      ) : null}
      {activity.type === "compare" && answer.type === "compare" ? (
        <>
          <p>
            <strong>Your choice:</strong>{" "}
            {answer.choice === "left"
              ? activity.left.title
              : activity.right.title}
          </p>
          <p>{activity.answerExplanation}</p>
        </>
      ) : null}
      {activity.type === "diagnose" && answer.type === "diagnose" ? (
        <>
          <p>
            <strong>Intended diagnosis:</strong> {activity.expectedDiagnosis}
          </p>
          <p>{activity.explanation}</p>
        </>
      ) : null}
    </section>
  );
}
