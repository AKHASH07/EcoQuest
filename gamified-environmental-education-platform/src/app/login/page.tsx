"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login failed");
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
          <h1 className="text-3xl font-extrabold text-slate-800 mb-2">Welcome Back!</h1>
          <p className="text-slate-600">Continue your environmental journey</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-eco-100 p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="p-3 bg-red-50 text-red-700 rounded-xl text-sm text-center border border-red-200">{error}</div>
            )}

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
                placeholder="••••••••"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 gradient-eco text-white font-bold rounded-xl hover:opacity-90 transition disabled:opacity-50 shadow-lg"
            >
              {loading ? "Signing in..." : "Sign In 🌱"}
            </button>
          </form>

          <div className="mt-6 space-y-3">
            <div className="text-center text-sm text-slate-500">
              Demo accounts:
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <button
                onClick={() => { setEmail("alex@student.com"); setPassword("student123"); }}
                className="p-2 bg-eco-50 text-eco-700 rounded-lg hover:bg-eco-100 transition font-medium"
              >
                Student
              </button>
              <button
                onClick={() => { setEmail("sarah@ecoquest.com"); setPassword("teacher123"); }}
                className="p-2 bg-ocean-50 text-ocean-700 rounded-lg hover:bg-ocean-100 transition font-medium"
              >
                Teacher
              </button>
              <button
                onClick={() => { setEmail("admin@ecoquest.com"); setPassword("admin123"); }}
                className="p-2 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition font-medium"
              >
                Admin
              </button>
            </div>
          </div>
        </div>

        <p className="text-center text-sm text-slate-600 mt-6">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="text-eco-600 font-semibold hover:text-eco-700">Sign Up</Link>
        </p>
      </div>
    </div>
  );
}
