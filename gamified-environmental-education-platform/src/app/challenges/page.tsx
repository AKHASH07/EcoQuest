"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

interface Challenge {
  id: number;
  title: string;
  description: string;
  type: string;
  xpReward: number;
  badgeReward: string | null;
  startDate: string;
  endDate: string;
  active: boolean;
  createdBy: string;
}

export default function ChallengesPage() {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitModal, setSubmitModal] = useState<number | null>(null);
  const [evidence, setEvidence] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<Set<number>>(new Set());

  useEffect(() => {
    fetch("/api/challenges")
      .then((r) => r.json())
      .then((data) => {
        setChallenges(data.challenges || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleSubmit = async (challengeId: number) => {
    const token = localStorage.getItem("ecoquest_token");
    if (!token) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/challenges/${challengeId}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ evidence }),
      });
      if (res.ok) {
        setSubmitted((prev) => new Set([...prev, challengeId]));
        setSubmitModal(null);
        setEvidence("");
      }
    } catch { /* ignore */ }
    setSubmitting(false);
  };

  const typeIcons: Record<string, string> = {
    outdoor: "🌿",
    lifestyle: "🏠",
    community: "🤝",
  };

  return (
    <>
      <Navbar />
      <div className="min-h-screen pt-16">
        <section className="gradient-eco py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-3xl md:text-5xl font-extrabold text-white mb-4">🎯 Eco Challenges</h1>
            <p className="text-lg text-white/80 max-w-2xl mx-auto">
              Complete real-world environmental missions to earn XP and badges
            </p>
          </div>
        </section>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {loading ? (
            <div className="text-center py-16">
              <div className="text-5xl animate-float mb-4">🎯</div>
              <p className="text-slate-500">Loading challenges...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {challenges.map((challenge) => {
                const daysLeft = Math.max(0, Math.ceil((new Date(challenge.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)));
                const isSubmitted = submitted.has(challenge.id);

                return (
                  <div key={challenge.id} className="bg-white rounded-2xl shadow-sm border border-eco-100 overflow-hidden hover:shadow-lg transition-all group">
                    <div className="h-3 gradient-eco" />
                    <div className="p-6">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">{typeIcons[challenge.type || ""] || "🎯"}</span>
                          <span className="px-2 py-0.5 bg-eco-100 text-eco-700 rounded-full text-xs font-medium capitalize">{challenge.type}</span>
                        </div>
                        <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-sm font-bold">+{challenge.xpReward} XP</span>
                      </div>

                      <h3 className="text-xl font-bold text-slate-800 mb-2">{challenge.title}</h3>
                      <p className="text-sm text-slate-600 mb-4">{challenge.description}</p>

                      <div className="flex flex-wrap gap-2 mb-4">
                        {challenge.badgeReward && (
                          <span className="px-3 py-1 bg-purple-50 text-purple-700 rounded-full text-xs font-medium">🏅 {challenge.badgeReward}</span>
                        )}
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${daysLeft <= 3 ? "bg-red-100 text-red-700" : "bg-eco-50 text-eco-700"}`}>
                          ⏰ {daysLeft} days left
                        </span>
                        <span className="px-3 py-1 bg-slate-50 text-slate-600 rounded-full text-xs">By {challenge.createdBy}</span>
                      </div>

                      {/* Progress bar - decorative */}
                      <div className="w-full h-2 bg-slate-100 rounded-full mb-4">
                        <div className="h-full gradient-eco rounded-full" style={{ width: isSubmitted ? "100%" : "0%" }} />
                      </div>

                      {isSubmitted ? (
                        <div className="flex items-center gap-2 text-eco-600 font-medium">
                          <span>✅</span> Submitted — pending review
                        </div>
                      ) : (
                        <button
                          onClick={() => setSubmitModal(challenge.id)}
                          className="w-full py-3 gradient-eco text-white font-bold rounded-xl hover:opacity-90 transition shadow-md"
                        >
                          Submit Evidence 📸
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Submit Modal */}
        {submitModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 animate-slide-up">
              <h2 className="text-xl font-bold text-slate-800 mb-4">📸 Submit Challenge Evidence</h2>
              <textarea
                value={evidence}
                onChange={(e) => setEvidence(e.target.value)}
                placeholder="Describe what you did, share your experience..."
                className="w-full h-32 px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-eco-500 outline-none resize-none bg-slate-50"
              />
              <div className="flex gap-3 mt-4">
                <button
                  onClick={() => { setSubmitModal(null); setEvidence(""); }}
                  className="flex-1 py-3 border border-slate-200 text-slate-600 font-medium rounded-xl hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleSubmit(submitModal)}
                  disabled={submitting || !evidence.trim()}
                  className="flex-1 py-3 gradient-eco text-white font-bold rounded-xl hover:opacity-90 transition disabled:opacity-50 shadow-md"
                >
                  {submitting ? "Submitting..." : "Submit ✅"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </>
  );
}
