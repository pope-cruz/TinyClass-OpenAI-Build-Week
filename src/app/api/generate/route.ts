import { NextResponse } from "next/server";
import { ZodError } from "zod";
import {
  generateActivity,
  ModelConfigurationError,
  ModelOutputError,
} from "@/lib/model";
import { requestSafetyIssue } from "@/lib/request-safety";
import { generationRequestSchema } from "@/lib/schemas";

export async function POST(request: Request) {
  let input;
  try {
    input = generationRequestSchema.parse(await request.json());
  } catch (error) {
    if (error instanceof SyntaxError || error instanceof ZodError) {
      return NextResponse.json(
        {
          error: "The activity request was incomplete or malformed.",
          code: "invalid_request",
        },
        { status: 400 },
      );
    }
    throw error;
  }

  const safetyIssue = requestSafetyIssue(input.topic, input.description);
  if (safetyIssue)
    return NextResponse.json(
      { error: safetyIssue, code: "unsupported_request" },
      { status: 422 },
    );

  try {
    const activity = await generateActivity(input);
    return NextResponse.json({ activity });
  } catch (error) {
    if (error instanceof ModelConfigurationError) {
      return NextResponse.json(
        { error: error.message, code: "missing_configuration" },
        { status: 503 },
      );
    }
    if (error instanceof ModelOutputError || error instanceof ZodError) {
      return NextResponse.json(
        {
          error:
            "The model response did not match TinyClass's activity schema. Your prompt is still here, so you can try again.",
          code: "invalid_model_output",
        },
        { status: 502 },
      );
    }
    console.error("TinyClass generation failed", error);
    return NextResponse.json(
      {
        error:
          "Live generation failed. Your prompt was preserved; try again or open a built-in sample.",
        code: "model_failure",
      },
      { status: 502 },
    );
  }
}
