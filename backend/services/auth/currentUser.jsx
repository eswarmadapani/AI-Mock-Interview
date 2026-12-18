import { auth, currentUser } from "@clerk/nextjs/server";

// Returns the signed-in user's primary email, or null when there is no
// valid Clerk session (including when Clerk keys are not configured).
export async function getCurrentUserEmail() {
  try {
    const { userId } = await auth();
    if (!userId) return null;
    const user = await currentUser();
    return user?.primaryEmailAddress?.emailAddress || null;
  } catch {
    return null;
  }
}
