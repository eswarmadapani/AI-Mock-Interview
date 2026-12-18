import React from "react";
import Link from "next/link";
import { Check, Sparkles } from "lucide-react";

const PLANS = [
  {
    name: "Starter",
    price: "$0",
    period: "forever",
    desc: "Everything you need for daily interview practice.",
    features: [
      "Unlimited mock interviews (up to 5 questions)",
      "Voice & editable transcript recording",
      "Code & architecture scratchpad",
      "3-axis AI rubric & Markdown export",
    ],
    cta: "Current Plan",
    href: "/dashboard",
    highlighted: false,
  },
  {
    name: "Pro Studio",
    price: "$19",
    period: "per month",
    desc: "For candidates actively interviewing at top tech companies.",
    features: [
      "Extended 8-question deep-dive loops",
      "Resume-aware personalized follow-ups",
      "Priority Gemini Pro evaluation",
      "Full session history & analytics trends",
    ],
    cta: "Start Free in Studio",
    href: "/dashboard",
    highlighted: true,
  },
];

export default function UpgradePage() {
  return (
    <div className="space-y-8">
      <div className="max-w-2xl space-y-1">
        <h1 className="text-[24px] font-medium tracking-[-0.025em] text-[var(--grok-text-primary)] sm:text-[28px]">
          Plans &amp; Capabilities
        </h1>
        <p className="text-[15px] leading-[24px] text-[var(--grok-text-secondary)]">
          All core studio features—including resume tailoring, 8-question loops, and 3-axis rubrics—are currently unlocked for your workspace.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {PLANS.map((plan) => (
          <div
            key={plan.name}
            className={`grok-card flex flex-col justify-between p-6 ${
              plan.highlighted ? "border-[var(--grok-border-primary)]" : ""
            }`}
          >
            <div>
              <div className="flex items-center justify-between">
                <h2 className="text-[18px] font-medium tracking-[-0.01em] text-[var(--grok-text-primary)]">
                  {plan.name}
                </h2>
                {plan.highlighted && (
                  <span className="grok-pill px-2.5 py-0.5 text-[11px] font-medium text-[var(--grok-text-primary)]">
                    <Sparkles className="h-3 w-3 text-[var(--grok-accent)]" />
                    Recommended
                  </span>
                )}
              </div>
              <div className="mt-4 flex items-baseline gap-1.5">
                <span className="font-mono text-3xl font-medium tracking-tight text-[var(--grok-text-primary)]">
                  {plan.price}
                </span>
                <span className="text-[12px] text-[var(--grok-text-tertiary)]">
                  / {plan.period}
                </span>
              </div>
              <p className="mt-2 text-[14px] text-[var(--grok-text-secondary)]">{plan.desc}</p>

              <ul className="mt-6 space-y-2.5">
                {plan.features.map((feat) => (
                  <li
                    key={feat}
                    className="flex items-start gap-2.5 text-[14px] text-[var(--grok-text-secondary)]"
                  >
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--grok-success)]" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href={plan.href}
              className={`mt-8 w-full px-4 py-2.5 text-[13px] ${
                plan.highlighted ? "grok-btn-primary" : "grok-btn-secondary"
              }`}
            >
              {plan.cta}
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
