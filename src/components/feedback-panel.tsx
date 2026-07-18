"use client";

import {
  ArrowCounterClockwise,
  CheckCircle,
  Flag,
} from "@phosphor-icons/react";
import type { Feedback } from "@/lib/schemas";

export function FeedbackPanel({
  feedback,
  canRevise,
  complete,
  warning,
  onRevise,
  onFinish,
}: {
  feedback: Feedback;
  canRevise: boolean;
  complete: boolean;
  warning?: string | null;
  onRevise: () => void;
  onFinish: () => void;
}) {
  if (complete) {
    return (
      <section
        className="completion-panel"
        aria-live="polite"
        aria-labelledby="complete-title"
      >
        <CheckCircle size={34} weight="fill" aria-hidden="true" />
        <div>
          <p className="kicker">Activity complete</p>
          <h2 id="complete-title">Nice work. Take the idea with you.</h2>
          <p>{feedback.summary}</p>
        </div>
      </section>
    );
  }

  return (
    <section
      className={`feedback-panel feedback-${feedback.correctness}`}
      aria-live="polite"
    >
      <div className="feedback-heading">
        <Flag size={26} weight="fill" aria-hidden="true" />
        <div>
          <p className="kicker">Feedback</p>
          <h2>{feedback.summary}</h2>
        </div>
      </div>
      <div className="feedback-grid">
        <div>
          <h3>What is working</h3>
          <ul>
            {feedback.strengths.map((strength) => (
              <li key={strength}>{strength}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3>Next move</h3>
          <p>{feedback.nextStep}</p>
        </div>
      </div>
      {warning ? <p className="inline-warning">{warning}</p> : null}
      <div className="action-row">
        {canRevise ? (
          <button className="secondary-button" onClick={onRevise}>
            <ArrowCounterClockwise aria-hidden="true" /> Revise once
          </button>
        ) : null}
        <button className="primary-button" onClick={onFinish}>
          Finish activity
        </button>
      </div>
    </section>
  );
}
