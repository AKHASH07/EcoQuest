import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "EcoQuest - Gamified Environmental Education",
  description: "Learn about environmental sustainability through interactive courses, quizzes, challenges, and earn rewards while making a difference.",
  keywords: "environment, education, sustainability, climate change, gamification, eco-friendly",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-white text-slate-900 antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
