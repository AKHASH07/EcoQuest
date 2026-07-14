import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { enrollments, courses, xpHistory, users } from "@/db/schema";
import { getUserFromRequest } from "@/lib/auth";
import { eq, and, sql } from "drizzle-orm";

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
    const courseId = parseInt(id);

    // Check already enrolled
    const existing = await db
      .select()
      .from(enrollments)
      .where(and(eq(enrollments.userId, payload.userId), eq(enrollments.courseId, courseId)))
      .limit(1);

    if (existing.length > 0) {
      return NextResponse.json({ error: "Already enrolled" }, { status: 409 });
    }

    const [enrollment] = await db.insert(enrollments).values({
      userId: payload.userId,
      courseId,
    }).returning();

    // Increment enrollment count
    await db.update(courses)
      .set({ enrollmentCount: sql`${courses.enrollmentCount} + 1` })
      .where(eq(courses.id, courseId));

    // Award XP for enrolling
    await db.insert(xpHistory).values({
      userId: payload.userId,
      amount: 5,
      source: "enrollment",
      sourceId: courseId,
    });

    await db.update(users)
      .set({ xp: sql`${users.xp} + 5` })
      .where(eq(users.id, payload.userId));

    return NextResponse.json({ enrollment }, { status: 201 });
  } catch (error) {
    console.error("Enroll error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
