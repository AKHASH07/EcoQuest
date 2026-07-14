"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";

interface Lesson {
  id: number;
  title: string;
  content: string;
  xpReward: number;
}

interface Module {
  id: number;
  title: string;
  lessons: Lesson[];
}

interface Quiz {
  id: number;
  title: string;
  description: string;
  difficulty: string;
  xpReward: number;
  timeLimit: number;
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

export default function CourseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [course, setCourse] = useState<Course | null>(null);
  const [modules, setModules] = useState<Module[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [enrolled, setEnrolled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [expandedModule, setExpandedModule] = useState<number | null>(null);
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("ecoquest_token");
    const headers: Record<string, string> = {};
    if (token) headers.Authorization = `Bearer ${token}`;

    fetch(`/api/courses/${params.id}`, { headers })
      .then((r) => r.json())
      .then((data) => {
        setCourse(data.course);
        setModules(data.modules || []);
        setQuizzes(data.quizzes || []);
        setEnrolled(data.enrolled);
        setLoading(false);
        if (data.modules?.[0]) {
          setExpandedModule(data.modules[0].id);
        }
      })
      .catch(() => setLoading(false));
  }, [params.id]);

  const handleEnroll = async () => {
    const token = localStorage.getItem("ecoquest_token");
    if (!token) {
      router.push("/login");
      return;
    }
    setEnrolling(true);
    try {
      const res = await fetch(`/api/courses/${params.id}/enroll`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setEnrolled(true);
      }
    } catch { /* ignore */ }
    setEnrolling(false);
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen pt-16 flex items-center justify-center gradient-eco-light">
          <div className="text-5xl animate-float">📚</div>
        </div>
      </>
    );
  }

  if (!course) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen pt-16 flex items-center justify-center">
          <p>Course not found.</p>
        </div>
      </>
    );
  }

  const categoryIcons: Record<string, string> = {
    "Climate Change": "🌡️", "Biodiversity": "🦋", "Renewable Energy": "⚡",
    "Waste Management": "♻️", "Water Conservation": "💧", "Sustainable Development": "🌱",
  };

  return (
    <>
      <Navbar />
      <div className="min-h-screen pt-16">
        {/* Course Header */}
        <div className="gradient-eco py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Link href="/courses" className="inline-flex items-center gap-1 text-white/70 hover:text-white mb-4 text-sm transition">
              ← Back to Courses
            </Link>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span>{categoryIcons[course.category || ""] || "📚"}</span>
                  <span className="text-sm text-white/80">{course.category}</span>
                  <span className="px-2 py-0.5 bg-white/20 rounded-full text-xs text-white capitalize">{course.difficulty}</span>
                </div>
                <h1 className="text-3xl md:text-4xl font-extrabold text-white mb-2">{course.title}</h1>
                <p className="text-white/80 max-w-2xl">{course.description}</p>
                <div className="flex items-center gap-4 mt-4 text-sm text-white/70">
                  <span>👩‍🏫 {course.teacherName}</span>
                  <span>👥 {course.enrollmentCount} students</span>
                  <span>📝 {modules.reduce((acc, m) => acc + m.lessons.length, 0)} lessons</span>
                </div>
              </div>
              <div>
                {enrolled ? (
                  <span className="inline-flex items-center gap-2 px-6 py-3 bg-white/20 text-white rounded-xl font-semibold">
                    ✅ Enrolled
                  </span>
                ) : (
                  <button
                    onClick={handleEnroll}
                    disabled={enrolling}
                    className="px-8 py-3 bg-white text-eco-700 font-bold rounded-xl hover:bg-eco-50 transition shadow-lg disabled:opacity-50"
                  >
                    {enrolling ? "Enrolling..." : "Enroll Now 🎓"}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Sidebar - Modules */}
            <div className="lg:col-span-1 order-2 lg:order-1">
              <div className="bg-white rounded-2xl shadow-sm border border-eco-100 overflow-hidden sticky top-24">
                <div className="p-4 border-b border-eco-100">
                  <h2 className="font-bold text-lg text-slate-800">📖 Course Content</h2>
                </div>
                {modules.map((mod) => (
                  <div key={mod.id}>
                    <button
                      onClick={() => setExpandedModule(expandedModule === mod.id ? null : mod.id)}
                      className="w-full flex items-center justify-between px-4 py-3 bg-slate-50 hover:bg-eco-50 transition text-left border-b border-slate-100"
                    >
                      <span className="font-semibold text-sm text-slate-700">{mod.title}</span>
                      <span className="text-slate-400">{expandedModule === mod.id ? "▲" : "▼"}</span>
                    </button>
                    {expandedModule === mod.id && (
                      <div>
                        {mod.lessons.map((lesson) => (
                          <button
                            key={lesson.id}
                            onClick={() => setActiveLesson(lesson)}
                            className={`w-full flex items-center gap-3 px-6 py-3 text-left text-sm transition border-b border-slate-50 ${
                              activeLesson?.id === lesson.id ? "bg-eco-50 text-eco-700" : "text-slate-600 hover:bg-slate-50"
                            }`}
                          >
                            <span>📄</span>
                            <span>{lesson.title}</span>
                            <span className="ml-auto text-xs text-eco-500">+{lesson.xpReward} XP</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}

                {quizzes.length > 0 && (
                  <>
                    <div className="p-4 border-t border-eco-100 bg-slate-50">
                      <h3 className="font-bold text-sm text-slate-700">🧠 Quizzes</h3>
                    </div>
                    {quizzes.map((quiz) => (
                      <Link
                        key={quiz.id}
                        href={`/quizzes/${quiz.id}`}
                        className="flex items-center gap-3 px-6 py-3 text-sm text-slate-600 hover:bg-ocean-50 transition border-b border-slate-50"
                      >
                        <span>📝</span>
                        <span>{quiz.title}</span>
                        <span className="ml-auto text-xs text-ocean-500">+{quiz.xpReward} XP</span>
                      </Link>
                    ))}
                  </>
                )}
              </div>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-2 order-1 lg:order-2">
              {activeLesson ? (
                <div className="bg-white rounded-2xl shadow-sm border border-eco-100 p-6 md:p-8 animate-slide-up">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-2xl font-bold text-slate-800">{activeLesson.title}</h2>
                    <span className="px-3 py-1 bg-eco-100 text-eco-700 rounded-full text-sm font-medium">+{activeLesson.xpReward} XP</span>
                  </div>
                  <div className="prose max-w-none text-slate-700 leading-relaxed">
                    <p className="text-lg">{activeLesson.content}</p>
                  </div>
                  <div className="mt-8 pt-6 border-t border-slate-100 flex justify-between">
                    <button className="px-4 py-2 text-slate-500 hover:text-slate-700 transition text-sm">← Previous</button>
                    <button className="px-6 py-2 gradient-eco text-white rounded-xl hover:opacity-90 transition font-medium text-sm shadow-md">
                      Complete & Next →
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-2xl shadow-sm border border-eco-100 p-8 text-center">
                  <span className="text-6xl block mb-4">📖</span>
                  <h2 className="text-xl font-bold text-slate-800 mb-2">Welcome to {course.title}</h2>
                  <p className="text-slate-600 mb-6">Select a lesson from the sidebar to begin learning.</p>
                  {!enrolled && (
                    <button onClick={handleEnroll} className="px-6 py-3 gradient-eco text-white font-bold rounded-xl hover:opacity-90 transition shadow-lg">
                      Enroll to Start Learning 🎓
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
