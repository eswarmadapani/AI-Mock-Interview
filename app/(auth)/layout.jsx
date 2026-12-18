import Link from "next/link";
import { Brain } from "lucide-react";
import ThemeToggle from "../../components/ThemeToggle";

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--grok-bg)] text-[var(--grok-text-primary)]">
      <header className="w-full px-4 pt-4 sm:px-6">
        <div className="mx-auto flex max-w-5xl items-center justify-end">
          <ThemeToggle />
        </div>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-[420px]">
          <div className="mb-6 flex flex-col items-center text-center">
            <Link
              href="/"
              className="group inline-flex items-center gap-2.5 rounded-full px-2 py-1 transition-opacity hover:opacity-85"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--grok-btn-primary-bg)] text-[var(--grok-btn-primary-text)]">
                <Brain className="h-4 w-4" />
              </div>
              <span className="text-[16px] font-semibold tracking-[-0.015em] text-[var(--grok-text-primary)]">
                AI Mocker
              </span>
            </Link>
          </div>

          {children}

          <p className="mt-6 text-center text-[12px] text-[var(--grok-text-tertiary)]">
            Practice interviews with AI feedback &middot;{" "}
            <Link
              href="/"
              className="text-[var(--grok-text-secondary)] underline-offset-4 transition-colors hover:text-[var(--grok-text-primary)] hover:underline"
            >
              Back to home
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
