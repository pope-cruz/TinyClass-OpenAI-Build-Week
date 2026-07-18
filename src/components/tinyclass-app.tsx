"use client";

import {
  ArrowRight,
  ArrowsClockwise,
  Check,
  Clipboard,
  Eye,
  GraduationCap,
  MagicWand,
  PencilSimple,
  ShieldCheck,
  Sparkle,
} from "@phosphor-icons/react";
import { FormEvent, useEffect, useState } from "react";
import { ActivityEditor } from "@/components/activity-editor";
import { AppHeader } from "@/components/app-header";
import { StudentActivity } from "@/components/student-activity";
import { requestSafetyIssue } from "@/lib/request-safety";
import {
  activitySchema,
  type Activity,
  type ActivityType,
  type GradeBand,
} from "@/lib/schemas";
import { samples } from "@/lib/samples";
import { makeShareUrl } from "@/lib/share";

type AppState = "create" | "generating" | "workspace";
type PreviewMode = "teacher" | "student";

const progressLabels = [
  "understanding the learning goal",
  "choosing an interaction",
  "writing examples",
  "checking the answer key",
  "preparing student preview",
];

const gradeLabels: Record<GradeBand, string> = {
  elementary: "Elementary",
  middle_school: "Middle school",
  high_school: "High school",
  college_intro: "College intro",
};

const sampleDescriptions = [
  "Grade 10 correlation and causation sort",
  "Grade 9 source credibility rank",
  "Grade 11 evidence paragraph compare",
  "Grade 8 scientific explanation diagnose",
];

export function TinyClassApp() {
  const [state, setState] = useState<AppState>("create");
  const [previewMode, setPreviewMode] = useState<PreviewMode>("teacher");
  const [activity, setActivity] = useState<Activity | null>(null);
  const [gradeBand, setGradeBand] = useState<GradeBand>("high_school");
  const [topic, setTopic] = useState("");
  const [description, setDescription] = useState("");
  const [activityType, setActivityType] = useState<ActivityType | "auto">(
    "auto",
  );
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [progressIndex, setProgressIndex] = useState(0);
  const [regenerating, setRegenerating] = useState(false);

  useEffect(() => {
    if (state !== "generating") return;
    const interval = window.setInterval(
      () =>
        setProgressIndex((current) =>
          Math.min(current + 1, progressLabels.length - 1),
        ),
      850,
    );
    return () => window.clearInterval(interval);
  }, [state]);

  async function generate(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    if (!topic.trim() || !description.trim()) {
      setError(
        "Add a topic and describe the learning activity before generating.",
      );
      return;
    }
    const issue = requestSafetyIssue(topic, description);
    if (issue) {
      setError(issue);
      return;
    }
    setProgressIndex(0);
    setState("generating");
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gradeBand, topic, description, activityType }),
      });
      const data = (await response.json()) as {
        activity?: unknown;
        error?: string;
      };
      if (!response.ok || !data.activity)
        throw new Error(data.error || "Generation failed.");
      setActivity(activitySchema.parse(data.activity));
      setPreviewMode("teacher");
      setState("workspace");
    } catch (generationError) {
      setError(
        generationError instanceof Error
          ? generationError.message
          : "Generation failed.",
      );
      setState("create");
    }
  }

  function openSample(index: number) {
    const chosen = structuredClone(samples[index]);
    setGradeBand(chosen.gradeBand);
    setTopic(chosen.topic);
    setDescription(sampleDescriptions[index]);
    setActivityType("auto");
    setActivity(chosen);
    setError(null);
    setNotice(
      "Built-in sample loaded. This content is deterministic and was not generated live.",
    );
    setPreviewMode("teacher");
    setState("workspace");
  }

  async function regenerate() {
    if (!activity) return;
    setRegenerating(true);
    setError(null);
    setNotice(null);
    try {
      const response = await fetch("/api/regenerate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ activity }),
      });
      const data = (await response.json()) as {
        activity?: unknown;
        error?: string;
      };
      if (!response.ok || !data.activity)
        throw new Error(data.error || "Regeneration failed.");
      setActivity(activitySchema.parse(data.activity));
      setNotice(
        "Wording refreshed. Activity structure and answer-key relationships were preserved.",
      );
    } catch (regenerationError) {
      setError(
        regenerationError instanceof Error
          ? regenerationError.message
          : "Regeneration failed.",
      );
    } finally {
      setRegenerating(false);
    }
  }

  async function share() {
    if (!activity) return;
    setError(null);
    setNotice(null);
    if (!window.navigator.clipboard) {
      setError(
        "This browser cannot copy links automatically. Open the student preview here or use a newer browser.",
      );
      return;
    }
    const result = makeShareUrl(activity, window.location.origin);
    if (!result.ok) {
      setError(
        result.reason === "too_large"
          ? "This activity is too large for a safe share link. Shorten visible text, then try again. Your local draft is unchanged."
          : "This browser cannot encode a share link. Your local draft is unchanged.",
      );
      return;
    }
    try {
      await window.navigator.clipboard.writeText(result.url!);
      setNotice(
        "Student link copied. Open it in a new tab to test the exact shared activity.",
      );
    } catch {
      setError(
        "The browser blocked clipboard access. Allow clipboard permission, or copy the URL from the student page after opening it.",
      );
    }
  }

  if (state === "generating")
    return <GenerationState progressIndex={progressIndex} />;
  if (state === "workspace" && activity) {
    return (
      <>
        <AppHeader mode="teacher" />
        <main className="workspace-shell">
          <div className="workspace-toolbar">
            <button className="text-button" onClick={() => setState("create")}>
              <PencilSimple aria-hidden="true" /> Back to prompt
            </button>
            <div className="preview-toggle" aria-label="Preview mode">
              <button
                aria-pressed={previewMode === "teacher"}
                onClick={() => setPreviewMode("teacher")}
              >
                <GraduationCap aria-hidden="true" /> Teacher
              </button>
              <button
                aria-pressed={previewMode === "student"}
                onClick={() => setPreviewMode("student")}
              >
                <Eye aria-hidden="true" /> Student preview
              </button>
            </div>
            <div className="toolbar-actions">
              <button
                className="secondary-button"
                onClick={regenerate}
                disabled={regenerating}
              >
                <ArrowsClockwise aria-hidden="true" />{" "}
                {regenerating ? "Refreshing wording" : "Regenerate wording"}
              </button>
              <button className="primary-button" onClick={share}>
                <Clipboard aria-hidden="true" /> Create student link
              </button>
            </div>
          </div>
          {error ? (
            <div className="message error-message" role="alert">
              {error}
            </div>
          ) : null}
          {notice ? (
            <div className="message notice-message" role="status">
              {notice}
            </div>
          ) : null}
          {previewMode === "teacher" ? (
            <div className="teacher-layout">
              <aside className="teacher-summary">
                <p className="kicker">Teacher preview</p>
                <h1>{activity.title}</h1>
                <dl>
                  <div>
                    <dt>Objective</dt>
                    <dd>{activity.objective.statement}</dd>
                  </div>
                  <div>
                    <dt>Time</dt>
                    <dd>{activity.estimatedMinutes} minutes</dd>
                  </div>
                  <div>
                    <dt>Type</dt>
                    <dd>{activity.type}</dd>
                  </div>
                </dl>
                <div className="notes-block">
                  <h2>Teacher notes</h2>
                  <ul>
                    {activity.teacherNotes.map((note) => (
                      <li key={note}>{note}</li>
                    ))}
                  </ul>
                </div>
                {activity.safetyNotes.length ? (
                  <div className="notes-block">
                    <h2>Safety notes</h2>
                    <ul>
                      {activity.safetyNotes.map((note) => (
                        <li key={note}>{note}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                <div className="review-note">
                  <ShieldCheck aria-hidden="true" />
                  <p>
                    <strong>Review before sharing.</strong> TinyClass generates
                    a draft activity; the teacher remains in control.
                  </p>
                </div>
              </aside>
              <section className="editor-panel" aria-label="Activity editor">
                <ActivityEditor activity={activity} onChange={setActivity} />
              </section>
            </div>
          ) : (
            <div className="student-preview-wrap">
              <p className="preview-caption">
                This is the exact interaction students will receive.
              </p>
              <StudentActivity activity={activity} />
            </div>
          )}
        </main>
      </>
    );
  }

  return (
    <>
      <AppHeader />
      <main className="create-shell">
        <section className="create-intro">
          <div className="intro-copy">
            <p className="kicker">A tiny creative tool for teachers</p>
            <h1>
              One teaching idea.
              <br />
              <span>Ready to try.</span>
            </h1>
            <p>
              Turn one exact learning moment into a five-minute student
              activity.
            </p>
          </div>
          <div className="transformation-cue" aria-hidden="true">
            <div>
              <PencilSimple />
              <span>teacher prompt</span>
            </div>
            <ArrowRight />
            <div>
              <Sparkle weight="fill" />
              <span>student microtool</span>
            </div>
          </div>
        </section>
        <section className="maker-panel" aria-labelledby="maker-title">
          <div className="maker-heading">
            <div>
              <MagicWand aria-hidden="true" />
              <h2 id="maker-title">Make an activity</h2>
            </div>
            <p>
              Keep it narrow. The best activities practice one distinction,
              sequence, comparison, or mistake.
            </p>
          </div>
          <form onSubmit={generate} noValidate>
            <div className="form-grid">
              <label>
                Grade band
                <select
                  value={gradeBand}
                  onChange={(event) =>
                    setGradeBand(event.target.value as GradeBand)
                  }
                >
                  {Object.entries(gradeLabels).map(([value, label]) => (
                    <option value={value} key={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Topic
                <input
                  value={topic}
                  onChange={(event) => setTopic(event.target.value)}
                  placeholder="Correlation and causation"
                />
              </label>
            </div>
            <label>
              Describe the learning moment
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                rows={5}
                placeholder="My Grade 10 students keep confusing correlation and causation. Make a five-minute activity where they sort examples and explain one choice."
              />
            </label>
            <fieldset className="type-picker">
              <legend>Activity type</legend>
              <div>
                {(["auto", "sort", "rank", "compare", "diagnose"] as const).map(
                  (type) => (
                    <label key={type}>
                      <input
                        type="radio"
                        name="activity-type"
                        value={type}
                        checked={activityType === type}
                        onChange={() => setActivityType(type)}
                      />
                      <span>{type === "auto" ? "Choose for me" : type}</span>
                    </label>
                  ),
                )}
              </div>
            </fieldset>
            {error ? (
              <div className="message error-message" role="alert">
                {error}
              </div>
            ) : null}
            <button className="generate-button" type="submit">
              <MagicWand aria-hidden="true" weight="fill" /> Generate activity{" "}
              <ArrowRight aria-hidden="true" />
            </button>
          </form>
        </section>
        <section className="samples-section" aria-labelledby="samples-title">
          <div>
            <p className="kicker">No API key needed</p>
            <h2 id="samples-title">Try a complete sample</h2>
            <p>
              Each sample uses the real editor, student renderer, feedback,
              revision, and share flow.
            </p>
          </div>
          <div className="sample-grid">
            {samples.map((sample, index) => (
              <button
                className="sample-button"
                onClick={() => openSample(index)}
                key={sample.id}
              >
                <span>{gradeLabels[sample.gradeBand]}</span>
                <strong>{sample.title}</strong>
                <small>{sample.type} activity</small>
                <ArrowRight aria-hidden="true" />
              </button>
            ))}
          </div>
        </section>
        <aside className="trust-strip">
          <ShieldCheck weight="fill" aria-hidden="true" />
          <p>
            <strong>Review before sharing.</strong> TinyClass generates a draft
            activity; the teacher remains in control.
          </p>
          <span>
            No names, accounts, analytics, or saved student responses.
          </span>
        </aside>
      </main>
    </>
  );
}

function GenerationState({ progressIndex }: { progressIndex: number }) {
  return (
    <main className="generation-shell" aria-live="polite">
      <div className="generation-mark">
        <Sparkle weight="fill" aria-hidden="true" />
      </div>
      <p className="kicker">Building your five-minute activity</p>
      <h1>{progressLabels[progressIndex]}</h1>
      <ol>
        {progressLabels.map((label, index) => (
          <li
            className={
              index < progressIndex
                ? "done"
                : index === progressIndex
                  ? "current"
                  : ""
            }
            key={label}
          >
            {index < progressIndex ? (
              <Check weight="bold" aria-hidden="true" />
            ) : (
              <span aria-hidden="true">{index + 1}</span>
            )}
            {label}
          </li>
        ))}
      </ol>
      <p className="generation-note">
        TinyClass is preparing structured activity data, not executable code.
      </p>
    </main>
  );
}
