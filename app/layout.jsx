import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { Toaster } from "react-hot-toast";
import { ThemeProvider } from "@/contexts/ThemeContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "AI Mock Interview Platform",
  description: "Practice interviews with AI-powered feedback and analysis",
};

export default function RootLayout({ children }) {
  const publishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || "";
  let hasValidClerkKey = false;
  if (/^pk_(test|live)_[A-Za-z0-9+/=_-]{20,}$/.test(publishableKey)) {
    try {
      const encoded = publishableKey.split("_").slice(2).join("_");
      const decoded = Buffer.from(encoded, "base64").toString("utf8");
      hasValidClerkKey =
        decoded.endsWith("$") &&
        decoded.includes(".") &&
        !decoded.includes("dummy") &&
        !decoded.includes("example");
    } catch {
      hasValidClerkKey = false;
    }
  }

  const inner = (
    <>
      <ThemeProvider>{children}</ThemeProvider>
      <Toaster position="top-right" />
    </>
  );

  return (
    <html lang="en" suppressHydrationWarning={true}>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        suppressHydrationWarning={true}
      >
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark')}}catch(e){}})()`,
          }}
        />
        {hasValidClerkKey ? (
          <ClerkProvider publishableKey={publishableKey}>{inner}</ClerkProvider>
        ) : (
          inner
        )}
      </body>
    </html>
  );
}
