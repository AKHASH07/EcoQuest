import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { courses, users, modules, lessons, quizzes, enrollments } from "@/db/schema";
import { getUserFromRequest } from "@/lib/auth";
import { eq, asc } from "drizzle-orm";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const courseId = parseInt(id);

    const [course] = await db
      .select({
        id: courses.id,
        title: courses.title,
        description: courses.description,
        category: courses.category,
        coverImage: courses.coverImage,
        difficulty: courses.difficulty,
        published: courses.published,
        enrollmentCount: courses.enrollmentCount,
        teacherName: users.name,
        teacherId: courses.teacherId,
        createdAt: courses.createdAt,
      })
      .from(courses)
      .leftJoin(users, eq(courses.teacherId, users.id))
      .where(eq(courses.id, courseId))
      .limit(1);

    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    const courseModules = await db
      .select()
      .from(modules)
      .where(eq(modules.courseId, courseId))
      .orderBy(asc(modules.orderIndex));

    const modulesWithLessons = await Promise.all(
      courseModules.map(async (mod) => {
        const modLessons = await db
          .select()
          .from(lessons)
          .where(eq(lessons.moduleId, mod.id))
          .orderBy(asc(lessons.orderIndex));
        return { ...mod, lessons: modLessons };
      })
    );

    const courseQuizzes = await db
      .select()
      .from(quizzes)
      .where(eq(quizzes.courseId, courseId));

    // Check enrollment
    let enrolled = false;
    const payload = getUserFromRequest(request.headers);
    if (payload) {
      const [enrollment] = await db
        .select()
        .from(enrollments)
        .where(eq(enrollments.courseId, courseId))
        .limit(1);
      enrolled = !!enrollment;
    }

    return NextResponse.json({
      course,
      modules: modulesWithLessons,
      quizzes: courseQuizzes,
      enrolled,
    });
  } catch (error) {
    console.error("Course detail error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
