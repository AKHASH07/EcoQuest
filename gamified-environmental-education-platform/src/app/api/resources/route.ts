import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { resources, users } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");

    const result = await db
      .select({
        id: resources.id,
        title: resources.title,
        description: resources.description,
        type: resources.type,
        url: resources.url,
        category: resources.category,
        uploadedBy: users.name,
        createdAt: resources.createdAt,
      })
      .from(resources)
      .leftJoin(users, eq(resources.uploadedBy, users.id))
      .orderBy(desc(resources.createdAt));

    const filtered = category
      ? result.filter((r) => r.category === category)
      : result;

    return NextResponse.json({ resources: filtered });
  } catch (error) {
    console.error("Resources error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
