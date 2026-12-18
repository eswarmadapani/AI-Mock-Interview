import { NextResponse } from 'next/server';
import { and, eq } from 'drizzle-orm';
import { db } from '@/services/database/db';
import { MockInterview, UserAnswers } from '@/models/schema';
import { getCurrentUserEmail } from '@/services/auth/currentUser';

export async function GET(request, { params }) {
  const email = await getCurrentUserEmail();
  if (!email) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const { mockId } = await params;
    const rows = await db
      .select()
      .from(MockInterview)
      .where(and(eq(MockInterview.mockId, mockId), eq(MockInterview.createdBy, email)))
      .limit(1);
    if (rows.length === 0) {
      return NextResponse.json({ success: false, error: 'Interview not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: rows[0] });
  } catch (error) {
    console.error('Error fetching interview:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch interview' },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  const email = await getCurrentUserEmail();
  if (!email) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const { mockId } = await params;
    if (!mockId) {
      return NextResponse.json(
        { success: false, error: 'Mock ID is required' },
        { status: 400 }
      );
    }

    const owned = await db
      .select({ id: MockInterview.id })
      .from(MockInterview)
      .where(and(eq(MockInterview.mockId, mockId), eq(MockInterview.createdBy, email)))
      .limit(1);
    if (owned.length === 0) {
      return NextResponse.json({ success: false, error: 'Interview not found' }, { status: 404 });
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
      { success: false, error: 'Failed to delete interview' },
      { status: 500 }
    );
  }
}
