"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  xp: number;
  level: number;
  streak: number;
  bio: string;
}

interface Badge {
  badge: { id: number; name: string; icon: string; description: string };
  earnedAt: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [earnedBadges, setEarnedBadges] = useState<Badge[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("ecoquest_token");
    if (!token) {
      router.push("/login");
      return;
    }

    fetch("/api/auth/me", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.error) {
          router.push("/login");
          return;
        }
        setUser(data.user);
        setEarnedBadges(data.badges || []);
        localStorage.setItem("ecoquest_user", JSON.stringify(data.user));
        setLoading(false);
      })
      .catch(() => router.push("/login"));
  }, [router]);

  if (loading || !user) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen pt-16 flex items-center justify-center gradient-eco-light">
          <div className="text-center">
            <div className="text-5xl mb-4 animate-float">🌍</div>
            <p className="text-slate-600 font-medium">Loading your dashboard...</p>
          </div>
        </div>
      </>
    );
  }

  const xpThresholds = [0, 100, 300, 600, 1000, 1500, 2200, 3000, 4000, 5500];
  const currentThreshold = xpThresholds[user.level - 1] || 0;
  const nextThreshold = xpThresholds[user.level] || 5500;
  const progress = Math.min(((user.xp - currentThreshold) / (nextThreshold - currentThreshold)) * 100, 100);

  const allBadges = [
    { name: "Eco Beginner", icon: "🌱", desc: "Welcome badge" },
    { name: "Green Learner", icon: "📗", desc: "100 XP earned" },
    { name: "Tree Protector", icon: "🌳", desc: "Plant a tree" },
    { name: "Climate Champion", icon: "🏆", desc: "Climate action" },
    { name: "Recycling Hero", icon: "♻️", desc: "Master recycling" },
    { name: "Quiz Master", icon: "🧠", desc: "Ace 5 quizzes" },
    { name: "Streak Champion", icon: "🔥", desc: "7-day streak" },
    { name: "Water Guardian", icon: "💧", desc: "Save water" },
  ];

  return (
    <>
      <Navbar />
      <div className="min-h-screen pt-16 gradient-eco-light">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="bg-white rounded-2xl shadow-sm border border-eco-100 p-6 md:p-8 mb-8 animate-slide-up">
            <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
              <div className="w-20 h-20 rounded-2xl gradient-eco flex items-center justify-center text-white text-3xl font-bold shadow-lg">
                {user.name.charAt(0)}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800">{user.name}</h1>
                  <span className="px-3 py-1 bg-eco-100 text-eco-700 rounded-full text-sm font-semibold capitalize">{user.role}</span>
                </div>
                <p className="text-slate-500 mb-3">{user.email}</p>
                <div className="flex flex-wrap gap-4">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">⚡</span>
                    <span className="font-bold text-slate-800">{user.xp.toLocaleString()} XP</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🎖️</span>
                    <span className="font-bold text-slate-800">Level {user.level}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🔥</span>
                    <span className="font-bold text-slate-800">{user.streak}-day streak</span>
                  </div>
                </div>
              </div>
            </div>

            {/* XP Progress Bar */}
            <div className="mt-6">
              <div className="flex justify-between text-sm text-slate-600 mb-2">
                <span>Level {user.level}</span>
                <span>{user.xp} / {nextThreshold} XP</span>
                <span>Level {user.level + 1}</span>
              </div>
              <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full gradient-eco rounded-full transition-all duration-1000 ease-out animate-pulse-glow"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              { icon: "📚", label: "Courses", value: "6 Available", color: "from-eco-50 to-eco-100" },
              { icon: "✅", label: "Completed", value: `${Math.floor(user.xp / 100)} Lessons`, color: "from-ocean-50 to-ocean-100" },
              { icon: "🧠", label: "Quizzes", value: `${Math.floor(user.xp / 200)} Passed`, color: "from-purple-50 to-purple-100" },
              { icon: "🏅", label: "Badges", value: `${earnedBadges.length} Earned`, color: "from-yellow-50 to-yellow-100" },
            ].map((stat, i) => (
              <div key={i} className={`bg-gradient-to-br ${stat.color} p-5 rounded-2xl border border-eco-100/50 animate-slide-up`} style={{ animationDelay: `${i * 0.1}s` }}>
                <span className="text-3xl mb-2 block">{stat.icon}</span>
                <div className="text-xl font-bold text-slate-800">{stat.value}</div>
                <div className="text-sm text-slate-500">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Two Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            {/* Badges Collection */}
            <div className="bg-white rounded-2xl shadow-sm border border-eco-100 p-6">
              <h2 className="text-xl font-bold text-slate-800 mb-4">🏅 Badge Collection</h2>
              <div className="grid grid-cols-4 gap-3">
                {allBadges.map((badge, i) => {
                  const earned = earnedBadges.some((eb) => eb.badge.name === badge.name);
                  return (
                    <div key={i} className={`text-center p-3 rounded-xl transition-all ${earned ? "bg-eco-50 border border-eco-200" : "bg-slate-50 opacity-40"}`}>
                      <span className="text-3xl block mb-1">{badge.icon}</span>
                      <span className="text-xs font-medium text-slate-600">{badge.name}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-2xl shadow-sm border border-eco-100 p-6">
              <h2 className="text-xl font-bold text-slate-800 mb-4">🚀 Quick Actions</h2>
              <div className="space-y-3">
                <Link href="/courses" className="flex items-center gap-4 p-4 rounded-xl bg-eco-50 hover:bg-eco-100 transition group">
                  <span className="text-2xl">📚</span>
                  <div className="flex-1">
                    <div className="font-semibold text-slate-800">Browse Courses</div>
                    <div className="text-sm text-slate-500">Explore environmental topics</div>
                  </div>
                  <span className="text-eco-600 group-hover:translate-x-1 transition-transform">→</span>
                </Link>
                <Link href="/challenges" className="flex items-center gap-4 p-4 rounded-xl bg-ocean-50 hover:bg-ocean-100 transition group">
                  <span className="text-2xl">🎯</span>
                  <div className="flex-1">
                    <div className="font-semibold text-slate-800">Active Challenges</div>
                    <div className="text-sm text-slate-500">Complete eco-missions for XP</div>
                  </div>
                  <span className="text-ocean-600 group-hover:translate-x-1 transition-transform">→</span>
                </Link>
                <Link href="/leaderboard" className="flex items-center gap-4 p-4 rounded-xl bg-yellow-50 hover:bg-yellow-100 transition group">
                  <span className="text-2xl">🏆</span>
                  <div className="flex-1">
                    <div className="font-semibold text-slate-800">Leaderboard</div>
                    <div className="text-sm text-slate-500">See your ranking</div>
                  </div>
                  <span className="text-yellow-600 group-hover:translate-x-1 transition-transform">→</span>
                </Link>
                <Link href="/discussions" className="flex items-center gap-4 p-4 rounded-xl bg-purple-50 hover:bg-purple-100 transition group">
                  <span className="text-2xl">💬</span>
                  <div className="flex-1">
                    <div className="font-semibold text-slate-800">Community Forum</div>
                    <div className="text-sm text-slate-500">Discuss sustainability topics</div>
                  </div>
                  <span className="text-purple-600 group-hover:translate-x-1 transition-transform">→</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Environmental Impact */}
          <div className="bg-white rounded-2xl shadow-sm border border-eco-100 p-6 mb-8">
            <h2 className="text-xl font-bold text-slate-800 mb-6">🌍 Your Environmental Impact</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-6 bg-green-50 rounded-xl">
                <span className="text-4xl mb-2 block">🌳</span>
                <div className="text-3xl font-extrabold text-green-700">{Math.floor(user.xp / 500)}</div>
                <div className="text-sm text-green-600 mt-1">Trees Equivalent Saved</div>
              </div>
              <div className="text-center p-6 bg-blue-50 rounded-xl">
                <span className="text-4xl mb-2 block">💧</span>
                <div className="text-3xl font-extrabold text-blue-700">{(user.xp * 0.5).toFixed(0)}</div>
                <div className="text-sm text-blue-600 mt-1">Liters Water Knowledge</div>
              </div>
              <div className="text-center p-6 bg-amber-50 rounded-xl">
                <span className="text-4xl mb-2 block">♻️</span>
                <div className="text-3xl font-extrabold text-amber-700">{(user.xp * 0.1).toFixed(1)}</div>
                <div className="text-sm text-amber-600 mt-1">kg CO₂ Awareness Spread</div>
              </div>
            </div>
          </div>

          {/* Recommendations */}
          <div className="bg-white rounded-2xl shadow-sm border border-eco-100 p-6">
            <h2 className="text-xl font-bold text-slate-800 mb-4">✨ Recommended For You</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { title: "Climate Change Fundamentals", category: "Climate Change", icon: "🌡️" },
                { title: "Renewable Energy Revolution", category: "Renewable Energy", icon: "⚡" },
                { title: "Water Conservation Strategies", category: "Water Conservation", icon: "💧" },
              ].map((course, i) => (
                <Link key={i} href="/courses" className="block p-4 rounded-xl border border-slate-200 hover:border-eco-300 hover:shadow-md transition group">
                  <span className="text-3xl block mb-2">{course.icon}</span>
                  <div className="font-semibold text-slate-800 group-hover:text-eco-600 transition">{course.title}</div>
                  <div className="text-xs text-slate-500 mt-1">{course.category}</div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
