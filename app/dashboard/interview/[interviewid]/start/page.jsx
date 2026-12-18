"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { parseMockInterviewResp } from "../../../../../lib/interview-utils";
import QuestionsSections from "./_components/QuestionsSections";
import { ArrowLeft, Clock } from "lucide-react";

const RecordAns = dynamic(() => import("./_components/RecordAns"), { ssr: false });

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function StartInterview({ params }) {
  const unwrappedParams = typeof params?.then === "function" ? React.use(params) : params;
  const interviewId = unwrappedParams?.interviewid;

  const [interviewData, setInterviewData] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [metadata, setMetadata] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answeredQuestions, setAnsweredQuestions] = useState(new Set());
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [scratchpad, setScratchpad] = useState("");

  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!interviewId) {
      setError("No interview ID found in the URL.");
      setLoading(false);
      return;
    }

    const loadSession = async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await fetch(`/api/mock-interview/${encodeURIComponent(interviewId)}`);
        const data = await res.json();
        if (!res.ok || !data.success || !data.data) {
          throw new Error(data.error || "Interview not found.");
        }

        const interview = data.data;
        setInterviewData(interview);

        const parsed = parseMockInterviewResp(interview.jsonMockResp);
        if (!parsed.questions.length) {
          throw new Error("No questions found for this interview.");
        }
        setQuestions(parsed.questions);
        setMetadata(parsed.metadata || {});

        // Restore already-answered questions if resuming
        const ansRes = await fetch(`/api/user-answers?mockId=${encodeURIComponent(interviewId)}`);
        const ansData = await ansRes.json();
        if (ansData.success && Array.isArray(ansData.data)) {
          const answeredTexts = new Set(ansData.data.map((a) => a.question));
          const initialIndices = new Set();
          parsed.questions.forEach((q, idx) => {
            if (answeredTexts.has(q.question)) initialIndices.add(idx);
          });
          setAnsweredQuestions(initialIndices);
        }
      } catch (err) {
        setError(err.message || "Error loading interview details.");
      } finally {
        setLoading(false);
      }
    };

    loadSession();
  }, [interviewId]);

  if (loading) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-2 border-[var(--grok-text-primary)] border-t-transparent" />
          <p className="text-[13px] text-[var(--grok-text-secondary)]">
            Preparing interview room...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="grok-card mx-auto max-w-md p-6 text-center">
        <p className="text-[14px] font-medium text-[var(--grok-danger)]">{error}</p>
        <Link
          href="/dashboard"
          className="grok-btn-primary mt-5 px-5 py-2 text-[13px]"
        >
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const progressPct = questions.length
    ? Math.round((answeredQuestions.size / questions.length) * 100)
    : 0;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Top Session Bar */}
      <div className="grok-panel flex flex-wrap items-center justify-between gap-4 px-5 py-3.5">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="grok-btn-secondary h-8 w-8"
            title="Back to Dashboard"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-[15px] font-semibold tracking-[-0.01em] text-[var(--grok-text-primary)]">
              {interviewData?.jobPosition}
            </h1>
            <div className="flex items-center gap-2 text-[12px] text-[var(--grok-text-secondary)]">
              <span>{metadata.interviewType || "Mixed"}</span>
              <span className="text-[var(--grok-text-tertiary)]">•</span>
              <span>{metadata.difficulty || "Mid-Level"}</span>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-4">
          <div className="hidden items-center gap-2.5 sm:flex">
            <span className="whitespace-nowrap font-mono text-[12px] tabular-nums text-[var(--grok-text-secondary)]">
              {answeredQuestions.size}/{questions.length}
            </span>
            <div className="h-1.5 w-28 overflow-hidden rounded-full bg-[var(--grok-surface-hover)]">
              <div
                className="h-full rounded-full bg-[var(--grok-success)] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <div className="grok-pill whitespace-nowrap px-3 py-1.5 font-mono text-[12px] font-medium tabular-nums text-[var(--grok-text-primary)]">
            <Clock className="h-3.5 w-3.5 text-[var(--grok-accent)]" />
            {formatTime(elapsedSeconds)}
          </div>
        </div>
      </div>

      {/* Main Studio Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <QuestionsSections
            questions={questions}
            jobPosition={interviewData?.jobPosition}
            currentQuestionIndex={currentQuestionIndex}
            setCurrentQuestionIndex={setCurrentQuestionIndex}
            answeredQuestions={answeredQuestions}
            scratchpad={scratchpad}
            setScratchpad={setScratchpad}
          />
        </div>

        <div className="lg:col-span-6">
          <RecordAns
            questions={questions}
            mockId={interviewData?.mockId || interviewId}
            interviewId={interviewId}
            jobPosition={interviewData?.jobPosition}
            difficulty={metadata.difficulty || "Mid-Level"}
            currentQuestionIndex={currentQuestionIndex}
            setCurrentQuestionIndex={setCurrentQuestionIndex}
            answeredQuestions={answeredQuestions}
            setAnsweredQuestions={setAnsweredQuestions}
            scratchpad={scratchpad}
          />
        </div>
      </div>
    </div>
  );
}

export default StartInterview;
