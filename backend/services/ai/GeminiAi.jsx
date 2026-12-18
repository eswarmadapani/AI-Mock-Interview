import { GoogleGenAI } from "@google/genai";

// Server-side only. GEMINI_API_KEY is the correct name; the NEXT_PUBLIC_
// fallback keeps existing .env.local files working, but this module must
// never be imported from a client component.
function getApiKey() {
  const apiKey =
    process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not set. Add it to .env.local (see .env.example)."
    );
  }
  return apiKey;
}

const MODELS = ["gemini-2.5-flash", "gemini-2.5-pro"];

function isRetryable(error) {
  const message = error?.message || "";
  return (
    message.includes("404") ||
    message.includes("429") ||
    message.includes("503") ||
    message.includes("overloaded") ||
    message.includes("UNAVAILABLE") ||
    message.includes("not found")
  );
}

function extractText(response) {
  const text =
    response?.candidates?.[0]?.content?.parts
      ?.map((part) => part?.text || "")
      .join("") || "";
  if (!text.trim()) {
    throw new Error("Gemini returned an empty response. Please try again.");
  }
  return text;
}

function parseJson(text) {
  let cleanText = text.trim();
  if (cleanText.startsWith("```json")) {
    cleanText = cleanText.replace(/^```json\s*/, "").replace(/\s*```$/, "");
  } else if (cleanText.startsWith("```")) {
    cleanText = cleanText.replace(/^```\s*/, "").replace(/\s*```$/, "");
  }
  return JSON.parse(cleanText);
}

async function generateWithFallback(prompt) {
  const ai = new GoogleGenAI({ apiKey: getApiKey() });
  let lastError;
  for (const model of MODELS) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: [{ role: "user", parts: [{ text: prompt }] }],
      });
      return extractText(response);
    } catch (error) {
      lastError = error;
      if (isRetryable(error)) continue;
      throw error;
    }
  }
  throw new Error(
    "All available Gemini models are currently unavailable. Please wait a few minutes and try again." +
      (lastError ? ` (${lastError.message})` : "")
  );
}

export async function generateInterviewQuestions(prompt) {
  const enhancedPrompt = `${prompt}

Please provide exactly 5 interview questions and their expected answers. Return ONLY a valid JSON array in this exact format (no markdown, no code blocks, just pure JSON):

[
  {
    "question": "Your interview question here",
    "answer": "Expected answer or guidance for this question"
  }
]

Make sure the questions are relevant to the job position, tech stack, and experience level mentioned. Include a mix of technical, behavioral, and problem-solving questions. Return only the JSON array, nothing else.`;

  const responseText = await generateWithFallback(enhancedPrompt);
  let parsed;
  try {
    parsed = parseJson(responseText);
  } catch {
    throw new Error(
      "Gemini returned questions in an unexpected format. Please try again."
    );
  }
  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error("Gemini did not return any questions. Please try again.");
  }
  const questions = parsed
    .filter((item) => item && typeof item.question === "string" && item.question.trim())
    .map((item) => ({
      question: item.question.trim(),
      answer: typeof item.answer === "string" ? item.answer : "",
    }));
  if (questions.length === 0) {
    throw new Error("Gemini did not return any valid questions. Please try again.");
  }
  return questions;
}

export async function getAnswerFeedback(question, userAnswer) {
  const feedbackPrompt = `Question: ${question}
User Answer: ${userAnswer}
Based on the question and user answer, please provide a rating (1-10) and feedback for improvement in 3-5 lines. Focus on technical accuracy, completeness, and clarity. Return ONLY a valid JSON object in this format:
{
  "rating": 8,
  "feedback": "Your feedback here"
}`;

  const responseText = await generateWithFallback(feedbackPrompt);
  let parsed;
  try {
    parsed = parseJson(responseText);
  } catch {
    // Keep the real feedback text, but never invent a rating.
    return { rating: null, feedback: responseText.trim() };
  }
  const numericRating = Number(
    String(parsed?.rating ?? "").replace(/\/\s*10$/, "")
  );
  const rating = Number.isFinite(numericRating)
    ? Math.min(10, Math.max(1, Math.round(numericRating * 10) / 10))
    : null;
  return {
    rating,
    feedback:
      typeof parsed?.feedback === "string" && parsed.feedback.trim()
        ? parsed.feedback
        : responseText.trim(),
  };
}
