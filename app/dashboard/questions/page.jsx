"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { ArrowRight, Copy, Search } from "lucide-react";

const QUESTION_BANK = [
  {
    category: "Frontend",
    level: "Senior",
    question:
      "How do React Server Components differ from SSR, and when would you choose one over the other?",
    tip: "Contrast bundle size, data-fetching locality, hydration cost, and interactivity boundaries.",
  },
  {
    category: "Backend",
    level: "Mid-Level",
    question:
      "Explain idempotency in REST APIs. How would you implement idempotent payment or order creation endpoints?",
    tip: "Cover idempotency keys, atomic DB transactions, unique constraints, and replay responses.",
  },
  {
    category: "System Design",
    level: "Senior",
    question:
      "Design a real-time notification system supporting millions of concurrent WebSocket/SSE connections.",
    tip: "Discuss connection gateways, pub/sub fan-out (Redis/Kafka), backpressure, and offline fallbacks.",
  },
  {
    category: "Behavioral",
    level: "All Levels",
    question:
      "Tell me about a time you shipped a feature under tight constraints and had to cut scope. How did you decide what stayed?",
    tip: "Use STAR: quantify user impact, stakeholder alignment, and how you paid down technical debt afterward.",
  },
  {
    category: "Databases",
    level: "Mid-Level",
    question:
      "How do B-Tree indexes work in PostgreSQL, and when can an index actually hurt write or query performance?",
    tip: "Mention write amplification, low-cardinality columns, composite index column order, and EXPLAIN ANALYZE.",
  },
  {
    category: "Behavioral",
    level: "Senior",
    question:
      "Describe a production incident you owned from detection to postmortem. What systemic change prevented recurrence?",
    tip: "Highlight calm triage, communication, root cause vs. symptom, and automated guardrails.",
  },
];

const CATEGORIES = ["All", "Frontend", "Backend", "System Design", "Databases", "Behavioral"];

export default function QuestionsBankPage() {
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    return QUESTION_BANK.filter((q) => {
      const matchCat = category === "All" || q.category === category;
      const term = search.trim().toLowerCase();
      const matchSearch =
        !term ||
        q.question.toLowerCase().includes(term) ||
        q.tip.toLowerCase().includes(term);
      return matchCat && matchSearch;
    });
  }, [category, search]);

  const copyQuestion = (text) => {
    navigator.clipboard?.writeText(text);
    toast.success("Question copied to clipboard");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-[24px] font-medium tracking-[-0.025em] text-[var(--grok-text-primary)] sm:text-[28px]">
            Curated Question Bank
          </h1>
          <p className="text-[15px] leading-[24px] text-[var(--grok-text-secondary)]">
            Browse high-signal engineering and behavioral prompts, then launch a full mock loop from your dashboard.
          </p>
        </div>
        <Link href="/dashboard" className="grok-btn-primary px-4 py-2 text-[13px]">
          Start Custom Mock
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                category === cat
                  ? "bg-[var(--grok-btn-primary-bg)] text-[var(--grok-btn-primary-text)]"
                  : "grok-pill hover:bg-[var(--grok-surface-hover)] hover:text-[var(--grok-text-primary)]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--grok-text-tertiary)]" />
          <input
            type="text"
            placeholder="Filter questions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-56 rounded-full border border-[var(--grok-border-secondary)] bg-[var(--grok-surface-elevated)] py-1.5 pl-9 pr-3.5 text-[13px] text-[var(--grok-text-primary)] placeholder:text-[var(--grok-text-tertiary)] focus:border-[var(--grok-border-primary)] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((item, idx) => (
          <div key={idx} className="grok-card flex flex-col justify-between p-5">
            <div>
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="grok-pill px-2.5 py-0.5 text-[11px] font-medium text-[var(--grok-text-primary)]">
                    {item.category}
                  </span>
                  <span className="grok-pill px-2.5 py-0.5 text-[11px] font-medium text-[var(--grok-text-secondary)]">
                    {item.level}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => copyQuestion(item.question)}
                  className="rounded-full p-1.5 text-[var(--grok-text-tertiary)] transition-colors hover:bg-[var(--grok-surface-hover)] hover:text-[var(--grok-text-primary)]"
                  title="Copy question"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
              </div>
              <h3 className="text-[15px] font-medium leading-[24px] text-[var(--grok-text-primary)]">
                {item.question}
              </h3>
            </div>

            <p className="mt-4 rounded-[var(--grok-radius-control)] border border-[var(--grok-border-tertiary)] bg-[var(--grok-surface-elevated)] p-3 text-[13px] leading-[1.5] text-[var(--grok-text-secondary)]">
              <span className="font-medium text-[var(--grok-text-primary)]">
                What interviewers look for:{" "}
              </span>
              {item.tip}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
