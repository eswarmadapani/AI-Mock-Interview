"use client";

import React, { useState } from "react";
import { useSafeUser as useUser } from "../../../lib/use-safe-user";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { FileText, Plus, Sparkles, Upload, X } from "lucide-react";

const INTERVIEW_TYPES = ["Mixed", "Technical", "Behavioral", "System Design"];
const DIFFICULTIES = ["Junior", "Mid-Level", "Senior", "Staff"];
const TOTAL_QUESTIONS = 17;

function AddNewInterview() {
  const [formOpen, setFormOpen] = useState(false);
  const [jobPosition, setJobPosition] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [jobExperience, setJobExperience] = useState("");
  const [interviewType, setInterviewType] = useState("Mixed");
  const [difficulty, setDifficulty] = useState("Mid-Level");
  const [resumeContext, setResumeContext] = useState("");
  const [resumeFileName, setResumeFileName] = useState("");
  const [parsingResume, setParsingResume] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { user } = useUser();
  const router = useRouter();

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isPdf =
      file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    const maxBytes = isPdf ? 4 * 1024 * 1024 : 512 * 1024;
    if (file.size > maxBytes) {
      toast.error(
        isPdf
          ? "Please upload a PDF file under 4 MB."
          : "Please upload a text/markdown file under 512 KB."
      );
      return;
    }

    setParsingResume(true);
    try {
      if (isPdf) {
        const formData = new FormData();
        formData.append("file", file);
        const res = await fetch("/api/parse-resume", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();
        if (!res.ok || !data.success || !data.text?.trim()) {
          throw new Error(
            data.error || "Could not extract text from PDF. Please paste your resume highlights."
          );
        }
        setResumeContext(data.text.slice(0, 6000));
        setResumeFileName(data.fileName || file.name);
        toast.success(`Extracted text from ${data.fileName || file.name}`);
      } else {
        const text = await file.text();
        if (!text.trim()) {
          throw new Error("The selected file is empty.");
        }
        setResumeContext(text.slice(0, 6000));
        setResumeFileName(file.name);
        toast.success(`Loaded ${file.name}`);
      }
    } catch (err) {
      toast.error(err.message || "Could not read file. Try pasting your highlights instead.");
    } finally {
      setParsingResume(false);
      e.target.value = "";
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!user?.primaryEmailAddress?.emailAddress) {
      toast.error("Please sign in to create an interview.");
      return;
    }

    if (resumeContext.trim().length < 30) {
      toast.error(
        "Resume is required: upload a .pdf/.txt/.md file or paste at least 30 characters of your resume."
      );
      return;
    }

    setIsLoading(true);
    try {
      const aiRes = await fetch("/api/ai/generate-questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobPosition,
          jobDescription,
          jobExperience,
          interviewType,
          difficulty,
          questionCount: TOTAL_QUESTIONS,
          resumeContext,
        }),
      });

      const aiData = await aiRes.json();
      if (!aiRes.ok || !aiData.success || !Array.isArray(aiData.questions)) {
        throw new Error(aiData.error || "Failed to generate interview questions.");
      }

      const saveRes = await fetch("/api/interviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          interviewQuestions: aiData.questions,
          metadata: {
            interviewType,
            difficulty,
            questionCount: aiData.questions.length,
            hasResumeContext: true,
            source: aiData.source,
          },
          jobPosition,
          jobDescription,
          jobExperience,
          userEmail: user.primaryEmailAddress.emailAddress,
        }),
      });

      const saved = await saveRes.json();
      if (!saveRes.ok || !saved.success || !saved.data?.mockId) {
        throw new Error(saved.error || "Failed to save interview.");
      }

      toast.success("17-question interview ready! Launching setup lobby...");
      setFormOpen(false);
      router.push(`/dashboard/interview/${saved.data.mockId}`);
    } catch (err) {
      console.error("Interview generation error:", err);
      toast.error(err.message || "Could not create interview.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={() => setFormOpen(true)}
        className="grok-composer group flex w-full flex-col items-start justify-between gap-4 px-5 py-4 text-left transition-colors hover:border-[var(--grok-border-primary)] sm:flex-row sm:items-center"
      >
        <div className="flex items-center gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--grok-border-secondary)] bg-[var(--grok-surface-card)] text-[var(--grok-text-primary)] transition-transform group-hover:scale-105">
            <Sparkles className="h-4 w-4 text-[var(--grok-accent)]" />
          </div>
          <div>
            <h3 className="text-[15px] font-medium text-[var(--grok-text-primary)]">
              New Mock Interview
            </h3>
            <p className="text-[13px] text-[var(--grok-text-secondary)]">
              Upload your resume for a 17-question loop (10 Technical · 5 Projects · 2 DSA)
            </p>
          </div>
        </div>
        <span className="grok-btn-primary shrink-0 px-4 py-2 text-[13px]">
          <Plus className="h-4 w-4" />
          Configure Session
        </span>
      </button>

      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-[var(--grok-radius-overlay)] border border-[var(--grok-border-secondary)] bg-[var(--grok-surface-card)] p-6 shadow-[var(--grok-shadow-lg)] sm:p-7">
            <button
              type="button"
              aria-label="Close form"
              onClick={() => setFormOpen(false)}
              className="absolute right-5 top-5 rounded-full p-1.5 text-[var(--grok-text-tertiary)] transition-colors hover:bg-[var(--grok-surface-hover)] hover:text-[var(--grok-text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-5">
              <div className="grok-pill mb-3 px-2.5 py-1 text-[11px] font-medium text-[var(--grok-text-secondary)]">
                <Sparkles className="h-3 w-3 text-[var(--grok-accent)]" />
                AI Interview Builder
              </div>
              <h3 className="text-[20px] font-medium tracking-[-0.02em] text-[var(--grok-text-primary)]">
                Configure your mock interview
              </h3>
              <p className="mt-1 text-[13px] text-[var(--grok-text-secondary)]">
                Customize focus, seniority, and upload your resume to personalize the loop.
              </p>

              <div className="mt-3 inline-flex flex-wrap items-center gap-2 rounded-full border border-[var(--grok-border-secondary)] bg-[var(--grok-surface-elevated)] px-3 py-1.5 font-mono text-[11px] text-[var(--grok-text-secondary)]">
                <span className="font-semibold text-[var(--grok-text-primary)]">
                  17 Questions:
                </span>
                <span>10 Technical</span>
                <span className="text-[var(--grok-text-tertiary)]">·</span>
                <span>5 Projects</span>
                <span className="text-[var(--grok-text-tertiary)]">·</span>
                <span>2 DSA</span>
              </div>
            </div>

            <form onSubmit={onSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[12px] font-medium text-[var(--grok-text-secondary)]">
                    Job Role / Position *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Full Stack Engineer"
                    value={jobPosition}
                    onChange={(e) => setJobPosition(e.target.value)}
                    className="w-full rounded-[var(--grok-radius-control)] border border-[var(--grok-border-secondary)] bg-[var(--grok-surface-elevated)] px-3.5 py-2 text-[14px] text-[var(--grok-text-primary)] placeholder:text-[var(--grok-text-tertiary)] focus:border-[var(--grok-border-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--grok-accent)]/20"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[12px] font-medium text-[var(--grok-text-secondary)]">
                    Years of Experience *
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="40"
                    required
                    placeholder="e.g. 3"
                    value={jobExperience}
                    onChange={(e) => setJobExperience(e.target.value)}
                    className="w-full rounded-[var(--grok-radius-control)] border border-[var(--grok-border-secondary)] bg-[var(--grok-surface-elevated)] px-3.5 py-2 text-[14px] text-[var(--grok-text-primary)] placeholder:text-[var(--grok-text-tertiary)] focus:border-[var(--grok-border-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--grok-accent)]/20"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-[var(--grok-text-secondary)]">
                  Tech Stack / Job Description *
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="e.g. Next.js, TypeScript, PostgreSQL, Redis, distributed caching, CI/CD"
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  className="w-full rounded-[var(--grok-radius-control)] border border-[var(--grok-border-secondary)] bg-[var(--grok-surface-elevated)] px-3.5 py-2 text-[14px] text-[var(--grok-text-primary)] placeholder:text-[var(--grok-text-tertiary)] focus:border-[var(--grok-border-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--grok-accent)]/20"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[12px] font-medium text-[var(--grok-text-secondary)]">
                    Interview Focus
                  </label>
                  <select
                    value={interviewType}
                    onChange={(e) => setInterviewType(e.target.value)}
                    className="w-full rounded-[var(--grok-radius-control)] border border-[var(--grok-border-secondary)] bg-[var(--grok-surface-elevated)] px-3 py-2 text-[13px] text-[var(--grok-text-primary)] focus:border-[var(--grok-border-primary)] focus:outline-none"
                  >
                    {INTERVIEW_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-[12px] font-medium text-[var(--grok-text-secondary)]">
                    Difficulty
                  </label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    className="w-full rounded-[var(--grok-radius-control)] border border-[var(--grok-border-secondary)] bg-[var(--grok-surface-elevated)] px-3 py-2 text-[13px] text-[var(--grok-text-primary)] focus:border-[var(--grok-border-primary)] focus:outline-none"
                  >
                    {DIFFICULTIES.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                  <label className="text-[12px] font-medium text-[var(--grok-text-secondary)]">
                    Resume / Project Highlights *
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--grok-border-secondary)] bg-[var(--grok-surface-elevated)] px-2.5 py-1 text-[11px] font-medium text-[var(--grok-accent)] transition-colors hover:border-[var(--grok-border-primary)]">
                    <Upload className="h-3 w-3" />
                    <span>{parsingResume ? "Extracting..." : "Upload .pdf / .txt / .md"}</span>
                    <input
                      type="file"
                      accept=".pdf,.txt,.md,application/pdf,text/plain,text/markdown"
                      onChange={handleResumeUpload}
                      disabled={parsingResume}
                      className="hidden"
                    />
                  </label>
                </div>

                {resumeFileName && (
                  <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-[var(--grok-border-secondary)] bg-[var(--grok-surface-elevated)] px-2.5 py-1 text-[11px] text-[var(--grok-text-secondary)]">
                    <FileText className="h-3 w-3 text-[var(--grok-success)]" />
                    <span>{resumeFileName}</span>
                  </div>
                )}

                <textarea
                  rows={4}
                  required
                  minLength={30}
                  placeholder="Upload your resume (.pdf, .txt, .md) or paste your experience, projects, and technical skills (min 30 chars)..."
                  value={resumeContext}
                  onChange={(e) => setResumeContext(e.target.value)}
                  className="w-full rounded-[var(--grok-radius-control)] border border-[var(--grok-border-secondary)] bg-[var(--grok-surface-elevated)] px-3.5 py-2 text-[13px] leading-[1.5] text-[var(--grok-text-primary)] placeholder:text-[var(--grok-text-tertiary)] focus:border-[var(--grok-border-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--grok-accent)]/20"
                />
                <p className="mt-1 text-[11px] text-[var(--grok-text-tertiary)]">
                  Required · Used to generate 10 Technical, 5 Project deep-dive, and 2 DSA questions.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="grok-btn-secondary px-4 py-2 text-[13px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading || parsingResume}
                  className="grok-btn-primary px-5 py-2 text-[13px] disabled:opacity-60"
                >
                  {isLoading ? (
                    <>
                      <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[var(--grok-btn-primary-text)] border-t-transparent" />
                      Generating 17 Questions...
                    </>
                  ) : (
                    "Generate Interview"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AddNewInterview;
