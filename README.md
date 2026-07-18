# TinyClass

TinyClass turns one teaching idea into a five-minute interactive activity. A teacher describes a specific learning moment, reviews a structured draft, edits visible wording, previews the student interaction, and shares a link. Students complete the activity without an account, receive concise feedback, and may revise once.

This repository is an OpenAI Build Week one-shot experiment. The initial product was generated from one comprehensive repository specification and one Codex implementation goal. The specification, including the product decisions and verification contract, lives in `AGENTS.md`.

## Why TinyClass

Teachers make small instructional activities constantly, but typical education software either limits them to fixed templates or asks them to become software builders. TinyClass tests a different thesis: teachers should be able to create many small, purpose-built microtools for exact classroom moments.

The initial audience is a middle-school or high-school teacher preparing a short activity for an upcoming lesson. TinyClass is intentionally not an LMS. It has no accounts, classrooms, rosters, grades, analytics, payment, or saved student submissions.

## Supported activities

TinyClass supports exactly four fixed interaction renderers:

- **Sort:** place examples into two to four categories using drag and drop or visible category movement buttons.
- **Rank:** order items against a criterion using accessible move-up and move-down controls.
- **Compare:** inspect two items, choose one, and defend the decision using teacher-defined criteria.
- **Diagnose:** inspect flawed work, identify the mistake, and explain why it matters.

Model output never creates React components, HTML, or executable code. GPT-5.6 Luna produces activity data. TinyClass validates the data and renders it through the four trusted components above.

## Core flow

1. Choose a grade band, enter a topic, describe one learning moment, and choose an activity type or automatic selection.
2. Generate one structured activity with GPT-5.6 Luna, or open a deterministic built-in sample.
3. Review the objective, time, notes, answer-key content, and safety notes.
4. Edit titles, instructions, labels, items, criteria, and visible explanations directly.
5. Switch to the real student preview.
6. Optionally regenerate wording while preserving IDs, item relationships, answer order, and answer-key structure.
7. Copy a compressed student link.
8. A student completes the activity, gets criteria-grounded feedback, and can revise once.

## Architecture

- **Next.js App Router and TypeScript:** server-rendered route shells with isolated client components for the editor and student interactions.
- **Zod runtime validation:** a discriminated `Activity` union plus cross-field checks for category references, item IDs, and canonical rank orders. Model output, API payloads, samples, edited drafts at sharing time, and decoded links pass through these schemas.
- **Server-side OpenAI Responses API:** route handlers lazily create the OpenAI client, keeping keys and calls server-side.
- **Fixed interaction engine:** `StudentActivity` selects one of four trusted renderers. Sample, generated, edited, previewed, and shared activities use this same path.
- **Deterministic scoring:** sort and rank correctness is ordinary TypeScript. Compare and diagnose have a deterministic criteria-based fallback; generated open-ended activities may request one semantic-feedback call.
- **No database:** a validated activity is JSON-serialized, compressed with `lz-string`, and stored in the URL fragment. Browsers do not send fragments to the server.

## Local setup

Requirements:

- Node.js 20.9 or newer
- npm

Install and run:

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment variables

```bash
OPENAI_API_KEY=your_server_side_key
OPENAI_MODEL=gpt-5.6-luna
```

`OPENAI_API_KEY` is optional for sample mode and required for live generation, wording regeneration, and semantic feedback on generated open-ended activities. Missing configuration produces a visible recoverable error and preserves the teacher prompt or draft.

`OPENAI_MODEL` defaults to the exact required model ID, `gpt-5.6-luna`, when omitted. TinyClass does not use the generic GPT-5.6 alias or other GPT-5.6 variants.

## GPT-5.6 Luna integration

Generation uses one structured Responses API call. The system prompt limits the model to age-appropriate classroom drafts, forbids executable code and unsupported research claims, and reinforces teacher review. The result is parsed against `activitySchema` using the OpenAI Zod structured-output helper, then validated again before the route returns it.

One additional model call is used only for:

- wording regeneration, with a server-side structural signature check that rejects changed IDs, membership, order, or answer relationships;
- semantic feedback for generated compare or diagnose responses.

If semantic feedback fails, the student still receives visibly disclosed, criteria-based fallback feedback. Sort and rank never require a feedback model call.

## Sample mode

Sample mode requires no API key and includes:

1. Grade 10 correlation versus causation sort.
2. Grade 9 source credibility rank.
3. Grade 11 comparison of two evidence paragraphs.
4. Grade 8 diagnosis of a flawed scientific explanation.

The interface labels loaded samples as built-in deterministic content, not live GPT output. Samples exercise the real teacher editor, student preview, sharing, scoring, answer reveal, revision, and completion states.

## Share links and limitations

TinyClass validates the current activity, compresses it, and creates a URL like:

```text
/student#activity=<compressed-payload>
```

The student route decodes and validates the payload in the browser. Invalid, malformed, missing, and oversized payloads render an accessible error state instead of crashing. The fragment is not sent in the HTTP request, and no activity or student response is persisted.

TinyClass caps compressed payloads at 7,500 characters for practical browser and sharing compatibility. If an edited activity exceeds the cap, the local draft remains available and the teacher receives a message asking them to shorten it. There is no server fallback because adding a database solely for sharing is outside scope.

## Accessibility

- Semantic headings, fieldsets, legends, labels, lists, and live regions.
- Visible high-contrast keyboard focus rings.
- Sort movement buttons in addition to pointer drag and drop.
- Move-up and move-down rank controls with descriptive accessible names.
- Correctness is communicated with words and explanations, not color alone.
- Responsive single-column fallbacks below 768 pixels.
- Motion is limited to state feedback and disabled under `prefers-reduced-motion`.
- Light and dark token sets respect system preference and maintain the same visual hierarchy.

## Trust, safety, and limitations

TinyClass displays: **Review before sharing. TinyClass generates a draft activity; the teacher remains in control.**

The teacher remains responsible for factual accuracy, age appropriateness, curriculum alignment, accommodations, and classroom context. Request guardrails reject common attempts to collect personal data, make high-stakes judgments, humiliate learners, or create medical, legal, or mental-health assessments. These guardrails reduce risk but do not replace teacher review.

TinyClass does not browse the web in its default flow. Generated content should not be treated as researched or cited material. It does not grade or diagnose students. It stores no response after the page closes and cannot recover a lost draft.

## Failure handling

The UI preserves teacher input and explains:

- empty or underspecified prompts;
- unsupported, unsafe, or overly broad requests;
- missing OpenAI configuration;
- model and network failures;
- malformed structured activity or feedback output;
- invalid and oversized share payloads;
- failed semantic feedback with deterministic fallback;
- missing clipboard, encoder, or other browser capabilities.

## Testing

```bash
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
```

The automated suite covers all schemas and samples, invalid answer-key references, the revision-number constraint, share round trips, invalid and oversized payloads, deterministic feedback for all four activity types, wording-structure signatures, and request guardrails.

## Judge testing guide

1. Run without `.env.local` and open each sample from the home page.
2. In teacher mode, change a title, instruction, item, category label, and visible explanation.
3. Switch to student preview and complete the activity using keyboard controls.
4. Submit an imperfect answer, inspect the answer reveal, choose **Revise once**, submit again, and confirm completion.
5. Copy a student link, open it in a private tab, and confirm the edited activity loads directly.
6. Try an empty prompt, a broad request such as “teach the entire biology course,” and live generation without an API key.
7. Add a valid key and test automatic type selection, generation, wording regeneration, and generated compare or diagnose feedback.
8. Open `/student#activity=broken` to inspect the invalid-link state.
9. Repeat at a narrow viewport and with keyboard-only navigation and reduced motion enabled.

## Deployment

TinyClass is a standard Next.js application and can be deployed to Vercel:

```bash
npm run build
npx vercel
```

Set `OPENAI_API_KEY` and `OPENAI_MODEL=gpt-5.6-luna` as server-side project environment variables. Do not expose the key with a `NEXT_PUBLIC_` prefix. Any Next.js-compatible Node hosting platform can run `npm run build` followed by `npm start`.

## Build Week and Codex

The human builder specified the product thesis, target teacher, golden path, four activity types, structured data contract, GPT responsibilities, sample requirements, visual direction, trust and safety boundaries, technical scope, exclusions, verification requirements, and completion-report format in `AGENTS.md`.

During OpenAI Build Week, Codex translated that comprehensive contract into the application architecture, schemas, model routes, deterministic samples, four student interactions, teacher editor, compressed sharing, accessibility behavior, test suite, visual system, and documentation. Codex also executed formatter, lint, type, test, production-build, and browser-verification workflows and iterated on any observed failures. This README does not claim that later fixes never occurred; the repository history and final completion report are the accurate record.
