import { NextResponse } from 'next/server';
import { db } from '../../../utils/db';
import { UserAnswers } from '../../../utils/schema';
import { evaluateAnswerServer } from '../../../lib/ai-service';
import { eq, inArray } from 'drizzle-orm';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const mockId = searchParams.get('mockId');
    const mockIdsParam = searchParams.get('mockIds');

    let answers;
    if (mockId) {
      answers = await db
        .select()
        .from(UserAnswers)
        .where(eq(UserAnswers.mockIdRef, mockId));
    } else if (mockIdsParam) {
      const ids = mockIdsParam
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      answers =
        ids.length > 0
          ? await db
              .select()
              .from(UserAnswers)
              .where(inArray(UserAnswers.mockIdRef, ids))
          : [];
    } else {
      answers = await db.select().from(UserAnswers);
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
    const body = await request.json();
    const { id, ...updateData } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Answer ID is required' },
        { status: 400 }
      );
    }

    const updatedAnswer = await db
      .update(UserAnswers)
      .set({ ...updateData, updatedAt: new Date() })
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
