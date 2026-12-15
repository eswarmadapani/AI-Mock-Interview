/**
 * Parses `jsonMockResp` from DB, supporting both legacy arrays and
 * `{ metadata, questions }` objects.
 */
export function parseMockInterviewResp(raw) {
  if (!raw) return { metadata: {}, questions: [] };
  try {
    const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
    if (Array.isArray(parsed)) {
      return { metadata: {}, questions: parsed };
    }
    if (parsed && Array.isArray(parsed.questions)) {
      return {
        metadata: parsed.metadata || {},
        questions: parsed.questions,
      };
    }
    return { metadata: {}, questions: [] };
  } catch {
    return { metadata: {}, questions: [] };
  }
}

/**
 * Parses `geminiFeedback` from DB, supporting both legacy plain strings and
 * rich JSON rubric objects.
 */
export function parseFeedbackPayload(raw, fallbackRating = 0) {
  const numRating = Number(fallbackRating) || 0;
  if (!raw) {
    return {
      feedback: "No feedback available for this answer.",
      technicalAccuracy: numRating,
      clarity: numRating,
      depth: numRating,
      strengths: [],
      improvements: [],
    };
  }
  try {
    const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
    if (parsed && typeof parsed === "object" && "feedback" in parsed) {
      return {
        feedback: parsed.feedback || "",
        technicalAccuracy: Number(parsed.technicalAccuracy) || numRating,
        clarity: Number(parsed.clarity) || numRating,
        depth: Number(parsed.depth) || numRating,
        strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
        improvements: Array.isArray(parsed.improvements) ? parsed.improvements : [],
      };
    }
  } catch {
    // Legacy plain-text feedback
  }
  return {
    feedback: String(raw),
    technicalAccuracy: numRating,
    clarity: numRating,
    depth: numRating,
    strengths: [],
    improvements: [],
  };
}
