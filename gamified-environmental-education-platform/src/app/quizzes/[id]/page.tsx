"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";

interface Question {
  id: number;
  questionText: string;
  questionType: string;
  options: string[] | string;
  orderIndex: number;
}

interface Quiz {
  id: number;
  title: string;
  description: string;
  difficulty: string;
  timeLimit: number | null;
  xpReward: number;
  courseTitle: string;
}

interface QuizResult {
  score: number;
  correct: number;
  total: number;
  xpEarned: number;
  newXP: number;
  newLevel: number;
  results: Record<string, { correct: boolean; correctAnswer: string; explanation: string | null }>;
}

export default function QuizPage() {
  const params = useParams();
  const router = useRouter();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [started, setStarted] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);

  useEffect(() => {
    fetch(`/api/quizzes/${params.id}`)
      .then((r) => r.json())
      .then((data) => {
        setQuiz(data.quiz);
        const qs = (data.questions || []).map((q: Question) => ({
          ...q,
          options: typeof q.options === "string" ? JSON.parse(q.options) : q.options,
        }));
        setQuestions(qs);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [params.id]);

  useEffect(() => {
    if (!started || !quiz?.timeLimit || timeLeft === null) return;
    if (timeLeft <= 0) {
      handleSubmit();
      return;
    }
    const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
    return () => clearTimeout(timer);
  }, [started, timeLeft]);

  const handleStart = () => {
    setStarted(true);
    if (quiz?.timeLimit) setTimeLeft(quiz.timeLimit);
  };

  const handleAnswer = (questionId: number, answer: string) => {
    setAnswers({ ...answers, [questionId.toString()]: answer });
  };

  const handleSubmit = async () => {
    const token = localStorage.getItem("ecoquest_token");
    if (!token) {
      router.push("/login");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`/api/quizzes/${params.id}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ answers }),
      });
      const data = await res.json();
      if (res.ok) {
        setResult(data);
        // Update local user data
        const stored = localStorage.getItem("ecoquest_user");
        if (stored) {
          const u = JSON.parse(stored);
          u.xp = data.newXP;
          u.level = data.newLevel;
          localStorage.setItem("ecoquest_user", JSON.stringify(u));
        }
      }
    } catch { /* ignore */ }
    setSubmitting(false);
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen pt-16 flex items-center justify-center gradient-eco-light">
          <div className="text-5xl animate-float">🧠</div>
        </div>
      </>
    );
  }

  if (!quiz) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen pt-16 flex items-center justify-center">
          <p>Quiz not found.</p>
        </div>
      </>
    );
  }

  // Results Screen
  if (result) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen pt-16 gradient-eco-light">
          <div className="max-w-2xl mx-auto px-4 py-12">
            <div className="bg-white rounded-2xl shadow-xl border border-eco-100 p-8 text-center animate-slide-up">
              <div className="text-6xl mb-4">{result.score >= 80 ? "🎉" : result.score >= 60 ? "👏" : "📚"}</div>
              <h1 className="text-3xl font-extrabold text-slate-800 mb-2">Quiz Complete!</h1>
              <p className="text-slate-600 mb-6">{quiz.title}</p>

              <div className="grid grid-cols-3 gap-4 mb-8">
                <div className="p-4 bg-eco-50 rounded-xl">
                  <div className="text-3xl font-extrabold text-eco-700">{result.score}%</div>
                  <div className="text-sm text-eco-600">Score</div>
                </div>
                <div className="p-4 bg-ocean-50 rounded-xl">
                  <div className="text-3xl font-extrabold text-ocean-700">{result.correct}/{result.total}</div>
                  <div className="text-sm text-ocean-600">Correct</div>
                </div>
                <div className="p-4 bg-yellow-50 rounded-xl">
                  <div className="text-3xl font-extrabold text-yellow-700">+{result.xpEarned}</div>
                  <div className="text-sm text-yellow-600">XP Earned</div>
                </div>
              </div>

              {/* Question Review */}
              <div className="text-left space-y-4 mb-8">
                {questions.map((q) => {
                  const r = result.results[q.id.toString()];
                  return (
                    <div key={q.id} className={`p-4 rounded-xl border ${r?.correct ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"}`}>
                      <div className="flex items-start gap-2">
                        <span className="text-lg">{r?.correct ? "✅" : "❌"}</span>
                        <div className="flex-1">
                          <p className="font-medium text-slate-800 text-sm">{q.questionText}</p>
                          {!r?.correct && (
                            <p className="text-sm text-green-700 mt-1">Correct: {r?.correctAnswer}</p>
                          )}
                          {r?.explanation && (
                            <p className="text-xs text-slate-600 mt-2 italic">{r.explanation}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex gap-3 justify-center">
                <Link href="/dashboard" className="px-6 py-3 gradient-eco text-white font-bold rounded-xl hover:opacity-90 transition shadow-md">
                  Dashboard
                </Link>
                <Link href="/courses" className="px-6 py-3 border-2 border-eco-500 text-eco-600 font-bold rounded-xl hover:bg-eco-50 transition">
                  More Courses
                </Link>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  // Start Screen
  if (!started) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen pt-16 gradient-eco-light flex items-center justify-center p-4">
          <div className="max-w-lg w-full bg-white rounded-2xl shadow-xl border border-eco-100 p-8 text-center animate-slide-up">
            <div className="text-6xl mb-4">🧠</div>
            <h1 className="text-3xl font-extrabold text-slate-800 mb-2">{quiz.title}</h1>
            <p className="text-slate-600 mb-6">{quiz.description}</p>

            <div className="flex justify-center gap-6 mb-8 text-sm text-slate-600">
              <div className="text-center">
                <div className="text-2xl font-bold text-slate-800">{questions.length}</div>
                <div>Questions</div>
              </div>
              {quiz.timeLimit && (
                <div className="text-center">
                  <div className="text-2xl font-bold text-slate-800">{Math.floor(quiz.timeLimit / 60)}</div>
                  <div>Minutes</div>
                </div>
              )}
              <div className="text-center">
                <div className="text-2xl font-bold text-eco-600">+{quiz.xpReward}</div>
                <div>XP</div>
              </div>
            </div>

            <button
              onClick={handleStart}
              className="px-8 py-4 gradient-eco text-white font-bold rounded-xl hover:opacity-90 transition shadow-lg text-lg w-full"
            >
              Start Quiz 🚀
            </button>

            <Link href="/courses" className="block mt-4 text-sm text-slate-500 hover:text-eco-600 transition">
              ← Back to Courses
            </Link>
          </div>
        </div>
      </>
    );
  }

  // Quiz In Progress
  const question = questions[currentQ];
  const options: string[] = Array.isArray(question.options) ? question.options : [];

  return (
    <>
      <Navbar />
      <div className="min-h-screen pt-16 gradient-eco-light">
        <div className="max-w-2xl mx-auto px-4 py-8">
          {/* Timer & Progress */}
          <div className="flex items-center justify-between mb-6">
            <span className="text-sm text-slate-600 font-medium">
              Question {currentQ + 1} of {questions.length}
            </span>
            {timeLeft !== null && (
              <span className={`px-4 py-1.5 rounded-full text-sm font-bold ${timeLeft < 60 ? "bg-red-100 text-red-700" : "bg-eco-100 text-eco-700"}`}>
                ⏱️ {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, "0")}
              </span>
            )}
          </div>

          {/* Progress Bar */}
          <div className="w-full h-2 bg-slate-200 rounded-full mb-8">
            <div
              className="h-full gradient-eco rounded-full transition-all duration-300"
              style={{ width: `${((currentQ + 1) / questions.length) * 100}%` }}
            />
          </div>

          {/* Question Card */}
          <div className="bg-white rounded-2xl shadow-lg border border-eco-100 p-6 md:p-8 animate-slide-up">
            <div className="flex items-center gap-2 mb-4">
              <span className="px-2 py-0.5 bg-eco-100 text-eco-700 rounded-full text-xs font-medium capitalize">{question.questionType.replace("_", "/")}</span>
            </div>
            <h2 className="text-xl font-bold text-slate-800 mb-6">{question.questionText}</h2>

            <div className="space-y-3">
              {options.map((option, i) => (
                <button
                  key={i}
                  onClick={() => handleAnswer(question.id, option)}
                  className={`w-full p-4 rounded-xl border-2 text-left transition-all font-medium ${
                    answers[question.id.toString()] === option
                      ? "border-eco-500 bg-eco-50 text-eco-700 shadow-md"
                      : "border-slate-200 text-slate-700 hover:border-eco-300 hover:bg-eco-50/50"
                  }`}
                >
                  <span className="inline-block w-8 h-8 rounded-full bg-slate-100 text-center leading-8 text-sm font-bold mr-3">
                    {String.fromCharCode(65 + i)}
                  </span>
                  {option}
                </button>
              ))}
            </div>

            {/* Navigation */}
            <div className="flex justify-between mt-8 pt-6 border-t border-slate-100">
              <button
                onClick={() => setCurrentQ(Math.max(0, currentQ - 1))}
                disabled={currentQ === 0}
                className="px-5 py-2.5 text-slate-500 hover:text-slate-700 disabled:opacity-30 transition font-medium"
              >
                ← Previous
              </button>
              {currentQ === questions.length - 1 ? (
                <button
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="px-6 py-2.5 gradient-eco text-white font-bold rounded-xl hover:opacity-90 transition disabled:opacity-50 shadow-md"
                >
                  {submitting ? "Submitting..." : "Submit Quiz ✅"}
                </button>
              ) : (
                <button
                  onClick={() => setCurrentQ(Math.min(questions.length - 1, currentQ + 1))}
                  className="px-6 py-2.5 gradient-eco text-white font-bold rounded-xl hover:opacity-90 transition shadow-md"
                >
                  Next →
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
