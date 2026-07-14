import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { challenges, users, challengeSubmissions } from "@/db/schema";
import { getUserFromRequest } from "@/lib/auth";
import { eq, desc } from "drizzle-orm";

export async function GET() {
  try {
    const result = await db
      .select({
        id: challenges.id,
        title: challenges.title,
        description: challenges.description,
        type: challenges.type,
        xpReward: challenges.xpReward,
        badgeReward: challenges.badgeReward,
        startDate: challenges.startDate,
        endDate: challenges.endDate,
        active: challenges.active,
        createdBy: users.name,
      })
      .from(challenges)
      .leftJoin(users, eq(challenges.createdBy, users.id))
      .where(eq(challenges.active, true))
      .orderBy(desc(challenges.createdAt));

    return NextResponse.json({ challenges: result });
  } catch (error) {
    console.error("Challenges error:", error);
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
    const { title, description, type, xpReward, badgeReward, startDate, endDate } = body;

    const [challenge] = await db.insert(challenges).values({
      title,
      description,
      type,
      xpReward: xpReward || 50,
      badgeReward,
      startDate: startDate ? new Date(startDate) : new Date(),
      endDate: endDate ? new Date(endDate) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      createdBy: payload.userId,
    }).returning();

    return NextResponse.json({ challenge }, { status: 201 });
  } catch (error) {
    console.error("Create challenge error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
