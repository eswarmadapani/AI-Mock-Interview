import { GoogleGenAI } from "@google/genai";

const MODELS = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-flash"];

function getApiKey() {
  return process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY || "";
}

function cleanJsonText(rawText) {
  let clean = (rawText || "").trim();
  if (clean.startsWith("```json")) {
    clean = clean.replace(/^```json\s*/i, "").replace(/\s*```$/, "");
  } else if (clean.startsWith("```")) {
    clean = clean.replace(/^```\s*/, "").replace(/\s*```$/, "");
  }
  return clean.trim();
}

function isRetryableModelError(error) {
  const msg = error?.message || "";
  return (
    msg.includes("429") ||
    msg.includes("404") ||
    msg.includes("not found") ||
    msg.includes("quota_limit_value") ||
    msg.includes("503") ||
    msg.includes("overloaded") ||
    msg.includes("UNAVAILABLE")
  );
}

async function callGeminiWithFallback(prompt) {
  const apiKey = getApiKey();
  if (!apiKey || apiKey === "mock" || apiKey === "test") {
    return null;
  }

  const ai = new GoogleGenAI({ apiKey });

  for (const model of MODELS) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: [{ role: "user", parts: [{ text: prompt }] }],
      });
      const text = response?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) return text;
    } catch (error) {
      if (isRetryableModelError(error)) {
        continue;
      }
      throw error;
    }
  }
  return null;
}

function extractResumeHint(resumeContext = "") {
  const lines = String(resumeContext || "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 10);
  if (lines.length === 0) return "your recent software engineering work";
  const projectLine = lines.find((l) => /project|built|developed|architected|led|implemented/i.test(l));
  const snippet = (projectLine || lines[0]).slice(0, 110);
  return snippet.length === 110 ? `${snippet}...` : snippet;
}

function getDsaDifficultyTier(difficulty = "Mid-Level", jobExperience = "2") {
  const diff = String(difficulty || "").toLowerCase();
  const years = Number(jobExperience) || 0;
  if (diff.includes("junior") || diff.includes("entry") || years <= 1) {
    return "Easy-Medium";
  }
  if (diff.includes("senior") || diff.includes("staff") || diff.includes("lead") || years >= 5) {
    return "Medium-Hard";
  }
  return "Medium";
}

export function buildFallbackQuestions({
  jobPosition = "Software Engineer",
  jobDescription = "Full-stack web development",
  jobExperience = "2",
  difficulty = "Mid-Level",
  resumeContext = "",
}) {
  const resumeHint = extractResumeHint(resumeContext);
  const dsaTier = getDsaDifficultyTier(difficulty, jobExperience);

  const technicalQuestions = [
    {
      question: `For a ${jobPosition} role working with ${jobDescription}, how do you structure your codebase and module boundaries to keep features maintainable as the team scales?`,
      answer: `Discuss clear separation of concerns, cohesive domain modules, dependency inversion, typed contracts between layers, and avoiding premature abstraction while keeping ${jobDescription} conventions consistent.`,
      category: "Technical",
    },
    {
      question: `How do you design error handling, observability, and API resilience for a production ${jobPosition} application?`,
      answer: "Cover structured logging, correlation IDs, graceful degradation, retries with exponential backoff, circuit breakers, and actionable alerting without leaking sensitive internals to clients.",
      category: "Technical",
    },
    {
      question: `If your application suddenly experienced a 10x traffic spike and database CPU hit 95%, how would you diagnose and mitigate it step by step?`,
      answer: "Discuss immediate triage (rate limiting, read replicas, caching hot queries, connection pooling), profiling slow queries (EXPLAIN ANALYZE), and long-term horizontal scaling.",
      category: "Technical",
    },
    {
      question: `How do you approach testing, code quality, and performance profiling when building with ${jobDescription}?`,
      answer: "Explain the testing pyramid (unit, integration, E2E), profiling bottlenecks before optimizing, bundle/query optimization, and automated CI quality gates.",
      category: "Technical",
    },
    {
      question: `How would you secure authentication, authorization, and sensitive data in a multi-tenant ${jobPosition} platform?`,
      answer: "Address least-privilege RBAC, short-lived tokens, server-side validation, encrypted secrets, CSRF/XSS protections, and audit logging.",
      category: "Technical",
    },
    {
      question: `Explain how you manage state, caching, and data consistency across client, API, and database layers in ${jobDescription}.`,
      answer: "Cover cache invalidation strategies (TTL, write-through, event-driven), optimistic vs. pessimistic updates, idempotency keys, and handling stale reads gracefully.",
      category: "Technical",
    },
    {
      question: `What strategies do you use to handle asynchronous background jobs, webhooks, or long-running tasks without blocking user-facing requests?`,
      answer: "Discuss message queues, worker pools, dead-letter queues, idempotent consumers, retry policies, and status polling or WebSocket/SSE updates.",
      category: "Technical",
    },
    {
      question: `How do you design database schemas and indexing strategies for evolving product requirements without causing downtime during migrations?`,
      answer: "Explain expand-and-contract migrations, composite/covering indexes, avoiding table locks on large tables, and backward-compatible API/schema rollouts.",
      category: "Technical",
    },
    {
      question: `In a ${difficulty} ${jobPosition} role, how do you evaluate third-party libraries or external APIs before adopting them in production?`,
      answer: "Evaluate maintenance health, bundle/runtime footprint, security posture, vendor lock-in, failure modes, and wrapping integrations behind clean adapters.",
      category: "Technical",
    },
    {
      question: `Describe how you debug a subtle concurrency, race-condition, or memory-leak issue in production.`,
      answer: "Cover reproducing deterministically, heap/CPU profiling, inspecting async lifecycles and locks, adding targeted telemetry, and writing regression tests.",
      category: "Technical",
    },
  ];

  const projectQuestions = [
    {
      question: `Looking at your resume (${resumeHint}), walk me through the end-to-end architecture of your flagship project and why you chose that stack.`,
      answer: "A strong answer explains the problem domain, data flow across components, why specific technologies were chosen over alternatives, and measurable outcomes.",
      category: "Project",
    },
    {
      question: `In the projects listed on your resume, what was the hardest technical trade-off or bottleneck you encountered, and how did you resolve it?`,
      answer: "Detail the constraint (latency, cost, consistency, or developer velocity), options evaluated, the chosen compromise, and how you validated the improvement.",
      category: "Project",
    },
    {
      question: `How did you ensure reliability, testing, and safe deployments for the key project on your resume?`,
      answer: "Discuss automated tests, CI/CD checks, environment configuration, monitoring/logging, and how you handled rollbacks or edge cases in production.",
      category: "Project",
    },
    {
      question: `If you had to rebuild your primary resume project today for 10x the current scale or users, what would you redesign first?`,
      answer: "Identify the current single points of failure or scaling limits (database queries, synchronous workflows, caching, or state management) and propose concrete architectural upgrades.",
      category: "Project",
    },
    {
      question: `Tell me about your individual ownership and cross-functional impact on the work highlighted in your resume—what would have failed without your contribution?`,
      answer: "Use concrete examples of technical leadership, unblocking teammates, design reviews, and quantifiable business or performance impact.",
      category: "Project",
    },
  ];

  const dsaQuestions =
    dsaTier === "Easy-Medium"
      ? [
          {
            question: `[DSA - ${dsaTier}] Given an array of integers nums and an integer target, return the indices of the two numbers such that they add up to target. You may assume each input has exactly one solution, and you may not use the same element twice.\n\nConstraints: 2 <= nums.length <= 10^4, -10^9 <= nums[i] <= 10^9.\nExample: nums = [2, 7, 11, 15], target = 9 -> Output: [0, 1]`,
            answer: "Use a hash map storing value -> index as you iterate once. For each num, check if (target - num) exists in the map; if so, return [map.get(target - num), i]. Time Complexity: O(n). Space Complexity: O(n).",
            category: "DSA",
          },
          {
            question: `[DSA - ${dsaTier}] Given a string s containing only '(', ')', '{', '}', '[' and ']', determine if the input string is valid (brackets close in the correct order and match their opening type).\n\nConstraints: 1 <= s.length <= 10^4.\nExample: s = "({[]})" -> Output: true; s = "([)]" -> Output: false`,
            answer: "Use a stack. Push opening brackets onto the stack; when encountering a closing bracket, verify the stack is non-empty and the top matches the corresponding opening bracket, then pop. At the end, return stack.length === 0. Time Complexity: O(n). Space Complexity: O(n).",
            category: "DSA",
          },
        ]
      : dsaTier === "Medium-Hard"
      ? [
          {
            question: `[DSA - ${dsaTier}] Design an LRU (Least Recently Used) Cache supporting get(key) and put(key, value) in O(1) average time complexity. When capacity is exceeded, evict the least recently used key.\n\nConstraints: 1 <= capacity <= 3000, up to 2 * 10^5 operations.\nExample: capacity = 2; put(1,1), put(2,2), get(1) -> 1, put(3,3) evicts key 2, get(2) -> -1`,
            answer: "Combine a HashMap (key -> node) with a Doubly Linked List ordered from most-recently-used (head) to least-recently-used (tail). On get/put, move or insert the node at the head; on overflow, remove the tail node and delete its key from the map. Time Complexity: O(1) per operation. Space Complexity: O(capacity).",
            category: "DSA",
          },
          {
            question: `[DSA - ${dsaTier}] Given an array of meeting time intervals intervals[i] = [start_i, end_i], find the minimum number of conference rooms required so all meetings can run without overlap.\n\nConstraints: 1 <= intervals.length <= 10^4, 0 <= start_i < end_i <= 10^6.\nExample: intervals = [[0, 30], [5, 10], [15, 20]] -> Output: 2`,
            answer: "Sort intervals by start time and maintain a min-heap of active meeting end times. For each interval, if the earliest end time <= current start, pop from the heap (reuse room); then push current end time. The heap size at the end (or max size) is the answer. Time Complexity: O(n log n). Space Complexity: O(n).",
            category: "DSA",
          },
        ]
      : [
          {
            question: `[DSA - ${dsaTier}] Given a string s, find the length of the longest substring without repeating characters.\n\nConstraints: 0 <= s.length <= 5 * 10^4, s consists of English letters, digits, symbols, and spaces.\nExample: s = "abcabcbb" -> Output: 3 ("abc")`,
            answer: "Use a sliding window [left, right] with a HashMap tracking each character's latest index. When s[right] was seen at idx >= left, advance left = idx + 1. Update maxLen = max(maxLen, right - left + 1). Time Complexity: O(n). Space Complexity: O(min(n, charset)).",
            category: "DSA",
          },
          {
            question: `[DSA - ${dsaTier}] Given an array of intervals where intervals[i] = [start_i, end_i], merge all overlapping intervals and return an array of the non-overlapping intervals covering all intervals in the input.\n\nConstraints: 1 <= intervals.length <= 10^4.\nExample: intervals = [[1,3],[2,6],[8,10],[15,18]] -> Output: [[1,6],[8,10],[15,18]]`,
            answer: "Sort intervals by start time ascending. Initialize merged with the first interval; for each subsequent interval, if current.start <= lastMerged.end, set lastMerged.end = max(lastMerged.end, current.end), otherwise push current to merged. Time Complexity: O(n log n). Space Complexity: O(n) for the output.",
            category: "DSA",
          },
        ];

  return [...technicalQuestions, ...projectQuestions, ...dsaQuestions];
}

export async function generateQuestionsServer({
  jobPosition,
  jobDescription,
  jobExperience,
  interviewType = "Mixed",
  difficulty = "Mid-Level",
  resumeContext = "",
}) {
  const trimmedResume = String(resumeContext || "").trim();
  if (!trimmedResume) {
    throw new Error("Resume context is required to generate interview questions.");
  }

  const TOTAL_QUESTIONS = 17;
  const prompt = `You are a senior technical interviewer at a top engineering organization.
Generate exactly ${TOTAL_QUESTIONS} tailored interview questions for the following candidate profile:
- Role: ${jobPosition}
- Tech Stack / Job Description: ${jobDescription}
- Years of Experience: ${jobExperience}
- Interview Focus: ${interviewType}
- Difficulty Level: ${difficulty}
- Candidate Resume / Background Highlights (REQUIRED):
${trimmedResume.slice(0, 6000)}

You MUST output exactly ${TOTAL_QUESTIONS} questions in this exact order and category breakdown:
1. Questions 1 to 10 (10 questions, category: "Technical"): Technical questions tailored to the target role, tech stack/JD, experience, and skills in the candidate's resume.
2. Questions 11 to 15 (5 questions, category: "Project"): Deep-dive questions specifically referencing the actual projects, systems, or work described in the candidate's resume.
3. Questions 16 to 17 (2 questions, category: "DSA"): Data Structures & Algorithms coding problems calibrated to the candidate's experience and ${difficulty} level. Each DSA "question" MUST include a clear problem statement, constraints, and an example input/output; each DSA "answer" MUST include the expected approach and exact time/space complexity.

Return ONLY a valid JSON array (no markdown fences, no commentary) of ${TOTAL_QUESTIONS} objects with this exact shape:
[
  {
    "question": "Clear, realistic interview question",
    "answer": "Concise, high-signal expected answer covering key points and best practices",
    "category": "Technical | Project | DSA"
  }
]`;

  const fallback = buildFallbackQuestions({
    jobPosition,
    jobDescription,
    jobExperience,
    difficulty,
    resumeContext: trimmedResume,
  });

  try {
    const raw = await callGeminiWithFallback(prompt);
    if (raw) {
      const parsed = JSON.parse(cleanJsonText(raw));
      if (Array.isArray(parsed) && parsed.length > 0) {
        const normalized = Array.from({ length: TOTAL_QUESTIONS }, (_, idx) => {
          const expectedCategory = idx < 10 ? "Technical" : idx < 15 ? "Project" : "DSA";
          const item = parsed[idx];
          if (item && item.question) {
            return {
              question: String(item.question),
              answer: String(item.answer || fallback[idx].answer),
              category: expectedCategory,
            };
          }
          return fallback[idx];
        });
        return {
          questions: normalized,
          source: "gemini",
        };
      }
    }
  } catch (err) {
    console.warn("Gemini question generation fell back to structured bank:", err?.message);
  }

  return {
    questions: fallback,
    source: "fallback",
  };
}

export async function evaluateAnswerServer({
  question,
  userAnswer,
  expectedAnswer = "",
  jobPosition = "",
  difficulty = "Mid-Level",
}) {
  const trimmed = (userAnswer || "").trim();
  const wordCount = trimmed ? trimmed.split(/\s+/).length : 0;

  const prompt = `You are an expert interview coach evaluating a candidate's response.
Role: ${jobPosition || "Software Engineer"} (${difficulty})
Question: ${question}
${expectedAnswer ? `Reference Expected Answer: ${expectedAnswer}` : ""}
Candidate Answer: ${trimmed}

Evaluate the answer fairly and constructively. Return ONLY valid JSON (no markdown fences) with this exact structure:
{
  "rating": 8,
  "technicalAccuracy": 8,
  "clarity": 8,
  "depth": 7,
  "feedback": "3-4 sentence constructive summary of how the candidate performed.",
  "strengths": ["Specific strength 1", "Specific strength 2"],
  "improvements": ["Actionable improvement 1", "Actionable improvement 2"]
}
All numeric scores must be integers from 1 to 10.`;

  try {
    const raw = await callGeminiWithFallback(prompt);
    if (raw) {
      const parsed = JSON.parse(cleanJsonText(raw));
      if (parsed && typeof parsed.rating !== "undefined") {
        return {
          rating: Math.min(10, Math.max(1, Math.round(Number(parsed.rating) || 7))),
          technicalAccuracy: Math.min(10, Math.max(1, Math.round(Number(parsed.technicalAccuracy) || Number(parsed.rating) || 7))),
          clarity: Math.min(10, Math.max(1, Math.round(Number(parsed.clarity) || Number(parsed.rating) || 7))),
          depth: Math.min(10, Math.max(1, Math.round(Number(parsed.depth) || Number(parsed.rating) || 7))),
          feedback: parsed.feedback || "Solid response with clear structure.",
          strengths: Array.isArray(parsed.strengths) ? parsed.strengths.slice(0, 3) : [],
          improvements: Array.isArray(parsed.improvements) ? parsed.improvements.slice(0, 3) : [],
          source: "gemini",
        };
      }
    }
  } catch (err) {
    console.warn("Gemini evaluation fell back to heuristic rubric:", err?.message);
  }

  // Deterministic, realistic fallback evaluation when API key is missing or rate-limited
  const baseScore = wordCount >= 60 ? 8 : wordCount >= 30 ? 7 : wordCount >= 12 ? 5 : 3;
  return {
    rating: baseScore,
    technicalAccuracy: baseScore,
    clarity: Math.min(10, baseScore + (wordCount >= 20 ? 1 : 0)),
    depth: Math.max(1, baseScore - (wordCount < 40 ? 1 : 0)),
    feedback:
      wordCount >= 30
        ? "You provided a structured response addressing the core prompt. To elevate this to a top-tier answer, anchor your explanation with concrete metrics, edge cases, and architectural trade-offs."
        : "Your answer is quite brief. Expand using the STAR framework or walk through concrete implementation details, trade-offs, and real-world examples.",
    strengths:
      wordCount >= 25
        ? ["Clear and direct response to the prompt", "Relevant terminology used"]
        : ["Concise opening point"],
    improvements: [
      "Include measurable impact or specific production examples",
      "Discuss edge cases, trade-offs, or failure modes",
    ],
    source: "fallback",
  };
}

export async function generateHintServer({ question, jobPosition = "" }) {
  const prompt = `You are a supportive technical interviewer. Give a concise 2-sentence hint for this interview question without revealing the full answer.
Role: ${jobPosition || "Software Engineer"}
Question: ${question}
Return plain text only (2 sentences max).`;

  try {
    const raw = await callGeminiWithFallback(prompt);
    if (raw) {
      return { hint: raw.trim(), source: "gemini" };
    }
  } catch (err) {
    console.warn("Gemini hint fallback:", err?.message);
  }

  return {
    hint: "Break your answer into three parts: the core concept or architecture, a concrete example from your experience, and one key trade-off or edge case you considered.",
    source: "fallback",
  };
}
