"use client";

import React, { useState } from "react";
import Link from "next/link";
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import { isClerkConfigured } from "../components/AuthProvider";
import { grokClerkAppearance } from "../lib/clerk-appearance";
import ThemeToggle from "../components/ThemeToggle";
import {
  ArrowRight,
  BarChart3,
  Brain,
  CheckCircle2,
  Code2,
  FileText,
  Mic,
  Sparkles,
  Timer,
  Volume2,
} from "lucide-react";

const SAMPLE_PREVIEWS = {
  Frontend: {
    role: "Senior Frontend Engineer",
    difficulty: "Senior · Technical",
    question:
      "How would you diagnose and eliminate layout shifts and hydration bottlenecks in a data-heavy Next.js dashboard?",
    answerSnippet:
      "I start by profiling Core Web Vitals (CLS and INP) in Chrome DevTools, reserving explicit aspect-ratio skeletons for async cards, and streaming heavy server components via Suspense boundaries...",
    scores: [
      { label: "Technical Accuracy", value: 9 },
      { label: "Clarity & Structure", value: 8 },
      { label: "Depth & Examples", value: 9 },
    ],
    tip: "Strong mention of Suspense streaming and explicit skeleton dimensions. Add how you measure INP regressions in CI.",
  },
  "System Design": {
    role: "Backend / Distributed Systems",
    difficulty: "Staff · System Design",
    question:
      "Design a rate limiter for a multi-region API gateway handling 100k requests/sec with minimal added latency.",
    answerSnippet:
      "I would place a token-bucket limiter at the edge using local in-memory counters synced asynchronously via Redis Lua scripts, trading strict global consistency for sub-2ms p99 latency...",
    scores: [
      { label: "Technical Accuracy", value: 9 },
      { label: "Clarity & Structure", value: 9 },
      { label: "Depth & Examples", value: 8 },
    ],
    tip: "Great trade-off framing between local edge counters and Redis synchronization. Mention fail-open behavior if Redis degrades.",
  },
  Behavioral: {
    role: "Full-Stack Tech Lead",
    difficulty: "Mid-Senior · STAR",
    question:
      "Tell me about a time you had to push back on a product deadline to protect system reliability.",
    answerSnippet:
      "Situation: Before our Q4 launch, load tests showed our checkout queue saturating at 2x traffic. Action: I presented latency graphs to PMs and proposed a 3-day phased rollout with circuit breakers...",
    scores: [
      { label: "Technical Accuracy", value: 8 },
      { label: "Clarity & Structure", value: 9 },
      { label: "Depth & Examples", value: 9 },
    ],
    tip: "Clear STAR structure with concrete metrics. Quantify the post-launch uptime or error-rate improvement in the Result.",
  },
};

const FEATURES = [
  {
    icon: FileText,
    title: "Resume & JD Tailoring",
    desc: "Paste your job description and optional resume highlights to generate targeted questions at Junior, Mid, Senior, or Staff depth.",
  },
  {
    icon: Mic,
    title: "Live Voice + Editable Transcript",
    desc: "Answer naturally using Web Speech recognition with live transcript capture, or type and refine your response anytime.",
  },
  {
    icon: Code2,
    title: "Built-in Code & Notes Pad",
    desc: "Toggle a monospace scratchpad right inside the interview room to outline algorithms, SQL queries, or system diagrams.",
  },
  {
    icon: Timer,
    title: "Paced Session & AI Hints",
    desc: "Track elapsed session time per question and request a subtle 2-sentence AI hint if you get stuck mid-answer.",
  },
  {
    icon: BarChart3,
    title: "3-Axis Rubric Scoring",
    desc: "Every answer is evaluated on Technical Accuracy, Clarity & Structure, and Depth—complete with strengths and next steps.",
  },
  {
    icon: CheckCircle2,
    title: "Progress Analytics & Export",
    desc: "Monitor your average score across interviews on the dashboard and export full Markdown or print-ready interview reports.",
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Configure your loop",
    desc: "Choose role, tech stack, interview focus (Technical, Behavioral, System Design, Mixed), difficulty, and question count.",
  },
  {
    step: "02",
    title: "Complete the live session",
    desc: "Listen to questions read aloud, enable your webcam for realistic presence, speak or type answers, and use hints if needed.",
  },
  {
    step: "03",
    title: "Review & iterate",
    desc: "Compare your answers against reference solutions, inspect your 3-axis rubric breakdown, and track score growth on your dashboard.",
  },
];

export default function Home() {
  const [activeTab, setActiveTab] = useState("Frontend");
  const preview = SAMPLE_PREVIEWS[activeTab];

  return (
    <div className="min-h-screen bg-[var(--grok-bg)] text-[var(--grok-text-primary)]">
      {/* Sticky Translucent Navigation */}
      <header className="grok-glass sticky top-0 z-40">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--grok-btn-primary-bg)] text-[var(--grok-btn-primary-text)]">
              <Brain className="h-4 w-4" />
            </div>
            <span className="text-[15px] font-semibold tracking-[-0.015em] text-[var(--grok-text-primary)]">
              AI Mocker
            </span>
          </Link>

          <nav className="hidden items-center gap-1 text-[13px] font-medium md:flex">
            <a
              href="#features"
              className="rounded-full px-3 py-1.5 text-[var(--grok-text-secondary)] transition-colors hover:bg-[var(--grok-surface-hover)] hover:text-[var(--grok-text-primary)]"
            >
              Features
            </a>
            <a
              href="#workflow"
              className="rounded-full px-3 py-1.5 text-[var(--grok-text-secondary)] transition-colors hover:bg-[var(--grok-surface-hover)] hover:text-[var(--grok-text-primary)]"
            >
              How it works
            </a>
            <Link
              href="/dashboard/questions"
              className="rounded-full px-3 py-1.5 text-[var(--grok-text-secondary)] transition-colors hover:bg-[var(--grok-surface-hover)] hover:text-[var(--grok-text-primary)]"
            >
              Question Bank
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            {isClerkConfigured ? (
              <>
                <SignedOut>
                  <Link
                    href="/sign-in"
                    className="grok-btn-secondary hidden px-3.5 py-1.5 text-[13px] sm:inline-flex"
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/dashboard"
                    className="grok-btn-primary px-4 py-1.5 text-[13px]"
                  >
                    Start practicing
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </SignedOut>
                <SignedIn>
                  <Link
                    href="/dashboard"
                    className="grok-btn-primary px-4 py-1.5 text-[13px]"
                  >
                    Dashboard
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <UserButton appearance={grokClerkAppearance} />
                </SignedIn>
              </>
            ) : (
              <Link
                href="/dashboard"
                className="grok-btn-primary px-4 py-1.5 text-[13px]"
              >
                Open Studio
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Hero + Centered Composer Preview */}
      <section className="mx-auto max-w-5xl px-4 pb-20 pt-14 sm:px-6 lg:pt-20">
        <div className="mx-auto max-w-2xl text-center">
          <div className="grok-pill mb-6 px-3 py-1 text-[12px] font-medium">
            <Sparkles className="h-3.5 w-3.5 text-[var(--grok-accent)]" />
            <span>Powered by Google Gemini &amp; Live Speech Analysis</span>
          </div>

          <h1 className="text-balance text-[28px] font-semibold leading-[1.15] tracking-[-0.025em] text-[var(--grok-text-primary)] sm:text-[36px]">
            Practice interviews that feel like the real loop.
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-[15px] leading-[24px] text-[var(--grok-text-secondary)]">
            Generate role- and resume-tailored technical, system design, and behavioral interviews.
            Respond by voice or text, sketch in the built-in code pad, and get a multi-dimensional
            rubric scorecard after every session.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/dashboard"
              className="grok-btn-primary px-5 py-2.5 text-[14px]"
            >
              Launch Mock Interview
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/dashboard/questions"
              className="grok-btn-secondary px-5 py-2.5 text-[14px]"
            >
              Browse Question Bank
            </Link>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[12px] font-medium text-[var(--grok-text-tertiary)]">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[var(--grok-success)]" />
              Voice + Text + Code Scratchpad
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[var(--grok-success)]" />
              3-Axis AI Rubric
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[var(--grok-success)]" />
              Exportable Feedback Reports
            </span>
          </div>
        </div>

        {/* Centered Composer-Style Interactive Live Preview */}
        <div className="mx-auto mt-12 max-w-3xl">
          <div className="grok-composer overflow-hidden">
            {/* Composer Top Bar with Interactive Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--grok-border-tertiary)] px-4 py-3 sm:px-5">
              <div className="flex items-center gap-1" role="tablist" aria-label="Interview preview tracks">
                {Object.keys(SAMPLE_PREVIEWS).map((tab) => {
                  const isActive = activeTab === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveTab(tab)}
                      className={`rounded-full px-3 py-1 text-[13px] font-medium transition-colors ${
                        isActive
                          ? "bg-[var(--grok-btn-primary-bg)] text-[var(--grok-btn-primary-text)]"
                          : "text-[var(--grok-text-secondary)] hover:bg-[var(--grok-surface-hover)] hover:text-[var(--grok-text-primary)]"
                      }`}
                    >
                      {tab}
                    </button>
                  );
                })}
              </div>
              <span className="font-mono text-[12px] text-[var(--grok-text-tertiary)]">
                {preview.difficulty}
              </span>
            </div>

            {/* Preview Body */}
            <div className="space-y-5 p-5 sm:p-6">
              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className="text-[12px] font-medium text-[var(--grok-accent)]">
                    {preview.role}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[12px] text-[var(--grok-text-tertiary)]">
                    <Volume2 className="h-3.5 w-3.5" />
                    AI Prompt
                  </span>
                </div>
                <p className="text-[15px] font-medium leading-[24px] text-[var(--grok-text-primary)]">
                  &ldquo;{preview.question}&rdquo;
                </p>
              </div>

              <div className="rounded-[16px] border border-[var(--grok-border-secondary)] bg-[var(--grok-surface-card)] p-4">
                <div className="mb-1.5 flex items-center gap-2 text-[12px] font-medium text-[var(--grok-text-tertiary)]">
                  <Mic className="h-3.5 w-3.5 text-[var(--grok-success)]" />
                  <span>Candidate Transcript Snippet</span>
                </div>
                <p className="text-[13px] leading-relaxed text-[var(--grok-text-secondary)]">
                  {preview.answerSnippet}
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {preview.scores.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-[12px] border border-[var(--grok-border-tertiary)] bg-[var(--grok-bg)]/60 p-3"
                  >
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="font-medium text-[var(--grok-text-secondary)]">
                        {item.label}
                      </span>
                      <span className="font-mono font-semibold text-[var(--grok-text-primary)]">
                        {item.value}/10
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--grok-surface-active)]">
                      <div
                        className="h-full rounded-full bg-[var(--grok-accent)] transition-all duration-300"
                        style={{ width: `${item.value * 10}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-start gap-2.5 rounded-[12px] border border-[var(--grok-border-secondary)] bg-[var(--grok-surface-hover)] px-3.5 py-2.5 text-[13px] leading-relaxed text-[var(--grok-text-secondary)]">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--grok-success)]" />
                <p>
                  <span className="font-medium text-[var(--grok-text-primary)]">Coach Note: </span>
                  {preview.tip}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section
        id="features"
        className="border-t border-[var(--grok-border-tertiary)] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[var(--grok-text-primary)] sm:text-[24px]">
              Built for serious interview preparation
            </h2>
            <p className="mt-2 text-[15px] leading-[24px] text-[var(--grok-text-secondary)]">
              Every stage mirrors real engineering and product loops—from tailoring questions to your
              resume to reviewing structured feedback.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="grok-card p-5 transition-colors hover:border-[var(--grok-border-primary)]"
                >
                  <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-[10px] border border-[var(--grok-border-secondary)] bg-[var(--grok-surface-hover)] text-[var(--grok-text-primary)]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="text-[16px] font-semibold tracking-[-0.01em] text-[var(--grok-text-primary)]">
                    {feat.title}
                  </h3>
                  <p className="mt-1.5 text-[14px] leading-[22px] text-[var(--grok-text-secondary)]">
                    {feat.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Workflow Sequence */}
      <section
        id="workflow"
        className="border-t border-[var(--grok-border-tertiary)] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[var(--grok-text-primary)] sm:text-[24px]">
            Three steps from setup to mastery
          </h2>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {WORKFLOW_STEPS.map((item) => (
              <div
                key={item.step}
                className="grok-panel p-5"
              >
                <span className="font-mono text-[12px] font-medium text-[var(--grok-accent)]">
                  {item.step}
                </span>
                <h3 className="mt-2.5 text-[16px] font-semibold tracking-[-0.01em] text-[var(--grok-text-primary)]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-[14px] leading-[22px] text-[var(--grok-text-secondary)]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Minimal Footer */}
      <footer className="border-t border-[var(--grok-border-tertiary)] py-8">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-4 text-[13px] text-[var(--grok-text-tertiary)] sm:flex-row sm:px-6">
          <div className="flex items-center gap-2 font-medium text-[var(--grok-text-primary)]">
            <Brain className="h-4 w-4 text-[var(--grok-text-secondary)]" />
            <span>AI Mocker</span>
          </div>
          <div className="flex items-center gap-6">
            <Link
              href="/dashboard"
              className="transition-colors hover:text-[var(--grok-text-primary)]"
            >
              Dashboard
            </Link>
            <Link
              href="/dashboard/questions"
              className="transition-colors hover:text-[var(--grok-text-primary)]"
            >
              Questions
            </Link>
            <Link
              href="/dashboard/how-it-works"
              className="transition-colors hover:text-[var(--grok-text-primary)]"
            >
              How it works
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
