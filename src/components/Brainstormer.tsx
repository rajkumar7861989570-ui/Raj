import React, { useState } from "react";
import { motion } from "motion/react";
import { Zap, Sparkles, Clock, Compass, Flame, AlertCircle } from "lucide-react";
import { BrainstormResponse } from "../types";

export default function Brainstormer() {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<BrainstormResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleBrainstorm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/quick-brainstorm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Brainstorming session failed.");
      }

      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      setError(err.message || "Something went wrong during the brainstorming session.");
    } finally {
      setLoading(false);
    }
  };

  const getInterestBadgeColor = (interest: string) => {
    switch (interest?.toLowerCase()) {
      case "high":
        return "bg-emerald-950/60 text-emerald-300 border-emerald-900/60";
      case "medium":
        return "bg-amber-950/60 text-amber-300 border-amber-900/60";
      case "low":
        return "bg-blue-950/60 text-blue-300 border-blue-900/60";
      default:
        return "bg-slate-900 text-slate-300 border-slate-700";
    }
  };

  return (
    <div id="brainstormer-section" className="space-y-6">
      <div className="flex items-center space-x-3 mb-2">
        <div className="bg-red-500/10 text-red-400 p-2 rounded-xl">
          <Zap className="w-6 h-6 animate-pulse" />
        </div>
        <div>
          <h2 className="text-xl font-display font-semibold text-slate-100">Instant Idea Accelerator</h2>
          <p className="text-sm text-slate-400">Lightning-fast brainstorming, rapid hooks, and instant shorts outlines with minimal latency.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Input Box */}
        <div className="lg:col-span-5 bg-slate-800/50 backdrop-blur-md rounded-2xl border border-slate-700/60 p-5 space-y-4">
          <form onSubmit={handleBrainstorm} className="space-y-4">
            <div>
              <label htmlFor="brainstorm-prompt" className="block text-xs font-medium text-slate-300 uppercase tracking-wider mb-2">
                What do you want to brainstorm? *
              </label>
              <textarea
                id="brainstorm-prompt"
                className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500 text-sm transition-all resize-none"
                rows={4}
                placeholder="e.g., Five viral hooks about cooking shortcuts, or reply drafts to fans asking for a second part of the tutorial"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                required
              />
            </div>

            <button
              id="quick-brainstorm-submit"
              type="submit"
              disabled={loading || !prompt.trim()}
              className="w-full flex items-center justify-center space-x-2 py-3 px-4 bg-red-600 hover:bg-red-500 disabled:bg-slate-700 disabled:text-slate-500 text-white rounded-xl font-medium text-sm transition-all cursor-pointer shadow-lg shadow-red-600/10"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-slate-300 border-t-transparent rounded-full animate-spin" />
                  <span>Accelerating Ideas...</span>
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4 text-amber-300 fill-amber-300" />
                  <span>Rapid Brainstorm</span>
                </>
              )}
            </button>
          </form>

          {error && (
            <div id="brainstormer-error-alert" className="p-3 bg-red-500/10 border border-red-500/30 text-red-300 rounded-xl text-xs space-y-1">
              <div className="flex items-center space-x-1">
                <AlertCircle className="w-3.5 h-3.5" />
                <p className="font-semibold">Accelerator Error</p>
              </div>
              <p className="opacity-90 leading-relaxed">{error}</p>
            </div>
          )}
        </div>

        {/* Right Output Panel */}
        <div className="lg:col-span-7 space-y-4">
          {/* Latency feedback bar if result exists */}
          {result && result.latencyMs !== undefined && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3 bg-slate-800/80 border border-slate-700/50 rounded-xl flex items-center justify-between"
            >
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-semibold text-slate-300 uppercase tracking-widest">Flash Lite Latency</span>
              </div>
              <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950/40 border border-emerald-900/40 px-2 py-0.5 rounded">
                {(result.latencyMs / 1000).toFixed(2)}s ({result.latencyMs}ms)
              </span>
            </motion.div>
          )}

          {!result && !loading && (
            <div className="h-full min-h-[300px] flex flex-col items-center justify-center bg-slate-800/10 rounded-2xl border border-dashed border-slate-700/60 p-8 text-center">
              <Zap className="w-10 h-10 text-slate-600 mb-3" />
              <p className="text-slate-300 font-medium mb-1">Instant Idea Output</p>
              <p className="text-xs text-slate-500 max-w-sm">
                Enter your quick ideas prompt and click Rapid Brainstorm. Gemini 3.1 Flash Lite returns sub-second outlines.
              </p>
            </div>
          )}

          {loading && (
            <div className="h-full min-h-[300px] flex flex-col items-center justify-center bg-slate-800/10 rounded-2xl border border-slate-700/60 p-8 text-center space-y-3">
              <div className="w-8 h-8 border-3 border-red-500 border-t-transparent rounded-full animate-spin" />
              <div className="space-y-1">
                <p className="text-slate-200 font-medium animate-pulse-subtle text-sm">Drafting immediate concept matrices...</p>
                <p className="text-xs text-slate-500 max-w-xs mx-auto">
                  Using lightweight, high-performance compilation vectors to deliver sub-second responses.
                </p>
              </div>
            </div>
          )}

          {result && (
            <motion.div
              id="brainstorm-results-wrapper"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-3.5"
            >
              {result.ideas.map((idea, idx) => (
                <div
                  key={idx}
                  className="bg-slate-800/40 border border-slate-800 hover:border-slate-700/80 rounded-xl p-4 flex items-start justify-between gap-4 transition-all"
                >
                  <div className="space-y-1 flex-1">
                    <p className="text-sm font-semibold text-white leading-relaxed">{idea.title}</p>
                    <p className="text-xs text-slate-400 font-light leading-normal">{idea.description}</p>
                  </div>
                  <span className={`text-[9px] uppercase font-bold tracking-widest border px-2 py-0.5 rounded flex-shrink-0 flex items-center space-x-1 ${getInterestBadgeColor(idea.estimatedViewerInterest)}`}>
                    <Flame className="w-3 h-3 text-current fill-current" />
                    <span>{idea.estimatedViewerInterest} Demand</span>
                  </span>
                </div>
              ))}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
