import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Modality, Type, ThinkingLevel } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Set up large limit for base64 file uploads (like thumbnail refs or video analyzer)
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required. Please set it in Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// 1. Title & SEO Keyword Optimizer (with Search Grounding)
app.post("/api/seo-optimize", async (req, res) => {
  try {
    const { topic, targetAudience, tone } = req.body;
    const ai = getGeminiClient();

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Generate high-potential YouTube SEO and metadata recommendations for the following details:
- Topic: ${topic}
- Target Audience: ${targetAudience}
- Tone: ${tone}

Please search the web for trending queries, competitor titles, or related topics to ground your recommendations.`,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            trendingQueries: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3 to 5 relevant queries/trends derived from search results."
            },
            recommendedTitles: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: "A high click-through-rate (CTR) optimized title." },
                  style: { type: Type.STRING, description: "e.g., Curioisty Gap, Direct SEO, Suspense, Storytelling" },
                  explanation: { type: Type.STRING, description: "Psychological reason why this title attracts clicks." }
                },
                required: ["title", "style", "explanation"]
              }
            },
            seoDescription: {
              type: Type.STRING,
              description: "A YouTube-optimized video description containing keywords, timestamps placeholder, and call-to-actions."
            },
            recommendedTags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "15 relevant YouTube tags."
            }
          },
          required: ["trendingQueries", "recommendedTitles", "seoDescription", "recommendedTags"]
        }
      }
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (error: any) {
    console.error("SEO optimizer error:", error);
    res.status(500).json({ error: error.message });
  }
});

// 2. Video & Audio Analyzer (with Video Understanding)
app.post("/api/analyze-video", async (req, res) => {
  try {
    const { fileBase64, mimeType, description, textPrompt } = req.body;
    const ai = getGeminiClient();

    let contents: any[] = [];
    if (fileBase64 && mimeType) {
      // Remove data URL prefix if exists (e.g. "data:video/mp4;base64,")
      const base64Data = fileBase64.includes(",") ? fileBase64.split(",")[1] : fileBase64;
      contents.push({
        inlineData: {
          data: base64Data,
          mimeType: mimeType
        }
      });
    }

    contents.push({
      text: `Analyze this content or media material:
Description/Prompt: ${description || textPrompt || "Analyze this video/audio for core summary, chapters, audience retentions, strengths and improvements."}

Please output a comprehensive review, including key timestamp chapters, audience retention risks, engagement triggers, overall strengths, and constructive areas for growth.`
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: contents,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING, description: "A summary overview of what is taught or shown." },
            chapters: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  timestamp: { type: Type.STRING, description: "Format MM:SS" },
                  title: { type: Type.STRING },
                  description: { type: Type.STRING }
                },
                required: ["timestamp", "title", "description"]
              }
            },
            audienceInsights: {
              type: Type.OBJECT,
              properties: {
                retentionRiskSections: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Specific moments or habits that could cause drop-offs." },
                engagementTriggers: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Specific hooks or dynamic visual triggers to incorporate." }
              },
              required: ["retentionRiskSections", "engagementTriggers"]
            },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Points of excellence." },
            growthAreas: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Points of clear improvement." }
          },
          required: ["summary", "chapters", "audienceInsights", "strengths", "growthAreas"]
        }
      }
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (error: any) {
    console.error("Video analyzer error:", error);
    res.status(500).json({ error: error.message });
  }
});

// 3. Script Writer
app.post("/api/generate-script", async (req, res) => {
  try {
    const { topic, style, speakers } = req.body;
    const ai = getGeminiClient();

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Write a high-retention YouTube video script about: "${topic}".
Style/Format: ${style || "Engaging storytelling"}
Number of speakers: ${speakers || 1}

Provide a full sequence of lines, complete with screen visual cues or editing directions for the B-roll. Make sure the hook is strong!`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "Engaging script working title." },
            concept: { type: Type.STRING, description: "The overarching video concept and emotional hook." },
            lines: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  speaker: { type: Type.STRING, description: "e.g., Host, Co-Host, Guest, Narrator" },
                  text: { type: Type.STRING, description: "Dialogue or voiceover text." },
                  visualCue: { type: Type.STRING, description: "Visual descriptions, B-roll ideas, or on-screen text overlays." }
                },
                required: ["speaker", "text"]
              }
            }
          },
          required: ["title", "concept", "lines"]
        }
      }
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (error: any) {
    console.error("Script generation error:", error);
    res.status(500).json({ error: error.message });
  }
});

// 4. AI Voiceover Generator (with TTS)
app.post("/api/generate-tts", async (req, res) => {
  try {
    const { text, voice, mode, conversation } = req.body;
    const ai = getGeminiClient();

    let response;

    if (mode === "conversation" && conversation && Array.isArray(conversation)) {
      // Build conversation prompt
      const conversationText = conversation.map((line: any) => `${line.speaker}: ${line.text}`).join("\n");
      const prompt = `TTS the following conversation:\n${conversationText}`;

      // Set up speaker voices
      const uniqueSpeakers = Array.from(new Set(conversation.map((line: any) => line.speaker))) as string[];
      const voiceNames = ["Kore", "Puck", "Zephyr", "Fenrir", "Charon"];
      const speakerConfigs = uniqueSpeakers.map((sp, idx) => ({
        speaker: sp,
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: voiceNames[idx % voiceNames.length] }
        }
      }));

      response = await ai.models.generateContent({
        model: "gemini-3.1-flash-tts-preview",
        contents: [{ parts: [{ text: prompt }] }],
        config: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            multiSpeakerVoiceConfig: {
              speakerVoiceConfigs: speakerConfigs
            }
          }
        }
      });
    } else {
      // Single speaker
      response = await ai.models.generateContent({
        model: "gemini-3.1-flash-tts-preview",
        contents: [{ parts: [{ text: `Say clearly: ${text}` }] }],
        config: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: voice || 'Zephyr' } // 'Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr'
            }
          }
        }
      });
    }

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      res.json({ audio: base64Audio });
    } else {
      throw new Error("No audio payload returned from TTS model.");
    }
  } catch (error: any) {
    console.error("TTS generation error:", error);
    res.status(500).json({ error: error.message });
  }
});

// 5. Thumbnail Generator (gemini-3-pro-image with customizable size/aspect ratio)
app.post("/api/generate-thumbnail", async (req, res) => {
  try {
    const { prompt, visualStyle, imageSize, aspectRatio } = req.body;
    const ai = getGeminiClient();

    const fullPrompt = `A high-impact, professional YouTube thumbnail background. ${prompt}. Visual style: ${visualStyle || "bold, highly saturated colors, high contrast, minimalist, modern text space"}. Do not generate letters or garbled texts in the image, keep it clean for design.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image',
      contents: {
        parts: [
          {
            text: fullPrompt,
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio || "16:9", // supports 16:9, 1:1, etc.
          imageSize: imageSize || "1K" // supports 1K, 2K, 4K
        }
      }
    });

    let base64Image = "";
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        base64Image = `data:image/png;base64,${part.inlineData.data}`;
        break;
      }
    }

    if (base64Image) {
      res.json({ imageUrl: base64Image, promptUsed: fullPrompt });
    } else {
      throw new Error("No image was generated by gemini-3-pro-image.");
    }
  } catch (error: any) {
    console.error("Thumbnail generation error:", error);
    res.status(500).json({ error: error.message });
  }
});

// 6. Fast Brainstormer (gemini-3.1-flash-lite)
app.post("/api/quick-brainstorm", async (req, res) => {
  const start = Date.now();
  try {
    const { prompt } = req.body;
    const ai = getGeminiClient();

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite",
      contents: `Generate a list of 5 rapid-fire, viral-friendly YouTube ideas or short outlines for: "${prompt}". Provide interesting estimates of viewer interests.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            ideas: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: "A highly catch title idea." },
                  description: { type: Type.STRING, description: "A simple 1-sentence synopsis of the video or shorts concept." },
                  estimatedViewerInterest: { type: Type.STRING, description: "High, Medium, or Low" }
                },
                required: ["title", "description", "estimatedViewerInterest"]
              }
            }
          },
          required: ["ideas"]
        }
      }
    });

    const latencyMs = Date.now() - start;
    const data = JSON.parse(response.text || "{}");
    res.json({ ...data, latencyMs });
  } catch (error: any) {
    console.error("Brainstormer error:", error);
    res.status(500).json({ error: error.message });
  }
});

// Vite Middleware Integration for Development & Production fallback
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
