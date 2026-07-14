"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

interface Course {
  id: number;
  title: string;
  description: string;
  category: string;
  difficulty: string;
  enrollmentCount: number;
  teacherName: string;
}

const categories = ["All", "Climate Change", "Biodiversity", "Renewable Energy", "Waste Management", "Water Conservation", "Sustainable Development"];

const categoryIcons: Record<string, string> = {
  "Climate Change": "🌡️",
  "Biodiversity": "🦋",
  "Renewable Energy": "⚡",
  "Waste Management": "♻️",
  "Water Conservation": "💧",
  "Sustainable Development": "🌱",
};

const difficultyColors: Record<string, string> = {
  beginner: "bg-green-100 text-green-700",
  intermediate: "bg-yellow-100 text-yellow-700",
  advanced: "bg-red-100 text-red-700",
};

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/courses")
      .then((r) => r.json())
      .then((data) => {
        setCourses(data.courses || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filtered = activeCategory === "All" ? courses : courses.filter((c) => c.category === activeCategory);

  return (
    <>
      <Navbar />
      <div className="min-h-screen pt-16">
        {/* Header */}
        <section className="gradient-eco py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-3xl md:text-5xl font-extrabold text-white mb-4">📚 Environmental Courses</h1>
            <p className="text-lg text-white/80 max-w-2xl mx-auto">
              Explore our curated courses on sustainability, climate science, and environmental conservation.
            </p>
          </div>
        </section>

        {/* Filters */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-wrap gap-2 mb-8">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                  activeCategory === cat
                    ? "gradient-eco text-white shadow-md"
                    : "bg-white text-slate-600 border border-slate-200 hover:border-eco-300"
                }`}
              >
                {cat !== "All" && <span className="mr-1">{categoryIcons[cat]}</span>}
                {cat}
              </button>
            ))}
          </div>

          {/* Courses Grid */}
          {loading ? (
            <div className="text-center py-16">
              <div className="text-5xl animate-float mb-4">📚</div>
              <p className="text-slate-500">Loading courses...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filtered.map((course) => (
                <Link key={course.id} href={`/courses/${course.id}`} className="group">
                  <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-xl transition-all hover:-translate-y-1">
                    <div className="h-44 gradient-eco flex items-center justify-center relative">
                      <span className="text-7xl opacity-30">{categoryIcons[course.category] || "📚"}</span>
                      <div className="absolute top-4 left-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${difficultyColors[course.difficulty] || difficultyColors.beginner}`}>
                          {course.difficulty}
                        </span>
                      </div>
                    </div>
                    <div className="p-6">
                      <div className="flex items-center gap-2 mb-2">
                        <span>{categoryIcons[course.category] || "📚"}</span>
                        <span className="text-xs text-eco-600 font-medium">{course.category}</span>
                      </div>
                      <h3 className="text-lg font-bold text-slate-800 mb-2 group-hover:text-eco-600 transition">{course.title}</h3>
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
          )}

          {!loading && filtered.length === 0 && (
            <div className="text-center py-16">
              <div className="text-5xl mb-4">🔍</div>
              <p className="text-slate-500 text-lg">No courses found in this category.</p>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
}
