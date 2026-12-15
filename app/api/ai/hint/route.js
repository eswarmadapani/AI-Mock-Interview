import { NextResponse } from "next/server";
import { generateHintServer } from "../../../../lib/ai-service";

export async function POST(request) {
  try {
    const body = await request.json();
    const { question, jobPosition } = body;

    if (!question) {
      return NextResponse.json(
        { success: false, error: "Question is required." },
        { status: 400 }
      );
    }

    const result = await generateHintServer({ question, jobPosition });
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    console.error("Error generating hint:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to generate hint" },
      { status: 500 }
    );
  }
}
