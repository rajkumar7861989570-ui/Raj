import React, { useState } from "react";
import { motion } from "motion/react";
import { FileText, Volume2, Play, Pause, Download, Sparkles, Users, RefreshCw, AlertCircle, Headphones } from "lucide-react";
import { ScriptResponse, ScriptLine } from "../types";

export default function ScriptWriter() {
  const [topic, setTopic] = useState("");
  const [style, setStyle] = useState("Engaging Storytelling");
  const [speakers, setSpeakers] = useState(1);
  const [loadingScript, setLoadingScript] = useState(false);
  const [loadingTTS, setLoadingTTS] = useState(false);
  const [scriptResult, setScriptResult] = useState<ScriptResponse | null>(null);
  const [ttsAudioUrl, setTtsAudioUrl] = useState<string | null>(null);
  const [selectedVoice, setSelectedVoice] = useState("Zephyr");
  const [error, setError] = useState<string | null>(null);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [customText, setCustomText] = useState("");

  const handleGenerateScript = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;

    setLoadingScript(true);
    setError(null);
    setScriptResult(null);
    setTtsAudioUrl(null);

    try {
      const response = await fetch("/api/generate-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, style, speakers }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Script creation failed.");
      }

      const data = await response.json();
      setScriptResult(data);
    } catch (err: any) {
      setError(err.message || "Something went wrong while composing your script.");
    } finally {
      setLoadingScript(false);
    }
  };

  const handleGenerateTTS = async (textToSpeak: string, speakMode: "single" | "conversation", lines?: ScriptLine[]) => {
    setLoadingTTS(true);
    setError(null);
    setTtsAudioUrl(null);

    try {
      const payload: any = {
        text: textToSpeak,
        voice: selectedVoice,
        mode: speakMode,
        conversation: speakMode === "conversation" ? lines : undefined,
      };

      const response = await fetch("/api/generate-tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Voiceover compilation failed.");
      }

      const data = await response.json();
      
      // Decode base64 audio response to WAV blob
      const binaryString = window.atob(data.audio);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: "audio/wav" });
      const url = URL.createObjectURL(blob);
      setTtsAudioUrl(url);
    } catch (err: any) {
      setError(err.message || "Failed to compile AI Voiceover audio.");
    } finally {
      setLoadingTTS(false);
    }
  };

  return (
    <div id="script-writer-section" className="space-y-6">
      <div className="flex items-center space-x-3 mb-2">
        <div className="bg-red-500/10 text-red-400 p-2 rounded-xl">
          <FileText className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-display font-semibold text-slate-100">Script & Voiceover Studio</h2>
          <p className="text-sm text-slate-400">Generate high-retention video scripts and compile them into broadcast-ready WAV audio tracks.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Form Panel */}
        <div className="lg:col-span-5 bg-slate-800/50 backdrop-blur-md rounded-2xl border border-slate-700/60 p-5 space-y-5">
          <form onSubmit={handleGenerateScript} className="space-y-4">
            <div>
              <label htmlFor="script-topic" className="block text-xs font-medium text-slate-300 uppercase tracking-wider mb-2">
                What topic or thesis? *
              </label>
              <textarea
                id="script-topic"
                className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500 text-sm transition-all resize-none"
                rows={3}
                placeholder="e.g., 5 things tech companies hide from their users in privacy terms"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="script-style" className="block text-xs font-medium text-slate-300 uppercase tracking-wider mb-2">
                  Script Style
                </label>
                <select
                  id="script-style"
                  className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/50"
                  value={style}
                  onChange={(e) => setStyle(e.target.value)}
                >
                  <option value="Engaging Storytelling">Storytelling</option>
                  <option value="Fast-Paced Shorts/TikTok">Viral Shorts</option>
                  <option value="Educational Tutorial">Tutorial</option>
                  <option value="Casual Dialogue Skit">Comedy/Skit</option>
                </select>
              </div>

              <div>
                <label htmlFor="script-speakers" className="block text-xs font-medium text-slate-300 uppercase tracking-wider mb-2">
                  Format
                </label>
                <select
                  id="script-speakers"
                  className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/50"
                  value={speakers}
                  onChange={(e) => setSpeakers(parseInt(e.target.value))}
                >
                  <option value={1}>1 Speaker (Host/Solo)</option>
                  <option value={2}>2 Speakers (Co-Hosts)</option>
                </select>
              </div>
            </div>

            <button
              id="generate-script-submit"
              type="submit"
              disabled={loadingScript || !topic.trim()}
              className="w-full flex items-center justify-center space-x-2 py-3 px-4 bg-red-600 hover:bg-red-500 disabled:bg-slate-700 disabled:text-slate-500 text-white rounded-xl font-medium text-sm transition-all cursor-pointer shadow-lg shadow-red-600/10"
            >
              {loadingScript ? (
                <>
                  <div className="w-4 h-4 border-2 border-slate-300 border-t-transparent rounded-full animate-spin" />
                  <span>Drafting Script Structure...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>Generate Script</span>
                </>
              )}
            </button>
          </form>

          {/* Direct Custom TTS Quick-box */}
          <div className="border-t border-slate-700/60 pt-4 space-y-3">
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Quick Text-to-Speech Voiceover</h4>
            <div className="space-y-2">
              <textarea
                className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 placeholder-slate-500 text-xs focus:outline-none focus:ring-1 focus:ring-red-500 resize-none"
                rows={2}
                placeholder="Type a custom line here to generate voice narration directly..."
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
              />
              <div className="flex items-center justify-between">
                <select
                  className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-slate-300 text-[11px]"
                  value={selectedVoice}
                  onChange={(e) => setSelectedVoice(e.target.value)}
                >
                  <option value="Zephyr">Zephyr (Warm Male)</option>
                  <option value="Puck">Puck (Crisp Youthful)</option>
                  <option value="Kore">Kore (Smooth Female)</option>
                  <option value="Fenrir">Fenrir (Deep Voice)</option>
                  <option value="Charon">Charon (Calm Sage)</option>
                </select>
                <button
                  type="button"
                  disabled={loadingTTS || !customText.trim()}
                  onClick={() => handleGenerateTTS(customText, "single")}
                  className="flex items-center space-x-1.5 py-1 px-3 bg-slate-800 hover:bg-slate-700 disabled:bg-slate-900 disabled:text-slate-600 text-slate-200 rounded-lg text-xs font-semibold transition-all cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5 text-red-400" />
                  <span>Generate Quick TTS</span>
                </button>
              </div>
            </div>
          </div>

          {error && (
            <div id="script-error-alert" className="p-3 bg-red-500/10 border border-red-500/30 text-red-300 rounded-xl text-xs space-y-1">
              <div className="flex items-center space-x-1">
                <AlertCircle className="w-3.5 h-3.5" />
                <p className="font-semibold">Generation Problem</p>
              </div>
              <p className="opacity-90 leading-relaxed">{error}</p>
            </div>
          )}
        </div>

        {/* Right Output Panel */}
        <div className="lg:col-span-7 space-y-4">
          {/* TTS Player Box if audio is ready */}
          {loadingTTS && (
            <div className="p-4 bg-slate-800/40 rounded-xl border border-slate-700/60 flex items-center justify-center space-x-3 text-slate-300 text-sm">
              <div className="w-4 h-4 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
              <span className="animate-pulse-subtle">Generating high-fidelity vocal WAV file...</span>
            </div>
          )}

          {ttsAudioUrl && !loadingTTS && (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-4 bg-slate-800/80 border border-slate-700/80 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4 shadow-xl shadow-red-950/10"
            >
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-red-500/20 text-red-400 rounded-full animate-pulse-subtle">
                  <Headphones className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-200 uppercase tracking-widest">AI Generated Audio Track</p>
                  <p className="text-[10px] text-slate-400">Broadcast-ready wav audio format (24kHz sampling)</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 w-full md:w-auto justify-end">
                <audio
                  src={ttsAudioUrl}
                  controls
                  className="h-9 text-xs rounded-lg bg-slate-900 border border-slate-700 max-w-full"
                />
                <a
                  href={ttsAudioUrl}
                  download="voiceover.wav"
                  className="p-2.5 bg-red-600 hover:bg-red-500 text-white rounded-lg hover:scale-105 transition-all cursor-pointer"
                  title="Download Voiceover WAV"
                >
                  <Download className="w-4 h-4" />
                </a>
              </div>
            </motion.div>
          )}

          {!scriptResult && !loadingScript && (
            <div className="h-full min-h-[350px] flex flex-col items-center justify-center bg-slate-800/10 rounded-2xl border border-dashed border-slate-700/60 p-8 text-center">
              <FileText className="w-10 h-10 text-slate-600 mb-3" />
              <p className="text-slate-300 font-medium mb-1">Waiting for Script Concept</p>
              <p className="text-xs text-slate-500 max-w-sm">
                Formulate a video topic and select Generate Script to synthesize complete, high-retention video screenplays.
              </p>
            </div>
          )}

          {loadingScript && (
            <div className="h-full min-h-[350px] flex flex-col items-center justify-center bg-slate-800/10 rounded-2xl border border-slate-700/60 p-8 text-center space-y-3">
              <div className="w-8 h-8 border-3 border-red-500 border-t-transparent rounded-full animate-spin" />
              <div className="space-y-1">
                <p className="text-slate-200 font-medium animate-pulse-subtle text-sm">Structuring video dialog hook & visual cues...</p>
                <p className="text-xs text-slate-500 max-w-xs mx-auto">
                  Gemini is engineering professional screenplay formatting with corresponding B-roll camera setups.
                </p>
              </div>
            </div>
          )}

          {scriptResult && (
            <motion.div
              id="script-results-wrapper"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-4"
            >
              {/* Concept summary banner */}
              <div className="p-4 bg-slate-800/40 rounded-xl border border-slate-700/50 space-y-1.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-display font-semibold text-white leading-tight">{scriptResult.title}</h3>
                  {scriptResult.lines && scriptResult.lines.length > 0 && (
                    <button
                      onClick={() => {
                        // Gather dialogue strings to synthesize
                        const singleString = scriptResult.lines.map((l) => l.text).join(" ");
                        if (speakers === 1) {
                          handleGenerateTTS(singleString, "single");
                        } else {
                          handleGenerateTTS("", "conversation", scriptResult.lines);
                        }
                      }}
                      className="flex items-center space-x-1 py-1 px-2.5 bg-red-950/40 hover:bg-red-900/60 text-red-300 border border-red-900/50 rounded-lg text-xs font-semibold cursor-pointer transition-all"
                    >
                      <Volume2 className="w-3.5 h-3.5 animate-pulse-subtle" />
                      <span>Compile Script Audio</span>
                    </button>
                  )}
                </div>
                <p className="text-xs text-slate-400 font-light">
                  <strong className="text-slate-300 font-medium">Overarching Concept:</strong> {scriptResult.concept}
                </p>
              </div>

              {/* Script dialogue flow */}
              <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
                {scriptResult.lines.map((line, idx) => (
                  <div key={idx} className="group bg-slate-800/40 border border-slate-800 rounded-xl p-3 flex flex-col md:flex-row md:items-start gap-3 transition-colors">
                    {/* Speaker name */}
                    <div className="w-24 flex-shrink-0">
                      <span className="inline-block text-[11px] font-mono font-semibold tracking-wider text-slate-300 uppercase bg-slate-900 px-2 py-0.5 rounded border border-slate-700">
                        {line.speaker}
                      </span>
                    </div>

                    {/* Dialogue block */}
                    <div className="flex-1 space-y-1.5">
                      <p className="text-sm text-slate-100 leading-relaxed font-light">{line.text}</p>
                      
                      {line.visualCue && (
                        <div className="text-[11px] text-red-400/80 italic font-mono bg-red-950/20 border border-red-950/40 px-2 py-1 rounded">
                          B-roll Cue: {line.visualCue}
                        </div>
                      )}
                    </div>

                    {/* Individual vocalizer button */}
                    <button
                      onClick={() => handleGenerateTTS(line.text, "single")}
                      className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-slate-700 text-slate-400 hover:text-red-400 rounded-lg transition-all self-end md:self-start cursor-pointer"
                      title="TTS this line"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
