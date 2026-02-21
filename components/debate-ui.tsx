"use client";

// ============================================================
// PhantomForge v2 — 4-Column Parallel Debate UI
// Each agent gets their own column, messages appear in parallel
// Like the reference: Gemini | DeepSeek | Perplexity | Claude
// ============================================================

import React, { useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Swords, Zap, Brain, Target, Flag, MessageSquare } from "lucide-react";
import { AgentMessage as AgentMessageType } from "@/lib/types";
import { AGENTS } from "@/lib/agents";

interface DebateUIProps {
    messages: AgentMessageType[];
    isDebating: boolean;
    currentRound: number;
    totalRounds: number;
}

const ROUND_CONFIG: Record<number, { icon: React.ReactNode; color: string }> = {
    1: { icon: <Brain size={12} />, color: "#00ffc8" },
    2: { icon: <Swords size={12} />, color: "#ef4444" },
    3: { icon: <Target size={12} />, color: "#fbbf24" },
    4: { icon: <Zap size={12} />, color: "#f472b6" },
    5: { icon: <Flag size={12} />, color: "#7c3aed" },
};

export default function DebateUI({
    messages,
    isDebating,
    currentRound,
    totalRounds,
}: DebateUIProps) {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="w-full"
        >
            {/* Debate header */}
            <div className="text-center mb-6">
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[rgba(239,68,68,0.2)] bg-[rgba(239,68,68,0.05)] text-red-400 text-sm mb-3"
                >
                    <Swords size={14} />
                    Live Parallel Debate — {isDebating ? `Round ${currentRound}/${totalRounds}` : `${totalRounds} Rounds Complete`}
                </motion.div>
                <h2 className="text-3xl font-bold text-white mb-2">
                    🔥 Chain-of-Thought{" "}
                    <span className="bg-gradient-to-r from-red-400 to-orange-400 bg-clip-text text-transparent">Boardroom</span>
                </h2>
                <p className="text-[#8a8f98] text-sm">
                    Four AI co-founders thinking, debating, and finding loopholes in parallel
                </p>
            </div>

            {/* Round progress bar */}
            <div className="mb-5 max-w-2xl mx-auto">
                <div className="flex items-center gap-1">
                    {Array.from({ length: totalRounds }, (_, i) => i + 1).map((round) => {
                        const cfg = ROUND_CONFIG[round] || ROUND_CONFIG[5];
                        const isComplete = round < currentRound || (!isDebating && round <= currentRound);
                        const isCurrent = round === currentRound && isDebating;
                        return (
                            <div key={round} className="flex-1 flex flex-col items-center gap-1">
                                <div
                                    className={`w-full h-1.5 rounded-full transition-all duration-500 ${isComplete
                                            ? "bg-gradient-to-r from-[#00ffc8] to-[#7c3aed]"
                                            : isCurrent
                                                ? "bg-[rgba(0,255,200,0.3)] animate-pulse"
                                                : "bg-[rgba(255,255,255,0.06)]"
                                        }`}
                                />
                                <span className={`text-[9px] ${isComplete || isCurrent ? "text-[#8a8f98]" : "text-[#3a3f4a]"}`}>
                                    {cfg.icon}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* 4-Column Agent Layout */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                {AGENTS.map((agent) => {
                    const agentMessages = messages.filter((m) => m.agentId === agent.id);
                    const isThinking = isDebating && !agentMessages.some((m) => m.round === currentRound);

                    return (
                        <AgentColumn
                            key={agent.id}
                            agentId={agent.id}
                            agentName={agent.name}
                            emoji={agent.emoji}
                            color={agent.color}
                            role={agent.role}
                            messages={agentMessages}
                            isThinking={isThinking}
                            currentRound={currentRound}
                        />
                    );
                })}
            </div>
        </motion.div>
    );
}

// ========== Individual Agent Column ==========
function AgentColumn({
    agentId,
    agentName,
    emoji,
    color,
    role,
    messages,
    isThinking,
    currentRound,
}: {
    agentId: string;
    agentName: string;
    emoji: string;
    color: string;
    role: string;
    messages: AgentMessageType[];
    isThinking: boolean;
    currentRound: number;
}) {
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: AGENTS.findIndex(a => a.id === agentId) * 0.1 }}
            className="flex flex-col rounded-2xl border overflow-hidden h-[520px]"
            style={{
                backgroundColor: `${color}04`,
                borderColor: `${color}18`,
            }}
        >
            {/* Column header */}
            <div
                className="px-3 py-3 border-b flex items-center gap-2 shrink-0"
                style={{
                    borderBottomColor: `${color}15`,
                    background: `linear-gradient(180deg, ${color}08, transparent)`,
                }}
            >
                <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-base shrink-0"
                    style={{
                        backgroundColor: `${color}15`,
                        boxShadow: `0 0 12px ${color}15`,
                    }}
                >
                    {emoji}
                </div>
                <div className="min-w-0">
                    <div className="text-xs font-bold truncate" style={{ color }}>
                        {agentName}
                    </div>
                    <div className="text-[9px] text-[#5a5f6a] truncate">{role}</div>
                </div>
                <div className="ml-auto">
                    <span
                        className="text-[9px] px-1.5 py-0.5 rounded-full font-mono"
                        style={{
                            backgroundColor: `${color}10`,
                            color: color,
                        }}
                    >
                        {messages.length} msgs
                    </span>
                </div>
            </div>

            {/* Messages scroll area */}
            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-3 space-y-2.5 custom-scrollbar"
            >
                <AnimatePresence mode="popLayout">
                    {messages.map((msg, i) => (
                        <ColumnMessage
                            key={`${msg.agentId}-${msg.round}-${i}`}
                            message={msg}
                            color={color}
                            index={i}
                        />
                    ))}
                </AnimatePresence>

                {/* Thinking indicator */}
                {isThinking && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex items-center gap-2 p-2.5 rounded-xl"
                        style={{ backgroundColor: `${color}06` }}
                    >
                        <div className="flex gap-1">
                            {[0, 1, 2].map((i) => (
                                <motion.div
                                    key={i}
                                    className="w-1.5 h-1.5 rounded-full"
                                    style={{ backgroundColor: color }}
                                    animate={{ scale: [1, 1.4, 1], opacity: [0.3, 1, 0.3] }}
                                    transition={{
                                        duration: 0.8,
                                        repeat: Infinity,
                                        delay: i * 0.15,
                                    }}
                                />
                            ))}
                        </div>
                        <span className="text-[10px]" style={{ color }}>
                            Thinking...
                        </span>
                    </motion.div>
                )}
            </div>
        </motion.div>
    );
}

// ========== Message within a column ==========
function ColumnMessage({
    message,
    color,
    index,
}: {
    message: AgentMessageType;
    color: string;
    index: number;
}) {
    const cfg = ROUND_CONFIG[message.round] || ROUND_CONFIG[5];

    // Parse structured content (detect headers like 🔍 **My Analysis:** etc.)
    const renderStructuredContent = (text: string) => {
        // Split by emoji headers
        const sections = text.split(/(?=(?:🔍|⚠️|💡|🔥|⚔️|✅|❌)\s?\*\*)/);

        return sections.map((section, i) => {
            const headerMatch = section.match(/^((?:🔍|⚠️|💡|🔥|⚔️|✅|❌)\s?\*\*[^*]+\*\*)/);
            if (headerMatch) {
                const header = headerMatch[1]
                    .replace(/\*\*/g, "")
                    .trim();
                const body = section.slice(headerMatch[0].length).trim();
                return (
                    <div key={i} className="mb-2">
                        <div
                            className="text-[10px] font-bold uppercase tracking-wider mb-0.5"
                            style={{ color }}
                        >
                            {header}
                        </div>
                        <div className="text-[11px] text-[#b0b5be] leading-relaxed">
                            {renderInlineFormatting(body)}
                        </div>
                    </div>
                );
            }
            return (
                <div key={i} className="text-[11px] text-[#b0b5be] leading-relaxed mb-1.5">
                    {renderInlineFormatting(section.trim())}
                </div>
            );
        });
    };

    // Handle **bold** and basic formatting
    const renderInlineFormatting = (text: string) => {
        const parts = text.split(/(\*\*[^*]+\*\*)/g);
        return parts.map((part, i) => {
            if (part.startsWith("**") && part.endsWith("**")) {
                return (
                    <strong key={i} className="text-white font-semibold">
                        {part.slice(2, -2)}
                    </strong>
                );
            }
            return <span key={i}>{part}</span>;
        });
    };

    // Detect disagreements
    const hasDisagreement =
        message.content.toLowerCase().includes("i disagree") ||
        message.content.toLowerCase().includes("that's wrong") ||
        message.content.toLowerCase().includes("flawed");

    return (
        <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
        >
            <div
                className="rounded-xl p-2.5 border text-xs transition-all"
                style={{
                    backgroundColor: `${color}04`,
                    borderColor: hasDisagreement ? "rgba(239,68,68,0.25)" : `${color}10`,
                }}
            >
                {/* Round badge */}
                <div className="flex items-center justify-between mb-1.5">
                    <span
                        className="inline-flex items-center gap-1 text-[9px] font-semibold px-1.5 py-0.5 rounded-full"
                        style={{
                            backgroundColor: `${cfg.color}12`,
                            color: cfg.color,
                        }}
                    >
                        {cfg.icon}
                        R{message.round}
                    </span>
                    {hasDisagreement && (
                        <span className="text-[8px] text-red-400 font-bold uppercase tracking-widest">
                            ⚡ CONFLICT
                        </span>
                    )}
                </div>

                {/* Content */}
                <div className="space-y-1">
                    {renderStructuredContent(message.content)}
                </div>
            </div>
        </motion.div>
    );
}
