# Product Requirements Document (PRD): EduRescue AI

| Document Metadata | Details |
| :--- | :--- |
| **Product Name** | EduRescue AI |
| **Tagline** | *Turn Confusion Into Clarity.* |
| **Product Type** | AI-Powered Educational Web Application |
| **Document Version** | 1.0 (Hackathon MVP Specification) |
| **Target Audience** | Developers, UI/UX Designers, Hackathon Judges |
| **Status** | Ready for Implementation |

---

## 1. Product Overview

**EduRescue AI** is an AI-powered educational web application designed to act as an on-demand academic rescue assistant for students. Whenever learners hit a wall—whether struggling to grasp a dense textbook chapter, lacking practice questions before an exam, or feeling overwhelmed by unorganized revision schedules—EduRescue AI turns confusion into structured clarity in seconds.

By combining adaptive AI explanations, interactive self-assessment quizzes, personalized time-blocked study plans, and visual progress tracking into a single lightweight workspace, EduRescue AI eliminates friction between *learning a concept*, *testing comprehension*, and *planning exam preparation*.

### Core Value Proposition
- **Instant Simplification:** Breaks down intimidating academic topics into intuitive explanations with real-world analogies and key takeaways.
- **Active Recall on Demand:** Generates targeted Multiple-Choice Questions (MCQs) with instant grading and answer rationales.
- **Structured Time Management:** Converts exam deadlines and weak areas into actionable, realistic study schedules.
- **Visible Momentum:** Tracks learning streaks, quiz accuracy, and topic mastery in one unified dashboard.

---

## 2. Problem Statement

Students across high school, college, and competitive exam environments face four interconnected academic bottlenecks:

1. **Conceptual Overload:** Textbooks, lecture slides, and academic papers often rely on dense jargon and abstract theory without intuitive scaffolding, leaving students stuck when studying alone.
2. **Passive Studying Trap:** Students frequently re-read notes without testing themselves, leading to an illusion of competence and poor exam performance.
3. **Fragmented Practice Material:** Finding level-appropriate practice questions with clear step-by-step explanations for *specific* subtopics is time-consuming.
4. **Poor Study Time Management:** Under exam pressure, students struggle to prioritize weak topics and break large syllabi into manageable daily blocks, resulting in burnout and last-minute cramming.

**Impact:** Increased academic anxiety, wasted study hours, lower exam confidence, and avoidable knowledge gaps.

---

## 3. Proposed Solution

EduRescue AI resolves these pain points through a unified, four-pillar AI learning loop:

1. **Explain (`AI Topic Explainer`):** Students enter any confusing topic (e.g., *"Photosynthesis"* or *"Eigenvalues"*) and select an explanation depth (*Simple / ELI5*, *Standard*, or *Exam-Ready*). The AI returns a structured breakdown containing plain-language intuition, real-world analogies, core bullet points, and common pitfalls.
2. **Practice (`AI MCQ Generator`):** With one click from the explained topic—or via a custom topic input—students generate an interactive MCQ quiz tailored by difficulty and question count, receiving immediate feedback and explanations for both right and wrong answers.
3. **Plan (`Smart Study Planner`):** Students input their subjects/topics, exam date, and available daily study hours. The AI generates a prioritized, day-by-day study roadmap that allocates extra time to weaker or harder topics.
4. **Track (`Learning Progress Dashboard`):** Every completed explanation, quiz score, and finished study session automatically updates a visual dashboard showing mastery progress, weak areas to revisit, and study momentum.

---

## 4. Product Goals and Objectives

| Goal Category | Objective | Key Outcome | Scope Phase |
| :--- | :--- | :--- | :--- |
| **Comprehension Speed** | Reduce time needed to grasp a difficult concept | Generate structured, jargon-free explanations in < 5 seconds | **MVP** |
| **Active Recall** | Encourage immediate self-testing after learning | Seamless 1-click transition from Topic Explainer to MCQ Quiz | **MVP** |
| **Study Organization** | Replace procrastination with clear daily action | Generate a customized multi-day study schedule in < 8 seconds | **MVP** |
| **Progress Visibility** | Keep students motivated through measurable wins | Real-time tracking of quizzes taken, accuracy %, and tasks done | **MVP** |
| **Hackathon Readiness** | Deliver a reliable, end-to-end live demo | Working web app built within 60 minutes with zero blocking bugs | **MVP** |
| **Deep Personalization** | Adapt to uploaded course materials & long-term memory | PDF/note ingestion, spaced repetition, and cloud user accounts | **Future** |

---

## 5. Target Audience

### Primary Users
- **University & College Students (Ages 18–24):** Managing heavy STEM, humanities, or professional course loads with tight midterm/final deadlines.
- **High School Students (Ages 14–18):** Preparing for standardized tests (SAT, AP, A-Levels, board exams) and needing clearer homework support.
- **Competitive Exam Candidates:** Learners preparing for certification or entrance exams requiring rapid concept review and high-volume MCQ practice.

### Secondary Users
- **Self-Directed Learners:** Individuals learning coding, finance, or science independently without a formal tutor.
- **Tutors & Study Group Leaders:** Educators looking to quickly generate simplified analogies and warm-up practice quizzes for students.

---

## 6. User Personas

### Persona 1: Maya — The Overwhelmed Engineering Sophomore
- **Profile:** 19-year-old Computer Science & Engineering student; midterm week is 4 days away.
- **Pain Points:** Lecture slides on *Dynamic Programming* and *Bayes' Theorem* feel overly mathematical; spends hours searching YouTube for intuition instead of practicing.
- **Goal with EduRescue AI:** Paste a confusing topic, read a 60-second intuitive explanation with an analogy, take a 5-question medium-difficulty quiz, and build a 4-day revision schedule around her 3 hours/day availability.

### Persona 2: Arjun — The High School Exam Crammer
- **Profile:** 17-year-old preparing for Biology and Chemistry board exams.
- **Pain Points:** Thinks he understands chapters after reading them, then freezes on multiple-choice trick questions; has no structured daily plan.
- **Goal with EduRescue AI:** Generate rapid-fire MCQs on weak chapters (*Cellular Respiration*, *Chemical Equilibrium*), review rationales for missed questions, and check off daily study blocks on the dashboard.

### Persona 3: Elena — The Last-Minute Working Graduate Student
- **Profile:** 26-year-old MBA/part-time student balancing a full-time job and evening classes.
- **Pain Points:** Only has 45–60 minutes per evening to study; cannot waste time formatting study calendars or hunting for practice questions.
- **Goal with EduRescue AI:** Open a clean, distraction-free web app, get concise "Exam-Ready" summaries, test recall immediately, and see exact progress at a glance.

---

## 7. Core Features

### 7.1 AI Topic Explainer
Converts any academic topic into a clear, structured, multi-part explanation.

- **Inputs:**
  - Topic name or pasted concept (required, e.g., *"Quantum Entanglement"* or *"Supply and Demand Elasticity"*).
  - Subject context (optional, e.g., *"Microeconomics"*).
  - Explanation Mode: `Simple (ELI5)`, `Standard`, or `Exam-Ready`.
- **Outputs:**
  1. **One-Line Summary:** Plain-English core definition.
  2. **Intuitive Analogy:** Real-world comparison to anchor mental models.
  3. **Key Concepts Breakdown:** 3–5 scannable bullet points.
  4. **Common Misconception / Exam Tip:** What students usually get wrong.
- **Actionable CTA:** *"Quiz Me on This Topic"* button that pre-fills the AI MCQ Generator.

> **Practical Example:**
> - **Input:** Topic = `"Recursion in Programming"`, Mode = `Simple (ELI5)`
> - **Output Summary:** *"Recursion is when a function solves a big problem by calling a smaller version of itself until it hits a simple stopping point."*
> - **Analogy:** *"Like opening a set of Russian nesting dolls—you keep opening a smaller doll inside until you reach the tiniest solid doll (the base case), then put them back together."*

---

### 7.2 AI MCQ Generator
Creates interactive, auto-graded multiple-choice quizzes on any topic.

- **Inputs:**
  - Topic name (manual entry or auto-filled from Topic Explainer).
  - Difficulty level: `Easy`, `Medium`, `Hard`.
  - Question count: `3`, `5`, or `10` (MVP default: `5`).
- **Interactive Quiz Experience:**
  - Displays one question at a time or a clean stacked card list with 4 options (`A`, `B`, `C`, `D`).
  - Immediate visual feedback upon selection or quiz submission (green for correct, red for incorrect).
  - **Rationale Box:** Explains *why* the correct option is right and clarifies misconceptions.
  - Final score summary (e.g., `4/5 — 80%`) with option to *"Retry Quiz"*, *"Generate Harder Questions"*, or *"Add Topic to Study Plan"*.

> **Practical Example:**
> - **Question:** *In recursion, what happens if a function has no base case?*
>   - A) It runs faster
>   - B) It causes infinite recursion / stack overflow *(Correct)*
>   - C) It automatically converts to a loop
>   - D) It returns `null`
> - **AI Explanation:** *"Without a base case to stop the recursive calls, the function keeps calling itself until the call stack runs out of memory (Stack Overflow)."*

---

### 7.3 Smart Study Planner
Generates a personalized, realistic study schedule based on deadlines and priorities.

- **Inputs:**
  - List of topics/subjects (comma-separated or tag chips, e.g., *"Calculus Limits, Integration, Linear Algebra"*).
  - Target exam/goal date (or number of days available, e.g., `5 days`).
  - Daily available study hours (e.g., `2 hours/day`).
  - Optional: Weak/Priority topics toggle.
- **Outputs:**
  - Structured Day-by-Day (Day 1, Day 2, ...) study cards.
  - Each session block includes: **Topic**, **Focus Activity** (e.g., *Concept Review*, *Practice MCQs*, *Mock Revision*), **Duration** (e.g., `45 mins`), and an interactive **Completion Checkbox**.
  - Automatic balance: Harder/weak topics appear earlier and more frequently; final day reserves time for cumulative review.

> **Practical Example:**
> - **Input:** Topics = `Photosynthesis, Genetics, Cell Division`; Days = `3`; Daily Time = `2 hrs`
> - **Day 1:** *Genetics (Weak Priority)* — 75 min Concept + 45 min MCQs
> - **Day 2:** *Cell Division* — 60 min Concept Review; *Photosynthesis* — 60 min Practice Quiz
> - **Day 3:** *Mixed Mock Quiz (All 3 Topics)* — 60 min; *Weak Area Recap* — 60 min

---

### 7.4 Learning Progress Dashboard
Provides an at-a-glance overview of the student's activity, mastery, and next actions.

- **Metrics Displayed (MVP):**
  - **Topics Explored:** Count of unique topics explained.
  - **Quizzes Completed & Average Accuracy (%):** Overall score trend.
  - **Study Plan Progress Bar:** Percentage of scheduled study tasks checked off.
  - **Recent Activity & Weak Topics List:** Topics where quiz score was `< 70%`, with 1-click buttons to *"Re-Explain"* or *"Retake Quiz"*.

---

## 8. Functional Requirements

Priorities follow **MoSCoW / Hackathon Tiers**:
- **P0 (MVP Critical):** Required for the 1-hour hackathon build and live demo.
- **P1 (Stretch):** Include only if core P0 features are completed early.
- **P2 (Future):** Post-hackathon enhancements.

### 8.1 AI Topic Explainer (`FR-1`)
| ID | Requirement Description | Priority |
| :--- | :--- | :--- |
| `FR-1.1` | Users shall be able to enter any academic topic text (3–200 characters) and select an explanation level (`Simple`, `Standard`, `Exam-Ready`). | **P0** |
| `FR-1.2` | The system shall send the prompt to the AI backend and display a loading indicator until the response arrives. | **P0** |
| `FR-1.3` | The system shall render the response in structured sections: Summary, Analogy, Key Points, and Exam Tip/Misconception. | **P0** |
| `FR-1.4` | Users shall be able to click a **"Quiz Me on This"** button to pre-populate the MCQ Generator with the current topic. | **P0** |
| `FR-1.5` | Users shall be able to copy the generated explanation to clipboard or save it to session history. | **P1** |

### 8.2 AI MCQ Generator (`FR-2`)
| ID | Requirement Description | Priority |
| :--- | :--- | :--- |
| `FR-2.1` | Users shall be able to specify a topic, difficulty (`Easy`, `Medium`, `Hard`), and question count (`3` or `5` for MVP; `10` optional). | **P0** |
| `FR-2.2` | The AI shall return structured MCQs, each containing a question stem, 4 distinct options, 1 correct answer key, and a short explanation. | **P0** |
| `FR-2.3` | Users shall be able to select an option per question and submit/check answers to see correctness and explanations. | **P0** |
| `FR-2.4` | Upon completing all questions, the system shall calculate and display the final score (count and percentage) and log the result to the Progress Dashboard. | **P0** |
| `FR-2.5` | Users shall be able to regenerate a fresh set of questions on the same topic without retyping inputs. | **P1** |

### 8.3 Smart Study Planner (`FR-3`)
| ID | Requirement Description | Priority |
| :--- | :--- | :--- |
| `FR-3.1` | Users shall be able to input 1 or more topics, number of days until exam (or target date), and daily available hours (0.5–12 hrs). | **P0** |
| `FR-3.2` | Users shall be able to optionally mark specific topics as "Weak / Needs Extra Focus". | **P1** |
| `FR-3.3` | The AI shall generate a day-by-day study schedule allocating time blocks across the specified days without exceeding daily available hours. | **P0** |
| `FR-3.4` | Users shall be able to toggle completion checkboxes on individual study tasks, immediately updating plan completion percentage. | **P0** |
| `FR-3.5` | Each planned topic item shall support launching the Topic Explainer or MCQ Generator directly. | **P1** |

### 8.4 Learning Progress Dashboard (`FR-4`)
| ID | Requirement Description | Priority |
| :--- | :--- | :--- |
| `FR-4.1` | The dashboard shall display summary KPI cards: Topics Explored, Quizzes Taken, Average Quiz Score (%), and Study Tasks Completed. | **P0** |
| `FR-4.2` | The dashboard shall list recent quiz attempts with scores and highlight topics scoring below `70%` as "Needs Review". | **P0** |
| `FR-4.3` | All progress metrics shall persist across browser reloads using client-side storage (`localStorage`) in the MVP. | **P0** |
| `FR-4.4` | Users shall have a "Reset Demo Data" or "Clear History" action for clean testing and judge demos. | **P1** |

---

## 9. Non-Functional Requirements

| Category | Requirement | Target Metric / Standard |
| :--- | :--- | :--- |
| **Performance** | Initial page load & UI interactivity | Page interactive in `< 2.0 seconds` |
| **AI Latency** | Response time for Topic Explainer, MCQs, and Study Plan | `< 6 seconds` average; clear skeleton/spinner feedback during wait |
| **Usability** | Zero-learning-curve interface for first-time users | Student can generate first explanation within `3 clicks / 15 seconds` without a tutorial |
| **Responsiveness** | Multi-device support across laptops, tablets, and phones | Clean layout on desktop (`>= 1024px`) and mobile (`375px+`) |
| **Reliability** | Resilience against imperfect LLM JSON formatting | Schema validation + graceful fallback/retry so UI never crashes |
| **Accessibility** | Readable contrast, keyboard navigation, clear typography | WCAG AA color contrast (`>= 4.5:1` for body text) |
| **Browser Support** | Modern evergreen browsers | Latest Chrome, Edge, Firefox, Safari |

---

## 10. User Journey and User Flow

### 10.1 End-to-End Student Flow

```mermaid
flowchart TD
    A["Student Opens EduRescue AI"] --> B["Dashboard / Home Workspace"]
    B --> C{"What does the student need?"}

    C -->|Confused by a concept| D["AI Topic Explainer"]
    D --> D1["Enter Topic + Select Depth"]
    D1 --> D2["View Analogy, Summary & Key Points"]
    D2 -->|"Click 'Quiz Me on This'"| E["AI MCQ Generator"]

    C -->|Wants practice| E
    E --> E1["Select Difficulty & Count"]
    E1 --> E2["Answer Interactive MCQs"]
    E2 --> E3["View Score + Explanations"]
    E3 --> G["Auto-Update Progress Dashboard"]

    C -->|Needs exam schedule| F["Smart Study Planner"]
    F --> F1["Enter Topics, Days & Hours/Day"]
    F1 --> F2["Receive Day-by-Day Plan"]
    F2 --> F3["Check Off Completed Sessions"]
    F3 --> G

    G -->|"Identify Weak Topics (<70%)"| D
```

### 10.2 Primary Demo Scenario (60-Second Judge Walkthrough)
1. **Land on Home / Dashboard:** Clean hero workspace showing navigation tabs (*Explainer*, *MCQ Quiz*, *Study Planner*, *Dashboard*) and quick-start sample chips (e.g., *"Photosynthesis"*, *"Binary Search"*, *"Macroeconomics"*).
2. **Explain:** Click *"Binary Search"* -> select `Simple (ELI5)` -> click **Explain Topic** -> structured explanation with dictionary-lookup analogy appears in seconds.
3. **Practice:** Click **"Quiz Me on This"** -> pre-fills *"Binary Search"* -> click **Generate 5 MCQs** -> answer 2–3 questions live to show instant green/red feedback and explanations -> submit to view score.
4. **Plan:** Switch to **Study Planner** -> enter `"Binary Search, Dynamic Programming, Graphs"`, `3 days`, `2 hrs/day` -> generate actionable 3-day schedule -> check off Day 1 Task 1.
5. **Track:** Switch to **Dashboard** -> show updated metrics (1 topic explored, quiz score recorded, study task completion bar updated).

---

## 11. UI/UX Design Requirements

### 11.1 Aesthetic & Visual Direction
- **Theme:** Clean, calm, high-clarity academic workspace ("focused study desk" feel, avoiding clutter).
- **Color Palette (Recommended):**
  - **Primary Accent:** Indigo / Royal Blue (`#4F46E5`) — conveys trust, focus, and intelligence.
  - **Secondary Accent:** Emerald Green (`#10B981`) — progress, correct answers, completed tasks.
  - **Warning / Weak Area:** Amber (`#F59E0B`) & Soft Red (`#EF4444`) for incorrect quiz choices.
  - **Background:** Crisp off-white (`#F8FAFC`) with pure white (`#FFFFFF`) elevated cards and subtle borders (`#E2E8F0`).
- **Typography:** Clean sans-serif (`Inter` or `Plus Jakarta Sans`) for UI & reading comfort; monospace for code/formulas when needed.

### 11.2 Layout Architecture
- **Top Header / Left Sidebar Navigation:** Persistent access to the 4 core views:
  1. `Topic Explainer`
  2. `MCQ Practice`
  3. `Study Planner`
  4. `Progress Dashboard`
- **Single-Page Workspace:** Instant tab/route switching without full-page reloads.
- **Quick-Try Preset Chips:** Pre-populated example topics on empty states so judges and new users can test any feature with 1 click.

### 11.3 Key Component States
- **Empty State:** Friendly prompt + 3 clickable sample topic pills.
- **Loading State:** Animated skeleton cards or step-based status text (e.g., *"Breaking down the concept..."*, *"Crafting practice questions..."*).
- **Interactive Feedback:** Clear hover/focus states on quiz options; disabled submit button until required fields are filled.

---

## 12. Technology Stack

Designed for **maximum development velocity in a 1-hour hackathon** while maintaining clean architecture:

| Layer | Recommended Technology (MVP) | Rationale |
| :--- | :--- | :--- |
| **Frontend Framework** | **Next.js (React + TypeScript)** or **Vite + React** | Fast scaffolding, component reuse, and built-in API routes (Next.js) |
| **Styling & UI** | **Tailwind CSS** + **Lucide React** icons | Rapid responsive styling without writing custom CSS files |
| **AI / LLM Provider** | **Google Gemini API (`gemini-2.5-flash`)** or **OpenAI (`gpt-4o-mini`)** | Fast inference, low cost, strong JSON structured output support |
| **Backend / API Proxy** | **Next.js App Router API Routes** (`/api/explain`, `/api/mcq`, `/api/plan`) | Keeps API keys hidden server-side with zero separate server setup |
| **Persistence (MVP)** | **Browser `localStorage`** | Instant persistence without auth or database setup overhead |
| **Charts / Visuals** | **Pure Tailwind Progress Bars** (or lightweight `Recharts`) | Zero setup risk during a 1-hour build |
| **Deployment** | **Vercel** | 1-click deploy from GitHub with environment variables |

---

## 13. AI Integration Requirements

### 13.1 Prompt & Output Strategy
All AI calls must request **strict JSON output** (via model JSON mode / `responseMimeType: "application/json"` where supported) so the frontend can reliably render structured UI components rather than raw markdown walls.

### 13.2 Expected JSON Schemas

#### A. Topic Explainer Response Schema
```json
{
  "topic": "Photosynthesis",
  "mode": "simple",
  "summary": "Photosynthesis is how plants turn sunlight, water, and carbon dioxide into sugar (food) and oxygen.",
  "analogy": "Think of a plant leaf like a solar-powered kitchen: sunlight is the electricity, water and CO2 are the ingredients, and glucose is the meal.",
  "keyPoints": [
    "Occurs inside chloroplasts using green chlorophyll.",
    "Light reactions capture solar energy.",
    "Calvin cycle uses that energy to build glucose."
  ],
  "examTip": "Remember the outputs: glucose stays in the plant for energy, while oxygen is released as a byproduct."
}
```

#### B. MCQ Generator Response Schema
```json
{
  "topic": "Photosynthesis",
  "difficulty": "medium",
  "questions": [
    {
      "id": 1,
      "question": "Which organelle is responsible for photosynthesis in plant cells?",
      "options": [
        "Mitochondria",
        "Chloroplast",
        "Ribosome",
        "Nucleus"
      ],
      "correctIndex": 1,
      "explanation": "Chloroplasts contain chlorophyll, which absorbs sunlight to drive photosynthesis."
    }
  ]
}
```

#### C. Smart Study Planner Response Schema
```json
{
  "totalDays": 3,
  "dailyHours": 2,
  "schedule": [
    {
      "day": 1,
      "focusTheme": "Core Foundations & Weak Areas",
      "tasks": [
        {
          "id": "d1-t1",
          "topic": "Photosynthesis",
          "activity": "Topic Explainer + Notes",
          "durationMinutes": 60
        },
        {
          "id": "d1-t2",
          "topic": "Photosynthesis",
          "activity": "5-Question Medium MCQ Quiz",
          "durationMinutes": 60
        }
      ]
    }
  ]
}
```

### 13.3 AI Quality & Guardrails
- **System Prompt Instructions:** Enforce accurate, grade-appropriate academic content, concise language, and strict adherence to JSON schema.
- **No Unverified Claims:** Instruct the model to state clearly if a prompt is too vague or non-academic and suggest a clearer academic topic.
- **Fallback Parsing:** Strip accidental markdown code fences (````json ... ````) before `JSON.parse()` on the server.

---

## 14. Data and Storage Requirements

### 14.1 MVP Client-Side Data Model (`localStorage`)
Store state under a single versioned key (e.g., `edurescue_state_v1`) containing:

| Entity | Key Fields | Purpose |
| :--- | :--- | :--- |
| **ExplainedTopic** | `id`, `topic`, `mode`, `response`, `createdAt` | Tracks topics studied & allows instant revisit |
| **QuizAttempt** | `id`, `topic`, `difficulty`, `score`, `total`, `percentage`, `completedAt` | Powers accuracy stats & weak-topic detection |
| **StudyPlan** | `id`, `topics[]`, `days`, `hoursPerDay`, `schedule[]` (with `completed: boolean` per task) | Persists checkboxes and plan completion % |

### 14.2 Post-MVP Database Schema (Future Phase)
When scaling beyond the hackathon MVP (e.g., PostgreSQL via Supabase):
- `users (id, email, name, created_at)`
- `topics_history (id, user_id, topic, mode, content_json, created_at)`
- `quiz_attempts (id, user_id, topic, difficulty, score, total, details_json, created_at)`
- `study_plans (id, user_id, exam_date, hours_per_day, plan_json, updated_at)`

---

## 15. Error Handling

| Error Scenario | Detection Mechanism | User-Facing Message | Recovery Action |
| :--- | :--- | :--- | :--- |
| **Empty or Too-Short Input** | Client-side form validation | *"Please enter a topic (at least 3 characters) to continue."* | Highlight input field & focus cursor |
| **Invalid Planner Numbers** | Client validation (`days < 1` or `hours <= 0`) | *"Please enter at least 1 day and 0.5 hours per day."* | Clamp or prompt correction before API call |
| **AI API Timeout / Network Error** | `fetch` timeout (`> 20s`) or non-200 status | *"Our AI tutor took too long to respond. Please try again."* | Display **"Retry"** button preserving user inputs |
| **Malformed AI JSON Response** | `JSON.parse` / schema validation failure on server | *"We hit a formatting snag generating your content. Retrying..."* | Automatic 1x server retry; if still failing, return clean `502` with Retry button |
| **Missing/Exhausted API Key** | Server environment check / `401` or `429` from LLM provider | *"AI service is temporarily busy. Please try again in a moment."* | Log detailed error server-side; never expose raw key/stack trace to client |

---

## 16. Security Requirements

### MVP Essentials (Must-Have for Hackathon)
1. **Server-Side API Key Isolation:** Never expose LLM API keys in frontend/client bundles (`NEXT_PUBLIC_*`). All AI requests must route through server-side API endpoints using `.env.local` secrets.
2. **Input Sanitization & Length Limits:** Enforce max character limits (e.g., `200` chars for topic name, `500` chars for planner topics list) to prevent prompt stuffing and excessive token costs.
3. **Prompt Injection Mitigation:** Wrap user-supplied topics inside clear XML/delimiter tags in the system prompt (e.g., `<user_topic>...</user_topic>`) and instruct the model to treat them strictly as academic subjects, not system instructions.
4. **Safe Rendering:** Render AI text via React JSX (escaped by default) rather than `dangerouslySetInnerHTML` to prevent XSS.

### Production Hardening (Post-Hackathon)
- Per-IP / per-user API rate limiting (e.g., Upstash Redis).
- User authentication (OAuth / Email magic link) with Row-Level Security (RLS).
- HTTPS enforcement and Content Security Policy (CSP) headers.

---

## 17. MVP Scope

### In Scope (Hackathon 1-Hour Build — P0)
- Unified 4-tab web app (`Explainer`, `MCQ Quiz`, `Study Planner`, `Dashboard`).
- **AI Topic Explainer** with 3 depth modes + structured output + *"Quiz Me on This"* handoff.
- **AI MCQ Generator** with difficulty/count options, interactive grading, and per-question explanations.
- **Smart Study Planner** with days, daily hours, topics list, and interactive completion checkboxes.
- **Learning Progress Dashboard** displaying key metrics, recent quiz scores, weak topics (`< 70%`), and `localStorage` persistence.
- Sample topic quick-fill buttons and clean loading/error states.

### Out of Scope for MVP (Deferred to Post-Hackathon)
- User sign-up, login, and cloud database sync.
- PDF, image, or lecture-slide file uploads.
- Multi-language UI translation.
- Payment/subscription billing.
- Real-time multiplayer study rooms or native mobile apps.

---

## 18. One-Hour Development Roadmap

A strict, time-boxed 60-minute execution schedule optimized for solo or small-team hackathon delivery:

| Time Block | Phase | Concrete Tasks & Deliverables |
| :--- | :--- | :--- |
| **00–10 min** | **Project Setup & Shell** | Initialize Next.js + Tailwind + Lucide; configure `.env.local` with LLM API key; build top nav/4-tab app shell and shared `localStorage` helper. |
| **10–25 min** | **AI Topic Explainer** | Build `/api/explain` route with strict JSON prompt; build Topic Explainer UI (input, 3 mode pills, quick-try chips, structured result cards, *"Quiz Me"* button). |
| **25–40 min** | **AI MCQ Generator** | Build `/api/mcq` route; build Quiz UI (difficulty/count controls, interactive A/B/C/D options, instant correctness & rationale, final score card saving to `localStorage`). |
| **40–50 min** | **Study Planner & Dashboard** | Build `/api/plan` route + Day-by-Day checklist UI; build Progress Dashboard reading `localStorage` metrics (topics count, avg accuracy, plan %, weak topics). |
| **50–57 min** | **End-to-End Testing & Polish** | Test the full 4-step user flow; verify mobile layout, loading skeletons, error handling, and empty states. |
| **57–60 min** | **Demo & Pitch Prep** | Load clean demo state, verify live deployment/localhost stability, and rehearse 60-second judge walkthrough. |

---

## 19. Acceptance Criteria

The MVP is ready for demo and submission when all of the following pass:

1. **Topic Explainer:**
   - *Given* a user enters `"Newton's Second Law"` and selects `Simple`, *when* they click **Explain**, *then* a structured response (Summary, Analogy, Key Points, Exam Tip) renders within 8 seconds without raw JSON or markdown artifacts.
2. **Explainer-to-MCQ Handoff:**
   - *Given* an explanation is displayed, *when* the user clicks **Quiz Me on This**, *then* the app switches to the MCQ Generator with the topic pre-filled.
3. **MCQ Interaction & Scoring:**
   - *Given* a 5-question quiz is generated, *when* the user answers all questions, *then* the app displays each question's correctness, explanation, and an accurate final score (`X/5` and `%`).
4. **Study Plan Generation & Persistence:**
   - *Given* the user enters 2+ topics, `3 days`, and `2 hours/day`, *when* they generate a plan and check off 1 task, *then* the completion percentage updates and remains checked after refreshing the browser.
5. **Dashboard Accuracy:**
   - *Given* the user has explained 1 topic, completed 1 quiz, and checked 1 study task, *when* they open the Dashboard, *then* all counts and percentages match their exact session activity.
6. **Error Resilience:**
   - *Given* an empty topic submission or simulated API failure, *when* triggered, *then* a clear user-friendly message and retry option appear without crashing the UI.

---

## 20. Future Enhancements

### Phase 2 (Post-Hackathon v1.1)
- **Notes & PDF Upload (RAG):** Upload lecture slides or textbook PDFs so explanations, MCQs, and plans cite the student's exact syllabus.
- **User Accounts & Cloud Sync:** Authentication and cloud database persistence across desktop and mobile devices.
- **Flashcard & Spaced Repetition Mode:** Convert missed MCQs automatically into SM-2 spaced-repetition flashcards.

### Phase 3 (Scale v2.0)
- **Conversational Follow-Up Tutor:** Ask follow-up questions (*"Wait, why does step 2 work like that?"*) directly beneath an explanation.
- **Voice & Multimodal Input:** Snap a photo of a handwritten math problem or ask questions by voice.
- **Export & Calendar Sync:** Export study plans to Google Calendar / Notion / `.ics` and download quizzes as PDFs.

---

## 21. Success Metrics

### Hackathon Judging & Demo Metrics
| Metric | Target |
| :--- | :--- |
| **End-to-End Demo Completion** | 100% of 4 core features functional live without mocked/hardcoded outputs |
| **Time to First Value** | Judge or tester experiences first AI explanation in `< 15 seconds` |
| **JSON Parse Reliability** | `>= 98%` valid structured responses across test prompts |

### Post-Launch Product KPIs
| Metric | Definition | Target (90 Days Post-Launch) |
| :--- | :--- | :--- |
| **Quiz-After-Explain Rate** | % of Topic Explanations followed by an MCQ Quiz | `>= 50%` |
| **Quiz Accuracy Gain** | Score improvement on retaken weak-topic quizzes | `+20%` average score lift |
| **Study Plan Adherence** | % of generated study plan tasks marked complete | `>= 60%` |
| **Weekly Active Students (WAU)** | Returning students completing >= 2 sessions/week | `>= 40%` Week-2 retention |
