import { NextResponse } from "next/server";
import { db } from "@/db";
import { users, courses, challenges, challengeSubmissions, quizAttempts } from "@/db/schema";
import { sql, eq } from "drizzle-orm";

export async function GET() {
  try {
    const [{ count: totalStudents }] = await db
      .select({ count: sql<number>`count(*)` })
      .from(users)
      .where(eq(users.role, "student"));

    const [{ count: totalCourses }] = await db
      .select({ count: sql<number>`count(*)` })
      .from(courses)
      .where(eq(courses.published, true));

    const [{ count: activeChallenges }] = await db
      .select({ count: sql<number>`count(*)` })
      .from(challenges)
      .where(eq(challenges.active, true));

    const [{ total: totalXP }] = await db
      .select({ total: sql<number>`coalesce(sum(${users.xp}), 0)` })
      .from(users);

    const [{ count: quizzesTaken }] = await db
      .select({ count: sql<number>`count(*)` })
      .from(quizAttempts);

    return NextResponse.json({
      totalStudents: Number(totalStudents),
      totalCourses: Number(totalCourses),
      activeChallenges: Number(activeChallenges),
      totalXP: Number(totalXP),
      quizzesTaken: Number(quizzesTaken),
      treesPlanted: 247,
      co2Saved: 12.5,
      wasteRecycled: 890,
    });
  } catch (error) {
    console.error("Stats error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
