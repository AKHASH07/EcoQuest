import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { courses, users, modules, lessons, enrollments } from "@/db/schema";
import { getUserFromRequest } from "@/lib/auth";
import { eq, desc, sql, and } from "drizzle-orm";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const limit = parseInt(searchParams.get("limit") || "50");

    let query = db
      .select({
        id: courses.id,
        title: courses.title,
        description: courses.description,
        category: courses.category,
        coverImage: courses.coverImage,
        difficulty: courses.difficulty,
        published: courses.published,
        enrollmentCount: courses.enrollmentCount,
        createdAt: courses.createdAt,
        teacherName: users.name,
        teacherId: courses.teacherId,
      })
      .from(courses)
      .leftJoin(users, eq(courses.teacherId, users.id))
      .where(eq(courses.published, true))
      .orderBy(desc(courses.createdAt))
      .limit(limit);

    const result = await query;

    // If category filter
    const filtered = category
      ? result.filter((c) => c.category === category)
      : result;

    return NextResponse.json({ courses: filtered });
  } catch (error) {
    console.error("Courses error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const payload = getUserFromRequest(request.headers);
    if (!payload || (payload.role !== "teacher" && payload.role !== "admin")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await request.json();
    const { title, description, category, difficulty } = body;

    if (!title) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    const [course] = await db.insert(courses).values({
      title,
      description,
      category,
      difficulty: difficulty || "beginner",
      teacherId: payload.userId,
      published: false,
    }).returning();

    return NextResponse.json({ course }, { status: 201 });
  } catch (error) {
    console.error("Create course error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
