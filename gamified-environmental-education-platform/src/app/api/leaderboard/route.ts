import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users, userBadges } from "@/db/schema";
import { eq, desc, sql } from "drizzle-orm";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit") || "20");

    const leaderboard = await db
      .select({
        id: users.id,
        name: users.name,
        xp: users.xp,
        level: users.level,
        streak: users.streak,
        avatar: users.avatar,
      })
      .from(users)
      .where(eq(users.role, "student"))
      .orderBy(desc(users.xp))
      .limit(limit);

    // Get badge counts for each user
    const results = await Promise.all(
      leaderboard.map(async (user, index) => {
        const badgeCount = await db
          .select({ count: sql<number>`count(*)` })
          .from(userBadges)
          .where(eq(userBadges.userId, user.id));

        return {
          ...user,
          rank: index + 1,
          badgeCount: Number(badgeCount[0]?.count || 0),
        };
      })
    );

    return NextResponse.json({ leaderboard: results });
  } catch (error) {
    console.error("Leaderboard error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
