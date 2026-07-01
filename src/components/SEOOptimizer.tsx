import React, { useState } from "react";
import { motion } from "motion/react";
import { Sparkles, Copy, Check, Search, Hash, FileText, ArrowRight } from "lucide-react";
import { SEOResponse } from "../types";

export default function SEOOptimizer() {
  const [topic, setTopic] = useState("");
  const [targetAudience, setTargetAudience] = useState("General Audience");
  const [tone, setTone] = useState("Enthusiastic");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SEOResponse | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [copiedTags, setCopiedTags] = useState(false);
  const [copiedDesc, setCopiedDesc] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleOptimize = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/seo-optimize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, targetAudience, tone }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "SEO Generation failed.");
      }

      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      setError(err.message || "Something went wrong while optimizing SEO.");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string, type: "title" | "tags" | "desc", index?: number) => {
    navigator.clipboard.writeText(text);
    if (type === "title" && index !== undefined) {
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    } else if (type === "tags") {
      setCopiedTags(true);
      setTimeout(() => setCopiedTags(false), 2000);
    } else if (type === "desc") {
      setCopiedDesc(true);
      setTimeout(() => setCopiedDesc(false), 2000);
    }
  };

  return (
    <div id="seo-optimizer-section" className="space-y-6">
      <div className="flex items-center space-x-3 mb-2">
        <div className="bg-red-500/10 text-red-400 p-2 rounded-xl">
          <Search className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-display font-semibold text-slate-100">Title & SEO Optimizer</h2>
          <p className="text-sm text-slate-400">Search-grounded SEO titles, descriptions, and trending tag queries.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Input Form */}
        <div className="lg:col-span-5 bg-slate-800/50 backdrop-blur-md rounded-2xl border border-slate-700/60 p-5 space-y-4">
          <form onSubmit={handleOptimize} className="space-y-4">
            <div>
              <label htmlFor="seo-topic" className="block text-xs font-medium text-slate-300 uppercase tracking-wider mb-2">
                What is your video about? *
              </label>
              <textarea
                id="seo-topic"
                className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500 text-sm transition-all resize-none"
                rows={3}
                placeholder="e.g., Cooking the ultimate crispy French fries at home from scratch"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="seo-audience" className="block text-xs font-medium text-slate-300 uppercase tracking-wider mb-2">
                  Audience
                </label>
                <select
                  id="seo-audience"
                  className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/50"
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                >
                  <option value="General Audience">General</option>
                  <option value="Beginners">Beginners</option>
                  <option value="Advanced / Tech-savvy">Expert</option>
                  <option value="Kids & Families">Family Friendly</option>
                  <option value="Gamers">Gamers</option>
                </select>
              </div>

              <div>
                <label htmlFor="seo-tone" className="block text-xs font-medium text-slate-300 uppercase tracking-wider mb-2">
                  Tone
                </label>
                <select
                  id="seo-tone"
                  className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/50"
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                >
                  <option value="Enthusiastic">Enthusiastic</option>
                  <option value="Educational & Informative">Educational</option>
                  <option value="Suspenseful & Curiosity Gap">Suspenseful</option>
                  <option value="Witty & Casual">Casual</option>
                  <option value="Professional">Professional</option>
                </select>
              </div>
            </div>

            <button
              id="seo-optimize-submit"
              type="submit"
              disabled={loading || !topic.trim()}
              className="w-full flex items-center justify-center space-x-2 py-3 px-4 bg-red-600 hover:bg-red-500 disabled:bg-slate-700 disabled:text-slate-500 text-white rounded-xl font-medium text-sm transition-all cursor-pointer shadow-lg shadow-red-600/10"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-slate-300 border-t-transparent rounded-full animate-spin" />
                  <span>Grounding Search & Optimizing...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>Search-Ground & Optimize</span>
                </>
              )}
            </button>
          </form>

          {error && (
            <div id="seo-error-alert" className="p-3 bg-red-500/10 border border-red-500/30 text-red-300 rounded-xl text-xs space-y-1">
              <p className="font-semibold">Error Occurred:</p>
              <p className="opacity-90 leading-relaxed">{error}</p>
            </div>
          )}
        </div>

        {/* Results Container */}
        <div className="lg:col-span-7 space-y-4">
          {!result && !loading && (
            <div className="h-full min-h-[300px] flex flex-col items-center justify-center bg-slate-800/10 rounded-2xl border border-dashed border-slate-700/60 p-8 text-center">
              <Search className="w-10 h-10 text-slate-600 mb-3" />
              <p className="text-slate-300 font-medium mb-1">No optimization generated yet</p>
              <p className="text-xs text-slate-500 max-w-sm">
                Enter your video topic and press "Search-Ground & Optimize" to trigger real-time Google Search analysis and high-CTR metadata drafts.
              </p>
            </div>
          )}

          {loading && (
            <div className="h-full min-h-[300px] flex flex-col items-center justify-center bg-slate-800/10 rounded-2xl border border-slate-700/60 p-8 text-center space-y-3">
              <div className="w-8 h-8 border-3 border-red-500 border-t-transparent rounded-full animate-spin" />
              <div className="space-y-1">
                <p className="text-slate-200 font-medium animate-pulse-subtle text-sm">Retrieving real-time search trends...</p>
                <p className="text-xs text-slate-500 max-w-xs mx-auto">
                  Gemini is crawling Google Search results to see what viewers are actively typing for your topic.
                </p>
              </div>
            </div>
          )}

          {result && (
            <motion.div
              id="seo-results-wrapper"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-5"
            >
              {/* Trending Queries */}
              {result.trendingQueries && result.trendingQueries.length > 0 && (
                <div className="bg-slate-800/30 rounded-xl p-4 border border-slate-700/50">
                  <div className="flex items-center space-x-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2.5">
                    <Search className="w-3.5 h-3.5 text-red-400" />
                    <span>Trending Google Search Queries Found</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {result.trendingQueries.map((q, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center space-x-1 bg-red-950/40 text-red-300 border border-red-900/50 px-2.5 py-1 rounded-full text-xs font-medium"
                      >
                        <Search className="w-3 h-3 text-red-500" />
                        <span>{q}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Recommended Titles */}
              <div className="space-y-3">
                <h3 className="text-sm font-display font-semibold text-slate-200 flex items-center space-x-2">
                  <Sparkles className="w-4 h-4 text-amber-300 animate-pulse-subtle" />
                  <span>High-CTR Recommended Titles</span>
                </h3>
                <div className="space-y-3">
                  {result.recommendedTitles.map((item, idx) => (
                    <div
                      key={idx}
                      className="group bg-slate-800/60 hover:bg-slate-800/80 border border-slate-700/60 rounded-xl p-3.5 flex items-start justify-between space-x-3 transition-all"
                    >
                      <div className="space-y-1.5 flex-1">
                        <div className="flex items-center space-x-2">
                          <span className="text-[10px] uppercase font-bold tracking-widest text-red-400 bg-red-950/60 border border-red-900/60 px-1.5 py-0.5 rounded">
                            {item.style}
                          </span>
                        </div>
                        <p className="text-sm font-semibold text-white leading-relaxed">{item.title}</p>
                        <p className="text-xs text-slate-400 font-light">{item.explanation}</p>
                      </div>
                      <button
                        onClick={() => copyToClipboard(item.title, "title", idx)}
                        className="p-2 hover:bg-slate-700 rounded-lg text-slate-400 hover:text-slate-200 transition-all cursor-pointer flex-shrink-0"
                        title="Copy Title"
                      >
                        {copiedIndex === idx ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tags */}
              <div className="bg-slate-800/40 rounded-xl p-4 border border-slate-700/50">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    <Hash className="w-3.5 h-3.5 text-slate-400" />
                    <span>SEO-Optimized Keywords & Tags</span>
                  </div>
                  <button
                    onClick={() => copyToClipboard(result.recommendedTags.join(", "), "tags")}
                    className="flex items-center space-x-1 text-xs text-slate-400 hover:text-red-400 transition-colors font-medium"
                  >
                    {copiedTags ? (
                      <>
                        <Check className="w-3 h-3 text-green-400" />
                        <span className="text-green-400">Copied All</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy All Tags</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {result.recommendedTags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="bg-slate-900/60 text-slate-300 border border-slate-800 px-2 py-0.5 rounded text-xs"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Description */}
              <div className="bg-slate-800/40 rounded-xl p-4 border border-slate-700/50 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    <FileText className="w-3.5 h-3.5 text-slate-400" />
                    <span>Draft SEO-Optimized Description</span>
                  </div>
                  <button
                    onClick={() => copyToClipboard(result.seoDescription, "desc")}
                    className="flex items-center space-x-1 text-xs text-slate-400 hover:text-red-400 transition-colors font-medium"
                  >
                    {copiedDesc ? (
                      <>
                        <Check className="w-3 h-3 text-green-400" />
                        <span className="text-green-400">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy Description</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="bg-slate-950/55 rounded-lg p-3 text-xs font-mono text-slate-300 max-h-40 overflow-y-auto whitespace-pre-wrap leading-relaxed border border-slate-800">
                  {result.seoDescription}
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
