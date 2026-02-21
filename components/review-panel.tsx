"use client";

// ============================================================
// PhantomForge v2 — Review Panel
// User reviews the debate summary, can send agents back to debate
// or proceed to generate deliverables
// ============================================================

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
    CheckCircle,
    RotateCcw,
    ArrowRight,
    AlertTriangle,
    MessageCircle,
    Users,
    Send,
} from "lucide-react";
import { DebateSummary } from "@/lib/types";
import { AGENTS } from "@/lib/agents";

interface ReviewPanelProps {
    summary: DebateSummary;
    onAccept: () => void;
    onSendBack: (feedback: string) => void;
    isLoading: boolean;
    roundsCompleted: number;
}

export default function ReviewPanel({
    summary,
    onAccept,
    onSendBack,
    isLoading,
    roundsCompleted,
}: ReviewPanelProps) {
    const [feedback, setFeedback] = useState("");
    const [showFeedback, setShowFeedback] = useState(false);

    const handleSendBack = () => {
        if (feedback.trim()) {
            onSendBack(feedback.trim());
            setFeedback("");
            setShowFeedback(false);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-4xl mx-auto"
        >
            {/* Header */}
            <div className="text-center mb-6">
                <motion.div
                    initial={{ scale: 0.9 }}
                    animate={{ scale: 1 }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[rgba(124,58,237,0.2)] bg-[rgba(124,58,237,0.05)] text-[#7c3aed] text-sm mb-3"
                >
                    <Users size={14} />
                    Debate Complete — {roundsCompleted} Rounds
                </motion.div>
                <h2 className="text-3xl font-bold text-white mb-2">
                    📋 Board Meeting{" "}
                    <span className="bg-gradient-to-r from-[#7c3aed] to-[#00ffc8] bg-clip-text text-transparent">
                        Summary
                    </span>
                </h2>
                <p className="text-[#8a8f98] text-sm">
                    Review the debate, then accept or send the agents back with your feedback
                </p>
            </div>

            {/* Consensus */}
            <div className="glass-card p-5 mb-4">
                <div className="flex items-center gap-2 mb-3">
                    <CheckCircle size={16} className="text-[#00ffc8]" />
                    <h3 className="text-sm font-semibold text-white">Consensus Reached</h3>
                </div>
                <p className="text-sm text-[#c0c5ce] leading-relaxed">
                    {summary.consensus}
                </p>
            </div>

            {/* Key Decisions + Unresolved Issues */}
            <div className="grid md:grid-cols-2 gap-4 mb-4">
                {/* Key Decisions */}
                <div className="glass-card p-5">
                    <div className="flex items-center gap-2 mb-3">
                        <CheckCircle size={16} className="text-[#00ffc8]" />
                        <h3 className="text-sm font-semibold text-white">Key Decisions</h3>
                    </div>
                    <ul className="space-y-2">
                        {summary.keyDecisions?.map((decision, i) => (
                            <li key={i} className="flex items-start gap-2">
                                <span className="text-[#00ffc8] text-xs mt-0.5 shrink-0">✓</span>
                                <span className="text-xs text-[#c0c5ce] leading-relaxed">{decision}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Unresolved Issues */}
                <div className="glass-card p-5">
                    <div className="flex items-center gap-2 mb-3">
                        <AlertTriangle size={16} className="text-[#fbbf24]" />
                        <h3 className="text-sm font-semibold text-white">Unresolved Issues</h3>
                    </div>
                    <ul className="space-y-2">
                        {summary.unresolvedIssues?.map((issue, i) => (
                            <li key={i} className="flex items-start gap-2">
                                <span className="text-[#fbbf24] text-xs mt-0.5 shrink-0">⚠</span>
                                <span className="text-xs text-[#c0c5ce] leading-relaxed">{issue}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            {/* Agent Final Stances */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                {summary.agentSummaries?.map((agentSummary) => {
                    const agentConfig = AGENTS.find((a) => a.id === agentSummary.agentId);
                    if (!agentConfig) return null;
                    return (
                        <motion.div
                            key={agentSummary.agentId}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="rounded-xl border p-3"
                            style={{
                                backgroundColor: `${agentConfig.color}06`,
                                borderColor: `${agentConfig.color}15`,
                            }}
                        >
                            <div className="flex items-center gap-1.5 mb-2">
                                <span className="text-lg">{agentConfig.emoji}</span>
                                <span
                                    className="text-[10px] font-bold truncate"
                                    style={{ color: agentConfig.color }}
                                >
                                    {agentConfig.name.replace(" Phantom", "")}
                                </span>
                            </div>
                            <p className="text-[10px] text-[#b0b5be] leading-relaxed line-clamp-4">
                                {agentSummary.stance}
                            </p>
                        </motion.div>
                    );
                })}
            </div>

            {/* Action buttons */}
            <div className="flex flex-col gap-3">
                {/* Feedback input (expandable) */}
                {showFeedback && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        className="glass-card p-4"
                    >
                        <div className="flex items-center gap-2 mb-2">
                            <MessageCircle size={14} className="text-[#f472b6]" />
                            <span className="text-xs font-semibold text-white">Your Feedback to the Agents</span>
                        </div>
                        <textarea
                            value={feedback}
                            onChange={(e) => setFeedback(e.target.value)}
                            rows={3}
                            className="w-full bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.08)] rounded-xl px-4 py-3 text-white text-sm resize-none focus:outline-none focus:border-[rgba(244,114,182,0.4)] focus:ring-1 focus:ring-[rgba(244,114,182,0.2)] transition-all placeholder:text-[#3a3f4a]"
                            placeholder="E.g., 'Focus more on WhatsApp marketing, the budget should be ₹30k not ₹50k, I hate the color suggestions...'"
                        />
                        <div className="flex justify-end mt-2">
                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={handleSendBack}
                                disabled={!feedback.trim() || isLoading}
                                className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm bg-gradient-to-r from-[#f472b6] to-[#fb923c] text-black hover:opacity-90 disabled:opacity-40 transition-opacity"
                            >
                                <Send size={14} />
                                Send Back to Boardroom
                            </motion.button>
                        </div>
                    </motion.div>
                )}

                <div className="flex gap-3">
                    {/* Send Back button */}
                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setShowFeedback(!showFeedback)}
                        disabled={isLoading}
                        className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold text-sm border border-[rgba(244,114,182,0.3)] text-[#f472b6] hover:bg-[rgba(244,114,182,0.05)] transition-colors disabled:opacity-40"
                    >
                        <RotateCcw size={16} />
                        Send Back with Feedback
                    </motion.button>

                    {/* Accept & Generate */}
                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={onAccept}
                        disabled={isLoading}
                        className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-sm text-black bg-gradient-to-r from-[#00ffc8] to-[#7c3aed] hover:opacity-90 disabled:opacity-40 transition-opacity relative overflow-hidden group"
                    >
                        {isLoading ? (
                            <>
                                <motion.div
                                    animate={{ rotate: 360 }}
                                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                    className="w-4 h-4 border-2 border-black border-t-transparent rounded-full"
                                />
                                Generating Deliverables...
                            </>
                        ) : (
                            <>
                                <ArrowRight size={16} />
                                Accept & Generate Deliverables
                            </>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-r from-[#7c3aed] to-[#00ffc8] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    </motion.button>
                </div>
            </div>
        </motion.div>
    );
}
