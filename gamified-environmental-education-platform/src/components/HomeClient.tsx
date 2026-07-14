"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Stats {
  totalStudents: number;
  totalCourses: number;
  activeChallenges: number;
  totalXP: number;
  treesPlanted: number;
  co2Saved: number;
  wasteRecycled: number;
}

interface Course {
  id: number;
  title: string;
  description: string;
  category: string;
  difficulty: string;
  enrollmentCount: number;
  teacherName: string;
}

interface LeaderEntry {
  id: number;
  name: string;
  xp: number;
  level: number;
  rank: number;
  badgeCount: number;
}

interface Challenge {
  id: number;
  title: string;
  description: string;
  type: string;
  xpReward: number;
  badgeReward: string | null;
  endDate: string;
}

const categoryIcons: Record<string, string> = {
  "Climate Change": "🌡️",
  "Biodiversity": "🦋",
  "Renewable Energy": "⚡",
  "Waste Management": "♻️",
  "Water Conservation": "💧",
  "Sustainable Development": "🌱",
  "Green Technology": "🔬",
};

const difficultyColors: Record<string, string> = {
  beginner: "bg-green-100 text-green-700",
  intermediate: "bg-yellow-100 text-yellow-700",
  advanced: "bg-red-100 text-red-700",
};

const testimonials = [
  { name: "Alex Chen", role: "Student", text: "EcoQuest made learning about climate change so fun! I've earned 5 badges and actually started composting at home.", avatar: "🧑‍🎓" },
  { name: "Dr. Sarah Green", role: "Teacher", text: "The gamification approach has increased student engagement by 300%. My students actually compete to learn more about sustainability!", avatar: "👩‍🏫" },
  { name: "Maya Patel", role: "Student", text: "The challenges motivated me to plant 3 trees and reduce my plastic usage. Learning by doing really works!", avatar: "👩‍🎓" },
];

export default function HomeClient() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderEntry[]>([]);
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [seeded, setSeeded] = useState(false);

  useEffect(() => {
    // Seed DB then load data
    fetch("/api/seed").then(() => {
      setSeeded(true);
      fetch("/api/stats").then(r => r.json()).then(d => setStats(d)).catch(() => {});
      fetch("/api/courses?limit=6").then(r => r.json()).then(d => setCourses(d.courses || [])).catch(() => {});
      fetch("/api/leaderboard?limit=5").then(r => r.json()).then(d => setLeaderboard(d.leaderboard || [])).catch(() => {});
      fetch("/api/challenges").then(r => r.json()).then(d => setChallenges((d.challenges || []).slice(0, 3))).catch(() => {});
    });
  }, []);

  return (
    <main>
      {/* Hero Section */}
      <section className="relative pt-16 overflow-hidden">
        <div className="absolute inset-0 gradient-eco opacity-95" />
        <div className="absolute inset-0" style={{
          backgroundImage: "radial-gradient(circle at 20% 50%, rgba(255,255,255,0.1) 0%, transparent 50%), radial-gradient(circle at 80% 50%, rgba(255,255,255,0.08) 0%, transparent 50%)"
        }} />
        {/* Floating elements */}
        <div className="absolute top-32 left-10 text-6xl animate-float opacity-20">🌿</div>
        <div className="absolute top-48 right-16 text-5xl animate-float opacity-20" style={{ animationDelay: "1s" }}>🌊</div>
        <div className="absolute bottom-20 left-1/4 text-4xl animate-float opacity-15" style={{ animationDelay: "2s" }}>🦋</div>
        <div className="absolute bottom-32 right-1/3 text-5xl animate-float opacity-15" style={{ animationDelay: "0.5s" }}>🌳</div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-36">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 rounded-full text-white/90 text-sm mb-8 backdrop-blur-sm">
              <span className="animate-pulse">🌱</span> Join 500+ students learning sustainability
            </div>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold text-white mb-6 leading-tight">
              Learn. Play.<br />
              <span className="text-eco-200">Save the Planet.</span>
            </h1>
            <p className="text-lg md:text-xl text-white/80 mb-10 max-w-2xl mx-auto leading-relaxed">
              EcoQuest transforms environmental education into an exciting adventure. Earn XP, collect badges, climb leaderboards, and make a real impact on our planet.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/register"
                className="px-8 py-4 bg-white text-eco-700 font-bold rounded-xl hover:bg-eco-50 transition-all shadow-xl hover:shadow-2xl transform hover:-translate-y-0.5 text-lg"
              >
                Start Your Journey 🚀
              </Link>
              <Link
                href="/courses"
                className="px-8 py-4 border-2 border-white/30 text-white font-bold rounded-xl hover:bg-white/10 transition-all text-lg"
              >
                Explore Courses
              </Link>
            </div>
          </div>
        </div>

        {/* Wave separator */}
        <div className="relative -mb-1">
          <svg viewBox="0 0 1440 120" fill="none" className="w-full">
            <path d="M0 120L60 105C120 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5C1200 75 1320 75 1380 75L1440 75V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="white" />
          </svg>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { label: "Active Students", value: stats?.totalStudents || 0, icon: "👨‍🎓", suffix: "+" },
              { label: "Courses", value: stats?.totalCourses || 0, icon: "📚", suffix: "" },
              { label: "Trees Planted", value: stats?.treesPlanted || 0, icon: "🌳", suffix: "+" },
              { label: "CO₂ Saved (tons)", value: stats?.co2Saved || 0, icon: "🌍", suffix: "" },
            ].map((stat, i) => (
              <div key={i} className="text-center p-6 rounded-2xl bg-gradient-to-br from-eco-50 to-ocean-50 border border-eco-100 hover:shadow-lg transition-all hover:-translate-y-1">
                <span className="text-4xl mb-3 block">{stat.icon}</span>
                <div className="text-3xl md:text-4xl font-extrabold text-slate-800 animate-count-up">
                  {stat.value}{stat.suffix}
                </div>
                <div className="text-sm text-slate-500 mt-1 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 gradient-eco-light">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-800 mb-4">Why EcoQuest?</h2>
            <p className="text-slate-600 max-w-2xl mx-auto text-lg">Our platform combines the best of education and gaming to create an unforgettable learning experience.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { icon: "🎮", title: "Gamified Learning", desc: "Earn XP, level up, and collect badges as you learn about environmental sustainability." },
              { icon: "📊", title: "Track Progress", desc: "Detailed dashboards show your learning journey, quiz scores, and environmental impact." },
              { icon: "🏆", title: "Leaderboards", desc: "Compete with peers and climb the rankings. Daily, weekly, and all-time leaderboards." },
              { icon: "🎯", title: "Real Challenges", desc: "Complete eco-challenges like planting trees, reducing plastic, and conserving water." },
              { icon: "🧠", title: "Interactive Quizzes", desc: "Test your knowledge with timed quizzes, get explanations, and track your scores." },
              { icon: "💬", title: "Community Forum", desc: "Connect with fellow eco-warriors, share ideas, and discuss sustainability topics." },
            ].map((feature, i) => (
              <div key={i} className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-xl transition-all hover:-translate-y-1 border border-eco-100/50 group">
                <span className="text-5xl mb-4 block group-hover:scale-110 transition-transform">{feature.icon}</span>
                <h3 className="text-xl font-bold text-slate-800 mb-2">{feature.title}</h3>
                <p className="text-slate-600 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Courses */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-extrabold text-slate-800 mb-2">Popular Courses</h2>
              <p className="text-slate-600">Start learning with our most popular environmental courses</p>
            </div>
            <Link href="/courses" className="hidden md:inline-flex items-center gap-2 px-5 py-2.5 border-2 border-eco-500 text-eco-600 font-semibold rounded-xl hover:bg-eco-50 transition">
              View All →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {courses.map((course) => (
              <Link key={course.id} href={`/courses/${course.id}`} className="group">
                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-xl transition-all hover:-translate-y-1">
                  <div className="h-48 gradient-eco flex items-center justify-center relative">
                    <span className="text-7xl opacity-30">{categoryIcons[course.category || ""] || "📚"}</span>
                    <div className="absolute top-4 left-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${difficultyColors[course.difficulty || "beginner"]}`}>
                        {course.difficulty}
                      </span>
                    </div>
                  </div>
                  <div className="p-6">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm">{categoryIcons[course.category || ""] || "📚"}</span>
                      <span className="text-xs text-eco-600 font-medium">{course.category}</span>
                    </div>
                    <h3 className="text-lg font-bold text-slate-800 mb-2 group-hover:text-eco-600 transition-colors">{course.title}</h3>
                    <p className="text-sm text-slate-500 mb-4 line-clamp-2">{course.description}</p>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-500">By {course.teacherName}</span>
                      <span className="text-eco-600 font-medium">{course.enrollmentCount} enrolled</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
          <div className="text-center mt-8 md:hidden">
            <Link href="/courses" className="inline-flex items-center gap-2 px-5 py-2.5 border-2 border-eco-500 text-eco-600 font-semibold rounded-xl hover:bg-eco-50 transition">
              View All Courses →
            </Link>
          </div>
        </div>
      </section>

      {/* Leaderboard Preview & Challenges */}
      <section className="py-20 gradient-eco-light">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            {/* Leaderboard */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800">🏆 Top Learners</h2>
                <Link href="/leaderboard" className="text-eco-600 font-medium hover:text-eco-700 text-sm">View All →</Link>
              </div>
              <div className="bg-white rounded-2xl shadow-sm border border-eco-100 overflow-hidden">
                {leaderboard.map((entry, i) => (
                  <div key={entry.id} className={`flex items-center gap-4 px-6 py-4 ${i < leaderboard.length - 1 ? "border-b border-slate-100" : ""} hover:bg-eco-50/50 transition`}>
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg ${
                      i === 0 ? "bg-yellow-100 text-yellow-700" :
                      i === 1 ? "bg-slate-100 text-slate-600" :
                      i === 2 ? "bg-amber-100 text-amber-700" :
                      "bg-slate-50 text-slate-500"
                    }`}>
                      {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `#${entry.rank}`}
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold text-slate-800">{entry.name}</div>
                      <div className="text-xs text-slate-500">Level {entry.level} · {entry.badgeCount} badges</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-eco-600">{entry.xp.toLocaleString()} XP</div>
                    </div>
                  </div>
                ))}
                {leaderboard.length === 0 && (
                  <div className="p-8 text-center text-slate-500">Loading leaderboard...</div>
                )}
              </div>
            </div>

            {/* Challenges */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800">🎯 Active Challenges</h2>
                <Link href="/challenges" className="text-eco-600 font-medium hover:text-eco-700 text-sm">View All →</Link>
              </div>
              <div className="space-y-4">
                {challenges.map((challenge) => (
                  <div key={challenge.id} className="bg-white p-6 rounded-2xl shadow-sm border border-eco-100 hover:shadow-md transition-all">
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="text-lg font-bold text-slate-800">{challenge.title}</h3>
                      <span className="text-sm px-3 py-1 bg-eco-100 text-eco-700 rounded-full font-medium whitespace-nowrap">+{challenge.xpReward} XP</span>
                    </div>
                    <p className="text-sm text-slate-600 mb-3">{challenge.description}</p>
                    <div className="flex items-center gap-3 text-xs text-slate-500">
                      {challenge.badgeReward && (
                        <span className="px-2 py-1 bg-yellow-50 text-yellow-700 rounded-full">🏅 {challenge.badgeReward}</span>
                      )}
                      <span>Ends {new Date(challenge.endDate).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
                {challenges.length === 0 && (
                  <div className="bg-white p-8 rounded-2xl text-center text-slate-500">Loading challenges...</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-800 mb-4">What Our Community Says</h2>
            <p className="text-slate-600 text-lg">Hear from students and teachers who are making a difference</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((t, i) => (
              <div key={i} className="bg-gradient-to-br from-eco-50 to-ocean-50 p-8 rounded-2xl border border-eco-100 hover:shadow-lg transition-all">
                <div className="text-4xl mb-4">{t.avatar}</div>
                <p className="text-slate-700 mb-6 italic leading-relaxed">&ldquo;{t.text}&rdquo;</p>
                <div>
                  <div className="font-semibold text-slate-800">{t.name}</div>
                  <div className="text-sm text-eco-600">{t.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 gradient-eco relative overflow-hidden">
        <div className="absolute inset-0" style={{
          backgroundImage: "radial-gradient(circle at 30% 70%, rgba(255,255,255,0.1) 0%, transparent 50%)"
        }} />
        <div className="relative max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-5xl font-extrabold text-white mb-6">
            Ready to Make a Difference?
          </h2>
          <p className="text-lg text-white/80 mb-10 max-w-2xl mx-auto">
            Join thousands of students and teachers on a mission to build a sustainable future. Every lesson counts, every action matters.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register" className="px-8 py-4 bg-white text-eco-700 font-bold rounded-xl hover:bg-eco-50 transition-all shadow-xl text-lg">
              Join EcoQuest Free 🌱
            </Link>
            <Link href="/courses" className="px-8 py-4 border-2 border-white/30 text-white font-bold rounded-xl hover:bg-white/10 transition text-lg">
              Browse Courses
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
