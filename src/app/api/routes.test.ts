import { beforeEach, describe, expect, it, vi } from "vitest";
import { samples } from "@/lib/samples";

vi.mock("@/lib/model", () => {
  class ModelConfigurationError extends Error {}
  class ModelOutputError extends Error {}
  return {
    generateActivity: vi.fn(),
    regenerateWording: vi.fn(),
    generateSemanticFeedback: vi.fn(),
    ModelConfigurationError,
    ModelOutputError,
  };
});

import { POST as generatePost } from "@/app/api/generate/route";
import { POST as regeneratePost } from "@/app/api/regenerate/route";
import { POST as feedbackPost } from "@/app/api/feedback/route";
import {
  generateActivity,
  generateSemanticFeedback,
  ModelConfigurationError,
  ModelOutputError,
  regenerateWording,
} from "@/lib/model";

const validGenerationRequest = {
  gradeBand: "high_school",
  topic: "Correlation and causation",
  description:
    "Students will sort evidence and explain which examples support a causal claim.",
  activityType: "auto",
};

function postJson(url: string, body: unknown) {
  return new Request(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("API route failure handling", () => {
  beforeEach(() => vi.clearAllMocks());

  it("distinguishes missing model configuration", async () => {
    vi.mocked(generateActivity).mockRejectedValue(
      new ModelConfigurationError("Live generation needs OPENAI_API_KEY."),
    );
    const response = await generatePost(
      postJson("http://test/api/generate", validGenerationRequest),
    );
    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({
      code: "missing_configuration",
    });
  });

  it("returns a recoverable error for malformed structured model output", async () => {
    vi.mocked(generateActivity).mockRejectedValue(
      new ModelOutputError("invalid"),
    );
    const response = await generatePost(
      postJson("http://test/api/generate", validGenerationRequest),
    );
    expect(response.status).toBe(502);
    expect(await response.json()).toMatchObject({
      code: "invalid_model_output",
    });
  });

  it("rejects malformed teacher requests before a model call", async () => {
    const response = await generatePost(
      postJson("http://test/api/generate", { topic: "Only topic" }),
    );
    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ code: "invalid_request" });
    expect(generateActivity).not.toHaveBeenCalled();
  });

  it("rejects wording regeneration that changes answer structure", async () => {
    const original = samples[0];
    const changed = structuredClone(original);
    if (changed.type !== "sort") throw new Error("Expected sort sample");
    changed.items[0].correctCategoryId = changed.categories[1].id;
    vi.mocked(regenerateWording).mockResolvedValue(changed);
    const response = await regeneratePost(
      postJson("http://test/api/regenerate", { activity: original }),
    );
    expect(response.status).toBe(502);
    expect(await response.json()).toMatchObject({ code: "structure_changed" });
  });

  it("returns a criteria-fallback signal when semantic feedback fails", async () => {
    const activity = samples[2];
    vi.mocked(generateSemanticFeedback).mockRejectedValue(new Error("network"));
    const response = await feedbackPost(
      postJson("http://test/api/feedback", {
        activity,
        attempt: {
          activityId: activity.id,
          answer: { choice: "right" },
          justification: "It cites specific evidence.",
          submittedAt: new Date().toISOString(),
          revisionNumber: 0,
        },
      }),
    );
    expect(response.status).toBe(502);
    expect(await response.json()).toMatchObject({ code: "feedback_failure" });
  });
});
