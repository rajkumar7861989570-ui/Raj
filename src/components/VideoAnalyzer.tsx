import React, { useState, useRef } from "react";
import { motion } from "motion/react";
import { Video, UploadCloud, FileAudio, FileVideo, Trash2, ArrowUpRight, TrendingUp, AlertTriangle, ThumbsUp, Compass, Settings } from "lucide-react";
import { VideoAnalysisResponse } from "../types";

export default function VideoAnalyzer() {
  const [file, setFile] = useState<File | null>(null);
  const [fileBase64, setFileBase64] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>("");
  const [textPrompt, setTextPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VideoAnalysisResponse | null>(null);
  const [isDragActive, setIsDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const convertToBase64 = (selectedFile: File) => {
    const reader = new FileReader();
    reader.readAsDataURL(selectedFile);
    reader.onload = () => {
      setFileBase64(reader.result as string);
      setMimeType(selectedFile.type);
    };
    reader.onerror = (err) => {
      console.error("FileReader Error:", err);
      setError("Failed to process the uploaded file format.");
    };
  };

  const handleFileChange = (selectedFile: File) => {
    // Basic size validation
    if (selectedFile.size > 25 * 1024 * 1024) {
      setError("File size exceeds 25MB limit. Please upload a shorter audio/video file.");
      return;
    }
    setFile(selectedFile);
    setError(null);
    convertToBase64(selectedFile);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const removeFile = () => {
    setFile(null);
    setFileBase64(null);
    setMimeType("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileBase64 && !textPrompt.trim()) {
      setError("Please either drag & drop an audio/video file OR enter a detailed text context.");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/analyze-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileBase64,
          mimeType,
          description: textPrompt
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Analysis failed.");
      }

      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      setError(err.message || "An error occurred while analyzing the content.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="video-analyzer-section" className="space-y-6">
      <div className="flex items-center space-x-3 mb-2">
        <div className="bg-red-500/10 text-red-400 p-2 rounded-xl">
          <Video className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-display font-semibold text-slate-100">Deep Video Analyzer</h2>
          <p className="text-sm text-slate-400">Identify retention peaks, generate automated video chapters, and extract detailed feedback.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* File and input panel */}
        <div className="lg:col-span-5 space-y-4">
          <form onSubmit={handleAnalyze} className="space-y-4">
            {/* Drag & Drop File Upload */}
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`relative border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center min-h-[180px] ${
                isDragActive
                  ? "border-red-500 bg-red-500/5"
                  : file
                  ? "border-emerald-500/50 bg-emerald-950/10"
                  : "border-slate-700 hover:border-slate-600 bg-slate-900/40 hover:bg-slate-900/60"
              }`}
            >
              <input
                ref={fileInputRef}
                id="video-analyzer-file-input"
                type="file"
                className="hidden"
                accept="video/*,audio/*"
                onChange={(e) => e.target.files && e.target.files[0] && handleFileChange(e.target.files[0])}
              />

              {!file ? (
                <>
                  <UploadCloud className="w-8 h-8 text-slate-500 mb-3 animate-pulse-subtle" />
                  <p className="text-sm font-semibold text-slate-200">Drag & drop video/audio here</p>
                  <p className="text-xs text-slate-400 mt-1">or click to browse from device</p>
                  <p className="text-[10px] text-slate-500 mt-3">Accepts mp4, mov, mp3, m4a, wav (Max 25MB)</p>
                </>
              ) : (
                <div className="w-full space-y-3">
                  <div className="flex items-center justify-center space-x-2 text-emerald-400">
                    {file.type.startsWith("video") ? (
                      <FileVideo className="w-6 h-6" />
                    ) : (
                      <FileAudio className="w-6 h-6" />
                    )}
                    <span className="text-xs font-medium truncate max-w-[180px]">{file.name}</span>
                  </div>
                  <p className="text-[10px] text-slate-400 font-mono">
                    {(file.size / (1024 * 1024)).toFixed(2)} MB • {file.type || "unknown mime"}
                  </p>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFile();
                    }}
                    className="mx-auto flex items-center space-x-1 py-1 px-2.5 bg-slate-800 hover:bg-red-950 hover:text-red-300 text-slate-300 rounded-lg text-xs transition-all cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove file</span>
                  </button>
                </div>
              )}
            </div>

            {/* Optional Description / Context Input */}
            <div>
              <label htmlFor="analyzer-prompt" className="block text-xs font-medium text-slate-300 uppercase tracking-wider mb-2">
                Provide Context or Analysis Goals
              </label>
              <textarea
                id="analyzer-prompt"
                className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500 text-sm transition-all resize-none"
                rows={4}
                placeholder="Describe your video, paste the transcript draft, insert a youtube link, or leave empty if analyze uploaded file."
                value={textPrompt}
                onChange={(e) => setTextPrompt(e.target.value)}
              />
            </div>

            <button
              id="video-analyzer-submit"
              type="submit"
              disabled={loading || (!fileBase64 && !textPrompt.trim())}
              className="w-full flex items-center justify-center space-x-2 py-3 px-4 bg-red-600 hover:bg-red-500 disabled:bg-slate-700 disabled:text-slate-500 text-white rounded-xl font-medium text-sm transition-all cursor-pointer shadow-lg shadow-red-600/10"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-slate-300 border-t-transparent rounded-full animate-spin" />
                  <span>Analyzing with Gemini Pro...</span>
                </>
              ) : (
                <>
                  <Video className="w-4 h-4" />
                  <span>Analyze Content</span>
                </>
              )}
            </button>
          </form>

          {error && (
            <div id="analyzer-error-alert" className="p-4 bg-red-500/10 border border-red-500/30 text-red-300 rounded-xl text-xs space-y-2">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 text-red-400" />
                <p className="font-semibold">Analyzer Error</p>
              </div>
              <p className="opacity-95 leading-relaxed">{error}</p>
              <p className="text-[10px] text-slate-400 mt-1 leading-normal">
                Notice: Gemini 3.1 Pro is a paid-tier capability. Please make sure you have activated the paid model flow in AI Studio Settings or Secrets if you see credential constraints.
              </p>
            </div>
          )}
        </div>

        {/* Output Panel */}
        <div className="lg:col-span-7 space-y-4">
          {!result && !loading && (
            <div className="h-full min-h-[350px] flex flex-col items-center justify-center bg-slate-800/10 rounded-2xl border border-dashed border-slate-700/60 p-8 text-center">
              <Video className="w-10 h-10 text-slate-600 mb-3" />
              <p className="text-slate-300 font-medium mb-1">Waiting for Analysis</p>
              <p className="text-xs text-slate-500 max-w-sm">
                Upload your video draft (or enter your video transcripts / links) and hit "Analyze Content" to generate dynamic retention analysis.
              </p>
            </div>
          )}

          {loading && (
            <div className="h-full min-h-[350px] flex flex-col items-center justify-center bg-slate-800/10 rounded-2xl border border-slate-700/60 p-8 text-center space-y-4">
              <div className="w-8 h-8 border-3 border-red-500 border-t-transparent rounded-full animate-spin" />
              <div className="space-y-1">
                <p className="text-slate-200 font-medium animate-pulse-subtle text-sm">Processing file & analyzing narrative structure...</p>
                <p className="text-xs text-slate-500 max-w-xs mx-auto">
                  Gemini is parsing the dialogue audio rhythms and visual timestamps to map retention spikes.
                </p>
              </div>
            </div>
          )}

          {result && (
            <motion.div
              id="analyzer-results-wrapper"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-5"
            >
              {/* Summary */}
              <div className="bg-slate-800/40 rounded-xl p-4 border border-slate-700/50 space-y-2">
                <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center space-x-1.5">
                  <Compass className="w-4 h-4 text-red-400" />
                  <span>Executive Media Summary</span>
                </h3>
                <p className="text-sm text-slate-200 leading-relaxed font-light">{result.summary}</p>
              </div>

              {/* Chapters & Timestamps */}
              {result.chapters && result.chapters.length > 0 && (
                <div className="bg-slate-800/40 rounded-xl p-4 border border-slate-700/50 space-y-3">
                  <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Automated Chapters & Timestamps
                  </h3>
                  <div className="divide-y divide-slate-800 space-y-2">
                    {result.chapters.map((chap, idx) => (
                      <div key={idx} className="pt-2 flex items-start space-x-3 text-sm">
                        <span className="font-mono text-xs font-semibold text-red-400 bg-red-950/40 border border-red-900/40 px-1.5 py-0.5 rounded flex-shrink-0 mt-0.5">
                          {chap.timestamp}
                        </span>
                        <div>
                          <p className="font-semibold text-slate-100">{chap.title}</p>
                          <p className="text-xs text-slate-400 font-light leading-normal">{chap.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Retention Risks vs Triggers */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-amber-950/15 border border-amber-900/35 rounded-xl p-4 space-y-2">
                  <h4 className="text-xs font-semibold text-amber-300 uppercase tracking-wider flex items-center space-x-1.5">
                    <AlertTriangle className="w-4 h-4" />
                    <span>Retention Risk Spots</span>
                  </h4>
                  <ul className="list-disc list-inside text-xs text-amber-200 space-y-1.5 leading-relaxed font-light">
                    {result.audienceInsights?.retentionRiskSections?.map((risk, idx) => (
                      <li key={idx}>{risk}</li>
                    ))}
                  </ul>
                </div>

                <div className="bg-emerald-950/15 border border-emerald-900/35 rounded-xl p-4 space-y-2">
                  <h4 className="text-xs font-semibold text-emerald-300 uppercase tracking-wider flex items-center space-x-1.5">
                    <TrendingUp className="w-4 h-4" />
                    <span>Engagement Triggers</span>
                  </h4>
                  <ul className="list-disc list-inside text-xs text-emerald-200 space-y-1.5 leading-relaxed font-light">
                    {result.audienceInsights?.engagementTriggers?.map((trigger, idx) => (
                      <li key={idx}>{trigger}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Strengths and Growth Areas */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-800/40 rounded-xl p-4 space-y-2 border border-slate-700/50">
                  <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center space-x-1.5">
                    <ThumbsUp className="w-3.5 h-3.5 text-blue-400" />
                    <span>Strengths</span>
                  </h4>
                  <ul className="list-disc list-inside text-xs text-slate-300 space-y-1.5 leading-relaxed font-light">
                    {result.strengths?.map((strength, idx) => (
                      <li key={idx}>{strength}</li>
                    ))}
                  </ul>
                </div>

                <div className="bg-slate-800/40 rounded-xl p-4 space-y-2 border border-slate-700/50">
                  <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center space-x-1.5">
                    <ArrowUpRight className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Areas of Growth</span>
                  </h4>
                  <ul className="list-disc list-inside text-xs text-slate-300 space-y-1.5 leading-relaxed font-light">
                    {result.growthAreas?.map((growth, idx) => (
                      <li key={idx}>{growth}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
