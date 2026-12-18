import { NextResponse } from 'next/server';
import { db } from '../../../utils/db';
import { MockInterview, UserAnswers } from '../../../utils/schema';
import { evaluateAnswerServer } from '../../../lib/ai-service';
import { requireAuth } from '../../../lib/auth-server';
import { and, eq, inArray } from 'drizzle-orm';

export async function GET(request) {
  try {
    const { email, errorResponse } = await requireAuth();
    if (errorResponse) return errorResponse;

    const { searchParams } = new URL(request.url);
    const mockId = searchParams.get('mockId');
    const mockIdsParam = searchParams.get('mockIds');

    const ownedRows = await db
      .select({ mockId: MockInterview.mockId })
      .from(MockInterview)
      .where(eq(MockInterview.createdBy, email));
    const ownedSet = new Set(ownedRows.map((r) => r.mockId));

    let answers;
    if (mockId) {
      if (!ownedSet.has(mockId)) {
        return NextResponse.json(
          { success: false, error: 'Interview not found' },
          { status: 404 }
        );
      }
      answers = await db
        .select()
        .from(UserAnswers)
        .where(eq(UserAnswers.mockIdRef, mockId));
    } else if (mockIdsParam) {
      const ids = mockIdsParam
        .split(',')
        .map((s) => s.trim())
        .filter((id) => id && ownedSet.has(id));
      answers =
        ids.length > 0
          ? await db
              .select()
              .from(UserAnswers)
              .where(inArray(UserAnswers.mockIdRef, ids))
          : [];
    } else {
      const allOwnedIds = Array.from(ownedSet);
      answers =
        allOwnedIds.length > 0
          ? await db
              .select()
              .from(UserAnswers)
              .where(inArray(UserAnswers.mockIdRef, allOwnedIds))
          : [];
    }

    return NextResponse.json({
      success: true,
      data: answers,
      message: 'User answers retrieved successfully',
    });
  } catch (error) {
    console.error('Error fetching user answers:', error);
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
    const {
      mockIdRef,
      question,
      userAnswer,
      expectedAnswer,
      jobPosition,
      difficulty,
      audioUrl,
      videoUrl,
      gmailRecordingId,
    } = body;

    if (!mockIdRef || !question || !userAnswer || userAnswer.trim() === '') {
      return NextResponse.json(
        { success: false, error: 'mockIdRef, question, and non-empty userAnswer are required.' },
        { status: 400 }
      );
    }

    const ownedInterview = await db
      .select({ mockId: MockInterview.mockId })
      .from(MockInterview)
      .where(and(eq(MockInterview.mockId, mockIdRef), eq(MockInterview.createdBy, email)));

    if (!ownedInterview || ownedInterview.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Interview not found' },
        { status: 404 }
      );
    }

    const evaluation = await evaluateAnswerServer({
      question,
      userAnswer,
      expectedAnswer,
      jobPosition,
      difficulty,
    });

    const structuredFeedback = JSON.stringify({
      feedback: evaluation.feedback,
      technicalAccuracy: evaluation.technicalAccuracy,
      clarity: evaluation.clarity,
      depth: evaluation.depth,
      strengths: evaluation.strengths,
      improvements: evaluation.improvements,
    });

    const newAnswer = await db
      .insert(UserAnswers)
      .values({
        mockIdRef,
        question,
        userAnswer: userAnswer.trim(),
        geminiFeedback: structuredFeedback,
        rating: String(evaluation.rating),
        audioUrl,
        videoUrl,
        gmailRecordingId,
      })
      .returning();

    return NextResponse.json({
      success: true,
      message: 'User answer saved successfully',
      data: newAnswer[0],
      feedback: evaluation,
    });
  } catch (error) {
    console.error('Error saving user answer:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    const { email, errorResponse } = await requireAuth();
    if (errorResponse) return errorResponse;

    const body = await request.json();
    const { id, userAnswer, geminiFeedback, rating, audioUrl, videoUrl, gmailRecordingId } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Answer ID is required' },
        { status: 400 }
      );
    }

    const existingAnswer = await db
      .select({ id: UserAnswers.id, mockIdRef: UserAnswers.mockIdRef })
      .from(UserAnswers)
      .where(eq(UserAnswers.id, id));

    if (!existingAnswer || existingAnswer.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Answer not found' },
        { status: 404 }
      );
    }

    const ownedInterview = await db
      .select({ mockId: MockInterview.mockId })
      .from(MockInterview)
      .where(
        and(
          eq(MockInterview.mockId, existingAnswer[0].mockIdRef),
          eq(MockInterview.createdBy, email)
        )
      );

    if (!ownedInterview || ownedInterview.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Answer not found' },
        { status: 404 }
      );
    }

    const safeUpdate = { updatedAt: new Date() };
    if (typeof userAnswer === 'string') safeUpdate.userAnswer = userAnswer;
    if (typeof geminiFeedback === 'string') safeUpdate.geminiFeedback = geminiFeedback;
    if (typeof rating !== 'undefined') safeUpdate.rating = String(rating);
    if (typeof audioUrl !== 'undefined') safeUpdate.audioUrl = audioUrl;
    if (typeof videoUrl !== 'undefined') safeUpdate.videoUrl = videoUrl;
    if (typeof gmailRecordingId !== 'undefined') safeUpdate.gmailRecordingId = gmailRecordingId;

    const updatedAnswer = await db
      .update(UserAnswers)
      .set(safeUpdate)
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
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
