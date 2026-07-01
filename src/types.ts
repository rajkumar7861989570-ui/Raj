export interface SEOResponse {
  trendingQueries: string[];
  recommendedTitles: {
    title: string;
    style: string;
    explanation: string;
  }[];
  seoDescription: string;
  recommendedTags: string[];
}

export interface VideoAnalysisResponse {
  summary: string;
  chapters: {
    timestamp: string;
    title: string;
    description: string;
  }[];
  audienceInsights: {
    retentionRiskSections: string[];
    engagementTriggers: string[];
  };
  strengths: string[];
  growthAreas: string[];
}

export interface ScriptLine {
  speaker: string;
  text: string;
  visualCue?: string;
}

export interface ScriptResponse {
  title: string;
  concept: string;
  lines: ScriptLine[];
}

export interface ThumbnailResponse {
  imageUrl: string; // base64 data url
  promptUsed: string;
}

export interface BrainstormResponse {
  ideas: {
    title: string;
    description: string;
    estimatedViewerInterest: string; // High, Medium, Low
  }[];
  latencyMs?: number;
}
