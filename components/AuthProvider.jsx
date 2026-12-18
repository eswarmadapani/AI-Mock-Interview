"use client";

import React from "react";
import { ClerkProvider } from "@clerk/nextjs";
import { grokClerkAppearance } from "../lib/clerk-appearance";

export const isClerkConfigured = Boolean(
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
    !process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY.includes("your_publishable_key")
);

export function AuthProvider({ children }) {
  if (!isClerkConfigured) {
    return <>{children}</>;
  }

  return (
    <ClerkProvider
      publishableKey={process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY}
      appearance={grokClerkAppearance}
    >
      {children}
    </ClerkProvider>
  );
}
