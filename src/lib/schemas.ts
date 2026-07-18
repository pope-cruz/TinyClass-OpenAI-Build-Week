import { z } from "zod";

export const activityTypeSchema = z.enum([
  "sort",
  "rank",
  "compare",
  "diagnose",
]);
export const gradeBandSchema = z.enum([
  "elementary",
  "middle_school",
  "high_school",
  "college_intro",
]);

const nonEmpty = z.string().trim().min(1);
const baseFields = {
  id: nonEmpty,
  title: nonEmpty.max(120),
  gradeBand: gradeBandSchema,
  topic: nonEmpty.max(120),
  objective: z.object({
    statement: nonEmpty.max(240),
    successCriteria: z.array(nonEmpty.max(180)).min(1).max(6),
  }),
  estimatedMinutes: z.number().int().min(2).max(15),
  instructions: nonEmpty.max(600),
  responsePrompt: z.string().trim().max(300).nullable().optional(),
  teacherNotes: z.array(nonEmpty.max(300)).max(8),
  safetyNotes: z.array(nonEmpty.max(300)).max(8),
};

export const sortActivitySchema = z
  .object({
    ...baseFields,
    type: z.literal("sort"),
    categories: z
      .array(
        z.object({
          id: nonEmpty,
          label: nonEmpty.max(80),
          description: z.string().trim().max(220).nullable().optional(),
        }),
      )
      .min(2)
      .max(4),
    items: z
      .array(
        z.object({
          id: nonEmpty,
          text: nonEmpty.max(240),
          correctCategoryId: nonEmpty,
          explanation: nonEmpty.max(320),
        }),
      )
      .min(4)
      .max(12),
  })
  .superRefine((activity, context) => {
    const categoryIds = new Set(
      activity.categories.map((category) => category.id),
    );
    const ids = [...activity.categories, ...activity.items].map(
      (entry) => entry.id,
    );
    if (new Set(ids).size !== ids.length) {
      context.addIssue({
        code: "custom",
        message: "Category and item IDs must be unique.",
      });
    }
    activity.items.forEach((item, index) => {
      if (!categoryIds.has(item.correctCategoryId)) {
        context.addIssue({
          code: "custom",
          path: ["items", index, "correctCategoryId"],
          message: "Every sort item must reference an existing category.",
        });
      }
    });
  });

export const rankActivitySchema = z
  .object({
    ...baseFields,
    type: z.literal("rank"),
    criterion: nonEmpty.max(240),
    items: z
      .array(
        z.object({
          id: nonEmpty,
          text: nonEmpty.max(240),
          rationale: nonEmpty.max(320),
        }),
      )
      .min(3)
      .max(10),
    canonicalOrder: z.array(nonEmpty).min(3).max(10),
    allowAlternateOrder: z.boolean(),
    alternateOrderCriteria: z
      .array(nonEmpty.max(240))
      .max(5)
      .nullable()
      .optional(),
  })
  .superRefine((activity, context) => {
    const itemIds = activity.items.map((item) => item.id);
    const canonical = activity.canonicalOrder;
    if (new Set(itemIds).size !== itemIds.length) {
      context.addIssue({
        code: "custom",
        path: ["items"],
        message: "Rank item IDs must be unique.",
      });
    }
    if (
      canonical.length !== itemIds.length ||
      new Set(canonical).size !== canonical.length ||
      canonical.some((id) => !itemIds.includes(id))
    ) {
      context.addIssue({
        code: "custom",
        path: ["canonicalOrder"],
        message: "Canonical order must contain every rank item exactly once.",
      });
    }
  });

export const compareActivitySchema = z.object({
  ...baseFields,
  type: z.literal("compare"),
  left: z.object({ title: nonEmpty.max(120), body: nonEmpty.max(1500) }),
  right: z.object({ title: nonEmpty.max(120), body: nonEmpty.max(1500) }),
  criteria: z.array(nonEmpty.max(240)).min(1).max(6),
  preferredAnswer: z
    .enum(["left", "right", "either_with_reason"])
    .nullable()
    .optional(),
  answerExplanation: nonEmpty.max(600),
});

export const diagnoseActivitySchema = z.object({
  ...baseFields,
  type: z.literal("diagnose"),
  scenario: nonEmpty.max(900),
  flawedWork: nonEmpty.max(1800),
  errorLabels: z.array(nonEmpty.max(120)).min(2).max(6).nullable().optional(),
  expectedDiagnosis: nonEmpty.max(600),
  explanation: nonEmpty.max(700),
});

export const activitySchema = z.discriminatedUnion("type", [
  sortActivitySchema,
  rankActivitySchema,
  compareActivitySchema,
  diagnoseActivitySchema,
]);

export const studentAttemptSchema = z.object({
  activityId: nonEmpty,
  answer: z.unknown(),
  justification: z.string().trim().max(1200).optional(),
  submittedAt: z.iso.datetime(),
  revisionNumber: z.union([z.literal(0), z.literal(1)]),
});

export const feedbackSchema = z.object({
  summary: nonEmpty.max(360),
  strengths: z.array(nonEmpty.max(240)).min(1).max(4),
  nextStep: nonEmpty.max(300),
  correctness: z.enum(["correct", "partially_correct", "needs_revision"]),
  groundedIn: z.array(nonEmpty.max(300)).min(1).max(6),
});

export const generationRequestSchema = z.object({
  gradeBand: gradeBandSchema,
  topic: nonEmpty.max(120),
  description: nonEmpty.max(1200),
  activityType: z.union([activityTypeSchema, z.literal("auto")]),
});

export type Activity = z.infer<typeof activitySchema>;
export type SortActivity = z.infer<typeof sortActivitySchema>;
export type RankActivity = z.infer<typeof rankActivitySchema>;
export type CompareActivity = z.infer<typeof compareActivitySchema>;
export type DiagnoseActivity = z.infer<typeof diagnoseActivitySchema>;
export type ActivityType = z.infer<typeof activityTypeSchema>;
export type GradeBand = z.infer<typeof gradeBandSchema>;
export type StudentAttempt = z.infer<typeof studentAttemptSchema>;
export type Feedback = z.infer<typeof feedbackSchema>;
export type GenerationRequest = z.infer<typeof generationRequestSchema>;
