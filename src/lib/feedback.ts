import type { Activity, Feedback } from "@/lib/schemas";

export type StudentAnswer =
  | { type: "sort"; placements: Record<string, string>; justification: string }
  | { type: "rank"; order: string[]; justification: string }
  | { type: "compare"; choice: "left" | "right"; justification: string }
  | { type: "diagnose"; label?: string; diagnosis: string };

export function evaluateDeterministically(
  activity: Activity,
  answer: StudentAnswer,
): Feedback {
  if (activity.type === "sort" && answer.type === "sort") {
    const correct = activity.items.filter(
      (item) => answer.placements[item.id] === item.correctCategoryId,
    ).length;
    const ratio = correct / activity.items.length;
    const correctness =
      ratio === 1
        ? "correct"
        : ratio >= 0.6
          ? "partially_correct"
          : "needs_revision";
    return {
      summary:
        ratio === 1
          ? "Every example is in its best-supported category."
          : `You placed ${correct} of ${activity.items.length} examples in the best-supported category.`,
      strengths: [
        answer.justification.trim()
          ? "You added a written explanation for one of your decisions."
          : "You completed a classification for each example.",
      ],
      nextStep:
        ratio === 1
          ? "Check the answer notes and compare their evidence language with your explanation."
          : "Review the revealed notes, then revise the examples where another variable or a controlled comparison matters.",
      correctness,
      groundedIn: activity.items.map((item) => item.explanation),
    };
  }

  if (activity.type === "rank" && answer.type === "rank") {
    const exact = answer.order.every(
      (id, index) => activity.canonicalOrder[index] === id,
    );
    const adjacentPairs = answer.order.slice(0, -1).filter((id, index) => {
      const currentCanonical = activity.canonicalOrder.indexOf(id);
      const nextCanonical = activity.canonicalOrder.indexOf(
        answer.order[index + 1],
      );
      return currentCanonical < nextCanonical;
    }).length;
    const ratio = adjacentPairs / Math.max(1, answer.order.length - 1);
    const correctness = exact
      ? "correct"
      : ratio >= 0.6
        ? "partially_correct"
        : "needs_revision";
    return {
      summary: exact
        ? "Your order matches the teacher-approved reference order."
        : "Your order has some of the same credibility relationships as the reference order.",
      strengths: [
        answer.justification.trim()
          ? "You supported a ranking decision with a written reason."
          : "You produced a complete order.",
      ],
      nextStep: exact
        ? "Compare your reason with the source rationales."
        : "Revisit expertise, direct evidence, transparency, recency, and purpose before revising.",
      correctness,
      groundedIn: [
        activity.criterion,
        ...activity.items.map((item) => item.rationale),
      ],
    };
  }

  if (activity.type === "compare" && answer.type === "compare") {
    const expected = activity.preferredAnswer;
    const choiceMatches =
      expected === "either_with_reason" ||
      !expected ||
      answer.choice === expected;
    const hasReason = answer.justification.trim().length >= 20;
    const correctness =
      choiceMatches && hasReason
        ? "correct"
        : choiceMatches || hasReason
          ? "partially_correct"
          : "needs_revision";
    return {
      summary: choiceMatches
        ? "Your selection fits the teacher-approved comparison."
        : "Your selection differs from the teacher-approved comparison.",
      strengths: [
        hasReason
          ? "You defended your choice with a specific written reason."
          : "You made a clear selection between the two items.",
      ],
      nextStep: hasReason
        ? "Compare your reason with the revealed criteria and explanation."
        : "Revise by naming a specific feature and connecting it to one comparison criterion.",
      correctness,
      groundedIn: [...activity.criteria, activity.answerExplanation],
    };
  }

  if (activity.type === "diagnose" && answer.type === "diagnose") {
    const labelMatches = activity.errorLabels?.[0] === answer.label;
    const hasDiagnosis = answer.diagnosis.trim().length >= 20;
    const correctness =
      labelMatches && hasDiagnosis
        ? "correct"
        : labelMatches || hasDiagnosis
          ? "partially_correct"
          : "needs_revision";
    return {
      summary: labelMatches
        ? "You identified the intended reasoning error."
        : "Your response is recorded; compare it with the intended diagnosis.",
      strengths: [
        hasDiagnosis
          ? "You described the mistake in your own words."
          : "You inspected the worked explanation and selected an error type.",
      ],
      nextStep:
        correctness === "correct"
          ? "Read the explanation and check that your correction includes why the mistake matters."
          : "Use the revealed diagnosis to revise both what is wrong and why it changes the conclusion.",
      correctness,
      groundedIn: [activity.expectedDiagnosis, activity.explanation],
    };
  }

  throw new Error("The submitted answer does not match this activity type.");
}

export function structureSignature(activity: Activity): string {
  const common = { id: activity.id, type: activity.type };
  switch (activity.type) {
    case "sort":
      return JSON.stringify({
        ...common,
        categoryIds: activity.categories.map((category) => category.id),
        items: activity.items.map((item) => ({
          id: item.id,
          category: item.correctCategoryId,
        })),
      });
    case "rank":
      return JSON.stringify({
        ...common,
        itemIds: activity.items.map((item) => item.id),
        canonicalOrder: activity.canonicalOrder,
        allowAlternateOrder: activity.allowAlternateOrder,
      });
    case "compare":
      return JSON.stringify({
        ...common,
        preferredAnswer: activity.preferredAnswer,
      });
    case "diagnose":
      return JSON.stringify({
        ...common,
        errorLabelCount: activity.errorLabels?.length ?? 0,
      });
  }
}
