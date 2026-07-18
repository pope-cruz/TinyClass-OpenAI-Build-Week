import { activitySchema, type Activity } from "@/lib/schemas";

const rawSamples = [
  {
    id: "sample-correlation-sort",
    type: "sort",
    title: "Connected or caused?",
    gradeBand: "high_school",
    topic: "Correlation and causation",
    objective: {
      statement:
        "Distinguish evidence of correlation from evidence of causation.",
      successCriteria: [
        "Classify each claim using the evidence given.",
        "Explain why one association does or does not establish cause.",
      ],
    },
    estimatedMinutes: 5,
    instructions:
      "Place each example under Correlation only or Evidence of causation. Then explain one choice.",
    responsePrompt:
      "Choose one example. What evidence makes your category fit?",
    teacherNotes: [
      "Ask students what alternative explanations could produce each association.",
      "The randomized trial is simplified for a five-minute conceptual check.",
    ],
    safetyNotes: [
      "Review the examples for fit with your statistics curriculum.",
    ],
    categories: [
      {
        id: "correlation",
        label: "Correlation only",
        description:
          "The variables move together, but the evidence does not isolate a cause.",
      },
      {
        id: "causation",
        label: "Evidence of causation",
        description:
          "The design controls plausible alternatives well enough to support a causal claim.",
      },
    ],
    items: [
      {
        id: "ice-cream",
        text: "On hotter days, both ice-cream sales and sunburn reports increase.",
        correctCategoryId: "correlation",
        explanation:
          "Temperature is a plausible third variable affecting both outcomes.",
      },
      {
        id: "study-time",
        text: "Students who report more study time tend to earn higher test scores.",
        correctCategoryId: "correlation",
        explanation:
          "Prior knowledge, support, and motivation could influence both variables.",
      },
      {
        id: "plant-light",
        text: "Identical seedlings were randomly assigned to two light levels; the brighter group grew taller.",
        correctCategoryId: "causation",
        explanation:
          "Random assignment and controlled conditions isolate light level as the changed factor.",
      },
      {
        id: "music",
        text: "Cities with more music venues also have more public transit stops.",
        correctCategoryId: "correlation",
        explanation: "City size could cause both counts to rise.",
      },
      {
        id: "fertilizer",
        text: "Matched plots were randomly given fertilizer or water only; fertilized plots produced more tomatoes.",
        correctCategoryId: "causation",
        explanation:
          "A randomized comparison supports attributing the difference to the fertilizer.",
      },
      {
        id: "reading",
        text: "Teens who read more novels also use larger vocabularies in essays.",
        correctCategoryId: "correlation",
        explanation:
          "The association alone cannot rule out other influences such as prior language experience.",
      },
    ],
  },
  {
    id: "sample-source-rank",
    type: "rank",
    title: "Which source earns your trust?",
    gradeBand: "high_school",
    topic: "Source credibility",
    objective: {
      statement:
        "Rank sources by how well they support a factual school research claim.",
      successCriteria: [
        "Consider expertise, evidence, recency, and purpose.",
        "Justify one placement with a specific credibility signal.",
      ],
    },
    estimatedMinutes: 5,
    instructions:
      "Order the sources from most to least credible for a report on local air quality. Explain one placement.",
    responsePrompt: "Why does one source belong above or below another?",
    teacherNotes: [
      "Discuss how a source can be useful even when it is not the strongest factual authority.",
    ],
    safetyNotes: [
      "These fictional source descriptions are for credibility practice, not research evidence.",
    ],
    criterion:
      "Most to least credible for a current factual claim about local air quality",
    items: [
      {
        id: "agency-report",
        text: "A current environmental agency report with methods, monitoring locations, and downloadable data",
        rationale:
          "It is current, method-transparent, and based on direct measurements.",
      },
      {
        id: "university-review",
        text: "A recent university research-center review that cites multiple local monitoring studies",
        rationale:
          "It synthesizes relevant evidence and identifies its sources.",
      },
      {
        id: "news-interview",
        text: "A reputable newspaper interview with an atmospheric scientist, published two years ago",
        rationale:
          "It includes relevant expertise but provides less direct methodological detail.",
      },
      {
        id: "company-post",
        text: "A filter company blog post claiming the city has dangerous air, with no linked data",
        rationale:
          "The commercial purpose and missing evidence weaken the claim.",
      },
      {
        id: "anonymous-video",
        text: "An anonymous short video saying the air looks cleaner this year",
        rationale:
          "The author, method, and supporting evidence cannot be checked.",
      },
    ],
    canonicalOrder: [
      "agency-report",
      "university-review",
      "news-interview",
      "company-post",
      "anonymous-video",
    ],
    allowAlternateOrder: true,
    alternateOrderCriteria: [
      "The agency report and university review may switch if the student explains direct data versus synthesis.",
    ],
  },
  {
    id: "sample-evidence-compare",
    type: "compare",
    title: "Which paragraph makes the stronger case?",
    gradeBand: "high_school",
    topic: "Using evidence in argument writing",
    objective: {
      statement:
        "Compare how effectively two paragraphs use evidence to support a claim.",
      successCriteria: [
        "Identify evidence that is relevant and specific.",
        "Explain how the writer connects evidence to the claim.",
      ],
    },
    estimatedMinutes: 5,
    instructions:
      "Read both paragraphs. Choose the stronger use of evidence and defend your choice using the criteria.",
    responsePrompt:
      "What specific feature makes your chosen paragraph stronger?",
    teacherNotes: [
      "The task focuses on reasoning with evidence, not on whether school gardens are always feasible.",
    ],
    safetyNotes: [
      "Both paragraphs and figures are fictional classroom examples.",
    ],
    left: {
      title: "Paragraph A",
      body: "Our school should add a garden because gardens are good. Many students like being outside, and fresh vegetables are healthy. A garden would make the campus nicer for everyone.",
    },
    right: {
      title: "Paragraph B",
      body: "Our school should add a small garden because it can extend science learning. In last spring's pilot, two biology classes recorded plant growth each week and used the results in their data-analysis unit. The pilot shows how a garden can provide repeated, local observations tied to coursework.",
    },
    criteria: [
      "Specific, relevant evidence",
      "A clear link between the evidence and the claim",
    ],
    preferredAnswer: "right",
    answerExplanation:
      "Paragraph B is stronger because it gives a specific classroom example and explains how that evidence supports the learning claim. Paragraph A offers broad statements without showing the connection.",
  },
  {
    id: "sample-science-diagnose",
    type: "diagnose",
    title: "Find the flaw in the heat explanation",
    gradeBand: "middle_school",
    topic: "Heat transfer and temperature",
    objective: {
      statement: "Identify a reasoning error about thermal equilibrium.",
      successCriteria: [
        "Locate the incorrect claim.",
        "Explain the difference between temperature and how a material feels.",
      ],
    },
    estimatedMinutes: 5,
    instructions:
      "Inspect the explanation, identify its main error, and write a corrected diagnosis.",
    responsePrompt: "What is wrong, and what idea would correct it?",
    teacherNotes: [
      "If possible, connect the explanation to conductivity after students submit.",
    ],
    safetyNotes: [
      "Use room-temperature objects only if demonstrating this idea in class.",
    ],
    scenario:
      "A metal ruler and a wooden ruler have been in the same classroom overnight. The metal ruler feels colder.",
    flawedWork:
      "The metal ruler must have a lower temperature than the wooden ruler. Metal is naturally colder, so it keeps less heat even after both objects stay in the same room all night.",
    errorLabels: [
      "It confuses how quickly heat transfers with the objects' temperatures.",
      "It assumes wood cannot change temperature.",
      "It claims the room has no thermal energy.",
      "It says rulers cannot reach thermal equilibrium.",
    ],
    expectedDiagnosis:
      "The explanation confuses the sensation of rapid heat transfer with temperature. After enough time, both rulers are approximately at room temperature, but metal draws thermal energy from a hand faster and therefore feels colder.",
    explanation:
      "How cold an object feels depends partly on thermal conductivity. Feeling colder does not by itself prove a lower temperature.",
  },
] satisfies unknown[];

export const samples = rawSamples.map((sample) =>
  activitySchema.parse(sample),
) as Activity[];

export const samplesById = Object.fromEntries(
  samples.map((sample) => [sample.id, sample]),
) as Record<string, Activity>;
