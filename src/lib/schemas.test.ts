import { describe, expect, it } from "vitest";
import { samples } from "@/lib/samples";
import { activitySchema, studentAttemptSchema } from "@/lib/schemas";

describe("activity schemas", () => {
  it("validates one built-in sample for every supported activity type", () => {
    expect(samples).toHaveLength(4);
    expect(new Set(samples.map((sample) => sample.type))).toEqual(
      new Set(["sort", "rank", "compare", "diagnose"]),
    );
    samples.forEach((sample) =>
      expect(activitySchema.parse(sample)).toEqual(sample),
    );
  });

  it("rejects a sort item that points at a missing category", () => {
    const sample = structuredClone(samples[0]);
    if (sample.type !== "sort") throw new Error("Expected sort sample");
    sample.items[0].correctCategoryId = "missing";
    expect(activitySchema.safeParse(sample).success).toBe(false);
  });

  it("rejects a rank answer key with missing or duplicate items", () => {
    const sample = structuredClone(samples[1]);
    if (sample.type !== "rank") throw new Error("Expected rank sample");
    sample.canonicalOrder[0] = sample.canonicalOrder[1];
    expect(activitySchema.safeParse(sample).success).toBe(false);
  });

  it("accepts only the first attempt and one revision", () => {
    const baseAttempt = {
      activityId: samples[0].id,
      answer: {},
      submittedAt: new Date().toISOString(),
    };
    expect(
      studentAttemptSchema.safeParse({ ...baseAttempt, revisionNumber: 0 })
        .success,
    ).toBe(true);
    expect(
      studentAttemptSchema.safeParse({ ...baseAttempt, revisionNumber: 1 })
        .success,
    ).toBe(true);
    expect(
      studentAttemptSchema.safeParse({ ...baseAttempt, revisionNumber: 2 })
        .success,
    ).toBe(false);
  });
});
