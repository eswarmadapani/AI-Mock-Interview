import React from 'react';
import Header from './_components/Header';

function DashboardLayout({ children }) {
  return (
    <div className="min-h-screen bg-[var(--grok-bg)] text-[var(--grok-text-primary)]">
      <Header />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {children}
      </main>
    </div>
  );
}

export default DashboardLayout;
