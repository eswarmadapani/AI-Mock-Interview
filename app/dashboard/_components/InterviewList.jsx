"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useSafeUser as useUser } from "../../../lib/use-safe-user";
import Interviewitems from "./Interviewitems";
import { parseMockInterviewResp } from "../../../lib/interview-utils";
import { Award, CheckCircle2, Layers, Search, TrendingUp } from "lucide-react";

function InterviewList() {
  const { user } = useUser();
  const [interviewList, setInterviewList] = useState([]);
  const [answersByMockId, setAnswersByMockId] = useState({});
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");

  useEffect(() => {
    if (user?.primaryEmailAddress?.emailAddress) {
      fetchInterviewsAndStats(user.primaryEmailAddress.emailAddress);
    }
  }, [user]);

  const fetchInterviewsAndStats = async (email) => {
    try {
      setLoading(true);
      const res = await fetch(`/api/interviews?email=${encodeURIComponent(email)}`);
      const data = await res.json();
      const interviews = data.success && Array.isArray(data.data) ? data.data : [];
      setInterviewList(interviews);

      if (interviews.length > 0) {
        const mockIds = interviews.map((i) => i.mockId).join(",");
        const ansRes = await fetch(`/api/user-answers?mockIds=${encodeURIComponent(mockIds)}`);
        const ansData = await ansRes.json();
        if (ansData.success && Array.isArray(ansData.data)) {
          const grouped = {};
          for (const ans of ansData.data) {
            if (!grouped[ans.mockIdRef]) grouped[ans.mockIdRef] = [];
            grouped[ans.mockIdRef].push(ans);
          }
          setAnswersByMockId(grouped);
        }
      }
    } catch (error) {
      console.error("Error fetching interview list:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteInterview = (mockId) => {
    setInterviewList((prev) => prev.filter((item) => item.mockId !== mockId));
    setAnswersByMockId((prev) => {
      const next = { ...prev };
      delete next[mockId];
      return next;
    });
  };

  const analytics = useMemo(() => {
    const totalInterviews = interviewList.length;
    const allAnswers = Object.values(answersByMockId).flat();
    const totalAnswered = allAnswers.length;
    const rated = allAnswers.filter((a) => Number(a.rating) > 0);
    const avgScore =
      rated.length > 0
        ? rated.reduce((sum, a) => sum + Number(a.rating), 0) / rated.length
        : 0;

    let bestScore = 0;
    for (const item of interviewList) {
      const answers = answersByMockId[item.mockId] || [];
      if (answers.length > 0) {
        const interviewAvg =
          answers.reduce((s, a) => s + (Number(a.rating) || 0), 0) / answers.length;
        if (interviewAvg > bestScore) bestScore = interviewAvg;
      }
    }

    return { totalInterviews, totalAnswered, avgScore, bestScore };
  }, [interviewList, answersByMockId]);

  const filteredInterviews = useMemo(() => {
    return interviewList.filter((item) => {
      const { metadata } = parseMockInterviewResp(item.jsonMockResp);
      const itemType = metadata.interviewType || "Mixed";
      const matchesType = typeFilter === "All" || itemType === typeFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.jobPosition?.toLowerCase().includes(q) ||
        item.jobDesc?.toLowerCase().includes(q);
      return matchesType && matchesSearch;
    });
  }, [interviewList, searchQuery, typeFilter]);

  return (
    <div className="space-y-8">
      {/* Analytics Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          {
            label: "Total Interviews",
            value: analytics.totalInterviews,
            icon: Layers,
            accent: "text-[var(--grok-accent)]",
          },
          {
            label: "Questions Answered",
            value: analytics.totalAnswered,
            icon: CheckCircle2,
            accent: "text-[var(--grok-success)]",
          },
          {
            label: "Average Score",
            value: analytics.avgScore > 0 ? `${analytics.avgScore.toFixed(1)}/10` : "—",
            icon: TrendingUp,
            accent: "text-[var(--grok-warn)]",
          },
          {
            label: "Best Session",
            value: analytics.bestScore > 0 ? `${analytics.bestScore.toFixed(1)}/10` : "—",
            icon: Award,
            accent: "text-[var(--grok-text-primary)]",
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="grok-card p-4">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-medium text-[var(--grok-text-secondary)]">
                  {stat.label}
                </span>
                <Icon className={`h-4 w-4 ${stat.accent}`} />
              </div>
              <p className="mt-2 font-mono text-2xl font-medium tracking-tight text-[var(--grok-text-primary)]">
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Previous Interviews Header + Filters */}
      <div>
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <h2 className="text-[18px] font-medium tracking-[-0.015em] text-[var(--grok-text-primary)]">
            Your Mock Interviews
          </h2>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--grok-text-tertiary)]" />
              <input
                type="text"
                placeholder="Search role or stack..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-48 rounded-full border border-[var(--grok-border-secondary)] bg-[var(--grok-surface-elevated)] py-1.5 pl-9 pr-3.5 text-[13px] text-[var(--grok-text-primary)] placeholder:text-[var(--grok-text-tertiary)] focus:border-[var(--grok-border-primary)] focus:outline-none sm:w-56"
              />
            </div>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="rounded-full border border-[var(--grok-border-secondary)] bg-[var(--grok-surface-elevated)] px-3.5 py-1.5 text-[13px] font-medium text-[var(--grok-text-primary)] focus:border-[var(--grok-border-primary)] focus:outline-none"
            >
              <option value="All">All Types</option>
              <option value="Mixed">Mixed</option>
              <option value="Technical">Technical</option>
              <option value="Behavioral">Behavioral</option>
              <option value="System Design">System Design</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="grok-card h-44 animate-pulse"
              />
            ))}
          </div>
        ) : filteredInterviews.length === 0 ? (
          <div className="grok-card border-dashed p-10 text-center">
            <p className="text-[14px] font-medium text-[var(--grok-text-secondary)]">
              {interviewList.length === 0
                ? "No mock interviews yet. Create your first session above to get started."
                : "No interviews match your search filter."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredInterviews.map((interview) => {
              const answers = answersByMockId[interview.mockId] || [];
              const rated = answers.filter((a) => Number(a.rating) > 0);
              const avgScore =
                rated.length > 0
                  ? rated.reduce((s, a) => s + Number(a.rating), 0) / rated.length
                  : undefined;

              return (
                <Interviewitems
                  key={interview.mockId || interview.id}
                  interview={interview}
                  answeredCount={answers.length}
                  avgScore={avgScore}
                  onDelete={handleDeleteInterview}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default InterviewList;
