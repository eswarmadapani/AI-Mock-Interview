import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Mic, Sliders, Sparkles } from "lucide-react";

export default function HowItWorksPage() {
  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="text-[24px] font-medium tracking-[-0.025em] text-[var(--grok-text-primary)] sm:text-[28px]">
          How AI Mocker Works
        </h1>
        <p className="text-[15px] leading-[24px] text-[var(--grok-text-secondary)]">
          A structured 3-step loop designed to build clarity, technical depth, and confidence.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {[
          {
            icon: Sliders,
            step: "01",
            title: "Tailor Your Session",
            desc: "Enter your target role, tech stack, experience, interview focus, difficulty, and optional resume highlights.",
          },
          {
            icon: Mic,
            step: "02",
            title: "Practice in the Studio",
            desc: "Listen to AI-read questions, practice on camera, record via voice or type directly, and sketch in the code pad.",
          },
          {
            icon: Sparkles,
            step: "03",
            title: "Review Your 3-Axis Rubric",
            desc: "Compare your answers against reference solutions with scores for Technical Accuracy, Clarity, and Depth.",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.step} className="grok-card p-6">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-[var(--grok-radius-control)] border border-[var(--grok-border-secondary)] bg-[var(--grok-surface-elevated)] text-[var(--grok-text-primary)]">
                  <Icon className="h-4.5 w-4.5" />
                </div>
                <span className="font-mono text-[12px] font-medium text-[var(--grok-text-tertiary)]">
                  {item.step}
                </span>
              </div>
              <h2 className="text-[16px] font-medium tracking-[-0.01em] text-[var(--grok-text-primary)]">
                {item.title}
              </h2>
              <p className="mt-2 text-[14px] leading-[1.6] text-[var(--grok-text-secondary)]">
                {item.desc}
              </p>
            </div>
          );
        })}
      </div>

      <div className="grok-card p-6">
        <h2 className="text-[16px] font-medium tracking-[-0.01em] text-[var(--grok-text-primary)]">
          Tips for Higher Rubric Scores
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {[
            "Anchor behavioral answers with the STAR method (Situation, Task, Action, Result).",
            "State trade-offs explicitly (latency vs. consistency, cost vs. simplicity).",
            "Quantify impact wherever possible (e.g., p95 latency reduced by 40%).",
            "Mention edge cases, error handling, and observability in system design prompts.",
          ].map((tip) => (
            <div
              key={tip}
              className="grok-row flex items-start gap-2.5 p-2 text-[14px] leading-[1.5] text-[var(--grok-text-secondary)]"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--grok-success)]" />
              <span>{tip}</span>
            </div>
          ))}
        </div>

        <div className="mt-6">
          <Link href="/dashboard" className="grok-btn-primary px-5 py-2.5 text-[14px]">
            Go to Dashboard
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
