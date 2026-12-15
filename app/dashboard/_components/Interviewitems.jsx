"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { parseMockInterviewResp } from "../../../lib/interview-utils";
import { BarChart2, Calendar, Play, Trash2 } from "lucide-react";

function Interviewitems({ interview, avgScore, answeredCount = 0, onDelete }) {
  const router = useRouter();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const { metadata, questions } = parseMockInterviewResp(interview?.jsonMockResp);
  const totalQuestions = questions.length || metadata.questionCount || 5;
  const formattedDate = interview?.createdAt
    ? new Date(interview.createdAt).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "Recent";

  const onStart = () => {
    router.push(`/dashboard/interview/${interview?.mockId}/start`);
  };

  const onFeedback = () => {
    router.push(`/dashboard/interview/${interview?.mockId}/feedback`);
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const response = await fetch(`/api/mock-interview/${interview.mockId}`, {
        method: "DELETE",
      });
      if (response.ok) {
        onDelete(interview.mockId);
        setShowDeleteConfirm(false);
      }
    } catch (error) {
      console.error("Error deleting interview:", error);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="grok-card relative flex flex-col justify-between p-5 transition-colors hover:border-[var(--grok-border-primary)]">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="grok-pill px-2.5 py-0.5 text-[11px] font-medium text-[var(--grok-text-primary)]">
              {metadata.interviewType || "Mixed"}
            </span>
            <span className="grok-pill px-2.5 py-0.5 text-[11px] font-medium text-[var(--grok-text-secondary)]">
              {metadata.difficulty || "Mid-Level"}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowDeleteConfirm(true)}
            className="rounded-full p-1.5 text-[var(--grok-text-tertiary)] transition-colors hover:bg-[var(--grok-danger)]/10 hover:text-[var(--grok-danger)]"
            title="Delete interview"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>

        <h3 className="mt-3 text-[16px] font-medium tracking-[-0.01em] text-[var(--grok-text-primary)]">
          {interview?.jobPosition}
        </h3>
        <p className="mt-1 line-clamp-2 text-[13px] leading-[1.45] text-[var(--grok-text-secondary)]">
          {interview?.jobDesc}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[12px] text-[var(--grok-text-secondary)]">
          <span>{interview?.jobExperience} yrs exp</span>
          <span className="text-[var(--grok-text-tertiary)]">•</span>
          <span>
            {answeredCount}/{totalQuestions} answered
          </span>
          {typeof avgScore === "number" && avgScore > 0 && (
            <>
              <span className="text-[var(--grok-text-tertiary)]">•</span>
              <span className="font-semibold text-[var(--grok-success)]">
                {avgScore.toFixed(1)}/10
              </span>
            </>
          )}
        </div>

        <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-[var(--grok-text-tertiary)]">
          <Calendar className="h-3 w-3" />
          <span>{formattedDate}</span>
        </div>
      </div>

      <div className="mt-5 flex gap-2">
        <button
          type="button"
          onClick={onFeedback}
          className="grok-btn-secondary flex-1 px-3 py-2 text-[13px]"
        >
          <BarChart2 className="h-3.5 w-3.5" />
          Feedback
        </button>
        <button
          type="button"
          onClick={onStart}
          className="grok-btn-primary flex-1 px-3 py-2 text-[13px]"
        >
          <Play className="h-3.5 w-3.5" />
          Start
        </button>
      </div>

      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-[var(--grok-radius-overlay)] border border-[var(--grok-border-secondary)] bg-[var(--grok-surface-card)] p-6 shadow-[var(--grok-shadow-lg)]">
            <h4 className="text-[16px] font-medium text-[var(--grok-text-primary)]">
              Delete interview?
            </h4>
            <p className="mt-1.5 text-[13px] leading-[1.5] text-[var(--grok-text-secondary)]">
              This removes the interview and all recorded answers permanently.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                disabled={deleting}
                className="grok-btn-secondary px-4 py-2 text-[13px]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="inline-flex items-center justify-center rounded-full bg-[var(--grok-danger)] px-4 py-2 text-[13px] font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Interviewitems;
