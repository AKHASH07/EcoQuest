"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

interface LeaderEntry {
  id: number;
  name: string;
  xp: number;
  level: number;
  streak: number;
  rank: number;
  badgeCount: number;
}

export default function LeaderboardPage() {
  const [leaderboard, setLeaderboard] = useState<LeaderEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState("all");

  useEffect(() => {
    fetch("/api/leaderboard?limit=20")
      .then((r) => r.json())
      .then((data) => {
        setLeaderboard(data.leaderboard || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const getRankIcon = (rank: number) => {
    if (rank === 1) return "🥇";
    if (rank === 2) return "🥈";
    if (rank === 3) return "🥉";
    return `#${rank}`;
  };

  const getRankColor = (rank: number) => {
    if (rank === 1) return "bg-gradient-to-r from-yellow-100 to-amber-100 border-yellow-300";
    if (rank === 2) return "bg-gradient-to-r from-slate-100 to-slate-200 border-slate-300";
    if (rank === 3) return "bg-gradient-to-r from-amber-50 to-orange-100 border-amber-300";
    return "bg-white border-slate-200";
  };

  return (
    <>
      <Navbar />
      <div className="min-h-screen pt-16">
        <section className="gradient-eco py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-3xl md:text-5xl font-extrabold text-white mb-4">🏆 Leaderboard</h1>
            <p className="text-lg text-white/80 max-w-2xl mx-auto">
              See who&apos;s leading the charge for environmental education
            </p>
          </div>
        </section>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Period Tabs */}
          <div className="flex gap-2 mb-8 justify-center">
            {["daily", "weekly", "monthly", "all"].map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-5 py-2 rounded-full text-sm font-medium transition capitalize ${
                  period === p
                    ? "gradient-eco text-white shadow-md"
                    : "bg-white text-slate-600 border border-slate-200 hover:border-eco-300"
                }`}
              >
                {p === "all" ? "All Time" : p}
              </button>
            ))}
          </div>

          {/* Top 3 */}
          {leaderboard.length >= 3 && (
            <div className="flex justify-center items-end gap-4 mb-12">
              {/* 2nd */}
              <div className="text-center w-32">
                <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-slate-300 to-slate-400 flex items-center justify-center text-white text-2xl font-bold shadow-lg mb-2">
                  {leaderboard[1].name.charAt(0)}
                </div>
                <div className="bg-white rounded-xl p-3 border border-slate-200 shadow-sm">
                  <div className="text-2xl">🥈</div>
                  <div className="font-bold text-sm text-slate-800 truncate">{leaderboard[1].name}</div>
                  <div className="text-xs text-eco-600 font-semibold">{leaderboard[1].xp.toLocaleString()} XP</div>
                </div>
              </div>
              {/* 1st */}
              <div className="text-center w-36 -mt-4">
                <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-yellow-400 to-amber-500 flex items-center justify-center text-white text-3xl font-bold shadow-xl mb-2 ring-4 ring-yellow-200">
                  {leaderboard[0].name.charAt(0)}
                </div>
                <div className="bg-white rounded-xl p-4 border border-yellow-200 shadow-md">
                  <div className="text-3xl">🥇</div>
                  <div className="font-bold text-slate-800 truncate">{leaderboard[0].name}</div>
                  <div className="text-sm text-eco-600 font-semibold">{leaderboard[0].xp.toLocaleString()} XP</div>
                  <div className="text-xs text-slate-500">Level {leaderboard[0].level}</div>
                </div>
              </div>
              {/* 3rd */}
              <div className="text-center w-32">
                <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white text-2xl font-bold shadow-lg mb-2">
                  {leaderboard[2].name.charAt(0)}
                </div>
                <div className="bg-white rounded-xl p-3 border border-amber-200 shadow-sm">
                  <div className="text-2xl">🥉</div>
                  <div className="font-bold text-sm text-slate-800 truncate">{leaderboard[2].name}</div>
                  <div className="text-xs text-eco-600 font-semibold">{leaderboard[2].xp.toLocaleString()} XP</div>
                </div>
              </div>
            </div>
          )}

          {/* Full List */}
          <div className="bg-white rounded-2xl shadow-sm border border-eco-100 overflow-hidden">
            <div className="grid grid-cols-12 gap-4 px-6 py-3 bg-slate-50 border-b border-slate-100 text-xs font-semibold text-slate-500 uppercase">
              <div className="col-span-1">Rank</div>
              <div className="col-span-5">Student</div>
              <div className="col-span-2 text-center">Level</div>
              <div className="col-span-2 text-center">Badges</div>
              <div className="col-span-2 text-right">XP</div>
            </div>
            {loading ? (
              <div className="p-12 text-center text-slate-500">Loading...</div>
            ) : (
              leaderboard.map((entry) => (
                <div key={entry.id} className={`grid grid-cols-12 gap-4 px-6 py-4 items-center border-b border-slate-100 hover:bg-eco-50/50 transition ${getRankColor(entry.rank)} border-l-4`}>
                  <div className="col-span-1">
                    <span className="text-lg font-bold">{getRankIcon(entry.rank)}</span>
                  </div>
                  <div className="col-span-5 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full gradient-eco flex items-center justify-center text-white font-bold text-sm">
                      {entry.name.charAt(0)}
                    </div>
                    <div>
                      <div className="font-semibold text-slate-800">{entry.name}</div>
                      <div className="text-xs text-slate-500">🔥 {entry.streak}-day streak</div>
                    </div>
                  </div>
                  <div className="col-span-2 text-center">
                    <span className="px-3 py-1 bg-eco-100 text-eco-700 rounded-full text-sm font-semibold">Lvl {entry.level}</span>
                  </div>
                  <div className="col-span-2 text-center">
                    <span className="text-sm font-medium text-slate-600">🏅 {entry.badgeCount}</span>
                  </div>
                  <div className="col-span-2 text-right">
                    <span className="text-lg font-bold text-eco-600">{entry.xp.toLocaleString()}</span>
                    <span className="text-sm text-slate-500 ml-1">XP</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
