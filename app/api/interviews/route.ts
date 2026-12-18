import { NextResponse } from 'next/server';
import { desc, eq } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';
import { db } from '@/services/database/db';
import { MockInterview } from '@/models/schema';
import { generateInterviewQuestions } from '@/services/ai/GeminiAi';
import { getCurrentUserEmail } from '@/services/auth/currentUser';

export async function GET() {
  const email = await getCurrentUserEmail();
  if (!email) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const interviews = await db
      .select()
      .from(MockInterview)
      .where(eq(MockInterview.createdBy, email))
      .orderBy(desc(MockInterview.createdAt));
    return NextResponse.json({ success: true, data: interviews });
  } catch (error) {
    console.error('Error fetching interviews:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch interviews' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  const email = await getCurrentUserEmail();
  if (!email) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = await request.json().catch(() => null);
    const jobPosition = typeof body?.jobPosition === 'string' ? body.jobPosition.trim() : '';
    const jobDescription = typeof body?.jobDescription === 'string' ? body.jobDescription.trim() : '';
    const jobExperience = typeof body?.jobExperience === 'string' ? body.jobExperience.trim() : '';

    if (!jobPosition || !jobDescription || !jobExperience) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }
    if (jobPosition.length > 500 || jobDescription.length > 5000 || jobExperience.length > 100) {
      return NextResponse.json(
        { success: false, error: 'Job position, description or experience is too long' },
        { status: 400 }
      );
    }

    // Questions are generated server-side so the Gemini key never
    // reaches the browser.
    const prompt = `Job Position: ${jobPosition}, Job Description: ${jobDescription}, Years of Experience: ${jobExperience}. Based on this information, generate interview questions.`;
    const interviewQuestions = await generateInterviewQuestions(prompt);

    const newInterview = await db.insert(MockInterview).values({
      mockId: uuidv4(),
      jsonMockResp: JSON.stringify(interviewQuestions),
      jobPosition,
      jobDesc: jobDescription,
      jobExperience,
      createdBy: email,
      createdAt: new Date().toISOString(),
    }).returning();

    return NextResponse.json({
      success: true,
      message: 'Interview saved successfully',
      data: newInterview[0],
    });
  } catch (error) {
    console.error('Error creating interview:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to create interview' },
      { status: 500 }
    );
  }
}
