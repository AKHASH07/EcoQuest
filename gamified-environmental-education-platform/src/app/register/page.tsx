"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed");
        setLoading(false);
        return;
      }

      localStorage.setItem("ecoquest_user", JSON.stringify(data.user));
      localStorage.setItem("ecoquest_token", data.token);
      router.push("/dashboard");
    } catch {
      setError("Something went wrong");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen gradient-eco-light flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <span className="text-4xl">🌍</span>
            <span className="text-2xl font-bold bg-gradient-to-r from-eco-600 to-ocean-600 bg-clip-text text-transparent">EcoQuest</span>
          </Link>
          <h1 className="text-3xl font-extrabold text-slate-800 mb-2">Join EcoQuest</h1>
          <p className="text-slate-600">Start your environmental education journey</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-eco-100 p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="p-3 bg-red-50 text-red-700 rounded-xl text-sm text-center border border-red-200">{error}</div>
            )}

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-eco-500 focus:border-eco-500 outline-none transition bg-slate-50"
                placeholder="Your full name"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-eco-500 focus:border-eco-500 outline-none transition bg-slate-50"
                placeholder="you@example.com"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-eco-500 focus:border-eco-500 outline-none transition bg-slate-50"
                placeholder="At least 6 characters"
                required
                minLength={6}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">I am a...</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole("student")}
                  className={`p-3 rounded-xl border-2 text-center transition font-medium ${
                    role === "student"
                      ? "border-eco-500 bg-eco-50 text-eco-700"
                      : "border-slate-200 text-slate-600 hover:border-eco-300"
                  }`}
                >
                  🎓 Student
                </button>
                <button
                  type="button"
                  onClick={() => setRole("teacher")}
                  className={`p-3 rounded-xl border-2 text-center transition font-medium ${
                    role === "teacher"
                      ? "border-ocean-500 bg-ocean-50 text-ocean-700"
                      : "border-slate-200 text-slate-600 hover:border-ocean-300"
                  }`}
                >
                  👩‍🏫 Teacher
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 gradient-eco text-white font-bold rounded-xl hover:opacity-90 transition disabled:opacity-50 shadow-lg"
            >
              {loading ? "Creating Account..." : "Create Account 🌱"}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-slate-600 mt-6">
          Already have an account?{" "}
          <Link href="/login" className="text-eco-600 font-semibold hover:text-eco-700">Sign In</Link>
        </p>
      </div>
    </div>
  );
}
