import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import { z } from "zod";
import {
  activitySchema,
  feedbackSchema,
  type Activity,
  type Feedback,
  type GenerationRequest,
  type StudentAttempt,
} from "@/lib/schemas";

export const DEFAULT_MODEL = "gpt-5.6-luna";

export class ModelConfigurationError extends Error {}
export class ModelOutputError extends Error {}

const activityOutputSchema = z.object({ activity: activitySchema });

function getClient(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new ModelConfigurationError(
      "Live generation needs OPENAI_API_KEY. You can still explore all four built-in samples.",
    );
  }
  return new OpenAI({ apiKey });
}

function getModel(): string {
  return process.env.OPENAI_MODEL?.trim() || DEFAULT_MODEL;
}

const safetyPolicy = `
Create a short classroom draft that a teacher must review. Do not create discriminatory, humiliating, medical, legal, mental-health-assessment, high-stakes grading, or personal-data-collection content. Do not invent citations, current events, or unsupported factual claims. Do not assign grades or diagnose a student. Never include executable code or HTML. Keep content age-appropriate, neutral, and useful. Return only the requested structured object.`;

export async function generateActivity(
  request: GenerationRequest,
): Promise<Activity> {
  const client = getClient();
  const chosenType =
    request.activityType === "auto"
      ? "Choose exactly one of sort, rank, compare, or diagnose based on the learning goal."
      : `Use the ${request.activityType} activity type.`;

  const response = await client.responses.parse({
    model: getModel(),
    input: [
      {
        role: "system",
        content: `You are the content designer inside TinyClass. Turn one teaching idea into a complete five-minute interactive activity represented by the supplied schema. ${safetyPolicy}`,
      },
      {
        role: "user",
        content: `Grade band: ${request.gradeBand}\nTopic: ${request.topic}\nTeacher request: ${request.description}\nActivity type: ${chosenType}\nUse stable short IDs. Include a clear answer key, concise item explanations, useful teacher notes, and any necessary safety note. Estimated time should normally be 5 minutes.`,
      },
    ],
    text: { format: zodTextFormat(activityOutputSchema, "tinyclass_activity") },
  });

  if (!response.output_parsed) {
    throw new ModelOutputError(
      "The model did not return a complete validated activity.",
    );
  }
  return activitySchema.parse(response.output_parsed.activity);
}

export async function regenerateWording(activity: Activity): Promise<Activity> {
  const client = getClient();
  const response = await client.responses.parse({
    model: getModel(),
    input: [
      {
        role: "system",
        content: `You revise wording for a teacher-reviewed TinyClass activity. Improve clarity, concision, and age appropriateness without changing activity type, IDs, item count, category membership, canonical order, preferred answer, or answer-key meaning. ${safetyPolicy}`,
      },
      {
        role: "user",
        content: `Revise the visible wording in this activity while preserving its exact structure:\n${JSON.stringify(activity)}`,
      },
    ],
    text: {
      format: zodTextFormat(
        activityOutputSchema,
        "tinyclass_reworded_activity",
      ),
    },
  });
  if (!response.output_parsed) {
    throw new ModelOutputError(
      "The model did not return validated revised wording.",
    );
  }
  return activitySchema.parse(response.output_parsed.activity);
}

export async function generateSemanticFeedback(
  activity: Activity,
  attempt: StudentAttempt,
): Promise<Feedback> {
  const client = getClient();
  const response = await client.responses.parse({
    model: getModel(),
    input: [
      {
        role: "system",
        content:
          "You write concise formative feedback for one student attempt. Ground every statement in the teacher-approved answer key and criteria. Do not assign a grade, infer personal traits, diagnose the student, or reveal hidden reasoning. Acknowledge one strength and give one actionable next step.",
      },
      {
        role: "user",
        content: `Activity: ${JSON.stringify(activity)}\nStudent attempt: ${JSON.stringify(attempt)}`,
      },
    ],
    text: { format: zodTextFormat(feedbackSchema, "tinyclass_feedback") },
  });
  if (!response.output_parsed) {
    throw new ModelOutputError("The model did not return validated feedback.");
  }
  return feedbackSchema.parse(response.output_parsed);
}
