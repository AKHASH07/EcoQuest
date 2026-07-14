import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { quizAttempts, questions, quizzes, users, xpHistory } from "@/db/schema";
import { getUserFromRequest, getLevelFromXP } from "@/lib/auth";
import { eq, sql } from "drizzle-orm";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const payload = getUserFromRequest(request.headers);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const quizId = parseInt(id);
    const body = await request.json();
    const { answers } = body; // { questionId: answer }

    // Get quiz
    const [quiz] = await db.select().from(quizzes).where(eq(quizzes.id, quizId)).limit(1);
    if (!quiz) {
      return NextResponse.json({ error: "Quiz not found" }, { status: 404 });
    }

    // Get questions with correct answers
    const quizQuestions = await db
      .select()
      .from(questions)
      .where(eq(questions.quizId, quizId));

    let correct = 0;
    const results: Record<string, { correct: boolean; correctAnswer: string; explanation: string | null }> = {};

    for (const q of quizQuestions) {
      const userAnswer = answers[q.id.toString()];
      const isCorrect = userAnswer === q.correctAnswer;
      if (isCorrect) correct++;
      results[q.id.toString()] = {
        correct: isCorrect,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
      };
    }

    const score = quizQuestions.length > 0 ? Math.round((correct / quizQuestions.length) * 100) : 0;
    const xpEarned = score >= 60 ? quiz.xpReward : Math.round(quiz.xpReward * 0.25);

    // Save attempt
    const [attempt] = await db.insert(quizAttempts).values({
      userId: payload.userId,
      quizId,
      score,
      totalQuestions: quizQuestions.length,
      answers: JSON.stringify(answers),
      xpEarned,
    }).returning();

    // Award XP
    await db.insert(xpHistory).values({
      userId: payload.userId,
      amount: xpEarned,
      source: "quiz",
      sourceId: quizId,
    });

    // Update user XP and level
    const [currentUser] = await db.select().from(users).where(eq(users.id, payload.userId));
    const newXP = currentUser.xp + xpEarned;
    const newLevel = getLevelFromXP(newXP);

    await db.update(users)
      .set({ xp: newXP, level: newLevel })
      .where(eq(users.id, payload.userId));

    return NextResponse.json({
      attempt,
      score,
      correct,
      total: quizQuestions.length,
      xpEarned,
      results,
      newXP,
      newLevel,
    });
  } catch (error) {
    console.error("Quiz submit error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
