"use client";

import { PencilSimple } from "@phosphor-icons/react";
import type { Activity } from "@/lib/schemas";

export function ActivityEditor({
  activity,
  onChange,
}: {
  activity: Activity;
  onChange: (activity: Activity) => void;
}) {
  function update(mutator: (draft: Activity) => void) {
    const draft = structuredClone(activity);
    mutator(draft);
    onChange(draft);
  }

  return (
    <div className="editor-stack">
      <div className="editor-heading">
        <PencilSimple aria-hidden="true" />
        <div>
          <p className="kicker">Direct edit</p>
          <h2>Teacher-approved wording</h2>
        </div>
      </div>
      <div className="edit-grid base-edit-grid">
        <label>
          Activity title
          <input
            value={activity.title}
            onChange={(event) =>
              update((draft) => {
                draft.title = event.target.value;
              })
            }
          />
        </label>
        <label>
          Topic
          <input
            value={activity.topic}
            onChange={(event) =>
              update((draft) => {
                draft.topic = event.target.value;
              })
            }
          />
        </label>
        <label className="full-width">
          Learning objective
          <textarea
            rows={2}
            value={activity.objective.statement}
            onChange={(event) =>
              update((draft) => {
                draft.objective.statement = event.target.value;
              })
            }
          />
        </label>
        <label className="full-width">
          Student instructions
          <textarea
            rows={3}
            value={activity.instructions}
            onChange={(event) =>
              update((draft) => {
                draft.instructions = event.target.value;
              })
            }
          />
        </label>
        <label className="full-width">
          Written response prompt
          <textarea
            rows={2}
            value={activity.responsePrompt || ""}
            onChange={(event) =>
              update((draft) => {
                draft.responsePrompt = event.target.value;
              })
            }
          />
        </label>
      </div>
      {activity.type === "sort" ? (
        <SortEditor activity={activity} update={update} />
      ) : null}
      {activity.type === "rank" ? (
        <RankEditor activity={activity} update={update} />
      ) : null}
      {activity.type === "compare" ? (
        <CompareEditor activity={activity} update={update} />
      ) : null}
      {activity.type === "diagnose" ? (
        <DiagnoseEditor activity={activity} update={update} />
      ) : null}
    </div>
  );
}

type Update = (mutator: (draft: Activity) => void) => void;

function SortEditor({
  activity,
  update,
}: {
  activity: Extract<Activity, { type: "sort" }>;
  update: Update;
}) {
  return (
    <section className="editor-section">
      <h3>Categories</h3>
      <div className="edit-grid">
        {activity.categories.map((category, index) => (
          <div className="edit-group" key={category.id}>
            <label>
              Category label
              <input
                value={category.label}
                onChange={(event) =>
                  update((draft) => {
                    if (draft.type === "sort")
                      draft.categories[index].label = event.target.value;
                  })
                }
              />
            </label>
            <label>
              Description
              <textarea
                rows={2}
                value={category.description || ""}
                onChange={(event) =>
                  update((draft) => {
                    if (draft.type === "sort")
                      draft.categories[index].description = event.target.value;
                  })
                }
              />
            </label>
          </div>
        ))}
      </div>
      <h3>Examples and answer notes</h3>
      <div className="edit-list">
        {activity.items.map((item, index) => (
          <div className="edit-group item-editor" key={item.id}>
            <label>
              Example
              <textarea
                rows={2}
                value={item.text}
                onChange={(event) =>
                  update((draft) => {
                    if (draft.type === "sort")
                      draft.items[index].text = event.target.value;
                  })
                }
              />
            </label>
            <label>
              Best category
              <select
                value={item.correctCategoryId}
                onChange={(event) =>
                  update((draft) => {
                    if (draft.type === "sort")
                      draft.items[index].correctCategoryId = event.target.value;
                  })
                }
              >
                {activity.categories.map((category) => (
                  <option value={category.id} key={category.id}>
                    {category.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Visible answer explanation
              <textarea
                rows={2}
                value={item.explanation}
                onChange={(event) =>
                  update((draft) => {
                    if (draft.type === "sort")
                      draft.items[index].explanation = event.target.value;
                  })
                }
              />
            </label>
          </div>
        ))}
      </div>
    </section>
  );
}

function RankEditor({
  activity,
  update,
}: {
  activity: Extract<Activity, { type: "rank" }>;
  update: Update;
}) {
  return (
    <section className="editor-section">
      <h3>Ranking content</h3>
      <label>
        Criterion
        <textarea
          rows={2}
          value={activity.criterion}
          onChange={(event) =>
            update((draft) => {
              if (draft.type === "rank") draft.criterion = event.target.value;
            })
          }
        />
      </label>
      <div className="edit-list">
        {activity.items.map((item, index) => (
          <div className="edit-group item-editor" key={item.id}>
            <label>
              Item
              <textarea
                rows={2}
                value={item.text}
                onChange={(event) =>
                  update((draft) => {
                    if (draft.type === "rank")
                      draft.items[index].text = event.target.value;
                  })
                }
              />
            </label>
            <label>
              Visible rationale
              <textarea
                rows={2}
                value={item.rationale}
                onChange={(event) =>
                  update((draft) => {
                    if (draft.type === "rank")
                      draft.items[index].rationale = event.target.value;
                  })
                }
              />
            </label>
          </div>
        ))}
      </div>
      <p className="editor-help">
        The answer order stays fixed during wording edits and regeneration.
      </p>
    </section>
  );
}

function CompareEditor({
  activity,
  update,
}: {
  activity: Extract<Activity, { type: "compare" }>;
  update: Update;
}) {
  return (
    <section className="editor-section">
      <h3>Comparison content</h3>
      <div className="edit-grid">
        {(["left", "right"] as const).map((side) => (
          <div className="edit-group" key={side}>
            <label>
              {side === "left" ? "Left" : "Right"} title
              <input
                value={activity[side].title}
                onChange={(event) =>
                  update((draft) => {
                    if (draft.type === "compare")
                      draft[side].title = event.target.value;
                  })
                }
              />
            </label>
            <label>
              Body
              <textarea
                rows={7}
                value={activity[side].body}
                onChange={(event) =>
                  update((draft) => {
                    if (draft.type === "compare")
                      draft[side].body = event.target.value;
                  })
                }
              />
            </label>
          </div>
        ))}
      </div>
      <h3>Criteria and answer explanation</h3>
      <div className="edit-list">
        {activity.criteria.map((criterion, index) => (
          <label key={`${index}-${criterion}`}>
            Criterion {index + 1}
            <input
              value={criterion}
              onChange={(event) =>
                update((draft) => {
                  if (draft.type === "compare")
                    draft.criteria[index] = event.target.value;
                })
              }
            />
          </label>
        ))}
      </div>
      <label>
        Visible answer explanation
        <textarea
          rows={4}
          value={activity.answerExplanation}
          onChange={(event) =>
            update((draft) => {
              if (draft.type === "compare")
                draft.answerExplanation = event.target.value;
            })
          }
        />
      </label>
    </section>
  );
}

function DiagnoseEditor({
  activity,
  update,
}: {
  activity: Extract<Activity, { type: "diagnose" }>;
  update: Update;
}) {
  return (
    <section className="editor-section">
      <h3>Diagnostic content</h3>
      <label>
        Scenario
        <textarea
          rows={3}
          value={activity.scenario}
          onChange={(event) =>
            update((draft) => {
              if (draft.type === "diagnose")
                draft.scenario = event.target.value;
            })
          }
        />
      </label>
      <label>
        Flawed work
        <textarea
          rows={6}
          value={activity.flawedWork}
          onChange={(event) =>
            update((draft) => {
              if (draft.type === "diagnose")
                draft.flawedWork = event.target.value;
            })
          }
        />
      </label>
      {activity.errorLabels ? (
        <div className="edit-list">
          {activity.errorLabels.map((label, index) => (
            <label key={`${index}-${label}`}>
              Error choice {index + 1}
              <input
                value={label}
                onChange={(event) =>
                  update((draft) => {
                    if (draft.type === "diagnose" && draft.errorLabels)
                      draft.errorLabels[index] = event.target.value;
                  })
                }
              />
            </label>
          ))}
        </div>
      ) : null}
      <label>
        Expected diagnosis
        <textarea
          rows={4}
          value={activity.expectedDiagnosis}
          onChange={(event) =>
            update((draft) => {
              if (draft.type === "diagnose")
                draft.expectedDiagnosis = event.target.value;
            })
          }
        />
      </label>
      <label>
        Why the mistake matters
        <textarea
          rows={3}
          value={activity.explanation}
          onChange={(event) =>
            update((draft) => {
              if (draft.type === "diagnose")
                draft.explanation = event.target.value;
            })
          }
        />
      </label>
    </section>
  );
}
