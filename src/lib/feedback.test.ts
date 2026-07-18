import { describe, expect, it } from "vitest";
import { evaluateDeterministically, structureSignature } from "@/lib/feedback";
import { samples } from "@/lib/samples";

describe("deterministic feedback", () => {
  it("scores a fully correct sort", () => {
    const activity = samples[0];
    if (activity.type !== "sort") throw new Error("Expected sort sample");
    const placements = Object.fromEntries(
      activity.items.map((item) => [item.id, item.correctCategoryId]),
    );
    const feedback = evaluateDeterministically(activity, {
      type: "sort",
      placements,
      justification: "The controlled comparisons isolate a changed factor.",
    });
    expect(feedback.correctness).toBe("correct");
    expect(feedback.groundedIn).toEqual(
      activity.items.map((item) => item.explanation),
    );
  });

  it("compares a rank order with the canonical answer", () => {
    const activity = samples[1];
    if (activity.type !== "rank") throw new Error("Expected rank sample");
    const feedback = evaluateDeterministically(activity, {
      type: "rank",
      order: activity.canonicalOrder,
      justification: "The agency report provides direct methods and data.",
    });
    expect(feedback.correctness).toBe("correct");
  });

  it("grounds compare and diagnose feedback in teacher-approved criteria", () => {
    const compare = samples[2];
    const diagnose = samples[3];
    if (compare.type !== "compare" || diagnose.type !== "diagnose")
      throw new Error("Wrong samples");
    expect(
      evaluateDeterministically(compare, {
        type: "compare",
        choice: "right",
        justification:
          "It uses a specific classroom example and links it to the science claim.",
      }).groundedIn,
    ).toContain(compare.answerExplanation);
    expect(
      evaluateDeterministically(diagnose, {
        type: "diagnose",
        label: diagnose.errorLabels?.[0],
        diagnosis:
          "The response confuses conductivity with the actual temperature of each object.",
      }).groundedIn,
    ).toContain(diagnose.expectedDiagnosis);
  });

  it("detects structure changes during wording regeneration", () => {
    const original = samples[0];
    const reworded = structuredClone(original);
    reworded.title = "New wording";
    expect(structureSignature(reworded)).toBe(structureSignature(original));
    if (reworded.type !== "sort") throw new Error("Expected sort sample");
    reworded.items[0].correctCategoryId = reworded.categories[1].id;
    expect(structureSignature(reworded)).not.toBe(structureSignature(original));
  });
});
