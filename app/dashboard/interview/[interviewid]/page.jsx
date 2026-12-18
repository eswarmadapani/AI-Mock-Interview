"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Webcam from "react-webcam";
import { parseMockInterviewResp } from "../../../../lib/interview-utils";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Lightbulb,
  Video,
  VideoOff,
} from "lucide-react";

function InterviewLobby({ params }) {
  const realParams = typeof params?.then === "function" ? React.use(params) : params;
  const interviewId = realParams?.interviewid;

  const [interviewData, setInterviewData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cameraEnabled, setCameraEnabled] = useState(false);

  useEffect(() => {
    if (!interviewId) {
      setError("No interview ID found in the URL.");
      setLoading(false);
      return;
    }

    const loadInterview = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/mock-interview/${encodeURIComponent(interviewId)}`);
        const data = await res.json();
        if (!res.ok || !data.success || !data.data) {
          throw new Error(data.error || "Interview not found.");
        }
        setInterviewData(data.data);
      } catch (err) {
        setError(err.message || "Error loading interview details.");
      } finally {
        setLoading(false);
      }
    };

    loadInterview();
  }, [interviewId]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-2 border-[var(--grok-text-primary)] border-t-transparent" />
          <p className="text-[13px] text-[var(--grok-text-secondary)]">
            Loading interview setup...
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

  const { metadata, questions } = parseMockInterviewResp(interviewData?.jsonMockResp);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <Link
          href="/dashboard"
          className="mb-3 inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--grok-text-secondary)] transition-colors hover:text-[var(--grok-text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Dashboard
        </Link>
        <h1 className="text-[24px] font-semibold tracking-[-0.02em] text-[var(--grok-text-primary)] sm:text-[28px]">
          Pre-Interview Check
        </h1>
        <p className="mt-1 text-[15px] leading-[24px] text-[var(--grok-text-secondary)]">
          Review your session brief and test your camera before entering the live room.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Interview Brief */}
        <div className="space-y-4 lg:col-span-7">
          <div className="grok-card p-6">
            <div className="mb-5 flex items-center gap-2 text-[14px] font-semibold tracking-[-0.01em] text-[var(--grok-text-primary)]">
              <Briefcase className="h-4 w-4 text-[var(--grok-accent)]" />
              Session Brief
            </div>

            <dl className="space-y-4">
              <div>
                <dt className="text-[12px] font-medium text-[var(--grok-text-tertiary)]">
                  Target Role
                </dt>
                <dd className="mt-1 text-[16px] font-semibold text-[var(--grok-text-primary)]">
                  {interviewData?.jobPosition}
                </dd>
              </div>

              <div className="border-t border-[var(--grok-border-tertiary)] pt-4">
                <dt className="text-[12px] font-medium text-[var(--grok-text-tertiary)]">
                  Tech Stack / Job Description
                </dt>
                <dd className="mt-1 text-[14px] leading-[22px] text-[var(--grok-text-secondary)]">
                  {interviewData?.jobDesc}
                </dd>
              </div>

              <div className="flex flex-wrap gap-2 border-t border-[var(--grok-border-tertiary)] pt-4">
                <span className="grok-pill px-3 py-1 text-[12px] font-medium">
                  <span className="font-mono text-[var(--grok-text-primary)]">
                    {interviewData?.jobExperience}
                  </span>{" "}
                  yrs experience
                </span>
                <span className="grok-pill px-3 py-1 text-[12px] font-medium text-[var(--grok-accent)]">
                  {metadata.interviewType || "Mixed"} Focus
                </span>
                <span className="grok-pill px-3 py-1 text-[12px] font-medium">
                  {metadata.difficulty || "Mid-Level"}
                </span>
                <span className="grok-pill px-3 py-1 text-[12px] font-medium text-[var(--grok-success)]">
                  <span className="font-mono">{questions.length}</span> Questions
                </span>
              </div>
            </dl>
          </div>

          <div className="grok-panel p-5">
            <div className="flex items-center gap-2 text-[13px] font-semibold text-[var(--grok-text-primary)]">
              <Lightbulb className="h-4 w-4 text-[var(--grok-warn)]" />
              How this session works
            </div>
            <ul className="mt-3 space-y-2 text-[13px] leading-[20px] text-[var(--grok-text-secondary)]">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--grok-success)]" />
                <span>
                  Listen to each question aloud or read it, then answer via microphone or text editor.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--grok-success)]" />
                <span>
                  Use the built-in Code &amp; Notes pad or request an AI Hint whenever needed.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--grok-success)]" />
                <span>
                  Camera video stays local in your browser—we never upload or store raw video.
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Right: Webcam Check */}
        <div className="lg:col-span-5">
          <div className="grok-card flex h-full flex-col justify-between p-6">
            <div>
              <div className="mb-4 flex items-center justify-between">
                <span className="text-[14px] font-semibold text-[var(--grok-text-primary)]">
                  Camera Preview
                </span>
                <span
                  className={`grok-pill px-2.5 py-0.5 text-[11px] font-medium ${
                    cameraEnabled
                      ? "text-[var(--grok-success)]"
                      : "text-[var(--grok-text-tertiary)]"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      cameraEnabled
                        ? "bg-[var(--grok-success)]"
                        : "bg-[var(--grok-text-tertiary)]"
                    }`}
                  />
                  {cameraEnabled ? "Active" : "Off"}
                </span>
              </div>

              <div className="flex aspect-video w-full items-center justify-center overflow-hidden rounded-[12px] border border-[var(--grok-border-secondary)] bg-[var(--grok-surface-elevated)]">
                {cameraEnabled ? (
                  <Webcam
                    mirrored
                    audio={false}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="px-4 text-center">
                    <VideoOff className="mx-auto mb-2 h-7 w-7 text-[var(--grok-text-tertiary)]" />
                    <p className="text-[12px] text-[var(--grok-text-tertiary)]">
                      Camera is optional—enable to practice on-camera presence
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => setCameraEnabled((prev) => !prev)}
                className="grok-btn-secondary w-full px-4 py-2.5 text-[13px]"
              >
                {cameraEnabled ? (
                  <>
                    <VideoOff className="h-4 w-4" /> Disable Camera
                  </>
                ) : (
                  <>
                    <Video className="h-4 w-4" /> Enable Camera
                  </>
                )}
              </button>

              <Link
                href={`/dashboard/interview/${interviewId}/start`}
                className="grok-btn-primary w-full px-5 py-3 text-[14px]"
              >
                Start Live Interview
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default InterviewLobby;
