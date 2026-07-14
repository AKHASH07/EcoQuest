"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

interface Post {
  id: number;
  title: string;
  content: string;
  category: string | null;
  pinned: boolean;
  createdAt: string;
  authorName: string;
  authorId: number;
  commentCount: number;
}

interface Comment {
  id: number;
  content: string;
  createdAt: string;
  authorName: string;
  authorId: number;
}

export default function DiscussionsPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newCategory, setNewCategory] = useState("General");
  const [posting, setPosting] = useState(false);
  const [expandedPost, setExpandedPost] = useState<number | null>(null);
  const [comments, setComments] = useState<Record<number, Comment[]>>({});
  const [newComment, setNewComment] = useState("");
  const [commentingOn, setCommentingOn] = useState<number | null>(null);

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = () => {
    fetch("/api/discussions")
      .then((r) => r.json())
      .then((data) => {
        setPosts(data.posts || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  const handleCreatePost = async () => {
    const token = localStorage.getItem("ecoquest_token");
    if (!token) return;
    setPosting(true);
    try {
      const res = await fetch("/api/discussions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ title: newTitle, content: newContent, category: newCategory }),
      });
      if (res.ok) {
        setShowNew(false);
        setNewTitle("");
        setNewContent("");
        loadPosts();
      }
    } catch { /* ignore */ }
    setPosting(false);
  };

  const loadComments = async (postId: number) => {
    if (expandedPost === postId) {
      setExpandedPost(null);
      return;
    }
    setExpandedPost(postId);
    try {
      const res = await fetch(`/api/discussions/${postId}/comments`);
      const data = await res.json();
      setComments((prev) => ({ ...prev, [postId]: data.comments || [] }));
    } catch { /* ignore */ }
  };

  const handleComment = async (postId: number) => {
    const token = localStorage.getItem("ecoquest_token");
    if (!token || !newComment.trim()) return;
    try {
      const res = await fetch(`/api/discussions/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ content: newComment }),
      });
      if (res.ok) {
        setNewComment("");
        setCommentingOn(null);
        loadComments(postId);
        loadPosts();
      }
    } catch { /* ignore */ }
  };

  const categoryColors: Record<string, string> = {
    "Climate Change": "bg-red-100 text-red-700",
    "Waste Management": "bg-green-100 text-green-700",
    "Biodiversity": "bg-purple-100 text-purple-700",
    "Renewable Energy": "bg-yellow-100 text-yellow-700",
    General: "bg-slate-100 text-slate-700",
  };

  return (
    <>
      <Navbar />
      <div className="min-h-screen pt-16">
        <section className="gradient-eco py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-3xl md:text-5xl font-extrabold text-white mb-4">💬 Community Forum</h1>
            <p className="text-lg text-white/80 max-w-2xl mx-auto">
              Share ideas, ask questions, and discuss sustainability with fellow eco-warriors
            </p>
          </div>
        </section>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* New Post Button */}
          <div className="flex justify-end mb-6">
            <button
              onClick={() => setShowNew(!showNew)}
              className="px-5 py-2.5 gradient-eco text-white font-bold rounded-xl hover:opacity-90 transition shadow-md"
            >
              {showNew ? "Cancel" : "New Discussion ✍️"}
            </button>
          </div>

          {/* New Post Form */}
          {showNew && (
            <div className="bg-white rounded-2xl shadow-lg border border-eco-100 p-6 mb-8 animate-slide-up">
              <h2 className="text-lg font-bold text-slate-800 mb-4">Start a Discussion</h2>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Discussion title..."
                className="w-full px-4 py-3 border border-slate-200 rounded-xl mb-3 focus:ring-2 focus:ring-eco-500 outline-none bg-slate-50"
              />
              <textarea
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                placeholder="Share your thoughts..."
                className="w-full h-32 px-4 py-3 border border-slate-200 rounded-xl mb-3 focus:ring-2 focus:ring-eco-500 outline-none resize-none bg-slate-50"
              />
              <div className="flex items-center gap-3">
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="px-4 py-2 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-eco-500 outline-none bg-slate-50"
                >
                  <option>General</option>
                  <option>Climate Change</option>
                  <option>Biodiversity</option>
                  <option>Renewable Energy</option>
                  <option>Waste Management</option>
                </select>
                <button
                  onClick={handleCreatePost}
                  disabled={posting || !newTitle.trim() || !newContent.trim()}
                  className="px-5 py-2 gradient-eco text-white font-bold rounded-xl hover:opacity-90 transition disabled:opacity-50 shadow-md"
                >
                  {posting ? "Posting..." : "Post 🚀"}
                </button>
              </div>
            </div>
          )}

          {/* Posts */}
          {loading ? (
            <div className="text-center py-16">
              <div className="text-5xl animate-float mb-4">💬</div>
              <p className="text-slate-500">Loading discussions...</p>
            </div>
          ) : (
            <div className="space-y-4">
              {posts.map((post) => (
                <div key={post.id} className="bg-white rounded-2xl shadow-sm border border-eco-100 overflow-hidden hover:shadow-md transition">
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full gradient-eco flex items-center justify-center text-white font-bold text-sm">
                          {post.authorName?.charAt(0) || "?"}
                        </div>
                        <div>
                          <span className="font-semibold text-slate-800">{post.authorName}</span>
                          <span className="text-xs text-slate-500 ml-2">{new Date(post.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                      {post.category && (
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${categoryColors[post.category] || categoryColors.General}`}>
                          {post.category}
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-bold text-slate-800 mb-2">{post.title}</h3>
                    <p className="text-sm text-slate-600 mb-4">{post.content}</p>
                    <button
                      onClick={() => loadComments(post.id)}
                      className="text-sm text-eco-600 hover:text-eco-700 font-medium transition"
                    >
                      💬 {post.commentCount} comments {expandedPost === post.id ? "▲" : "▼"}
                    </button>
                  </div>

                  {/* Comments */}
                  {expandedPost === post.id && (
                    <div className="bg-slate-50 border-t border-eco-100 p-4 space-y-3">
                      {(comments[post.id] || []).map((comment) => (
                        <div key={comment.id} className="bg-white rounded-xl p-4 border border-slate-100">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-semibold text-sm text-slate-800">{comment.authorName}</span>
                            <span className="text-xs text-slate-400">{new Date(comment.createdAt).toLocaleDateString()}</span>
                          </div>
                          <p className="text-sm text-slate-600">{comment.content}</p>
                        </div>
                      ))}

                      {commentingOn === post.id ? (
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            placeholder="Add a comment..."
                            className="flex-1 px-4 py-2 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-eco-500 outline-none"
                            onKeyDown={(e) => e.key === "Enter" && handleComment(post.id)}
                          />
                          <button
                            onClick={() => handleComment(post.id)}
                            className="px-4 py-2 gradient-eco text-white font-medium rounded-xl text-sm hover:opacity-90 transition"
                          >
                            Post
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setCommentingOn(post.id)}
                          className="text-sm text-eco-600 hover:text-eco-700 font-medium"
                        >
                          + Add Comment
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
}
