import { NextResponse } from 'next/server';
import { db } from '../../../utils/db';
import { MockInterview } from '../../../utils/schema';
import { requireAuth } from '../../../lib/auth-server';
import { desc, eq } from 'drizzle-orm';

export async function GET() {
  try {
    const { email, errorResponse } = await requireAuth();
    if (errorResponse) return errorResponse;

    const interviews = await db
      .select()
      .from(MockInterview)
      .where(eq(MockInterview.createdBy, email))
      .orderBy(desc(MockInterview.createdAt));

    return NextResponse.json({
      success: true,
      data: interviews,
      message: 'Interviews retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching interviews:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const { email, errorResponse } = await requireAuth();
    if (errorResponse) return errorResponse;

    const body = await request.json();

    if (!body.jobPosition || !body.jobDescription || !body.jobExperience) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const payloadToStore = body.metadata
      ? {
          metadata: body.metadata,
          questions: Array.isArray(body.interviewQuestions) ? body.interviewQuestions : [],
        }
      : body.interviewQuestions;

    const newInterview = await db
      .insert(MockInterview)
      .values({
        mockId: `mock_${Date.now()}`,
        jsonMockResp: JSON.stringify(payloadToStore),
        jobPosition: body.jobPosition,
        jobDesc: body.jobDescription,
        jobExperience: body.jobExperience,
        createdBy: email,
        createdAt: new Date().toISOString(),
      })
      .returning();

    return NextResponse.json({
      success: true,
      message: 'Interview saved successfully',
      data: newInterview[0],
    });
  } catch (error) {
    console.error('Error in POST /api/interviews:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
