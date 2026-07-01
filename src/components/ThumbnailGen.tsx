import React, { useState } from "react";
import { motion } from "motion/react";
import { Image, Sparkles, Download, Maximize2, X, Sliders, AlertCircle } from "lucide-react";
import { ThumbnailResponse } from "../types";

export default function ThumbnailGen() {
  const [prompt, setPrompt] = useState("");
  const [visualStyle, setVisualStyle] = useState("cinematic, highly detailed, dramatic lighting, high contrast");
  const [imageSize, setImageSize] = useState("1K"); // 1K, 2K, 4K
  const [aspectRatio, setAspectRatio] = useState("16:9"); // 16:9, 1:1, 9:16
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ThumbnailResponse | null>(null);
  const [showFullImage, setShowFullImage] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/generate-thumbnail", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          visualStyle,
          imageSize,
          aspectRatio,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Image generation failed.");
      }

      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      setError(err.message || "Something went wrong while generating the image.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="thumbnail-gen-section" className="space-y-6">
      <div className="flex items-center space-x-3 mb-2">
        <div className="bg-red-500/10 text-red-400 p-2 rounded-xl">
          <Image className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-display font-semibold text-slate-100">Thumbnail Designer</h2>
          <p className="text-sm text-slate-400">Generate high-impact video thumbnail graphics using Gemini Pro Image.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Settings Panel */}
        <div className="lg:col-span-5 bg-slate-800/50 backdrop-blur-md rounded-2xl border border-slate-700/60 p-5 space-y-4">
          <form onSubmit={handleGenerate} className="space-y-4">
            <div>
              <label htmlFor="thumbnail-prompt" className="block text-xs font-medium text-slate-300 uppercase tracking-wider mb-2">
                Visual Concept Prompt *
              </label>
              <textarea
                id="thumbnail-prompt"
                className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500 text-sm transition-all resize-none"
                rows={3}
                placeholder="e.g., A developer sitting at a desk with multiple glowing screens, looking shocked at a code compile error, synthwave aesthetic"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="thumbnail-style" className="block text-xs font-medium text-slate-300 uppercase tracking-wider mb-2">
                Visual Art Style
              </label>
              <select
                id="thumbnail-style"
                className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/50"
                value={visualStyle}
                onChange={(e) => setVisualStyle(e.target.value)}
              >
                <option value="cinematic, highly detailed, dramatic studio lighting, rich colors, high contrast">Cinematic Drama</option>
                <option value="pop art, extremely bright neon colors, saturated cartoon lines, high impact">Viral Neon Pop</option>
                <option value="minimalist vector illustration, clean lines, flat background, tech colors">Minimalist Tech Vector</option>
                <option value="3D render, blender style, soft shadows, vibrant toy-like details">Vibrant 3D Render</option>
                <option value="dark cybersecurity background, glowing red laser highlights, cyberpunk mood">Cyberpunk/Hacker Mood</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="thumbnail-size" className="block text-xs font-medium text-slate-300 uppercase tracking-wider mb-2">
                  Resolution size
                </label>
                <select
                  id="thumbnail-size"
                  className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/50"
                  value={imageSize}
                  onChange={(e) => setImageSize(e.target.value)}
                >
                  <option value="1K">1K HD Quality</option>
                  <option value="2K">2K Quad Quality</option>
                  <option value="4K">4K Ultra Quality</option>
                </select>
              </div>

              <div>
                <label htmlFor="thumbnail-aspect" className="block text-xs font-medium text-slate-300 uppercase tracking-wider mb-2">
                  Aspect Ratio
                </label>
                <select
                  id="thumbnail-aspect"
                  className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/50"
                  value={aspectRatio}
                  onChange={(e) => setAspectRatio(e.target.value)}
                >
                  <option value="16:9">16:9 (YouTube Video)</option>
                  <option value="1:1">1:1 (Square Feed)</option>
                  <option value="9:16">9:16 (Shorts/TikTok)</option>
                  <option value="4:3">4:3 (Classic TV)</option>
                </select>
              </div>
            </div>

            <button
              id="generate-thumbnail-submit"
              type="submit"
              disabled={loading || !prompt.trim()}
              className="w-full flex items-center justify-center space-x-2 py-3 px-4 bg-red-600 hover:bg-red-500 disabled:bg-slate-700 disabled:text-slate-500 text-white rounded-xl font-medium text-sm transition-all cursor-pointer shadow-lg shadow-red-600/10"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-slate-300 border-t-transparent rounded-full animate-spin" />
                  <span>Synthesizing Image pixels...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>Generate Graphics</span>
                </>
              )}
            </button>
          </form>

          {error && (
            <div id="thumbnail-error-alert" className="p-3 bg-red-500/10 border border-red-500/30 text-red-300 rounded-xl text-xs space-y-1">
              <div className="flex items-center space-x-1.5">
                <AlertCircle className="w-4 h-4 text-red-400" />
                <p className="font-semibold">Image Generation Error</p>
              </div>
              <p className="opacity-90 leading-relaxed">{error}</p>
              <p className="text-[10px] text-slate-400 mt-1 leading-normal">
                Notice: Gemini 3 Pro Image is a premium feature. Please make sure your project has a paid API key or enabled the paid model flow in the Secrets settings.
              </p>
            </div>
          )}
        </div>

        {/* Display Panel */}
        <div className="lg:col-span-7 flex flex-col justify-between">
          {!result && !loading && (
            <div className="h-full min-h-[350px] flex flex-col items-center justify-center bg-slate-800/10 rounded-2xl border border-dashed border-slate-700/60 p-8 text-center">
              <Image className="w-10 h-10 text-slate-600 mb-3" />
              <p className="text-slate-300 font-medium mb-1">Graphic Studio Canvas</p>
              <p className="text-xs text-slate-500 max-w-sm">
                Formulate your thumbnail illustration prompt, configure aspect ratios, and hit Generate Graphics.
              </p>
            </div>
          )}

          {loading && (
            <div className="h-full min-h-[350px] flex flex-col items-center justify-center bg-slate-800/10 rounded-2xl border border-slate-700/60 p-8 text-center space-y-3">
              <div className="w-8 h-8 border-3 border-red-500 border-t-transparent rounded-full animate-spin" />
              <div className="space-y-1">
                <p className="text-slate-200 font-medium animate-pulse-subtle text-sm">Rendering professional graphics frame...</p>
                <p className="text-xs text-slate-500 max-w-xs mx-auto">
                  Applying custom lighting models and aspect mapping on {imageSize} resolution boundaries.
                </p>
              </div>
            </div>
          )}

          {result && (
            <motion.div
              id="thumbnail-results-wrapper"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              className="space-y-4"
            >
              {/* Generated Image Preview Card */}
              <div className="relative bg-slate-800/40 rounded-2xl border border-slate-700/50 overflow-hidden group shadow-xl">
                {/* Image element with JSX referrerPolicy */}
                <img
                  src={result.imageUrl}
                  alt="Generated Thumbnail Art"
                  referrerPolicy="no-referrer"
                  className="w-full h-auto object-cover max-h-[380px] transition-all group-hover:scale-[1.01]"
                />

                {/* Overlay buttons */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all flex items-end justify-between p-4">
                  <p className="text-xs text-slate-200 line-clamp-1 max-w-[70%] font-light">
                    {result.promptUsed}
                  </p>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => setShowFullImage(true)}
                      className="p-2 bg-slate-900/90 text-white hover:bg-slate-800 rounded-lg transition-all cursor-pointer"
                      title="Enlarge View"
                    >
                      <Maximize2 className="w-4 h-4" />
                    </button>
                    <a
                      href={result.imageUrl}
                      download="thumbnail-background.png"
                      className="p-2 bg-red-600 text-white hover:bg-red-500 rounded-lg transition-all cursor-pointer"
                      title="Download Graphic"
                    >
                      <Download className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              </div>

              {/* Technical meta data info card */}
              <div className="p-4 bg-slate-800/40 rounded-xl border border-slate-700/50 space-y-1">
                <div className="flex items-center justify-between text-xs font-mono font-medium text-slate-400">
                  <span>Dimension aspect: {aspectRatio}</span>
                  <span>Max Scale: {imageSize} Quality</span>
                </div>
                <p className="text-xs text-slate-500 leading-normal font-light">
                  <strong className="text-slate-400 font-medium">Prompt Used:</strong> {result.promptUsed}
                </p>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Full-screen enlargement modal */}
      {showFullImage && result && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="absolute top-4 right-4 z-50">
            <button
              onClick={() => setShowFullImage(false)}
              className="p-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-full transition-all cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          <div className="max-w-4xl max-h-[90vh] overflow-hidden rounded-2xl shadow-2xl relative">
            <img
              src={result.imageUrl}
              alt="Enlarged Art"
              referrerPolicy="no-referrer"
              className="max-w-full max-h-[85vh] object-contain mx-auto"
            />
            <div className="p-4 bg-slate-900/95 border-t border-slate-800 flex items-center justify-between text-white">
              <span className="text-xs text-slate-300 font-light truncate max-w-[80%]">{result.promptUsed}</span>
              <a
                href={result.imageUrl}
                download="thumbnail-background.png"
                className="flex items-center space-x-1 py-1.5 px-3.5 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-medium cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Save</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
