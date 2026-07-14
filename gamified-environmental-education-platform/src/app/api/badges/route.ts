import { NextResponse } from "next/server";
import { db } from "@/db";
import { badges } from "@/db/schema";

export async function GET() {
  try {
    const allBadges = await db.select().from(badges);
    return NextResponse.json({ badges: allBadges });
  } catch (error) {
    console.error("Badges error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
