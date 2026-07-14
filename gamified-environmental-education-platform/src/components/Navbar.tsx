"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  xp: number;
  level: number;
}

export default function Navbar() {
  const [user, setUser] = useState<User | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("ecoquest_user");
    if (stored) {
      try { setUser(JSON.parse(stored)); } catch { /* ignore */ }
    }
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    localStorage.removeItem("ecoquest_user");
    localStorage.removeItem("ecoquest_token");
    setUser(null);
    window.location.href = "/";
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md border-b border-eco-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-3xl">🌍</span>
            <span className="text-xl font-bold bg-gradient-to-r from-eco-600 to-ocean-600 bg-clip-text text-transparent">
              EcoQuest
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link href="/courses" className="text-slate-600 hover:text-eco-600 transition-colors font-medium">Courses</Link>
            <Link href="/challenges" className="text-slate-600 hover:text-eco-600 transition-colors font-medium">Challenges</Link>
            <Link href="/leaderboard" className="text-slate-600 hover:text-eco-600 transition-colors font-medium">Leaderboard</Link>
            <Link href="/resources" className="text-slate-600 hover:text-eco-600 transition-colors font-medium">Resources</Link>
            <Link href="/discussions" className="text-slate-600 hover:text-eco-600 transition-colors font-medium">Forum</Link>
          </div>

          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2 px-3 py-2 rounded-full bg-eco-50 hover:bg-eco-100 transition-colors"
                >
                  <div className="w-8 h-8 rounded-full gradient-eco flex items-center justify-center text-white font-bold text-sm">
                    {user.name.charAt(0)}
                  </div>
                  <span className="text-sm font-medium text-slate-700">{user.name}</span>
                  <span className="text-xs px-2 py-0.5 bg-eco-500 text-white rounded-full">Lvl {user.level}</span>
                </button>
                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-eco-100 py-2 z-50">
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="text-sm font-semibold">{user.name}</p>
                      <p className="text-xs text-slate-500">{user.xp} XP · Level {user.level}</p>
                    </div>
                    <Link href="/dashboard" className="block px-4 py-2 text-sm text-slate-700 hover:bg-eco-50 transition" onClick={() => setProfileOpen(false)}>📊 Dashboard</Link>
                    {(user.role === "admin" || user.role === "teacher") && (
                      <Link href="/dashboard" className="block px-4 py-2 text-sm text-slate-700 hover:bg-eco-50 transition" onClick={() => setProfileOpen(false)}>⚙️ Manage</Link>
                    )}
                    <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition">🚪 Logout</button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link href="/login" className="px-4 py-2 text-eco-600 font-medium hover:bg-eco-50 rounded-lg transition">Log In</Link>
                <Link href="/register" className="px-5 py-2 gradient-eco text-white font-medium rounded-lg hover:opacity-90 transition shadow-md">Sign Up</Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-eco-50 transition"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {menuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-eco-100 shadow-lg">
          <div className="px-4 py-3 space-y-2">
            <Link href="/courses" className="block py-2 text-slate-700 font-medium" onClick={() => setMenuOpen(false)}>📚 Courses</Link>
            <Link href="/challenges" className="block py-2 text-slate-700 font-medium" onClick={() => setMenuOpen(false)}>🎯 Challenges</Link>
            <Link href="/leaderboard" className="block py-2 text-slate-700 font-medium" onClick={() => setMenuOpen(false)}>🏆 Leaderboard</Link>
            <Link href="/resources" className="block py-2 text-slate-700 font-medium" onClick={() => setMenuOpen(false)}>📖 Resources</Link>
            <Link href="/discussions" className="block py-2 text-slate-700 font-medium" onClick={() => setMenuOpen(false)}>💬 Forum</Link>
            <hr className="border-eco-100" />
            {user ? (
              <>
                <Link href="/dashboard" className="block py-2 text-slate-700 font-medium" onClick={() => setMenuOpen(false)}>📊 Dashboard</Link>
                <button onClick={handleLogout} className="block py-2 text-red-600 font-medium">🚪 Logout</button>
              </>
            ) : (
              <>
                <Link href="/login" className="block py-2 text-eco-600 font-medium" onClick={() => setMenuOpen(false)}>Log In</Link>
                <Link href="/register" className="block py-2 text-white font-medium gradient-eco rounded-lg text-center" onClick={() => setMenuOpen(false)}>Sign Up</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
