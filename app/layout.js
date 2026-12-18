import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import { ThemeProvider } from "../contexts/ThemeContext";
import { AuthProvider } from "../components/AuthProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const dynamic = "force-dynamic";

export const metadata = {
  title: "AI Mocker — AI Mock Interview Platform",
  description: "Practice interviews with AI-powered feedback, voice recording, and 3-axis rubrics",
};

export default function RootLayout({ children }) {
  return (
    <AuthProvider>
      <html lang="en" className="dark" suppressHydrationWarning>
        <body
          className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased bg-[var(--grok-bg)] text-[var(--grok-text-primary)] selection:bg-[#1084fe]/25 selection:text-[var(--grok-text-primary)]`}
          suppressHydrationWarning={true}
        >
          <ThemeProvider>
            {children}
          </ThemeProvider>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: "var(--grok-surface-popover)",
                color: "var(--grok-text-primary)",
                border: "1px solid var(--grok-border-secondary)",
                borderRadius: "14px",
                fontSize: "13.5px",
                boxShadow: "var(--grok-shadow-md)",
              },
            }}
          />
        </body>
      </html>
    </AuthProvider>
  );
}
