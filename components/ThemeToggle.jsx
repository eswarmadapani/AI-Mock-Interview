"use client";

import React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "../contexts/ThemeContext";

const ThemeToggle = () => {
  const { isDarkMode, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
      title={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--grok-border-secondary)] bg-[var(--grok-surface-elevated)] text-[var(--grok-text-secondary)] transition-colors duration-150 hover:border-[var(--grok-border-primary)] hover:bg-[var(--grok-surface-hover)] hover:text-[var(--grok-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--grok-accent)]/30"
    >
      {isDarkMode ? (
        <Sun className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4" aria-hidden="true" />
      )}
      <span className="sr-only">
        {isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
      </span>
    </button>
  );
};

export default ThemeToggle;
