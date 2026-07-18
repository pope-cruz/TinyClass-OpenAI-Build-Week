# TinyClass — One-Shot Build Specification

## Experiment

This repository is an OpenAI Build Week experiment.

The goal is to test how much of a complete, coherent, trustworthy education product Codex can build from one detailed repository specification and one implementation goal.

Treat this file as the authoritative product, design, engineering, scope, safety, and verification contract.

Do not stop after planning, scaffolding, or implementing only a landing page. Continue until the specified vertical slice is implemented, tested, documented, and runnable.

Make routine implementation decisions independently. Only stop early for a genuine external blocker that cannot be resolved from the repository or environment.

## Product

Build a polished web application called **TinyClass**.

TinyClass lets a teacher describe a short learning activity in plain language and receive a functioning interactive student microtool.

The teacher does not generate code. GPT-5.6 produces validated structured activity data, and TinyClass renders it through fixed, trustworthy interaction components.

## Product statement

> Turn one teaching idea into a five-minute interactive activity.

## Product thesis

Teachers create small instructional activities every day, but most education software forces them into fixed templates or requires technical skills.

TinyClass should make it possible for a teacher to create a useful, student-ready microtool for one exact learning moment without becoming a software developer.

The long-term vision is a world where teachers create many small, purpose-built tools rather than waiting for one large platform to support every classroom need.

## Target user

The initial user is a middle-school or high-school teacher who needs a short activity for an upcoming lesson.

They may know the misconception, discussion goal, or skill they want students to practice, but not have time to design and build an interactive tool.

## Core promise

A teacher writes one short prompt such as:

> My Grade 10 students keep confusing correlation and causation. Make a five-minute activity where they sort examples and explain one choice.

TinyClass generates a complete activity the teacher can preview and share.

## Golden path

Implement this complete workflow:

1. The teacher enters:
   - grade level;
   - topic;
   - a plain-language description of the learning activity they want.
2. The teacher chooses one of four supported activity types or lets TinyClass choose:
   - sort;
   - rank;
   - compare;
   - diagnose.
3. GPT-5.6 converts the teacher request into validated structured activity data.
4. TinyClass renders the activity as a functioning student interaction.
5. The teacher switches between teacher preview and student preview.
6. The teacher can edit visible activity text directly.
7. The teacher can regenerate wording without changing the activity structure.
8. The teacher creates a shareable student link.
9. A student opens the link and completes the activity.
10. The student receives concise feedback based on the teacher-approved answer key and criteria.
11. The student may revise once.

The entire flow must work without authentication, payment, classrooms, rosters, or a database.

## Supported activity types

Support exactly four activity types.

### 1. Sort

Students place examples into two to four categories.

Examples:

- correlation vs causation;
- primary vs secondary sources;
- renewable vs nonrenewable resources;
- complete sentence vs fragment.

Required behavior:

- drag-and-drop or accessible button-based movement;
- visible category labels;
- submit action;
- answer reveal;
- explanation prompt;
- concise feedback.

### 2. Rank

Students order items according to a stated criterion and explain one decision.

Examples:

- rank sources from most to least credible;
- order historical events chronologically;
- rank solutions by environmental impact;
- order steps in a process.

Required behavior:

- reorderable items;
- accessible move-up and move-down controls;
- submit action;
- comparison with the answer key or acceptable criteria;
- short written justification;
- concise feedback.

### 3. Compare

Students compare two items and defend a choice or explain a difference.

Examples:

- compare two interpretations of a text;
- choose which graph better supports a claim;
- compare two experimental designs;
- decide which paragraph has stronger evidence.

Required behavior:

- two clearly presented items;
- one or more teacher-defined comparison criteria;
- student selection or written response;
- concise feedback grounded in the criteria.

### 4. Diagnose

Students inspect a worked answer, explanation, argument, or process and identify the mistake.

Examples:

- find the reasoning error in a statistics explanation;
- identify the bug in a short algorithm;
- diagnose the weak evidence in an essay paragraph;
- find the incorrect step in a math solution.

Required behavior:

- present the flawed work clearly;
- allow the student to select or describe the error;
- reveal the intended diagnosis;
- explain why the mistake matters;
- allow one revision.

## Required structured data

Use runtime-validated structures equivalent to the following.

```ts
type ActivityType = "sort" | "rank" | "compare" | "diagnose";

type GradeBand =
  | "elementary"
  | "middle_school"
  | "high_school"
  | "college_intro";

type LearningObjective = {
  statement: string;
  successCriteria: string[];
};

type BaseActivity = {
  id: string;
  type: ActivityType;
  title: string;
  gradeBand: GradeBand;
  topic: string;
  objective: LearningObjective;
  estimatedMinutes: number;
  instructions: string;
  responsePrompt?: string;
  teacherNotes: string[];
  safetyNotes: string[];
};

type SortItem = {
  id: string;
  text: string;
  correctCategoryId: string;
  explanation: string;
};

type SortActivity = BaseActivity & {
  type: "sort";
  categories: { id: string; label: string; description?: string }[];
  items: SortItem[];
};

type RankItem = {
  id: string;
  text: string;
  rationale: string;
};

type RankActivity = BaseActivity & {
  type: "rank";
  criterion: string;
  items: RankItem[];
  canonicalOrder: string[];
  allowAlternateOrder: boolean;
  alternateOrderCriteria?: string[];
};

type CompareActivity = BaseActivity & {
  type: "compare";
  left: { title: string; body: string };
  right: { title: string; body: string };
  criteria: string[];
  preferredAnswer?: "left" | "right" | "either_with_reason";
  answerExplanation: string;
};

type DiagnoseActivity = BaseActivity & {
  type: "diagnose";
  scenario: string;
  flawedWork: string;
  errorLabels?: string[];
  expectedDiagnosis: string;
  explanation: string;
};

type Activity =
  | SortActivity
  | RankActivity
  | CompareActivity
  | DiagnoseActivity;

type StudentAttempt = {
  activityId: string;
  answer: unknown;
  justification?: string;
  submittedAt: string;
  revisionNumber: 0 | 1;
};

type Feedback = {
  summary: string;
  strengths: string[];
  nextStep: string;
  correctness: "correct" | "partially_correct" | "needs_revision";
  groundedIn: string[];
};
```

Use a runtime validation library such as Zod.

Never render unvalidated model output.

## GPT-5.6 responsibilities

Use GPT-5.6 Luna for all application model calls.

The exact OpenAI API model ID is:

`gpt-5.6-luna`

Do not use the generic `gpt-5.6` alias, GPT-5.6 Sol, or GPT-5.6 Terra.

GPT-5.6 should:

- interpret the teacher's learning goal;
- select the best supported activity type when the teacher chooses automatic;
- generate age-appropriate content;
- produce a complete validated activity;
- create plausible distractors and examples;
- create a clear answer key;
- generate concise student feedback from the teacher-approved criteria;
- regenerate wording while preserving the activity structure when requested.

GPT-5.6 must not:

- generate executable code for the activity;
- create unsupported factual claims;
- require external research for the default flow;
- expose hidden reasoning;
- assign grades;
- diagnose students;
- create unsafe, discriminatory, or humiliating classroom content;
- replace the teacher's judgment.

Use one structured model call for activity generation.

Use one additional model call only when:

- the teacher requests wording regeneration; or
- the student submits an open-ended response requiring semantic feedback.

For deterministic interactions, calculate correctness in ordinary code whenever possible.

Keep all API keys and model calls server-side.

## Teacher controls

The teacher must be able to:

- choose grade band;
- enter topic;
- describe the activity in plain language;
- choose an activity type or automatic selection;
- preview the activity as a teacher;
- preview the activity as a student;
- edit the title, instructions, items, labels, and visible explanations;
- regenerate wording without changing structure;
- copy a shareable student link;
- return to editing after previewing.

Do not build a full visual form editor. Use lightweight inline editing or compact edit controls.

## Student experience

The student link should open directly into the activity.

The student should:

- understand what to do within ten seconds;
- complete the activity without signing in;
- receive immediate feedback;
- be allowed one revision;
- see a clear completion state.

Do not collect names, emails, analytics, or persistent student data.

## Sharing without a database

Implement shareable activities without a database.

Preferred approach:

- serialize the validated activity into a compact encoded payload;
- store it in the URL fragment or query string when safe;
- optionally compress the payload;
- decode and validate it on the student page.

If payload length becomes unreasonable, implement a local-only fallback and clearly document the limitation.

Do not add a database solely for sharing.

## Sample mode

Include deterministic built-in sample activities so judges can experience the complete product without an API key or model call.

Include at least four samples:

1. Grade 10 correlation vs causation sort.
2. Grade 9 source credibility rank.
3. Grade 11 compare two evidence paragraphs.
4. Grade 8 diagnose a flawed scientific explanation.

The sample activities must exercise the real renderers and student interactions.

Do not present sample data as live GPT output.

## Visual direction

Create a calm, playful, teacher-friendly interface that still feels precise and modern.

The product should feel like a small creative tool rather than an LMS or corporate dashboard.

Use:

- warm off-white or deep charcoal surfaces;
- one cheerful but restrained accent color;
- excellent typography;
- large readable activity content;
- playful micro-interactions;
- generous spacing;
- rounded but not childish controls;
- subtle paper, notebook, or classroom cues;
- strong keyboard focus states;
- clear teacher and student modes.

Avoid:

- generic purple AI gradients;
- glassmorphism;
- dense dashboards;
- sidebars full of settings;
- oversized illustrations;
- childish clip art;
- fake classroom analytics;
- excessive cards;
- confetti on every interaction.

The main visual transformation should be obvious:

> teacher prompt → functioning activity

## Page structure

Keep the product compact.

### 1. Create state

Display:

**tinyclass**

> turn one teaching idea into a five-minute activity

Inputs:

- grade band;
- topic;
- activity description;
- activity type or automatic;
- generate action;
- sample prompt chips.

### 2. Generation state

Show restrained progress labels such as:

- understanding the learning goal
- choosing an interaction
- writing examples
- checking the answer key
- preparing student preview

Do not display hidden chain-of-thought or fake agent reasoning.

### 3. Teacher preview state

Show:

- activity title;
- objective;
- estimated time;
- teacher notes;
- editable visible content;
- teacher/student preview toggle;
- regenerate wording action;
- create student link action.

### 4. Student preview state

Render the actual interactive activity.

### 5. Completion state

Show concise feedback, revision opportunity, and completion.

## Trust and safety

TinyClass should communicate that generated activities require teacher review before classroom use.

The teacher remains responsible for:

- factual accuracy;
- age appropriateness;
- alignment with curriculum;
- accommodations;
- classroom context.

The product must avoid generating:

- discriminatory content;
- humiliating student scenarios;
- high-stakes grading decisions;
- medical, legal, or mental-health assessment activities;
- personal-data collection;
- unsupported claims presented as fact.

Include a visible note:

> Review before sharing. TinyClass generates a draft activity; the teacher remains in control.

## Failure states

Handle and visibly explain:

- empty prompt;
- unsupported or overly broad requests;
- missing environment variables;
- model failure;
- malformed structured output;
- invalid share payload;
- activity payload too large to share;
- feedback-generation failure;
- unsupported browser behavior.

A failure must not crash the page or destroy the teacher's input.

## Accessibility

Implement:

- semantic HTML;
- keyboard navigation;
- visible focus states;
- properly associated labels;
- accessible drag-and-drop alternatives;
- sufficient contrast;
- reduced-motion support;
- accessible error messaging;
- responsive behavior.

Do not rely on color alone for correctness or category membership.

## Technical scope

Read the model ID from a server-side environment variable:

`OPENAI_MODEL=gpt-5.6-luna`

Default to `gpt-5.6-luna` when the variable is absent.

Build with:

- Next.js;
- TypeScript;
- server-side GPT-5.6 calls;
- runtime schema validation;
- clean component architecture;
- responsive styling;
- automated tests for core logic and schemas.

If the repository is empty, scaffold the complete application.

Preserve usable existing configuration if present.

No authentication or persistence is required.

## Explicit exclusions

Do not build:

- arbitrary code generation;
- a general website builder;
- authentication;
- teacher accounts;
- classrooms or rosters;
- student profiles;
- gradebooks;
- analytics;
- long-term submission storage;
- LMS integration;
- billing;
- a marketplace;
- collaborative editing;
- more than the four supported activity types;
- generated React components from model output;
- unrestricted HTML rendering from model output;
- external web research in the default flow.

Do not add excluded functionality even when it appears useful.

## README

Create a complete README containing:

- what TinyClass does;
- the problem it addresses;
- the teacher microtool thesis;
- the OpenAI Build Week one-shot experiment;
- the target audience;
- supported activity types;
- the core flow;
- local setup;
- environment variables;
- GPT-5.6 integration;
- structured-output and validation design;
- sample mode;
- share-link implementation;
- accessibility decisions;
- trust and safety limitations;
- testing instructions;
- deployment instructions;
- judge testing instructions;
- how Codex accelerated implementation;
- which decisions were specified by the human builder;
- what was built during OpenAI Build Week.

State accurately that the initial product was generated from one comprehensive repository specification and one Codex implementation goal.

Do not claim that no later fixes occurred unless that remains true.

## Verification

Do not treat the product as complete until verification is finished.

Run the available:

- formatter;
- linter;
- TypeScript checks;
- automated tests;
- production build.

Test in a real browser:

- each of the four sample activities;
- teacher creation flow;
- activity-type automatic selection;
- teacher preview;
- student preview;
- direct editing;
- wording regeneration when configured;
- share-link generation and reopening;
- student submission;
- feedback;
- one revision;
- responsive fallback;
- keyboard navigation;
- browser-console output.

Test failure states for:

- empty prompt;
- invalid structured output;
- missing model configuration;
- model failure;
- invalid share payload;
- oversized share payload;
- failed feedback generation.

Review the final diff for:

- exposed secrets;
- unrelated changes;
- dead code;
- unsafe rendering;
- unsupported claims;
- excluded features;
- sample behavior presented as live functionality.

## Completion report

After implementation, report:

1. What was built.
2. The architecture.
3. Important implementation decisions.
4. Files created or changed.
5. Commands executed.
6. Tests and checks that passed.
7. Browser flows verified.
8. Failures or limitations encountered.
9. Anything that remains unverified.
10. Exact local and deployed testing instructions.
11. Whether the application satisfies this specification.

Do not claim that something passed unless it was actually executed and observed.

## Final priority

Prioritize, in order:

1. complete teacher-to-student flow;
2. reliable sample mode;
3. validated structured output;
4. excellent activity interactions;
5. clear teacher control;
6. visual coherence;
7. accessibility;
8. failure handling;
9. extensibility.

One coherent, verified product is more important than additional features.
