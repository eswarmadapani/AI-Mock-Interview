import { NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";

/**
 * Require a signed-in Clerk user for API routes.
 * Returns { userId, email, errorResponse }.
 */
export async function requireAuth() {
  const { userId } = await auth();
  if (!userId) {
    return {
      userId: null,
      email: null,
      errorResponse: NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      ),
    };
  }

  const user = await currentUser();
  const email =
    user?.primaryEmailAddress?.emailAddress ||
    user?.emailAddresses?.[0]?.emailAddress ||
    null;

  if (!email) {
    return {
      userId,
      email: null,
      errorResponse: NextResponse.json(
        { success: false, error: "Unauthorized: user email not found" },
        { status: 401 }
      ),
    };
  }

  return { userId, email, errorResponse: null };
}
