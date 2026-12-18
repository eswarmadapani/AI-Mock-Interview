"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { parseFeedbackPayload, parseMockInterviewResp } from "../../../../../lib/interview-utils";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  Download,
  Printer,
  Sparkles,
  TrendingUp,
} from "lucide-react";

function FeedbackPage() {
  const params = useParams();
  const mockId = params?.interviewid;

  const [interview, setInterview] = useState(null);
  const [feedbackData, setFeedbackData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedItems, setExpandedItems] = useState({ 0: true });

  useEffect(() => {
    if (!mockId) return;

    const fetchAll = async () => {
      try {
        setLoading(true);
        const [ansRes, intRes] = await Promise.all([
          fetch(`/api/user-answers?mockId=${encodeURIComponent(mockId)}`),
          fetch(`/api/mock-interview/${encodeURIComponent(mockId)}`),
        ]);

        const ansJson = await ansRes.json();
        const intJson = await intRes.json();

        const interviewRow = intJson.success ? intJson.data : null;
        setInterview(interviewRow);

        const { questions } = parseMockInterviewResp(interviewRow?.jsonMockResp);
        const expectedMap = new Map(questions.map((q) => [q.question, q.answer]));

        if (!ansJson.success || !Array.isArray(ansJson.data) || ansJson.data.length === 0) {
          setError(
            "No recorded answers found for this interview yet. Complete at least one question to view your report."
          );
          return;
        }

        const formatted = ansJson.data.map((item, idx) => {
          const parsed = parseFeedbackPayload(item.geminiFeedback, item.rating);
          const expected =
            expectedMap.get(item.question) ||
            "A comprehensive answer covers core concepts, concrete production examples, edge cases, and architectural trade-offs.";

          return {
            id: item.id || idx,
            question: item.question,
            userAnswer: item.userAnswer,
            correctAnswer: expected,
            rating: Number(item.rating) || 0,
            ...parsed,
          };
        });

        setFeedbackData(formatted);
      } catch (err) {
        console.error("Error loading feedback:", err);
        setError("Failed to load feedback report.");
      } finally {
        setLoading(false);
      }
    };

    fetchAll();
  }, [mockId]);

  const summary = useMemo(() => {
    if (!feedbackData.length) {
      return { overall: 0, technical: 0, clarity: 0, depth: 0 };
    }
    const avg = (key) =>
      feedbackData.reduce((sum, item) => sum + (Number(item[key]) || 0), 0) /
      feedbackData.length;

    return {
      overall: avg("rating"),
      technical: avg("technicalAccuracy"),
      clarity: avg("clarity"),
      depth: avg("depth"),
    };
  }, [feedbackData]);

  const toggleExpanded = (idx) => {
    setExpandedItems((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const handleDownloadMarkdown = () => {
    const lines = [
      `# AI Mocker — Interview Feedback Report`,
      `Role: ${interview?.jobPosition || "Mock Interview"}`,
      `Overall Score: ${summary.overall.toFixed(1)} / 10`,
      `- Technical Accuracy: ${summary.technical.toFixed(1)} / 10`,
      `- Clarity & Structure: ${summary.clarity.toFixed(1)} / 10`,
      `- Depth & Examples: ${summary.depth.toFixed(1)} / 10`,
      "",
      ...feedbackData.flatMap((item, idx) => [
        `## Q${idx + 1}: ${item.question}`,
        `**Score:** ${item.rating}/10`,
        `**Your Answer:** ${item.userAnswer}`,
        `**Reference Answer:** ${item.correctAnswer}`,
        `**Feedback:** ${item.feedback}`,
        "",
      ]),
    ];

    const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `interview-report-${mockId}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const scoreBadgeClass = (score) => {
    if (score >= 8) {
      return "border-[var(--grok-success)]/40 text-[var(--grok-success)]";
    }
    if (score >= 6) {
      return "border-[var(--grok-warn)]/40 text-[var(--grok-warn)]";
    }
    return "border-[var(--grok-danger)]/40 text-[var(--grok-danger)]";
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-2 border-[var(--grok-text-primary)] border-t-transparent" />
          <p className="text-[13px] text-[var(--grok-text-secondary)]">
            Compiling your rubric report...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="grok-card mx-auto max-w-md p-8 text-center">
        <h2 className="text-[18px] font-semibold tracking-[-0.01em] text-[var(--grok-text-primary)]">
          No Answers Yet
        </h2>
        <p className="mt-2 text-[14px] leading-[22px] text-[var(--grok-text-secondary)]">
          {error}
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href={`/dashboard/interview/${mockId}/start`}
            className="grok-btn-primary px-4 py-2 text-[13px]"
          >
            Resume Interview
          </Link>
          <Link
            href="/dashboard"
            className="grok-btn-secondary px-4 py-2 text-[13px]"
          >
            Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Header & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/dashboard"
            className="mb-2 inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--grok-text-secondary)] transition-colors hover:text-[var(--grok-text-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Dashboard
          </Link>
          <h1 className="text-[24px] font-semibold tracking-[-0.02em] text-[var(--grok-text-primary)] sm:text-[28px]">
            Performance Report{interview?.jobPosition ? ` — ${interview.jobPosition}` : ""}
          </h1>
          <p className="mt-1 text-[14px] text-[var(--grok-text-secondary)]">
            Multi-dimensional evaluation across{" "}
            <span className="font-mono text-[var(--grok-text-primary)]">
              {feedbackData.length}
            </span>{" "}
            answered question{feedbackData.length === 1 ? "" : "s"}.
          </p>
        </div>

        <div className="flex items-center gap-2.5 print:hidden">
          <button
            type="button"
            onClick={handleDownloadMarkdown}
            className="grok-btn-secondary px-4 py-2 text-[13px]"
          >
            <Download className="h-3.5 w-3.5" />
            Export .md
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="grok-btn-primary px-4 py-2 text-[13px]"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / PDF
          </button>
        </div>
      </div>

      {/* Overall Score & 3-Axis Rubric */}
      <div className="grok-card grid gap-6 p-6 lg:grid-cols-12">
        <div className="flex flex-col justify-center border-b border-[var(--grok-border-tertiary)] pb-5 lg:col-span-4 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-6">
          <div className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[var(--grok-accent)]">
            <TrendingUp className="h-4 w-4" />
            Overall Score
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="font-mono text-[36px] font-semibold leading-none text-[var(--grok-text-primary)]">
              {summary.overall.toFixed(1)}
            </span>
            <span className="font-mono text-[16px] text-[var(--grok-text-tertiary)]">
              / 10
            </span>
          </div>
          <p className="mt-2.5 text-[13px] leading-[20px] text-[var(--grok-text-secondary)]">
            {summary.overall >= 8
              ? "Strong performance—ready for live loops."
              : summary.overall >= 6
              ? "Solid foundation—sharpen depth and concrete examples."
              : "Keep practicing—focus on structure and technical specifics."}
          </p>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-3 lg:col-span-8 lg:pl-2">
          {[
            { label: "Technical Accuracy", val: summary.technical },
            { label: "Clarity & Structure", val: summary.clarity },
            { label: "Depth & Examples", val: summary.depth },
          ].map((axis) => (
            <div
              key={axis.label}
              className="rounded-[12px] border border-[var(--grok-border-secondary)] bg-[var(--grok-surface-elevated)] p-4"
            >
              <span className="text-[12px] font-medium text-[var(--grok-text-secondary)]">
                {axis.label}
              </span>
              <p className="mt-1.5 font-mono text-[22px] font-semibold text-[var(--grok-text-primary)]">
                {axis.val.toFixed(1)}
                <span className="text-[13px] font-normal text-[var(--grok-text-tertiary)]">
                  /10
                </span>
              </p>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[var(--grok-surface-hover)]">
                <div
                  className="h-full rounded-full bg-[var(--grok-accent)] transition-all duration-300"
                  style={{ width: `${Math.min(100, axis.val * 10)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Question-by-Question Breakdown */}
      <div className="space-y-3">
        {feedbackData.map((item, idx) => {
          const isOpen = Boolean(expandedItems[idx]);
          return (
            <div key={item.id} className="grok-panel overflow-hidden">
              <button
                type="button"
                onClick={() => toggleExpanded(idx)}
                className="grok-row flex w-full items-center justify-between gap-4 p-5 text-left"
              >
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px] border border-[var(--grok-border-secondary)] bg-[var(--grok-surface-elevated)] font-mono text-[12px] font-medium text-[var(--grok-text-secondary)]">
                    {idx + 1}
                  </span>
                  <span className="text-[14px] font-medium leading-[22px] text-[var(--grok-text-primary)] sm:text-[15px]">
                    {item.question}
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <span
                    className={`grok-pill px-2.5 py-0.5 font-mono text-[12px] font-semibold ${scoreBadgeClass(
                      item.rating
                    )}`}
                  >
                    {item.rating}/10
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-[var(--grok-text-tertiary)] transition-transform duration-150 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </div>
              </button>

              {isOpen && (
                <div className="space-y-4 border-t border-[var(--grok-border-tertiary)] p-5">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-[12px] border border-[var(--grok-border-secondary)] bg-[var(--grok-surface-elevated)] p-4">
                      <h4 className="mb-1.5 text-[12px] font-semibold text-[var(--grok-text-secondary)]">
                        Your Answer
                      </h4>
                      <p className="whitespace-pre-wrap text-[14px] leading-[22px] text-[var(--grok-text-primary)]">
                        {item.userAnswer}
                      </p>
                    </div>

                    <div className="rounded-[12px] border border-[var(--grok-success)]/30 bg-[var(--grok-surface-elevated)] p-4">
                      <h4 className="mb-1.5 text-[12px] font-semibold text-[var(--grok-success)]">
                        Reference Expected Answer
                      </h4>
                      <p className="text-[14px] leading-[22px] text-[var(--grok-text-secondary)]">
                        {item.correctAnswer}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-[12px] border border-[var(--grok-border-secondary)] bg-[var(--grok-surface-elevated)] p-4">
                    <div className="mb-1.5 flex items-center gap-1.5 text-[12px] font-semibold text-[var(--grok-accent)]">
                      <Sparkles className="h-3.5 w-3.5" />
                      AI Coach Feedback
                    </div>
                    <p className="text-[14px] leading-[22px] text-[var(--grok-text-primary)]">
                      {item.feedback}
                    </p>

                    {(item.strengths?.length > 0 || item.improvements?.length > 0) && (
                      <div className="mt-4 grid gap-4 border-t border-[var(--grok-border-tertiary)] pt-3.5 sm:grid-cols-2">
                        {item.strengths?.length > 0 && (
                          <div>
                            <h5 className="mb-1.5 text-[12px] font-semibold text-[var(--grok-success)]">
                              Strengths
                            </h5>
                            <ul className="space-y-1.5 text-[13px] leading-[20px] text-[var(--grok-text-secondary)]">
                              {item.strengths.map((s, i) => (
                                <li key={i} className="flex items-start gap-2">
                                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--grok-success)]" />
                                  <span>{s}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {item.improvements?.length > 0 && (
                          <div>
                            <h5 className="mb-1.5 text-[12px] font-semibold text-[var(--grok-warn)]">
                              Areas to Improve
                            </h5>
                            <ul className="list-disc space-y-1.5 pl-4 text-[13px] leading-[20px] text-[var(--grok-text-secondary)]">
                              {item.improvements.map((imp, i) => (
                                <li key={i}>{imp}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default FeedbackPage;
