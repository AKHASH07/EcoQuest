import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-3xl">🌍</span>
              <span className="text-xl font-bold text-white">EcoQuest</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Making environmental education engaging through gamification. Learn, play, and save the planet together.
            </p>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Platform</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/courses" className="hover:text-eco-400 transition">Courses</Link></li>
              <li><Link href="/challenges" className="hover:text-eco-400 transition">Challenges</Link></li>
              <li><Link href="/leaderboard" className="hover:text-eco-400 transition">Leaderboard</Link></li>
              <li><Link href="/resources" className="hover:text-eco-400 transition">Resources</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Topics</h4>
            <ul className="space-y-2 text-sm">
              <li><span className="hover:text-eco-400 transition cursor-pointer">Climate Change</span></li>
              <li><span className="hover:text-eco-400 transition cursor-pointer">Biodiversity</span></li>
              <li><span className="hover:text-eco-400 transition cursor-pointer">Renewable Energy</span></li>
              <li><span className="hover:text-eco-400 transition cursor-pointer">Waste Management</span></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Community</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/discussions" className="hover:text-eco-400 transition">Forum</Link></li>
              <li><Link href="/register" className="hover:text-eco-400 transition">Join Us</Link></li>
              <li><span className="hover:text-eco-400 transition cursor-pointer">Contact</span></li>
              <li><span className="hover:text-eco-400 transition cursor-pointer">About</span></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-slate-500">© 2025 EcoQuest. Building a sustainable future through education.</p>
          <div className="flex gap-6 text-sm text-slate-500">
            <span className="hover:text-eco-400 transition cursor-pointer">Privacy</span>
            <span className="hover:text-eco-400 transition cursor-pointer">Terms</span>
            <span className="hover:text-eco-400 transition cursor-pointer">Support</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
