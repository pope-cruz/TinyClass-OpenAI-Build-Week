import { NextResponse } from "next/server";
import { z, ZodError } from "zod";
import {
  generateSemanticFeedback,
  ModelConfigurationError,
  ModelOutputError,
} from "@/lib/model";
import { activitySchema, studentAttemptSchema } from "@/lib/schemas";

const requestSchema = z.object({
  activity: activitySchema,
  attempt: studentAttemptSchema,
});

export async function POST(request: Request) {
  try {
    const { activity, attempt } = requestSchema.parse(await request.json());
    if (activity.type !== "compare" && activity.type !== "diagnose") {
      return NextResponse.json(
        {
          error:
            "This activity uses deterministic feedback and does not need a model call.",
          code: "not_open_ended",
        },
        { status: 400 },
      );
    }
    const feedback = await generateSemanticFeedback(activity, attempt);
    return NextResponse.json({ feedback });
  } catch (error) {
    if (error instanceof ModelConfigurationError) {
      return NextResponse.json(
        { error: error.message, code: "missing_configuration" },
        { status: 503 },
      );
    }
    if (
      error instanceof SyntaxError ||
      error instanceof ZodError ||
      error instanceof ModelOutputError
    ) {
      return NextResponse.json(
        {
          error:
            "Feedback could not be validated. TinyClass will use criteria-based feedback instead.",
          code: "invalid_feedback",
        },
        { status: 502 },
      );
    }
    console.error("TinyClass feedback generation failed", error);
    return NextResponse.json(
      {
        error:
          "Feedback generation failed. TinyClass will use criteria-based feedback instead.",
        code: "feedback_failure",
      },
      { status: 502 },
    );
  }
}
