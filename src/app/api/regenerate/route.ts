import { NextResponse } from "next/server";
import { z, ZodError } from "zod";
import { structureSignature } from "@/lib/feedback";
import {
  ModelConfigurationError,
  ModelOutputError,
  regenerateWording,
} from "@/lib/model";
import { activitySchema } from "@/lib/schemas";

const requestSchema = z.object({ activity: activitySchema });

export async function POST(request: Request) {
  try {
    const { activity } = requestSchema.parse(await request.json());
    const revised = await regenerateWording(activity);
    if (structureSignature(activity) !== structureSignature(revised)) {
      return NextResponse.json(
        {
          error:
            "The revised wording changed the activity structure, so TinyClass rejected it.",
          code: "structure_changed",
        },
        { status: 502 },
      );
    }
    return NextResponse.json({ activity: revised });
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
            "Wording regeneration returned an invalid activity. The current draft was not changed.",
          code: "invalid_model_output",
        },
        { status: 502 },
      );
    }
    console.error("TinyClass wording regeneration failed", error);
    return NextResponse.json(
      {
        error:
          "Wording regeneration failed. The current draft was not changed.",
        code: "model_failure",
      },
      { status: 502 },
    );
  }
}
