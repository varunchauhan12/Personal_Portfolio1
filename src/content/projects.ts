import type { Project } from "./types";

/**
 * One typed source for every project: homepage cards, the project list, the
 * shared interview and each /work/<slug> case study.
 *
 * Project slugs and question ids appear in shareable links
 * (/work/<slug>, #interview/<slug>/<question-id>), so keep them stable.
 * Only reviewed, public facts belong here.
 */

const TYWIN_REPO = "https://github.com/varunchauhan12/tywin-ai";
const TYWIN_README = "https://github.com/varunchauhan12/tywin-ai#readme";
const TYWIN_RUN_REPORT =
  "https://github.com/varunchauhan12/tywin-ai/blob/main/runs/2026-12-22-stockroom-six-hour-night-shift/MORNING-BRIEF.md";
const TYWIN_RECOVERY =
  "https://github.com/varunchauhan12/tywin-ai/tree/main/runs/2026-12-23-stockroom-pr1-pull-the-plug-recovery";
const FIXPROOF_README = "https://github.com/varunchauhan12/fixproof-muse-hackathon#readme";
const VOLTIX_README = "https://github.com/KaranGupta2005/VOLTIX#readme";
const SENTINEL_LIVE = "https://cyber-attack-forecasting-sih-2026.vercel.app/";
const CLARNA_REPO = "https://github.com/varunchauhan12/Clarna";

export const projects: Project[] = [
  {
    slug: "tywin",
    name: "Tywin AI",
    aliases: ["tywin", "tywin ai", "night shift", "stockroom"],
    tone: "lime",
    summary:
      "Investigates failing pull requests, tests proposed repairs locally and leaves the decision to the developer.",
    category: "AI developer tool",
    visual: {
      label: "Recorded result · controlled demo",
      result: {
        label: "Six-hour Night Shift on a demo repository, 22 December 2026",
        figures: [
          { value: "6", label: "pull requests handled" },
          { value: "5", label: "validated local repairs" },
          { value: "55", label: "previously failing tests now pass" },
          { value: "0", label: "patches pushed or merged" },
        ],
        evidence: { label: "Read the run report", href: TYWIN_RUN_REPORT },
      },
      note: "A controlled demo with deliberately introduced regressions, not a production success rate. No patches were pushed or merged.",
    },
    problem:
      "When a pull request fails its tests, someone has to stop, find the cause and write the fix.",
    ownership: "solo",
    contribution: "I built Tywin myself, end to end.",
    screenshot: {
      src: "/projects/tywin-repair-review.png",
      width: 2000,
      height: 935,
      alt: "Tywin's Repair Review screen for demo pull request #5: 6 of 133 tests failing before the repair and 0 after, the same test inventory, the Reviewer's approval, and a verified diff that has not been applied.",
      caption:
        "Repair Review from the recorded demo. Look at the before and after counts (6 failing → 0, same test inventory) and the publication column: the patch is validated locally and merging stays manual.",
      source: { label: "From the Tywin README", href: TYWIN_README },
    },
    links: [
      { kind: "video", href: "https://www.youtube.com/watch?v=cMOSwzp-acA" },
      { kind: "report", href: TYWIN_RUN_REPORT },
      { kind: "repo", href: TYWIN_REPO },
    ],
    workflow: [
      {
        title: "Authorize exact revisions",
        detail:
          "You choose which pull requests a shift may work on. Each is authorized by its exact base and head commit.",
      },
      {
        title: "Run the original tests",
        detail:
          "Tywin runs the repository’s own tests in a macOS sandbox. If they already pass, the pull request is left alone.",
      },
      {
        title: "Investigate, repair, review",
        detail:
          "Three separate specialists run in order: an Investigator, a Repair Engineer and a Reviewer.",
      },
      {
        title: "Validate",
        detail:
          "The edits must stay inside approved paths, the Reviewer must approve, and the original tests must pass with the same test inventory.",
      },
      {
        title: "Leave it for a person",
        detail:
          "The validated patch stays unapplied on your machine. Applying it and merging are separate steps you take.",
      },
    ],
    decision: {
      kind: "decision",
      text: "The model’s proposal is never treated as proof. A repair only counts once the repository’s original tests pass on the patched copy with an unchanged test inventory.",
      evidence: { label: "See how validation works", href: TYWIN_README },
    },
    technologies: ["Node.js", "TypeScript", "SQLite", "Vitest", "macOS sandbox"],
    diagram: {
      label: "See the pull request workflow",
      figureLabel: "Tywin AI · pull request workflow",
      scrawl: "what happens to a red PR",
      steps: [
        {
          code: "01 · in",
          title: "Open PR",
          detail: "tests failing",
          note: "only revisions you authorized",
          tone: "input",
        },
        {
          code: "02 · queue",
          title: "Queue",
          detail: "SQLite job",
          note: "one job per repo + PR + base + head commit",
        },
        {
          code: "03 · checks",
          title: "Validate",
          detail: "original tests · same inventory",
          note: "investigate → repair → review, then re-run the tests",
        },
        {
          code: "04 · out",
          title: "Human review",
          detail: "unapplied patch",
          note: "you decide whether to apply and merge",
          tone: "review",
        },
      ],
      caption:
        "An authorized pull request with failing tests is queued, repaired by three specialists and re-tested, then waits as an unapplied patch for a person to review.",
    },
    interview: {
      openers: ["example-repair", "tests", "merge"],
      questions: [
        {
          id: "example-repair",
          aliases: ["show me a bug tywin fixed", "what bug did tywin fix", "bug it fixed", "example of a fix", "a fix tywin made", "search bug", "what did it repair"],
          artifact: {
            kind: "test-result",
            title: "PR #3 · product search regression",
            rows: [{ label: "Original test suite", before: "130 / 133 passing", after: "133 / 133 passing" }],
            note: "Controlled demo on a test repository. The patch was validated locally and not applied.",
            link: { label: "See PR #3 in the run report", href: TYWIN_RUN_REPORT },
          },
          topic: "Controlled demo",
          question: "Can you show me a bug Tywin fixed?",
          answer:
            "In a controlled demo on a test repository, product search lowercased the query but not the product name, SKU or supplier. Tywin’s validated local fix took that pull request from 130 of 133 tests passing to all 133.",
          evidence: { label: "See PR #3 in the run report", href: TYWIN_RUN_REPORT },
          followUps: ["tests", "results"],
        },
        {
          // Kept from the earlier site; it now matches the README's validation rules.
          id: "tests",
          aliases: ["how was it verified", "how did you verify it", "how did you test it", "how was the fix tested", "did it delete tests", "did it remove tests", "cheat the tests", "validation"],
          artifact: {
            kind: "steps",
            title: "What a repair must pass",
            steps: [
              { title: "Edits stay in approved paths", detail: "Checked before the Reviewer sees the diff" },
              { title: "Separate Reviewer approves", detail: "A different specialist from the one that wrote the fix" },
              { title: "Original suite passes", detail: "Same test inventory, re-run on the patched copy" },
              { title: "Still only evidence", detail: "A person decides whether to apply it" },
            ],
            link: { label: "Read the validation rules", href: TYWIN_README },
          },
          topic: "Validation",
          question: "How do you know the repair didn’t just remove failing tests?",
          answer:
            "A repair only counts if its edits stay inside the approved paths, a separate Reviewer approves it, and the original suite passes with the same set of tests. Even then it’s evidence for a person to review.",
          evidence: { label: "See how validation works", href: TYWIN_README },
          followUps: ["merge", "workflow"],
        },
        {
          id: "merge",
          aliases: ["can it merge", "does it merge code", "will it push to my repo", "does it commit", "permission to merge", "who approves the patch"],
          artifact: {
            kind: "steps",
            title: "Local patch, human approval",
            steps: [
              { title: "Validated patch on your machine", detail: "Unapplied; nothing is pushed" },
              { title: "You review it", detail: "Diff, test counts and the Reviewer's findings" },
              { title: "Approve & Commit, if you choose", detail: "You confirm in your own terminal" },
              { title: "You merge on GitHub", detail: "Tywin never merges" },
            ],
            link: { label: "Read the README", href: TYWIN_README },
          },
          topic: "Human review",
          question: "Can it merge my code?",
          answer:
            "No. Tywin leaves a validated, unapplied patch on your machine. Applying it to the pull request is a separate step you confirm, and merging is always yours to do on GitHub.",
          evidence: { label: "Read the README", href: TYWIN_README },
          followUps: ["scope"],
        },
        {
          id: "duplicate-jobs",
          aliases: ["duplicate jobs", "same pr twice", "deduplication", "sqlite queue"],
          artifact: {
            kind: "steps",
            title: "How a job is identified",
            steps: [
              { title: "Repository" },
              { title: "Pull request number" },
              { title: "Base commit" },
              { title: "Head commit", detail: "Same four values again → no new job" },
            ],
            link: { label: "Read the architecture notes", href: TYWIN_README },
          },
          topic: "SQLite",
          question: "What stops duplicate jobs?",
          answer:
            "The SQLite queue identifies a job by repository, pull request number and both commits, base and head. Seeing the exact same revision again doesn’t create another job.",
          evidence: { label: "Read the architecture notes", href: TYWIN_README },
          followUps: ["new-commit"],
        },
        {
          id: "new-commit",
          aliases: ["new commit", "push new code", "new push", "head commit changes"],
          topic: "Revisions",
          question: "What happens if someone pushes new code?",
          answer:
            "A changed head commit is a different revision. Tywin only works on revisions authorized by their exact commits, so approval for the old revision doesn’t cover the new one.",
          evidence: { label: "Read the architecture notes", href: TYWIN_README },
        },
        {
          id: "interrupted-runs",
          aliases: ["crash", "crashes", "interrupted", "killed", "recovery", "checkpoint", "pull the plug", "resume"],
          artifact: {
            kind: "steps",
            title: "Pull-the-plug recovery on PR #1",
            badge: "Separate recovery test · not the overnight run",
            steps: [
              { title: "Investigator finishes", detail: "Checkpoint saved: input, detect, investigate" },
              { title: "Worker killed with SIGKILL", detail: "Right after the checkpoint" },
              { title: "Same run resumes", detail: "Investigator not called again" },
              { title: "Repair Engineer, then Reviewer", detail: "14 failing tests → 0, same inventory" },
            ],
            link: { label: "See the recovery test", href: TYWIN_RECOVERY },
          },
          topic: "Checkpoints",
          question: "What happens if a run is interrupted?",
          answer:
            "In a separate recovery test, a worker was killed just after the investigation checkpoint. The same run resumed at repair and review instead of repeating the investigation, and the repair still validated.",
          evidence: { label: "See the recovery test", href: TYWIN_RECOVERY },
          followUps: ["uncertain-call"],
        },
        {
          id: "uncertain-call",
          aliases: ["stops during a model request", "model call interrupted", "billed twice", "charged twice"],
          topic: "Cost control",
          question: "What if the worker stops during a model request?",
          answer:
            "That request might already have been charged. Instead of sending it again automatically, Tywin marks the job as needing review.",
          evidence: { label: "Read about crash recovery", href: TYWIN_README },
        },
        {
          id: "results",
          aliases: ["what did the demo prove", "overnight results", "night shift results", "how many tests", "results"],
          artifact: {
            kind: "figures",
            title: "Six-hour Night Shift · 22 December 2026",
            figures: [
              { value: "6", label: "pull requests handled" },
              { value: "5", label: "validated local repairs" },
              { value: "55", label: "previously failing tests now pass" },
              { value: "0", label: "patches pushed or merged" },
            ],
            note: "Controlled demo with deliberately introduced regressions, not a production success rate.",
            link: { label: "Read the run report", href: TYWIN_RUN_REPORT },
          },
          topic: "Recorded run",
          question: "What did the overnight demo actually prove?",
          answer:
            "In a controlled six-PR exercise with five deliberately introduced regressions, Tywin validated local fixes for all five: 55 previously failing tests now pass. It left the healthy PR alone, the shift ran uninterrupted, and no patches were pushed or merged. It’s a demo result, not a production success rate.",
          evidence: { label: "See the run report", href: TYWIN_RUN_REPORT },
          followUps: ["healthy", "interrupted-runs"],
        },
        {
          id: "healthy",
          aliases: ["healthy pr", "sixth pr", "no ai needed", "skipped the model"],
          artifact: {
            kind: "test-result",
            title: "PR #6 · baseline already passing",
            rows: [{ label: "Original test suite", before: "135 / 135 passing", after: "No change needed" }],
            note: "No specialist ran, so no model request was made.",
            link: { label: "See the run report", href: TYWIN_RUN_REPORT },
          },
          topic: "Baseline tests",
          question: "Why didn’t the sixth PR need AI?",
          answer:
            "All 135 of its tests passed on the original code, so Tywin skipped the model entirely. Across the whole demo it used 15 of the 18 model requests allowed.",
          evidence: { label: "See the run report", href: TYWIN_RUN_REPORT },
        },
        {
          id: "scope",
          aliases: ["any codebase", "which languages", "what does it support", "limitations", "python support"],
          topic: "Limitations",
          question: "Can it work on any codebase?",
          answer:
            "No. The documented workflow supports Node.js projects using npm and Vitest, on macOS.",
          evidence: { label: "Read the README", href: TYWIN_README },
        },
        {
          id: "workflow",
          aliases: ["three roles", "investigator", "repair engineer", "reviewer", "how does it work", "architecture"],
          topic: "Workflow",
          question: "Why split the job into three roles?",
          answer:
            "One specialist investigates the failure, a second proposes an edit and a third reviews it. Each passes a structured handoff to the next, and the fix still has to pass the original tests.",
          evidence: { label: "Read the README", href: TYWIN_README },
          followUps: ["tests"],
        },
      ],
    },
  },
  {
    slug: "sentinel-forecast",
    name: "Sentinel Forecast",
    aliases: ["sentinel", "sentinel forecast", "sih", "smart india hackathon", "cybersecurity", "cyber security", "cyber attack", "attack forecasting", "network attack"],
    tone: "sky",
    summary:
      "A dashboard for reviewing which network hosts may need attention and the evidence behind each forecast.",
    category: "Security forecasting dashboard",
    recognition: "Smart India Hackathon 2026 · Winning team",
    visual: {
      label: "Conceptual diagram · not a product screenshot",
      lanes: [
        {
          steps: [
            { title: "Traffic windows", detail: "Each source host, short windows" },
            { title: "Forecast", detail: "Hosts ranked by forward risk" },
            { title: "Evidence", detail: "Named features behind each warning" },
            { title: "Analyst review", detail: "A person decides what needs attention" },
          ],
        },
      ],
      note: "A forecast is a ranked risk to review, not a confirmed incident.",
    },
    problem:
      "Security analysts need early warning about suspicious hosts, with evidence they can check rather than a bare score.",
    ownership: "team",
    contribution: "I worked on the frontend, backend and integration for our SIH team.",
    responsibilities: ["Frontend", "Backend", "Integration"],
    links: [
      { kind: "live", href: SENTINEL_LIVE },
      {
        kind: "repo",
        href: "https://github.com/varunchauhan12/Cyber-Attack-Forecasting-SIH-2026",
        hidden: "not-public",
      },
    ],
    workflow: [
      { title: "Capture", detail: "Network traffic comes in as a packet capture or flow file." },
      {
        title: "Named features",
        detail: "Flow, packet and host-relationship features are extracted and kept by name.",
      },
      {
        title: "Host windows",
        detail: "Each source host is looked at in short observation windows, using only past context.",
      },
      {
        title: "Forecast",
        detail: "Hosts are ranked by forward risk, with the attack stage they may be heading toward.",
      },
      {
        title: "Explain and record",
        detail:
          "Each warning shows its contributing features and is written to an audit record that can be checked offline.",
      },
    ],
    decision: {
      kind: "limitation",
      text: "A forecast is a ranked risk for an analyst to review, not a confirmed incident.",
      evidence: { label: "Open the live app", href: SENTINEL_LIVE },
    },
    technologies: [],
    interview: {
      openers: ["contribution", "analyst", "forecast"],
      questions: [
        {
          id: "contribution",
          aliases: ["what did you personally build on the sih project", "what did you build on sih", "your role", "your part", "what did you do", "which parts", "your contribution", "what did you work on"],
          artifact: { kind: "contribution", title: "My confirmed contribution" },
          topic: "My role",
          question: "Which parts did you work on?",
          answer:
            "I worked on the frontend and backend and on integrating them for our SIH team. The forecasting approach is the team’s project.",
          followUps: ["analyst"],
        },
        {
          id: "analyst",
          aliases: ["what does it show", "dashboard", "what does an analyst see", "demo", "live app"],
          artifact: {
            kind: "link",
            title: "The live dashboard",
            body: "The team’s deployed app: host risk in short time windows, with the evidence behind each warning.",
            link: { label: "Open the live app", href: SENTINEL_LIVE },
          },
          topic: "Product walkthrough",
          question: "What does an analyst see?",
          answer:
            "Risk for individual source hosts, observed in short time windows, with the network features and earlier windows behind each warning.",
          evidence: { label: "Open the live app", href: SENTINEL_LIVE },
          followUps: ["forecast", "audit"],
        },
        {
          id: "forecast",
          aliases: ["confirmed incident", "is it accurate", "false positive", "prediction"],
          topic: "Interpretation",
          question: "Is a forecast the same as a confirmed incident?",
          answer:
            "No. It describes a possible future risk. The interface gives the analyst supporting evidence to review instead of asking them to accept the prediction.",
          evidence: { label: "Open the live app", href: SENTINEL_LIVE },
        },
        {
          id: "audit",
          aliases: ["audit", "check a warning later", "tamper", "offline verification"],
          topic: "Audit record",
          question: "How can someone check a warning later?",
          answer:
            "The app describes a hash-chained audit record that can be verified offline. Editing one record breaks verification at that point.",
          evidence: { label: "Open the live app", href: SENTINEL_LIVE },
        },
      ],
    },
  },
  {
    slug: "course-platform",
    name: "Course Platform",
    aliases: ["course platform", "course", "courses", "lms", "learning platform", "learning management"],
    tone: "mint",
    summary:
      "Creators publish and sell courses. Learners sign in, open protected lessons and track their progress.",
    category: "Learning platform",
    visual: {
      label: "Journeys · conceptual diagram",
      lanes: [
        {
          title: "Creator",
          steps: [
            { title: "Organize lessons" },
            { title: "Publish a course" },
            { title: "Sell access" },
          ],
        },
        {
          title: "Learner",
          steps: [
            { title: "Sign in and pay" },
            { title: "Open protected lessons" },
            { title: "Track progress" },
          ],
        },
      ],
      note: "The walkthrough video shows the platform itself.",
    },
    problem: "Course creators need one place to publish, manage and sell what they teach.",
    ownership: "solo",
    contribution:
      "I handled the requirements, development, customization, deployment and handoff.",
    responsibilities: [
      "Authentication",
      "Course management",
      "Payments",
      "Lesson access",
      "Progress tracking",
      "Deployment and handoff",
    ],
    links: [
      { kind: "video", href: "https://www.loom.com/share/50ae97605f1840efb4152149ccea14e6" },
      {
        kind: "repo",
        href: "https://github.com/varunchauhan12/lms_course_platform",
        hidden: "not-public",
      },
    ],
    workflow: [
      { title: "Publish", detail: "A creator organizes lessons into courses and publishes them." },
      { title: "Sell", detail: "Learners pay for access to a course." },
      { title: "Protect", detail: "Signed-in learners can open only the lessons they have access to." },
      { title: "Track", detail: "Learners see their progress through each course." },
    ],
    technologies: [],
    interview: {
      openers: ["what-i-built", "creators", "learners"],
      questions: [
        {
          id: "what-i-built",
          aliases: ["what did you build yourself", "what did you build", "your role", "what did you do", "responsibilities"],
          artifact: { kind: "contribution", title: "What I handled" },
          topic: "My role",
          question: "What did you build yourself?",
          answer:
            "I handled the requirements, development, customization, deployment and handoff. That covered authentication, course management, payments, lesson access and progress tracking.",
          followUps: ["demo", "delivery"],
        },
        {
          id: "creators",
          aliases: ["creator", "instructor", "teacher", "sell courses", "publish courses"],
          artifact: {
            kind: "steps",
            title: "Creator journey",
            steps: [{ title: "Organize lessons" }, { title: "Publish a course" }, { title: "Sell access" }],
          },
          topic: "Creator tools",
          question: "What can a course creator do?",
          answer: "Organize lessons into courses, publish them and sell access to learners.",
          followUps: ["learners"],
        },
        {
          id: "learners",
          aliases: ["learner", "student", "sign in", "progress tracking", "protected lessons"],
          artifact: {
            kind: "steps",
            title: "Learner journey",
            steps: [{ title: "Sign in and pay" }, { title: "Open protected lessons" }, { title: "Track progress" }],
          },
          topic: "Learner experience",
          question: "What can a learner do after signing in?",
          answer: "Open the course material they have access to and track their progress through the lessons.",
          followUps: ["creators"],
        },
        {
          id: "demo",
          aliases: ["can i see the course platform you built", "show me the course platform", "course platform demo", "walkthrough", "video", "can i see it"],
          artifact: { kind: "video", title: "Walkthrough video", note: "3 min 39 s, hosted on Loom." },
          topic: "Demo",
          question: "Can I see the course platform you built?",
          answer:
            "Yes. The walkthrough video shows the platform itself. I handled the requirements, development, customization, deployment and handoff.",
          followUps: ["creators", "learners"],
        },
        {
          id: "delivery",
          aliases: ["deployment", "deployed", "handoff", "delivered", "finished"],
          artifact: { kind: "contribution", title: "What I handled" },
          topic: "Delivery",
          question: "Was the work finished when the code was written?",
          answer: "No. I also customized the platform, deployed it and handled the handoff.",
        },
      ],
    },
  },
  {
    slug: "fixproof",
    name: "FixProof",
    aliases: ["fixproof", "fix proof", "sports footage", "footage", "video reuse"],
    tone: "sunflower",
    summary:
      "Helps investigators find sports footage that may have been reused, then packages the findings for review.",
    category: "Media verification tool",
    visual: {
      label: "Workflow · conceptual diagram",
      lanes: [
        {
          steps: [
            { title: "Reference footage", detail: "Keyframes indexed" },
            { title: "Candidate matches", detail: "Similar frames via FAISS" },
            { title: "Reviewer assessment", detail: "Inspected in context" },
            { title: "Evidence package", detail: "PDF report + ZIP" },
          ],
        },
      ],
      note: "Visual similarity is a lead for an investigator, not proof of infringement.",
    },
    problem:
      "Investigators need to find where sports footage may have been reused, and keep evidence they can check later.",
    ownership: "solo",
    contribution: "I built FixProof myself, end to end.",
    screenshot: {
      src: "/projects/fixproof-evidence-explorer.png",
      width: 1800,
      height: 1240,
      alt: "FixProof's candidate evidence explorer: ranked candidate matches on the left, a reference frame beside a suspect frame, and the measured computer-vision evidence, with the note that candidate similarity does not establish infringement.",
      caption:
        "The candidate evidence explorer. Look at the reference frame beside the suspect frame and the measured distance below them; the screen itself states that similarity doesn’t establish infringement.",
      source: { label: "From the FixProof README", href: FIXPROOF_README },
    },
    links: [
      { kind: "video", href: "https://youtu.be/nvif4VwOOhE?si=Pc5XyfxcE5hyFvLf" },
      { kind: "repo", href: "https://github.com/varunchauhan12/fixproof-muse-hackathon" },
    ],
    workflow: [
      { title: "Index reference footage", detail: "OpenCV extracts keyframes from the reference video." },
      {
        title: "Describe each frame",
        detail: "MobileNetV3-Small turns each frame into an embedding, a list of numbers.",
      },
      {
        title: "Find candidates",
        detail: "FAISS searches for similar frames; entropy filtering and perceptual hashes narrow the list.",
      },
      { title: "Human review", detail: "An investigator inspects each candidate in context." },
      {
        title: "Export evidence",
        detail: "A PDF report and a ZIP package, with integrity checks for supported evidence.",
      },
    ],
    decision: {
      kind: "limitation",
      text: "Visual similarity scores are heuristic signals, not proof of infringement. Every match needs a person to review it.",
      evidence: { label: "Read the limitations", href: FIXPROOF_README },
    },
    technologies: [
      "Next.js",
      "React",
      "Python",
      "FastAPI",
      "OpenCV",
      "MobileNetV3-Small",
      "FAISS",
      "Supabase",
      "ReportLab",
      "SHA-256",
      "Ed25519",
    ],
    interview: {
      openers: ["similar-footage", "proof", "takeaways"],
      questions: [
        {
          id: "similar-footage",
          aliases: ["how does matching work", "how do you find similar footage", "find copied footage", "matching", "opencv", "faiss"],
          artifact: {
            kind: "steps",
            title: "Matching workflow",
            steps: [
              { title: "Reference footage", detail: "OpenCV extracts keyframes" },
              { title: "Embeddings", detail: "MobileNetV3-Small describes each frame" },
              { title: "Candidate matches", detail: "FAISS finds similar frames" },
              { title: "Reviewer assessment", detail: "A person inspects each candidate" },
            ],
            link: { label: "See how it works", href: FIXPROOF_README },
          },
          topic: "Video search",
          question: "How do you find similar footage?",
          answer:
            "FixProof extracts representative frames from reference footage with OpenCV and indexes them. FAISS then searches that index for frames that look like the candidate clip, so a reviewer can compare them.",
          evidence: { label: "See how it works", href: FIXPROOF_README },
          followUps: ["embedding"],
        },
        {
          id: "embedding",
          aliases: ["embedding", "mobilenet", "vector"],
          topic: "Similarity",
          question: "What’s an embedding in this project?",
          answer:
            "A list of numbers describing a frame’s visual features. MobileNetV3-Small creates it, and FAISS looks for nearby frames in the index.",
          evidence: { label: "See the main components", href: FIXPROOF_README },
          followUps: ["filter"],
        },
        {
          id: "filter",
          aliases: ["nearest frame", "perceptual hash", "phash", "entropy"],
          topic: "Filtering",
          question: "Is the nearest frame automatically a match?",
          answer:
            "No. Entropy filtering and perceptual hashes narrow the candidates, and the reviewer still inspects the footage in context.",
          evidence: { label: "See how it works", href: FIXPROOF_README },
          followUps: ["proof"],
        },
        {
          id: "proof",
          aliases: ["does a match prove", "copyright", "infringement", "legal", "is it proof"],
          artifact: { kind: "screenshot", title: "Reference beside suspect frame", note: "The screen itself states that similarity doesn’t establish infringement." },
          topic: "Human review",
          question: "Does a match prove someone copied a video?",
          answer:
            "No. A similar frame is a lead for an investigator, not proof of infringement. FixProof doesn’t make a legal judgment; the person reviewing the evidence decides what happens next.",
          evidence: { label: "Read the limitations", href: FIXPROOF_README },
          followUps: ["email"],
        },
        {
          id: "email",
          aliases: ["send a notice", "email automatically", "takedown"],
          topic: "Approval",
          question: "Does it send a notice on its own?",
          answer:
            "No. If the optional email workflow is used, the reviewer has to confirm before anything is sent.",
          evidence: { label: "See the key features", href: FIXPROOF_README },
        },
        {
          id: "takeaways",
          aliases: ["report", "download", "evidence package", "pdf", "signed", "what do investigators get"],
          topic: "Evidence",
          question: "What can an investigator take away?",
          answer:
            "A PDF investigation report and a ZIP evidence package. Supported evidence can be signed with Ed25519 and checked against SHA-256 file hashes. That shows whether the files changed, not whether footage was copied.",
          evidence: { label: "Read about evidence integrity", href: FIXPROOF_README },
          followUps: ["stack"],
        },
        {
          id: "stack",
          aliases: ["tech stack", "fastapi", "architecture", "backend"],
          topic: "Architecture",
          question: "Where do the video analysis and the web app meet?",
          answer:
            "A Next.js interface talks to a Python API built with FastAPI. OpenCV extracts frames, Supabase stores application data and files, and ReportLab produces the PDF report.",
          evidence: { label: "See the architecture", href: FIXPROOF_README },
        },
      ],
    },
  },
  {
    slug: "voltix",
    name: "VOLTIX",
    aliases: ["voltix", "hacksmart", "ev charging", "battery swap", "charging station"],
    tone: "coral",
    summary:
      "An operations copilot for EV charging and battery-swap stations that brings queues, equipment health and battery supply into one view.",
    category: "EV operations platform",
    recognition: "HackSmart · Top 8 team finish",
    visual: {
      label: "Proposed design · simulated scenarios",
      lanes: [
        {
          steps: [
            { title: "Station signals", detail: "Logged before processing" },
            { title: "Shared station state", detail: "Queue, chargers, batteries" },
            { title: "Operational decision", detail: "Agents act on the state" },
            { title: "Audit record", detail: "Every decision logged" },
          ],
        },
      ],
      note: "Built and evaluated on synthetic data, not a live charging network.",
    },
    problem:
      "EV station operators juggle charger faults, queues and battery stock across sites, often on unreliable connections.",
    ownership: "team",
    contribution: "I worked on the frontend, backend and integration for our team.",
    responsibilities: ["Frontend", "Backend", "Integration"],
    links: [
      { kind: "video", href: "https://www.loom.com/share/8345525001ee470489636d2bb0765cd0" },
      { kind: "repo", href: "https://github.com/KaranGupta2005/VOLTIX", label: "View the team’s source" },
    ],
    workflow: [
      { title: "Log signals", detail: "Station signals are stored before they’re processed." },
      {
        title: "Update station state",
        detail: "Each station keeps one snapshot: queue length, charger health, battery inventory.",
      },
      { title: "Cache and notify", detail: "Redis holds the current state; an event bus notifies the agents." },
      {
        title: "Decide and record",
        detail: "Agents act on that state, and an audit component records each decision.",
      },
    ],
    decision: {
      kind: "limitation",
      text: "The documentation describes simulated scenarios built on synthetic data. It doesn’t show measured results from a live charging network.",
      evidence: { label: "Read the data strategy", href: VOLTIX_README },
    },
    technologies: ["Next.js", "Node.js", "Express", "Socket.IO", "MongoDB", "Redis", "Python", "Docker"],
    interview: {
      openers: ["responsibility", "station-state", "data"],
      questions: [
        {
          id: "responsibility",
          aliases: ["what did you build", "your role", "your part", "what did you do", "which parts", "your contribution", "what did you work on"],
          artifact: { kind: "contribution", title: "My confirmed contribution" },
          topic: "My role",
          question: "What did you personally work on?",
          answer:
            "I worked on the frontend, backend and integration. The station intelligence and operations workflow described here are the team’s project.",
          followUps: ["station-state"],
        },
        {
          id: "station-state",
          aliases: ["station state", "snapshot", "why a snapshot", "architecture", "how does it work"],
          artifact: {
            kind: "steps",
            title: "Station state flow",
            badge: "Team’s proposed design · not measured results",
            steps: [
              { title: "Station signals", detail: "Logged before processing" },
              { title: "Shared station state", detail: "Queue, charger health, batteries" },
              { title: "Redis cache + event bus", detail: "Agents are notified" },
              { title: "Decision and audit record" },
            ],
            link: { label: "Read the architecture", href: VOLTIX_README },
          },
          topic: "Architecture",
          question: "Why keep a snapshot of each station instead of reading raw events?",
          answer:
            "A charger fault and a growing queue can affect the same decision. A shared snapshot gives every part of the system the same view of equipment health, queue length and battery availability.",
          evidence: { label: "Read the architecture", href: VOLTIX_README },
          followUps: ["events"],
        },
        {
          id: "events",
          aliases: ["event flow", "station update", "redis", "event bus"],
          topic: "Event flow",
          question: "How does a station update reach the rest of the system?",
          answer:
            "The design records the event, updates the station snapshot and caches the current state in Redis. An event bus then notifies the components that need to respond.",
          evidence: { label: "Read the architecture", href: VOLTIX_README },
          followUps: ["decision"],
        },
        {
          id: "decision",
          aliases: ["charger fault", "charger in trouble", "maintenance", "self healing"],
          topic: "Maintenance",
          question: "What happens if a charger is in trouble?",
          answer:
            "In the proposed workflow, the maintenance agent detects the fault, attempts a recovery and verifies the result. If the problem remains, it escalates, and the audit component records the decision.",
          evidence: { label: "Read about the agents", href: VOLTIX_README },
        },
        {
          id: "offline",
          aliases: ["offline", "connectivity", "network drops"],
          topic: "Offline design",
          question: "What does an operator see if connectivity drops?",
          answer:
            "The design keeps the last known station state on screen and keeps logging, then synchronizes when the connection returns. That view shouldn’t be mistaken for live telemetry.",
          evidence: { label: "Read the offline design", href: VOLTIX_README },
        },
        {
          id: "data",
          aliases: ["real data", "live network", "tested", "evaluated", "synthetic", "measured results"],
          artifact: {
            kind: "facts",
            title: "What the documentation shows",
            facts: [
              { label: "Data", value: "Synthetic, simulated scenarios" },
              { label: "Live charging network", value: "Not evaluated" },
              { label: "Measured downtime reduction", value: "None claimed" },
            ],
            link: { label: "Read the data strategy", href: VOLTIX_README },
          },
          topic: "Limits",
          question: "Was this evaluated on a live charging network?",
          answer:
            "No. The documentation describes simulated scenarios built with synthetic data because real observations were limited. It doesn’t establish a measured reduction in downtime.",
          evidence: { label: "Read the data strategy", href: VOLTIX_README },
          followUps: ["offline"],
        },
      ],
    },
  },
  {
    slug: "clarna",
    name: "Clarna",
    aliases: ["clarna", "website builder", "site builder"],
    tone: "lilac",
    summary: "A website builder that turns a plain-English description into a working web page.",
    category: "AI website builder",
    visual: {
      label: "From the source code · conceptual diagram",
      lanes: [
        {
          steps: [
            { title: "Prompt", detail: "Plain-English description" },
            { title: "Background job", detail: "Inngest runs the agent" },
            { title: "Sandbox", detail: "E2B writes and runs files" },
            { title: "Preview + code", detail: "Live page and file view" },
          ],
        },
      ],
      note: "No public live demo is linked yet.",
    },
    problem:
      "People with an idea for a page often can’t write the code, and generated code is hard to judge until it runs.",
    ownership: "solo",
    contribution: "I built Clarna myself, end to end.",
    responsibilities: ["Interface", "API", "Background generation", "Sandbox preview"],
    links: [{ kind: "repo", href: CLARNA_REPO }],
    workflow: [
      { title: "Describe", detail: "The visitor writes what they want in plain English." },
      { title: "Queue", detail: "The request is saved and handed to an Inngest background job." },
      {
        title: "Generate",
        detail: "An AI coding agent writes files and runs commands inside an E2B sandbox.",
      },
      {
        title: "Preview",
        detail: "The result is saved with the sandbox’s URL, then shown as a live preview and a code view.",
      },
    ],
    decision: {
      kind: "limitation",
      text: "The status text during generation cycles through general messages rather than reporting each step. The page checks for the finished result every five seconds.",
      evidence: {
        label: "See the generation function",
        href: "https://github.com/varunchauhan12/Clarna/blob/main/inngest/functions.ts",
      },
    },
    technologies: ["Next.js", "tRPC", "Prisma", "PostgreSQL", "Inngest", "E2B"],
    interview: {
      openers: ["brief", "ui", "runtime"],
      questions: [
        {
          id: "brief",
          aliases: ["how does it work", "what do you give it", "prompt", "how do you start"],
          artifact: {
            kind: "steps",
            title: "Prompt to preview",
            steps: [
              { title: "Prompt", detail: "A plain-English description" },
              { title: "Background job", detail: "Inngest runs the coding agent" },
              { title: "E2B sandbox", detail: "Files written and commands run" },
              { title: "Preview + code view", detail: "The live page and its files" },
            ],
            link: { label: "See the generation function", href: "https://github.com/varunchauhan12/Clarna/blob/main/inngest/functions.ts" },
          },
          topic: "Product",
          question: "What does someone give Clarna to start a website?",
          answer:
            "A plain-English description of the page they want. Clarna generates a working page they can preview, alongside the generated code.",
          evidence: { label: "View the repository", href: CLARNA_REPO },
          followUps: ["ui"],
        },
        {
          id: "ui",
          aliases: ["what did you build", "your role", "your part", "what did you do", "which parts"],
          artifact: { kind: "contribution", title: "What I built" },
          topic: "My role",
          question: "What did you build yourself?",
          answer:
            "All of it, on my own: the interface, the API, the background generation job and the sandbox preview.",
          followUps: ["runtime"],
        },
        {
          id: "runtime",
          aliases: ["sandbox", "where does it run", "e2b", "preview"],
          topic: "Preview",
          question: "Where does the generated work run?",
          answer:
            "In an E2B sandbox started from a Next.js template. The coding agent writes files and runs commands there, and the preview loads the sandbox’s own address.",
          evidence: {
            label: "See the generation function",
            href: "https://github.com/varunchauhan12/Clarna/blob/main/inngest/functions.ts",
          },
          followUps: ["failure"],
        },
        {
          id: "failure",
          aliases: ["fails", "error", "goes wrong"],
          topic: "Error state",
          question: "What happens if generation fails?",
          answer:
            "If the agent finishes without a task summary or without writing any files, Clarna saves an error message asking the visitor to try again.",
          evidence: {
            label: "See the generation function",
            href: "https://github.com/varunchauhan12/Clarna/blob/main/inngest/functions.ts",
          },
        },
        {
          id: "stack",
          aliases: ["tech stack", "technologies", "what is it built with"],
          topic: "Dependencies",
          question: "What technologies does Clarna use?",
          answer:
            "Next.js for the app, tRPC for its API, Prisma with PostgreSQL for projects and messages, Inngest for the background job and E2B for the sandbox.",
          evidence: {
            label: "See the package manifest",
            href: "https://github.com/varunchauhan12/Clarna/blob/main/package.json",
          },
        },
      ],
    },
  },
];

/** Selected work order on the homepage, the interview selector and “Next project”. */
export const workOrder = [
  "tywin",
  "sentinel-forecast",
  "course-platform",
  "fixproof",
  "voltix",
  "clarna",
] as const;

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);

// Fail the build early if ids collide, aren't URL-safe, or point nowhere.
const urlSafe = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const slugs = new Set<string>();
for (const project of projects) {
  if (!urlSafe.test(project.slug)) throw new Error(`Project slug isn't URL-safe: ${project.slug}`);
  if (slugs.has(project.slug)) throw new Error(`Duplicate project slug: ${project.slug}`);
  slugs.add(project.slug);
  const ids = new Set<string>();
  for (const q of project.interview.questions) {
    if (!urlSafe.test(q.id)) throw new Error(`Question id "${q.id}" in "${project.slug}" isn't URL-safe`);
    if (ids.has(q.id)) throw new Error(`Duplicate question id "${q.id}" in "${project.slug}"`);
    ids.add(q.id);
  }
  for (const id of [
    ...project.interview.openers,
    ...project.interview.questions.flatMap((q) => q.followUps ?? []),
  ]) {
    if (!ids.has(id)) throw new Error(`"${project.slug}" refers to a missing question "${id}"`);
  }
}
for (const slug of workOrder) {
  if (!slugs.has(slug)) throw new Error(`Listed project "${slug}" doesn't exist`);
}
