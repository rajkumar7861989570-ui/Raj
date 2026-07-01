import { useState } from "react";
import { motion } from "motion/react";
import { Search, Video, FileText, Image, Zap, Sparkles, Youtube, ArrowRight } from "lucide-react";
import SEOOptimizer from "./components/SEOOptimizer";
import VideoAnalyzer from "./components/VideoAnalyzer";
import ScriptWriter from "./components/ScriptWriter";
import ThumbnailGen from "./components/ThumbnailGen";
import Brainstormer from "./components/Brainstormer";

type ActiveTab = "seo" | "analyzer" | "script" | "thumbnail" | "brainstorm";

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("seo");

  const tabItems = [
    { id: "seo", label: "Title & SEO Optimizer", icon: Search, desc: "Search trends & high-CTR titles", color: "text-red-400 bg-red-500/5 hover:bg-red-500/10" },
    { id: "analyzer", label: "Deep Video Analyzer", icon: Video, desc: "Analyze draft footage & drops", color: "text-purple-400 bg-purple-500/5 hover:bg-purple-500/10" },
    { id: "script", label: "Script & TTS Studio", icon: FileText, desc: "Draft screenplays & voiceovers", color: "text-amber-400 bg-amber-500/5 hover:bg-amber-500/10" },
    { id: "thumbnail", label: "Thumbnail Designer", icon: Image, desc: "Create backgrounds at 4K", color: "text-emerald-400 bg-emerald-500/5 hover:bg-emerald-500/10" },
    { id: "brainstorm", label: "Instant Idea Accelerator", icon: Zap, desc: "Sub-second viral shorts lists", color: "text-cyan-400 bg-cyan-500/5 hover:bg-cyan-500/10" },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-red-600/30 selection:text-white">
      {/* Upper Subtle Glow Grid Backdrop */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(220,38,38,0.12),rgba(255,255,255,0))] pointer-events-none" />

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative">
        
        {/* Header Console */}
        <header id="main-header" className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-slate-800/80 pb-6 mb-8 gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center space-x-2">
              <div className="bg-red-600 text-white p-1.5 rounded-lg shadow-lg shadow-red-600/20">
                <Youtube className="w-5 h-5 fill-current" />
              </div>
              <span className="text-xs font-mono font-bold tracking-widest text-red-500 uppercase">Creator Ecosystem</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-display font-bold tracking-tight text-white bg-clip-text">
              YouTube Creator Toolkit
            </h1>
            <p className="text-sm text-slate-400 font-light max-w-2xl">
              Unleash production-ready workflows powered by Gemini. Optimize search rankings, map video retention limits, synthesize custom dual-voice narration, and design 4K thumbnail art.
            </p>
          </div>

          {/* Quick Stats Indicator Panel */}
          <div className="flex items-center space-x-2.5 bg-slate-900/60 border border-slate-800/80 px-4 py-2 rounded-xl text-xs font-mono">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
            </span>
            <span className="text-slate-400">Gemini Core Engine:</span>
            <span className="text-slate-100 font-bold uppercase">Online</span>
          </div>
        </header>

        {/* Dashboard Grid Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Navigation/Sidebar Controls (Bento cards layout) */}
          <nav id="dashboard-navigation" className="lg:col-span-4 space-y-3.5">
            <h3 className="text-xs font-mono font-bold text-slate-500 uppercase tracking-widest mb-1.5 px-1">
              Select Creative Module
            </h3>
            <div className="flex flex-col space-y-3">
              {tabItems.map((tab) => {
                const IconComponent = tab.icon;
                const isActive = activeTab === tab.id;

                return (
                  <button
                    key={tab.id}
                    id={`nav-tab-${tab.id}`}
                    onClick={() => setActiveTab(tab.id as ActiveTab)}
                    className={`group w-full text-left p-4 rounded-2xl border transition-all duration-200 hover:scale-[1.01] cursor-pointer ${
                      isActive
                        ? "bg-slate-900 border-red-500/60 shadow-lg shadow-red-950/20"
                        : "bg-slate-900/40 border-slate-800/80 hover:bg-slate-900 hover:border-slate-700/60"
                    }`}
                  >
                    <div className="flex items-start space-x-3.5">
                      <div className={`p-2.5 rounded-xl transition-colors ${tab.color} ${isActive ? "text-red-500 bg-red-500/10" : ""}`}>
                        <IconComponent className="w-5 h-5" />
                      </div>
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className={`text-sm font-semibold transition-colors ${isActive ? "text-white" : "text-slate-200 group-hover:text-white"}`}>
                            {tab.label}
                          </span>
                          <ArrowRight className={`w-3.5 h-3.5 text-slate-500 transition-transform ${isActive ? "transform translate-x-1 text-red-400" : "group-hover:translate-x-0.5"}`} />
                        </div>
                        <p className="text-[11px] text-slate-400 font-light leading-normal">
                          {tab.desc}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </nav>

          {/* Active Creative Module Workspace View */}
          <main id="dashboard-workspace" className="lg:col-span-8 bg-slate-900/30 border border-slate-800/80 rounded-3xl p-6 sm:p-8 relative min-h-[500px]">
            <div className="absolute top-4 right-4 z-10 flex items-center space-x-1.5 text-[10px] font-mono text-slate-500">
              <span>Workspace Target:</span>
              <span className="text-slate-400 font-bold uppercase">{activeTab}</span>
            </div>

            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="h-full"
            >
              {activeTab === "seo" && <SEOOptimizer />}
              {activeTab === "analyzer" && <VideoAnalyzer />}
              {activeTab === "script" && <ScriptWriter />}
              {activeTab === "thumbnail" && <ThumbnailGen />}
              {activeTab === "brainstorm" && <Brainstormer />}
            </motion.div>
          </main>

        </div>

        {/* Footer Area */}
        <footer className="mt-16 border-t border-slate-900 pt-6 text-center text-xs text-slate-600 font-light">
          <p>© 2026 YouTube Creator Toolkit • Handcrafted with Gemini AI Models</p>
        </footer>

      </div>
    </div>
  );
}
