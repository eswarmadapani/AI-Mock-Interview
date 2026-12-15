"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Code2, Lightbulb, Volume2, VolumeX } from "lucide-react";

function QuestionsSections({
  questions = [],
  jobPosition = "",
  currentQuestionIndex,
  setCurrentQuestionIndex,
  answeredQuestions,
  scratchpad,
  setScratchpad,
}) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechRate, setSpeechRate] = useState(1.0);
  const [hint, setHint] = useState("");
  const [loadingHint, setLoadingHint] = useState(false);
  const [showScratchpad, setShowScratchpad] = useState(false);
  const synthRef = useRef(typeof window !== "undefined" ? window.speechSynthesis : null);

  const currentQuestion = questions[currentQuestionIndex];
  const isDsaQuestion =
    currentQuestion?.category?.toLowerCase() === "dsa" ||
    (questions.length >= 17 && currentQuestionIndex >= 15);

  useEffect(() => {
    setHint("");
    if (synthRef.current) {
      synthRef.current.cancel();
      setIsSpeaking(false);
    }
  }, [currentQuestionIndex]);

  useEffect(() => {
    if (isDsaQuestion) {
      setShowScratchpad(true);
    }
  }, [isDsaQuestion, currentQuestionIndex]);

  useEffect(() => {
    return () => {
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    };
  }, []);

  const questionGroups = useMemo(() => {
    const hasCategories = questions.length > 10 && questions.some((q) => q.category);
    if (!hasCategories) {
      return [{ label: null, items: questions.map((q, index) => ({ q, index })) }];
    }
    const groups = [];
    const map = new Map();
    questions.forEach((q, index) => {
      const label = q.category || "General";
      if (!map.has(label)) {
        const group = { label, items: [] };
        map.set(label, group);
        groups.push(group);
      }
      map.get(label).items.push({ q, index });
    });
    return groups;
  }, [questions]);

  const handleListenPause = () => {
    if (typeof window === "undefined" || !synthRef.current || !currentQuestion?.question) {
      return;
    }

    if (!isSpeaking) {
      synthRef.current.cancel();
      const utterance = new window.SpeechSynthesisUtterance(currentQuestion.question);
      utterance.volume = 1;
      utterance.rate = speechRate;
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      synthRef.current.speak(utterance);
      setIsSpeaking(true);
    } else {
      synthRef.current.cancel();
      setIsSpeaking(false);
    }
  };

  const handleGetHint = async () => {
    if (!currentQuestion?.question || loadingHint) return;
    setLoadingHint(true);
    try {
      const res = await fetch("/api/ai/hint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: currentQuestion.question,
          jobPosition,
        }),
      });
      const data = await res.json();
      if (data.success && data.hint) {
        setHint(data.hint);
      }
    } catch (err) {
      console.error("Failed to fetch hint:", err);
    } finally {
      setLoadingHint(false);
    }
  };

  if (!questions.length) {
    return (
      <div className="grok-panel p-6 text-center text-[13px] text-[var(--grok-danger)]">
        No questions found for this interview.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grok-panel overflow-hidden">
        {/* Question Pills Header */}
        <div className="border-b border-[var(--grok-border-tertiary)] bg-[var(--grok-surface-elevated)] p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="font-mono text-[12px] font-medium tabular-nums text-[var(--grok-text-secondary)]">
              {String(currentQuestionIndex + 1).padStart(2, "0")} /{" "}
              {String(questions.length).padStart(2, "0")}
            </span>
            {currentQuestion?.category && (
              <span
                className={`grok-pill px-2.5 py-0.5 text-[11px] font-medium ${
                  isDsaQuestion
                    ? "border-[var(--grok-accent)]/40 text-[var(--grok-accent)]"
                    : "text-[var(--grok-accent)]"
                }`}
              >
                {currentQuestion.category}
              </span>
            )}
          </div>

          <div className="space-y-2.5">
            {questionGroups.map((group) => (
              <div key={group.label || "all"} className="flex flex-wrap items-center gap-1.5">
                {group.label && (
                  <span className="mr-1 min-w-[58px] font-mono text-[11px] font-medium text-[var(--grok-text-tertiary)]">
                    {group.label}
                  </span>
                )}
                {group.items.map(({ index }) => {
                  const isActive = currentQuestionIndex === index;
                  const isAnswered = answeredQuestions.has(index);
                  return (
                    <button
                      key={index}
                      type="button"
                      onClick={() => setCurrentQuestionIndex(index)}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[11px] font-medium transition-colors ${
                        isActive
                          ? "bg-[var(--grok-btn-primary-bg)] text-[var(--grok-btn-primary-text)]"
                          : isAnswered
                          ? "border border-[var(--grok-success)]/40 bg-[var(--grok-surface-hover)] text-[var(--grok-success)] hover:bg-[var(--grok-surface-active)]"
                          : "border border-[var(--grok-border-secondary)] bg-transparent text-[var(--grok-text-secondary)] hover:bg-[var(--grok-surface-hover)] hover:text-[var(--grok-text-primary)]"
                      }`}
                    >
                      {isAnswered && <Check className="h-3 w-3" />}
                      Q{index + 1}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Active Question */}
        <div className="p-6">
          <p className="whitespace-pre-wrap text-[16px] font-medium leading-[26px] text-[var(--grok-text-primary)] sm:text-[17px] sm:leading-[28px]">
            {currentQuestion?.question}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleListenPause}
              className={`grok-btn-secondary px-3 py-1.5 text-[12px] ${
                isSpeaking ? "border-[var(--grok-warn)] text-[var(--grok-warn)]" : ""
              }`}
            >
              {isSpeaking ? (
                <VolumeX className="h-3.5 w-3.5" />
              ) : (
                <Volume2 className="h-3.5 w-3.5" />
              )}
              {isSpeaking ? "Stop Audio" : "Read Aloud"}
            </button>

            <select
              value={speechRate}
              onChange={(e) => setSpeechRate(Number(e.target.value))}
              aria-label="Speech speed"
              className="rounded-full border border-[var(--grok-border-secondary)] bg-[var(--grok-surface-elevated)] px-2.5 py-1.5 font-mono text-[12px] text-[var(--grok-text-secondary)] focus:border-[var(--grok-border-primary)] focus:outline-none"
            >
              <option value={0.9}>0.9x</option>
              <option value={1}>1.0x</option>
              <option value={1.15}>1.15x</option>
            </select>

            <button
              type="button"
              onClick={handleGetHint}
              disabled={loadingHint}
              className="grok-btn-secondary px-3 py-1.5 text-[12px] disabled:opacity-50"
            >
              <Lightbulb className="h-3.5 w-3.5 text-[var(--grok-warn)]" />
              {loadingHint ? "Thinking..." : "AI Hint"}
            </button>

            <button
              type="button"
              onClick={() => setShowScratchpad((prev) => !prev)}
              className={`${
                showScratchpad ? "grok-btn-primary" : "grok-btn-secondary"
              } px-3 py-1.5 text-[12px]`}
            >
              <Code2 className="h-3.5 w-3.5" />
              {showScratchpad ? "Hide Scratchpad" : "Code / Notes Pad"}
            </button>
          </div>

          {hint && (
            <div className="mt-4 rounded-[12px] border border-[var(--grok-border-secondary)] bg-[var(--grok-surface-elevated)] p-3.5 text-[13px] leading-[20px] text-[var(--grok-text-secondary)]">
              <span className="font-semibold text-[var(--grok-warn)]">Hint: </span>
              {hint}
            </div>
          )}
        </div>

        {/* Footer Navigation */}
        <div className="flex items-center justify-between border-t border-[var(--grok-border-tertiary)] bg-[var(--grok-surface-elevated)] px-4 py-3">
          <button
            type="button"
            onClick={() => setCurrentQuestionIndex(Math.max(0, currentQuestionIndex - 1))}
            disabled={currentQuestionIndex === 0}
            className="grok-btn-secondary px-3.5 py-1.5 text-[12px] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Previous
          </button>

          <span className="font-mono text-[12px] tabular-nums text-[var(--grok-text-tertiary)]">
            {answeredQuestions.size} / {questions.length} answered
          </span>

          <button
            type="button"
            onClick={() =>
              setCurrentQuestionIndex(Math.min(questions.length - 1, currentQuestionIndex + 1))
            }
            disabled={currentQuestionIndex >= questions.length - 1}
            className="grok-btn-primary px-3.5 py-1.5 text-[12px] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Optional / Auto-Expanded Code & Notes Scratchpad */}
      {showScratchpad && (
        <div
          className={`grok-panel p-4 ${
            isDsaQuestion ? "border-[var(--grok-accent)]/50" : ""
          }`}
        >
          <div className="mb-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-[12px] font-semibold text-[var(--grok-text-primary)]">
                Code &amp; Architecture Scratchpad
              </span>
              {isDsaQuestion && (
                <span className="grok-pill border-[var(--grok-accent)]/40 px-2 py-0.5 text-[10px] font-medium text-[var(--grok-accent)]">
                  DSA Workspace
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setScratchpad("")}
              className="text-[12px] text-[var(--grok-text-tertiary)] transition-colors hover:text-[var(--grok-text-primary)]"
            >
              Clear
            </button>
          </div>
          <textarea
            rows={isDsaQuestion ? 9 : 7}
            value={scratchpad}
            onChange={(e) => setScratchpad(e.target.value)}
            placeholder={
              isDsaQuestion
                ? "// Write your algorithm, edge cases, and time/space complexity here..."
                : "// Outline pseudocode, SQL queries, complexity analysis, or system components..."
            }
            className="w-full rounded-[10px] border border-[var(--grok-border-secondary)] bg-[var(--grok-surface-elevated)] p-3 font-mono text-[13px] leading-[20px] text-[var(--grok-text-primary)] placeholder:text-[var(--grok-text-tertiary)] focus:border-[var(--grok-border-primary)] focus:outline-none"
          />
        </div>
      )}
    </div>
  );
}

export default QuestionsSections;
