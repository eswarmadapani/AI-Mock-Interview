import Link from "next/link";
import { ArrowRight, BrainCircuit, Mic, LineChart, LayoutDashboard } from "lucide-react";

const features = [
  {
    icon: BrainCircuit,
    title: "AI-generated questions",
    text: "Pick a role and experience level, and Gemini generates interview questions tailored to that job.",
  },
  {
    icon: Mic,
    title: "Answer out loud",
    text: "Record your spoken answers with your webcam and microphone, just like a real interview round.",
  },
  {
    icon: LineChart,
    title: "Instant feedback",
    text: "Get a rating and specific feedback on every answer so you know exactly what to improve.",
  },
  {
    icon: LayoutDashboard,
    title: "Track your practice",
    text: "Your interviews and feedback are saved to your dashboard so you can revisit and retry.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <nav className="container mx-auto flex items-center justify-between px-6 py-6">
        <div className="flex items-center space-x-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600">
            <BrainCircuit className="h-5 w-5 text-white" />
          </div>
          <span className="text-2xl font-bold">AI Mock Interview</span>
        </div>
        <div className="flex items-center space-x-4">
          <Link href="/sign-in" className="text-gray-300 transition-colors hover:text-white">
            Sign in
          </Link>
          <Link
            href="/dashboard"
            className="rounded-md bg-blue-600 px-4 py-2 font-semibold text-white transition-colors hover:bg-blue-500"
          >
            Open dashboard
          </Link>
        </div>
      </nav>

      <main className="container mx-auto px-6 py-16 md:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-blue-400">
            Practice interviews with AI
          </p>
          <h1 className="text-5xl font-bold leading-tight md:text-6xl">
            Walk into your interview already practiced.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-xl leading-relaxed text-gray-300">
            Generate role-specific questions, answer them out loud, and get instant
            AI feedback on every response — before the real interviewer asks.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/dashboard"
              className="inline-flex items-center rounded-md bg-blue-600 px-6 py-3 text-lg font-semibold text-white transition-colors hover:bg-blue-500"
            >
              Start a mock interview
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
            <Link
              href="/sign-up"
              className="inline-flex items-center rounded-md border border-gray-700 px-6 py-3 text-lg font-semibold text-gray-200 transition-colors hover:border-gray-500 hover:text-white"
            >
              Create free account
            </Link>
          </div>
        </div>

        <div className="mx-auto mt-20 grid max-w-5xl grid-cols-1 gap-6 sm:grid-cols-2">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-2xl border border-gray-800 bg-gray-900/50 p-6"
            >
              <feature.icon className="h-8 w-8 text-blue-400" />
              <h2 className="mt-4 text-xl font-semibold">{feature.title}</h2>
              <p className="mt-2 leading-relaxed text-gray-400">{feature.text}</p>
            </div>
          ))}
        </div>

        <div className="mx-auto mt-20 max-w-3xl text-center">
          <h2 className="text-3xl font-bold">How it works</h2>
          <ol className="mt-6 space-y-3 text-left text-lg text-gray-300">
            <li><span className="font-semibold text-white">1.</span> Enter the job role, description, and your experience.</li>
            <li><span className="font-semibold text-white">2.</span> Answer each AI-generated question by speaking, with your camera on.</li>
            <li><span className="font-semibold text-white">3.</span> Review your rating and feedback, then practice again.</li>
          </ol>
        </div>
      </main>

      <footer className="border-t border-gray-800 py-8">
        <p className="text-center text-sm text-gray-500">
          AI Mock Interview Platform — built with Next.js, Clerk, Gemini, and Neon PostgreSQL.
        </p>
      </footer>
    </div>
  );
}
