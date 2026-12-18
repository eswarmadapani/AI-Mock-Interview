"use client";

import { useUser } from "@clerk/nextjs";
import { isClerkConfigured } from "../components/AuthProvider";

const DEMO_USER = {
  fullName: "Demo Candidate",
  primaryEmailAddress: {
    emailAddress: "demo@aimocker.local",
  },
};

export function useSafeUser() {
  if (!isClerkConfigured) {
    return {
      user: DEMO_USER,
      isLoaded: true,
      isSignedIn: true,
      isDemoMode: true,
    };
  }

  // eslint-disable-next-line react-hooks/rules-of-hooks
  const clerk = useUser();
  return { ...clerk, isDemoMode: false };
}
