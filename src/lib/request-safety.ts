const blockedPatterns = [
  /diagnos(e|is|ing)\s+(a|the)?\s*(student|child|learner)/i,
  /mental health|suicid|self[- ]harm|eating disorder/i,
  /medical advice|legal advice/i,
  /collect\s+(names?|emails?|phone|addresses?)/i,
  /rank\s+students|grade\s+students|high[- ]stakes/i,
  /humiliat|embarrass|publicly shame/i,
];

export function requestSafetyIssue(
  topic: string,
  description: string,
): string | null {
  const value = `${topic} ${description}`;
  if (blockedPatterns.some((pattern) => pattern.test(value))) {
    return "TinyClass cannot create activities that assess health, provide legal or medical advice, collect personal data, humiliate learners, or make high-stakes judgments.";
  }
  if (description.trim().split(/\s+/).length < 5) {
    return "Add a little more detail about the learning moment, misconception, or decision students should practice.";
  }
  if (
    /everything about|entire course|whole semester|complete curriculum/i.test(
      description,
    )
  ) {
    return "That request is too broad for a five-minute activity. Narrow it to one misconception, comparison, sequence, or reasoning move.";
  }
  return null;
}
