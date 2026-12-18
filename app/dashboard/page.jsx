import React from "react";
import AddNewInterview from "./_components/AddNewInterview";
import InterviewList from "./_components/InterviewList";

function Dashboard() {
  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="text-[24px] font-medium tracking-[-0.025em] text-[var(--grok-text-primary)] sm:text-[28px]">
          Interview Studio
        </h1>
        <p className="text-[15px] leading-[24px] text-[var(--grok-text-secondary)]">
          Create tailored mock interviews, practice live, and track your rubric scores over time.
        </p>
      </div>

      <AddNewInterview />

      <InterviewList />
    </div>
  );
}

export default Dashboard;
