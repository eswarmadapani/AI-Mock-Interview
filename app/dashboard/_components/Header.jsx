"use client";

import React, { useState } from "react";
import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import { isClerkConfigured } from "../../../components/AuthProvider";
import { grokClerkAppearance } from "../../../lib/clerk-appearance";
import { usePathname } from "next/navigation";
import ThemeToggle from "../../../components/ThemeToggle";
import { Brain, Menu, X } from "lucide-react";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Questions", href: "/dashboard/questions" },
  { label: "How it works", href: "/dashboard/how-it-works" },
];

function Header() {
  const path = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="grok-glass sticky top-0 z-40">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-[var(--grok-radius-control)] border border-[var(--grok-border-secondary)] bg-[var(--grok-surface-elevated)] text-[var(--grok-text-primary)]">
            <Brain className="h-4 w-4" />
          </div>
          <span className="text-[15px] font-medium tracking-[-0.015em] text-[var(--grok-text-primary)]">
            AI Mocker
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/dashboard"
                ? path === "/dashboard" || path?.startsWith("/dashboard/interview")
                : path === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                  active
                    ? "bg-[var(--grok-surface-active)] text-[var(--grok-text-primary)]"
                    : "text-[var(--grok-text-secondary)] hover:bg-[var(--grok-surface-hover)] hover:text-[var(--grok-text-primary)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <ThemeToggle />
          {isClerkConfigured ? (
            <UserButton appearance={grokClerkAppearance} />
          ) : (
            <span className="grok-pill px-2.5 py-1 text-[11px] font-medium text-[var(--grok-text-secondary)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--grok-accent)]" />
              Demo Mode
            </span>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--grok-border-secondary)] text-[var(--grok-text-secondary)] transition-colors hover:bg-[var(--grok-surface-hover)] hover:text-[var(--grok-text-primary)] md:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="border-t border-[var(--grok-border-tertiary)] bg-[var(--grok-surface-elevated)] px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === "/dashboard"
                  ? path === "/dashboard" || path?.startsWith("/dashboard/interview")
                  : path === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`grok-row px-3 py-2 text-[13px] font-medium ${
                    active
                      ? "bg-[var(--grok-surface-active)] text-[var(--grok-text-primary)]"
                      : "text-[var(--grok-text-secondary)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}

export default Header;
