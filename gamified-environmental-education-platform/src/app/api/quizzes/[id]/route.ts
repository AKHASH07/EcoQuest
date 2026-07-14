import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { quizzes, questions, courses } from "@/db/schema";
import { eq, asc } from "drizzle-orm";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const quizId = parseInt(id);

    const [quiz] = await db
      .select({
        id: quizzes.id,
        title: quizzes.title,
        description: quizzes.description,
        difficulty: quizzes.difficulty,
        timeLimit: quizzes.timeLimit,
        xpReward: quizzes.xpReward,
        courseId: quizzes.courseId,
        courseTitle: courses.title,
      })
      .from(quizzes)
      .leftJoin(courses, eq(quizzes.courseId, courses.id))
      .where(eq(quizzes.id, quizId))
      .limit(1);

    if (!quiz) {
      return NextResponse.json({ error: "Quiz not found" }, { status: 404 });
    }

    const quizQuestions = await db
      .select({
        id: questions.id,
        questionText: questions.questionText,
        questionType: questions.questionType,
        options: questions.options,
        orderIndex: questions.orderIndex,
      })
      .from(questions)
      .where(eq(questions.quizId, quizId))
      .orderBy(asc(questions.orderIndex));

    return NextResponse.json({ quiz, questions: quizQuestions });
  } catch (error) {
    console.error("Quiz detail error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
