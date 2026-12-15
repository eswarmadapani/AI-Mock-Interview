import { NextResponse } from "next/server";
import { generateQuestionsServer } from "../../../../lib/ai-service";

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      jobPosition,
      jobDescription,
      jobExperience,
      interviewType,
      difficulty,
      resumeContext,
    } = body;

    if (!jobPosition || !jobDescription || !jobExperience) {
      return NextResponse.json(
        { success: false, error: "Job position, description, and experience are required." },
        { status: 400 }
      );
    }

    if (!resumeContext || !String(resumeContext).trim()) {
      return NextResponse.json(
        { success: false, error: "Resume context is required to generate tailored interview questions." },
        { status: 400 }
      );
    }

    const result = await generateQuestionsServer({
      jobPosition,
      jobDescription,
      jobExperience,
      interviewType,
      difficulty,
      resumeContext: String(resumeContext).trim(),
    });

    return NextResponse.json({
      success: true,
      questions: result.questions,
      source: result.source,
    });
  } catch (error) {
    console.error("Error generating interview questions:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to generate questions" },
      { status: 500 }
    );
  }
}
