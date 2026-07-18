import { describe, expect, it } from "vitest";
import { samples } from "@/lib/samples";
import {
  decodeActivity,
  encodeActivity,
  makeShareUrl,
  MAX_SHARE_PAYLOAD_LENGTH,
} from "@/lib/share";

describe("database-free activity sharing", () => {
  it("round-trips each sample through a compressed URL-safe payload", () => {
    for (const sample of samples) {
      const result = encodeActivity(sample);
      expect(result.ok).toBe(true);
      if (result.ok) expect(decodeActivity(result.payload)).toEqual(sample);
    }
  });

  it("creates a student URL with a fragment payload", () => {
    const result = makeShareUrl(samples[0], "https://tinyclass.example");
    expect(result.ok).toBe(true);
    expect(result.url).toMatch(
      /^https:\/\/tinyclass\.example\/student#activity=/,
    );
  });

  it("rejects invalid and oversized incoming payloads", () => {
    expect(() => decodeActivity("not-valid-compressed-json")).toThrow();
    expect(() =>
      decodeActivity("x".repeat(MAX_SHARE_PAYLOAD_LENGTH + 1)),
    ).toThrow(/too large/i);
  });

  it("refuses to create a link when a valid edited activity is too large", () => {
    let seed = 17;
    const text = (length: number) => {
      let output = "";
      while (output.length < length) {
        seed = (seed * 48271) % 2147483647;
        output += String.fromCharCode(97 + (seed % 26));
      }
      return output;
    };
    const activity = structuredClone(samples[2]);
    if (activity.type !== "compare") throw new Error("Expected compare sample");
    activity.title = text(120);
    activity.topic = text(120);
    activity.objective.statement = text(240);
    activity.objective.successCriteria = Array.from({ length: 6 }, () =>
      text(180),
    );
    activity.instructions = text(600);
    activity.responsePrompt = text(300);
    activity.teacherNotes = Array.from({ length: 8 }, () => text(300));
    activity.safetyNotes = Array.from({ length: 8 }, () => text(300));
    activity.left.title = text(120);
    activity.left.body = text(1500);
    activity.right.title = text(120);
    activity.right.body = text(1500);
    activity.criteria = Array.from({ length: 6 }, () => text(240));
    activity.answerExplanation = text(600);
    expect(encodeActivity(activity)).toEqual({
      ok: false,
      reason: "too_large",
    });
  });
});
