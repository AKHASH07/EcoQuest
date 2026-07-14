import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { discussionPosts, users, comments } from "@/db/schema";
import { getUserFromRequest } from "@/lib/auth";
import { eq, desc, sql } from "drizzle-orm";

export async function GET() {
  try {
    const posts = await db
      .select({
        id: discussionPosts.id,
        title: discussionPosts.title,
        content: discussionPosts.content,
        category: discussionPosts.category,
        pinned: discussionPosts.pinned,
        createdAt: discussionPosts.createdAt,
        authorName: users.name,
        authorId: discussionPosts.userId,
      })
      .from(discussionPosts)
      .leftJoin(users, eq(discussionPosts.userId, users.id))
      .orderBy(desc(discussionPosts.pinned), desc(discussionPosts.createdAt));

    const postsWithCommentCount = await Promise.all(
      posts.map(async (post) => {
        const [{ count }] = await db
          .select({ count: sql<number>`count(*)` })
          .from(comments)
          .where(eq(comments.postId, post.id));
        return { ...post, commentCount: Number(count) };
      })
    );

    return NextResponse.json({ posts: postsWithCommentCount });
  } catch (error) {
    console.error("Discussions error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const payload = getUserFromRequest(request.headers);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { title, content, category } = body;

    if (!title || !content) {
      return NextResponse.json({ error: "Title and content required" }, { status: 400 });
    }

    const [post] = await db.insert(discussionPosts).values({
      userId: payload.userId,
      title,
      content,
      category,
    }).returning();

    return NextResponse.json({ post }, { status: 201 });
  } catch (error) {
    console.error("Create discussion error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
