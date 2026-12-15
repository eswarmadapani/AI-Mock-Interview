import { NextResponse } from 'next/server';
import { db } from '../../../../utils/db';
import { MockInterview, UserAnswers } from '../../../../utils/schema';
import { eq } from 'drizzle-orm';

export async function GET(request, { params }) {
  try {
    const { mockId } = await params;

    if (!mockId) {
      return NextResponse.json(
        { success: false, error: 'Mock ID is required' },
        { status: 400 }
      );
    }

    const result = await db
      .select()
      .from(MockInterview)
      .where(eq(MockInterview.mockId, mockId));

    if (!result || result.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Interview not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: result[0],
    });
  } catch (error) {
    console.error('Error fetching interview:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    const { mockId } = await params;

    if (!mockId) {
      return NextResponse.json(
        { success: false, error: 'Mock ID is required' },
        { status: 400 }
      );
    }

    await db.delete(UserAnswers).where(eq(UserAnswers.mockIdRef, mockId));
    await db.delete(MockInterview).where(eq(MockInterview.mockId, mockId));

    return NextResponse.json({
      success: true,
      message: 'Interview deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting interview:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
