// ============================================================
// PhantomForge v2 — Type Definitions
// ============================================================

export interface AgentConfig {
  id: string;
  name: string;
  emoji: string;
  role: string;
  color: string;
  bgColor: string;
  borderColor: string;
  personality: string;
}

export interface AgentMessage {
  agentId: string;
  agentName: string;
  emoji: string;
  color: string;
  content: string;
  round: number;
  roundLabel: string;
  timestamp: number;
}

export interface VisionAnalysis {
  shapeLanguage: string;
  colorPsychology: string;
  materialFeel: string;
  premiumVibe: string;
  strengths: string[];
  weaknesses: string[];
  rawAnalysis: string;
}

export interface FounderBrief {
  productName: string;
  description: string;
  targetMarket: string;
  pricePoint: number;
  budget: number;
  stage: string;
  painPoints: string;
  style: string;
  rawText: string;
}

export interface BrandingKit {
  positioning: string;
  tone: string;
  colorPalette: string[];
  namingIdeas: string[];
  summary: string;
}

export interface FinancialModel {
  costAssumptions: string;
  pricingStrategy: string;
  breakEven: string;
  profitProjection: string;
  optimalUnits: number;
  projectedProfit: number;
  projectedRevenue: number;
}

export interface MarketingPlan {
  channelStrategy: string;
  days: { day: number; action: string; channel: string; goal: string }[];
}

export interface Deliverables {
  brandingKit: BrandingKit;
  financialModel: FinancialModel;
  marketingPlan: MarketingPlan;
  competitorRoast: string;
  landingPageHtml: string;
}

export interface SessionState {
  xp: number;
  level: string;
  sessionsCompleted: number;
  lastVisit: string | null;
  personality: string[];
}

// Per-agent message thread for the parallel column layout
export interface AgentThread {
  agentId: string;
  agentName: string;
  emoji: string;
  color: string;
  role: string;
  messages: AgentMessage[];
  isThinking: boolean;
}

// Debate round result — one batch of 4 parallel responses
export interface DebateRound {
  round: number;
  label: string;
  messages: AgentMessage[];   // exactly 4 (one per agent)
  loopholesFound: string[];   // loopholes identified this round
}

// Debate summary produced after all rounds
export interface DebateSummary {
  keyDecisions: string[];
  unresolvedIssues: string[];
  consensus: string;
  agentSummaries: { agentId: string; agentName: string; stance: string }[];
}

export type AppPhase =
  | "onboarding"
  | "debating"
  | "review"         // NEW: user reviews debate summary before deliverables
  | "deliverables";
