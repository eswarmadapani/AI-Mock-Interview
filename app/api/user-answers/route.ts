import { NextResponse } from 'next/server';
import { and, eq } from 'drizzle-orm';
import { db } from '@/services/database/db';
import { MockInterview, UserAnswers } from '@/models/schema';
import { getAnswerFeedback } from '@/services/ai/GeminiAi';
import { getCurrentUserEmail } from '@/services/auth/currentUser';

async function ownsInterview(email, mockId) {
  const rows = await db
    .select({ id: MockInterview.id })
    .from(MockInterview)
    .where(and(eq(MockInterview.mockId, mockId), eq(MockInterview.createdBy, email)))
    .limit(1);
  return rows.length > 0;
}

export async function GET(request) {
  const email = await getCurrentUserEmail();
  if (!email) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const { searchParams } = new URL(request.url);
    const mockId = searchParams.get('mockId');
    if (!mockId) {
      return NextResponse.json(
        { success: false, error: 'mockId is required' },
        { status: 400 }
      );
    }
    if (!(await ownsInterview(email, mockId))) {
      return NextResponse.json({ success: false, error: 'Interview not found' }, { status: 404 });
    }
    const answers = await db
      .select()
      .from(UserAnswers)
      .where(eq(UserAnswers.mockIdRef, mockId));
    return NextResponse.json({ success: true, data: answers });
  } catch (error) {
    console.error('Error fetching user answers:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch user answers' },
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
    const mockIdRef = typeof body?.mockIdRef === 'string' ? body.mockIdRef : '';
    const question = typeof body?.question === 'string' ? body.question : '';
    const userAnswer = typeof body?.userAnswer === 'string' ? body.userAnswer : '';

    if (!mockIdRef || !question.trim() || !userAnswer.trim()) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields: mockIdRef, question, userAnswer' },
        { status: 400 }
      );
    }
    if (!(await ownsInterview(email, mockIdRef))) {
      return NextResponse.json({ success: false, error: 'Interview not found' }, { status: 404 });
    }

    const feedback = await getAnswerFeedback(question, userAnswer);

    // Re-recording the same question replaces the previous answer
    // instead of creating a duplicate that skews the feedback average.
    await db
      .delete(UserAnswers)
      .where(and(eq(UserAnswers.mockIdRef, mockIdRef), eq(UserAnswers.question, question)));

    const newAnswer = await db.insert(UserAnswers).values({
      mockIdRef,
      question,
      userAnswer,
      geminiFeedback: feedback.feedback,
      rating: feedback.rating === null ? null : String(feedback.rating),
    }).returning();

    return NextResponse.json({
      success: true,
      message: 'User answer saved successfully',
      data: newAnswer[0],
      feedback,
    });
  } catch (error) {
    console.error('Error saving user answer:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to save user answer' },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  const email = await getCurrentUserEmail();
  if (!email) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = await request.json().catch(() => null);
    const id = Number(body?.id);
    if (!Number.isInteger(id)) {
      return NextResponse.json(
        { success: false, error: 'Answer ID is required' },
        { status: 400 }
      );
    }

    // Whitelist updatable fields and verify ownership via the interview.
    const updates: Record<string, any> = {};
    if (typeof body.userAnswer === 'string') updates.userAnswer = body.userAnswer;
    if (typeof body.geminiFeedback === 'string') updates.geminiFeedback = body.geminiFeedback;
    if (body.rating !== undefined) {
      const rating = Number(body.rating);
      if (!Number.isFinite(rating)) {
        return NextResponse.json({ success: false, error: 'Invalid rating' }, { status: 400 });
      }
      updates.rating = String(Math.min(10, Math.max(1, rating)));
    }
    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ success: false, error: 'No updatable fields provided' }, { status: 400 });
    }

    const existing = await db
      .select({ mockIdRef: UserAnswers.mockIdRef })
      .from(UserAnswers)
      .where(eq(UserAnswers.id, id))
      .limit(1);
    if (existing.length === 0 || !(await ownsInterview(email, existing[0].mockIdRef))) {
      return NextResponse.json({ success: false, error: 'Answer not found' }, { status: 404 });
    }

    const updatedAnswer = await db
      .update(UserAnswers)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(UserAnswers.id, id))
      .returning();

    return NextResponse.json({
      success: true,
      message: 'User answer updated successfully',
      data: updatedAnswer[0],
    });
  } catch (error) {
    console.error('Error updating user answer:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update user answer' },
      { status: 500 }
    );
  }
}
