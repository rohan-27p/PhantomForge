"use client";

// ============================================================
// PhantomForge v2 — Main Page
// Orchestrates: Onboarding → Parallel Debate → Review → Deliverables
// ============================================================

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Crown, Ghost, ArrowLeft } from "lucide-react";
import {
  AppPhase,
  AgentMessage,
  VisionAnalysis,
  Deliverables,
  DebateSummary,
  SessionState,
} from "@/lib/types";
import {
  loadSession,
  saveSession,
  getLevel,
  getGhostingMessage,
} from "@/lib/utils";

import OnboardingPanel from "@/components/onboarding-panel";
import DebateUI from "@/components/debate-ui";
import VisionPanel from "@/components/vision-panel";
import ReviewPanel from "@/components/review-panel";
import DeliverablesGrid from "@/components/deliverables-grid";
import EmpireSidebar from "@/components/empire-sidebar";

const TOTAL_ROUNDS = 5;

export default function Home() {
  // ---- State ----
  const [phase, setPhase] = useState<AppPhase>("onboarding");
  const [apiKey, setApiKey] = useState<string>("");
  const [showApiInput, setShowApiInput] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isDebating, setIsDebating] = useState(false);
  const [currentRound, setCurrentRound] = useState(0);

  // Data state
  const [messages, setMessages] = useState<AgentMessage[]>([]);
  const [debateSummary, setDebateSummary] = useState<DebateSummary | null>(null);
  const [visionAnalysis, setVisionAnalysis] = useState<VisionAnalysis | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [deliverables, setDeliverables] = useState<Deliverables | null>(null);
  const [founderBrief, setFounderBrief] = useState<string>("");
  const [visionText, setVisionText] = useState<string>("No product image provided.");

  // Session & sidebar
  const [session, setSession] = useState<SessionState>({
    xp: 0,
    level: "Idea Stage",
    sessionsCompleted: 0,
    lastVisit: null,
    personality: [],
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [ghostingMessage, setGhostingMessage] = useState<string | null>(null);

  // ---- Load session from localStorage on mount ----
  useEffect(() => {
    const stored = loadSession();
    setSession(stored);
    setGhostingMessage(getGhostingMessage(stored.lastVisit));
    try {
      const storedKey = localStorage.getItem("phantomforge_api_key");
      if (storedKey) setApiKey(storedKey);
      else setShowApiInput(true);
    } catch {
      setShowApiInput(true);
    }
  }, []);

  const handleSaveApiKey = useCallback((key: string) => {
    setApiKey(key);
    setShowApiInput(false);
    try { localStorage.setItem("phantomforge_api_key", key); } catch { }
  }, []);

  // ---- Progressive round simulation ----
  // When debate finishes, we animate messages appearing round by round
  const simulateProgressiveReveal = useCallback(
    async (allMessages: AgentMessage[]) => {
      setMessages([]);
      setIsDebating(true);

      // Group by round
      const maxRound = Math.max(...allMessages.map((m) => m.round));
      for (let round = 1; round <= maxRound; round++) {
        setCurrentRound(round);
        // Small delay before showing this round's messages
        await new Promise((r) => setTimeout(r, 400));
        // Add all messages for this round at once (they were generated in parallel!)
        const roundMsgs = allMessages.filter((m) => m.round === round);
        setMessages((prev) => [...prev, ...roundMsgs]);
        // Pause between rounds for dramatic effect
        if (round < maxRound) {
          await new Promise((r) => setTimeout(r, 1200));
        }
      }

      setIsDebating(false);
    },
    []
  );

  // ---- Main launch handler ----
  const handleLaunch = useCallback(
    async (brief: string, imageBase64: string | null) => {
      if (!apiKey) { setShowApiInput(true); return; }

      setIsLoading(true);
      setFounderBrief(brief);
      setPhase("debating");
      setMessages([]);
      setDeliverables(null);
      setDebateSummary(null);

      try {
        // Step 1: Vision analysis (if image provided)
        let vText = "No product image provided — analyze from text description only.";
        if (imageBase64) {
          setImagePreview(`data:image/jpeg;base64,${imageBase64}`);
          try {
            const visionRes = await fetch("/api/analyze-vision", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ imageBase64, apiKey }),
            });
            const visionData = await visionRes.json();
            if (visionData.analysis) {
              setVisionAnalysis(visionData.analysis);
              vText = JSON.stringify(visionData.analysis);
            }
          } catch (err) {
            console.error("Vision analysis failed:", err);
          }
        }
        setVisionText(vText);

        // Step 2: Run the full multi-round parallel debate
        setIsDebating(true);
        setCurrentRound(1);

        const debateRes = await fetch("/api/debate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            founderBrief: brief,
            visionAnalysis: vText,
            apiKey,
            mode: "initial",
            totalRounds: TOTAL_ROUNDS,
          }),
        });
        const debateData = await debateRes.json();

        if (debateData.error) throw new Error(debateData.error);

        // Progressively reveal messages round by round
        await simulateProgressiveReveal(debateData.messages);

        // Store summary and move to review phase
        if (debateData.summary) {
          setDebateSummary(debateData.summary);
        }
        setPhase("review");
      } catch (err) {
        console.error("Launch error:", err);
        alert(`Error: ${err instanceof Error ? err.message : "Something went wrong"}. Check your API key and try again.`);
        setPhase("onboarding");
      } finally {
        setIsLoading(false);
        setIsDebating(false);
      }
    },
    [apiKey, simulateProgressiveReveal]
  );

  // ---- Send agents back with user feedback ----
  const handleSendBack = useCallback(
    async (feedback: string) => {
      if (!apiKey) return;
      setIsLoading(true);
      setPhase("debating");

      try {
        const debateRes = await fetch("/api/debate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            founderBrief,
            visionAnalysis: visionText,
            apiKey,
            mode: "followup",
            previousMessages: messages,
            userFeedback: feedback,
          }),
        });
        const debateData = await debateRes.json();
        if (debateData.error) throw new Error(debateData.error);

        // Reveal new messages
        await simulateProgressiveReveal(debateData.messages);

        if (debateData.summary) setDebateSummary(debateData.summary);
        setPhase("review");
      } catch (err) {
        console.error("Follow-up error:", err);
        alert(`Error: ${err instanceof Error ? err.message : "Follow-up failed"}`);
        setPhase("review");
      } finally {
        setIsLoading(false);
        setIsDebating(false);
      }
    },
    [apiKey, founderBrief, visionText, messages, simulateProgressiveReveal]
  );

  // ---- Accept debate and generate deliverables ----
  const handleAcceptDebate = useCallback(async () => {
    if (!apiKey) return;
    setIsLoading(true);

    try {
      const debateHistory = messages
        .map((m) => `${m.emoji} ${m.agentName} (Round ${m.round}): ${m.content}`)
        .join("\n\n");

      const synthRes = await fetch("/api/synthesize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          founderBrief,
          visionAnalysis: visionText,
          debateHistory,
          apiKey,
        }),
      });
      const synthData = await synthRes.json();

      if (synthData.deliverables) {
        setDeliverables(synthData.deliverables);
        setPhase("deliverables");

        const newSession: SessionState = {
          ...session,
          xp: session.xp + 100,
          level: getLevel(session.xp + 100).name,
          sessionsCompleted: session.sessionsCompleted + 1,
          lastVisit: new Date().toISOString(),
        };
        setSession(newSession);
        saveSession(newSession);
      }
    } catch (err) {
      console.error("Synthesis error:", err);
      alert(`Error generating deliverables: ${err instanceof Error ? err.message : "Unknown error"}`);
    } finally {
      setIsLoading(false);
    }
  }, [apiKey, founderBrief, visionText, messages, session]);

  // ---- Reset handler ----
  const handleReset = useCallback(() => {
    setPhase("onboarding");
    setMessages([]);
    setVisionAnalysis(null);
    setImagePreview(null);
    setDeliverables(null);
    setFounderBrief("");
    setDebateSummary(null);
    setCurrentRound(0);
  }, []);

  const level = getLevel(session.xp);

  return (
    <div className="min-h-screen">
      {/* ====== Top Navigation Bar ====== */}
      <nav className="sticky top-0 z-30 border-b border-[rgba(255,255,255,0.06)] bg-[rgba(10,10,15,0.8)] backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            {phase !== "onboarding" && (
              <button
                onClick={handleReset}
                className="p-1.5 rounded-lg hover:bg-[rgba(255,255,255,0.05)] text-[#8a8f98] transition-colors mr-1"
              >
                <ArrowLeft size={18} />
              </button>
            )}
            <Ghost size={24} className="text-[#00ffc8]" />
            <span className="text-lg font-bold text-white tracking-tight">
              Phantom
              <span className="bg-gradient-to-r from-[#00ffc8] to-[#7c3aed] bg-clip-text text-transparent">
                Forge
              </span>
            </span>
            <span className="hidden md:inline-block text-xs text-[#5a5f6a] border-l border-[rgba(255,255,255,0.06)] pl-2.5 ml-1">
              AI Co-Founder That Disagrees With You
            </span>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {/* Phase badges */}
            <div className="hidden md:flex items-center gap-1 text-xs">
              {(["onboarding", "debating", "review", "deliverables"] as AppPhase[]).map(
                (p, i) => (
                  <React.Fragment key={p}>
                    {i > 0 && (
                      <div className="w-4 h-px bg-[rgba(255,255,255,0.1)]" />
                    )}
                    <span
                      className={`px-2.5 py-1 rounded-full transition-all ${phase === p
                        ? "bg-[rgba(0,255,200,0.1)] text-[#00ffc8] border border-[rgba(0,255,200,0.2)]"
                        : "text-[#5a5f6a]"
                        }`}
                    >
                      {p === "onboarding"
                        ? "Brief"
                        : p === "debating"
                          ? "Debate"
                          : p === "review"
                            ? "Review"
                            : "Output"}
                    </span>
                  </React.Fragment>
                )
              )}
            </div>

            {/* XP Badge */}
            <button
              onClick={() => setSidebarOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[rgba(251,191,36,0.2)] bg-[rgba(251,191,36,0.05)] hover:bg-[rgba(251,191,36,0.1)] transition-colors"
            >
              <span className="text-sm">{level.emoji}</span>
              <span className="text-xs font-semibold text-[#fbbf24]">
                {session.xp} XP
              </span>
            </button>

            {/* API Key button */}
            <button
              onClick={() => setShowApiInput(true)}
              className="text-[10px] text-[#5a5f6a] hover:text-[#8a8f98] transition-colors"
            >
              {apiKey ? `🔑 ${apiKey.split(",").filter(Boolean).length} Key${apiKey.split(",").filter(Boolean).length > 1 ? "s" : ""} Set` : "🔑 Set Key"}
            </button>
          </div>
        </div>
      </nav>

      {/* ====== API Key Modal ====== */}
      <AnimatePresence>
        {showApiInput && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass-card p-6 w-full max-w-md"
            >
              <h3 className="text-lg font-bold text-white mb-1">
                🔑 Groq API Key(s)
              </h3>
              <p className="text-xs text-[#8a8f98] mb-2">
                Get your free key at{" "}
                <a href="https://console.groq.com" target="_blank" className="text-[#00ffc8] hover:underline">
                  console.groq.com
                </a>
              </p>
              <p className="text-xs text-[#5a5f6a] mb-4">
                ⚡ Enter up to 4 comma-separated keys for <span className="text-[#fbbf24]">parallel speed</span> (one per agent). Single key works too, just slower.
              </p>
              <textarea
                defaultValue={apiKey}
                placeholder={"gsk_key1..., gsk_key2..., gsk_key3..., gsk_key4..."}
                rows={3}
                className="w-full bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.08)] rounded-xl px-4 py-3 text-white text-sm font-mono focus:outline-none focus:border-[rgba(0,255,200,0.4)] focus:ring-1 focus:ring-[rgba(0,255,200,0.2)] transition-all resize-none"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSaveApiKey((e.target as HTMLTextAreaElement).value);
                  }
                }}
                id="api-key-input"
              />
              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => {
                    const input = document.getElementById("api-key-input") as HTMLTextAreaElement;
                    if (input?.value) handleSaveApiKey(input.value);
                  }}
                  className="flex-1 py-2.5 rounded-xl font-semibold text-sm text-black bg-gradient-to-r from-[#00ffc8] to-[#7c3aed] hover:opacity-90 transition-opacity"
                >
                  Save Key
                </button>
                {apiKey && (
                  <button
                    onClick={() => setShowApiInput(false)}
                    className="px-4 py-2.5 rounded-xl text-sm text-[#8a8f98] border border-[rgba(255,255,255,0.08)] hover:bg-[rgba(255,255,255,0.03)] transition-colors"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ====== Main Content ====== */}
      <main className="max-w-7xl mx-auto px-4 py-8 md:py-12">
        <AnimatePresence mode="wait">
          {/* Ghosting alert */}
          {ghostingMessage && phase === "onboarding" && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-8 max-w-4xl mx-auto"
            >
              <div className="glass-card p-4 border-l-2 border-l-red-400">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">💀</span>
                  <div>
                    <h4 className="text-sm font-semibold text-red-400 mb-1">Phantom Missed You</h4>
                    <p className="text-xs text-[#c0c5ce] leading-relaxed">{ghostingMessage}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Phase: Onboarding */}
          {phase === "onboarding" && (
            <motion.div key="onboarding" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: -50 }} transition={{ duration: 0.4 }}>
              <OnboardingPanel onLaunch={handleLaunch} isLoading={isLoading} />
            </motion.div>
          )}

          {/* Phase: Debating (4-column parallel view) */}
          {phase === "debating" && (
            <motion.div key="debating" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: -50 }} transition={{ duration: 0.4 }}>
              {/* Vision panel */}
              {imagePreview && (
                <VisionPanel
                  imagePreview={imagePreview}
                  analysis={visionAnalysis}
                  isAnalyzing={!visionAnalysis && isLoading}
                />
              )}

              <DebateUI
                messages={messages}
                isDebating={isDebating}
                currentRound={currentRound}
                totalRounds={TOTAL_ROUNDS}
              />

              {/* Loading deliverables notice */}
              {!isDebating && messages.length > 0 && isLoading && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mt-8">
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[rgba(124,58,237,0.1)] border border-[rgba(124,58,237,0.2)]">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                      className="w-4 h-4 border-2 border-[#7c3aed] border-t-transparent rounded-full"
                    />
                    <span className="text-sm text-[#7c3aed]">Generating debate summary...</span>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}

          {/* Phase: Review — User reviews debate summary */}
          {phase === "review" && debateSummary && (
            <motion.div key="review" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              {/* Show collapsed debate above */}
              {imagePreview && visionAnalysis && (
                <VisionPanel imagePreview={imagePreview} analysis={visionAnalysis} isAnalyzing={false} />
              )}

              {/* Collapsible debate reference */}
              <details className="mb-6">
                <summary className="cursor-pointer text-sm text-[#8a8f98] hover:text-white transition-colors flex items-center gap-2 py-2">
                  <span>📜 View Full Debate Transcript ({messages.length} messages, {Math.max(...messages.map(m => m.round))} rounds)</span>
                </summary>
                <div className="mt-3">
                  <DebateUI
                    messages={messages}
                    isDebating={false}
                    currentRound={Math.max(...messages.map(m => m.round))}
                    totalRounds={Math.max(...messages.map(m => m.round))}
                  />
                </div>
              </details>

              <ReviewPanel
                summary={debateSummary}
                onAccept={handleAcceptDebate}
                onSendBack={handleSendBack}
                isLoading={isLoading}
                roundsCompleted={Math.max(...messages.map(m => m.round))}
              />
            </motion.div>
          )}

          {/* Phase: Deliverables */}
          {phase === "deliverables" && deliverables && (
            <motion.div key="deliverables" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              {imagePreview && visionAnalysis && (
                <VisionPanel imagePreview={imagePreview} analysis={visionAnalysis} isAnalyzing={false} />
              )}

              {/* XP Award Banner */}
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }} className="max-w-4xl mx-auto mb-8">
                <div className="glass-card p-4 border-l-2 border-l-[#00ffc8] flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">🎉</span>
                    <div>
                      <h4 className="text-sm font-semibold text-[#00ffc8]">+100 XP Earned!</h4>
                      <p className="text-xs text-[#8a8f98]">
                        You&apos;re now at {session.xp} XP — {level.emoji} {level.name}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setSidebarOpen(true)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[rgba(251,191,36,0.2)] bg-[rgba(251,191,36,0.05)] hover:bg-[rgba(251,191,36,0.1)] transition-colors text-sm"
                  >
                    <Crown size={14} className="text-[#fbbf24]" />
                    <span className="text-xs text-[#fbbf24]">View Empire</span>
                  </button>
                </div>
              </motion.div>

              <DeliverablesGrid deliverables={deliverables} />

              <div className="text-center mt-10">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleReset}
                  className="px-6 py-3 rounded-xl font-semibold text-sm border border-[rgba(0,255,200,0.2)] text-[#00ffc8] hover:bg-[rgba(0,255,200,0.05)] transition-colors"
                >
                  🔄 Start New Session
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* ====== Footer ====== */}
      <footer className="border-t border-[rgba(255,255,255,0.04)] py-6 text-center">
        <p className="text-xs text-[#3a3f4a]">
          PhantomForge — Built for SpeedRun 2026 🔥 AI Friction for Breakthrough
        </p>
      </footer>

      {/* ====== Empire Sidebar ====== */}
      <EmpireSidebar
        session={session}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        ghostingMessage={ghostingMessage}
      />
    </div>
  );
}
