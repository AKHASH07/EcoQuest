import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { challengeSubmissions } from "@/db/schema";
import { getUserFromRequest } from "@/lib/auth";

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
    const challengeId = parseInt(id);
    const body = await request.json();
    const { evidence, imageUrl } = body;

    const [submission] = await db.insert(challengeSubmissions).values({
      userId: payload.userId,
      challengeId,
      evidence,
      imageUrl,
      status: "pending",
    }).returning();

    return NextResponse.json({ submission }, { status: 201 });
  } catch (error) {
    console.error("Challenge submit error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
