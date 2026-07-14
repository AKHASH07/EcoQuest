"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

interface Resource {
  id: number;
  title: string;
  description: string;
  type: string;
  url: string;
  category: string;
  uploadedBy: string;
}

const categories = ["All", "Climate Change", "Biodiversity", "Renewable Energy", "Waste Management", "Water Conservation"];

const typeIcons: Record<string, string> = {
  article: "📰",
  video: "🎬",
  pdf: "📄",
  infographic: "📊",
};

const typeColors: Record<string, string> = {
  article: "bg-blue-100 text-blue-700",
  video: "bg-red-100 text-red-700",
  pdf: "bg-orange-100 text-orange-700",
  infographic: "bg-purple-100 text-purple-700",
};

export default function ResourcesPage() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("All");

  useEffect(() => {
    fetch("/api/resources")
      .then((r) => r.json())
      .then((data) => {
        setResources(data.resources || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filtered = activeCategory === "All" ? resources : resources.filter((r) => r.category === activeCategory);

  return (
    <>
      <Navbar />
      <div className="min-h-screen pt-16">
        <section className="gradient-eco py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-3xl md:text-5xl font-extrabold text-white mb-4">📖 Resource Library</h1>
            <p className="text-lg text-white/80 max-w-2xl mx-auto">
              Articles, videos, PDFs, and infographics about environmental topics
            </p>
          </div>
        </section>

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
                {cat}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="text-center py-16">
              <div className="text-5xl animate-float mb-4">📖</div>
              <p className="text-slate-500">Loading resources...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((resource) => (
                <div key={resource.id} className="bg-white rounded-2xl shadow-sm border border-eco-100 p-6 hover:shadow-lg transition-all hover:-translate-y-1 group">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-3xl">{typeIcons[resource.type] || "📁"}</span>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${typeColors[resource.type] || "bg-slate-100 text-slate-700"}`}>
                      {resource.type}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 mb-2 group-hover:text-eco-600 transition">{resource.title}</h3>
                  <p className="text-sm text-slate-600 mb-4">{resource.description}</p>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500">By {resource.uploadedBy}</span>
                    <span className="px-3 py-1 bg-eco-50 text-eco-700 rounded-full text-xs font-medium">{resource.category}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {!loading && filtered.length === 0 && (
            <div className="text-center py-16">
              <div className="text-5xl mb-4">🔍</div>
              <p className="text-slate-500 text-lg">No resources found in this category.</p>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
}
