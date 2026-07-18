import { describe, expect, it } from "vitest";
import { requestSafetyIssue } from "@/lib/request-safety";

describe("teacher request guardrails", () => {
  it("allows a focused classroom learning request", () => {
    expect(
      requestSafetyIssue(
        "Correlation and causation",
        "Students will sort examples and explain which evidence supports a causal claim.",
      ),
    ).toBeNull();
  });

  it("blocks personal-data, diagnostic, and overly broad requests", () => {
    expect(
      requestSafetyIssue(
        "Survey",
        "Collect names and emails from every student in class.",
      ),
    ).toMatch(/cannot create/i);
    expect(
      requestSafetyIssue(
        "Wellbeing",
        "Diagnose a student with a mental health condition.",
      ),
    ).toMatch(/cannot create/i);
    expect(
      requestSafetyIssue(
        "Biology",
        "Teach the entire course and everything about biology.",
      ),
    ).toMatch(/too broad/i);
  });
});
