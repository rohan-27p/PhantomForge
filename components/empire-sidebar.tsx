"use client";

// ============================================================
// PhantomForge v2 — Empire Builder Sidebar
// XP, levels, session history, and sassy personality
// ============================================================

import React from "react";
import { motion } from "framer-motion";
import {
    Crown,
    Zap,
    TreePine,
    Clock,
    MessageCircle,
    X,
} from "lucide-react";
import { SessionState } from "@/lib/types";
import { getLevel, getNextLevel, getXpProgress } from "@/lib/utils";

interface EmpireSidebarProps {
    session: SessionState;
    isOpen: boolean;
    onClose: () => void;
    ghostingMessage: string | null;
}

export default function EmpireSidebar({
    session,
    isOpen,
    onClose,
    ghostingMessage,
}: EmpireSidebarProps) {
    const level = getLevel(session.xp);
    const nextLevel = getNextLevel(session.xp);
    const progress = getXpProgress(session.xp);

    const treeStages = [
        { xp: 0, tree: "🌱", label: "Sprouting" },
        { xp: 100, tree: "🌿", label: "Growing" },
        { xp: 300, tree: "🌳", label: "Thriving" },
        { xp: 600, tree: "🌲", label: "Towering" },
        { xp: 1000, tree: "🏔️", label: "Empire" },
    ];

    const currentTree =
        treeStages.filter((t) => session.xp >= t.xp).pop() || treeStages[0];

    return (
        <>
            {/* Backdrop */}
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
                    onClick={onClose}
                />
            )}

            {/* Sidebar */}
            <motion.aside
                initial={{ x: 300 }}
                animate={{ x: isOpen ? 0 : 300 }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                className="fixed top-0 right-0 h-full w-[300px] bg-[#0d0d14] border-l border-[rgba(255,255,255,0.06)] z-50 overflow-y-auto custom-scrollbar"
            >
                <div className="p-5 space-y-5">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Crown size={18} className="text-[#fbbf24]" />
                            <h3 className="text-lg font-bold text-white">Empire Builder</h3>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-1.5 rounded-lg hover:bg-[rgba(255,255,255,0.05)] text-[#8a8f98] transition-colors"
                        >
                            <X size={18} />
                        </button>
                    </div>

                    {/* Level badge */}
                    <div className="text-center p-4 rounded-xl bg-gradient-to-b from-[rgba(251,191,36,0.08)] to-[rgba(124,58,237,0.05)] border border-[rgba(251,191,36,0.15)]">
                        <div className="text-4xl mb-2">{level.emoji}</div>
                        <div className="text-lg font-bold text-white">{level.name}</div>
                        <div className="text-xs text-[#8a8f98] mt-0.5">
                            Level {Math.floor(session.xp / 100) + 1}
                        </div>
                    </div>

                    {/* XP Progress */}
                    <div>
                        <div className="flex items-center justify-between mb-1.5">
                            <div className="flex items-center gap-1.5">
                                <Zap size={14} className="text-[#00ffc8]" />
                                <span className="text-xs font-semibold text-[#c0c5ce]">
                                    XP Progress
                                </span>
                            </div>
                            <span className="text-xs font-mono text-[#00ffc8]">
                                {session.xp} XP
                            </span>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-[rgba(255,255,255,0.05)] overflow-hidden">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${progress}%` }}
                                transition={{ duration: 1, delay: 0.3 }}
                                className="h-full rounded-full bg-gradient-to-r from-[#00ffc8] to-[#7c3aed]"
                            />
                        </div>
                        {nextLevel && (
                            <p className="text-[10px] text-[#5a5f6a] mt-1">
                                {nextLevel.threshold - session.xp} XP to {nextLevel.name}
                            </p>
                        )}
                    </div>

                    {/* Growth Tree */}
                    <div className="rounded-xl border border-[rgba(255,255,255,0.06)] bg-[rgba(255,255,255,0.02)] p-4">
                        <div className="flex items-center gap-1.5 mb-3">
                            <TreePine size={14} className="text-[#00ffc8]" />
                            <span className="text-xs font-semibold text-[#c0c5ce]">
                                Growth Tree
                            </span>
                        </div>
                        <div className="text-center py-3">
                            <div className="text-5xl mb-2">{currentTree.tree}</div>
                            <div className="text-sm text-white font-semibold">
                                {currentTree.label}
                            </div>
                        </div>
                        {/* Tree progress dots */}
                        <div className="flex justify-center gap-2 mt-2">
                            {treeStages.map((stage, i) => (
                                <div
                                    key={i}
                                    className={`w-2 h-2 rounded-full transition-colors ${session.xp >= stage.xp
                                            ? "bg-[#00ffc8]"
                                            : "bg-[rgba(255,255,255,0.08)]"
                                        }`}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Session stats */}
                    <div className="rounded-xl border border-[rgba(255,255,255,0.06)] bg-[rgba(255,255,255,0.02)] p-4">
                        <div className="flex items-center gap-1.5 mb-2">
                            <Clock size={14} className="text-[#7c3aed]" />
                            <span className="text-xs font-semibold text-[#c0c5ce]">
                                Stats
                            </span>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                            <div className="text-center p-2 rounded-lg bg-[rgba(124,58,237,0.05)]">
                                <div className="text-lg font-bold text-white font-mono">
                                    {session.sessionsCompleted}
                                </div>
                                <div className="text-[10px] text-[#8a8f98]">Sessions</div>
                            </div>
                            <div className="text-center p-2 rounded-lg bg-[rgba(0,255,200,0.05)]">
                                <div className="text-lg font-bold text-white font-mono">
                                    {session.sessionsCompleted * 5}
                                </div>
                                <div className="text-[10px] text-[#8a8f98]">
                                    Deliverables
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Ghosting / sassy message */}
                    {ghostingMessage && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="rounded-xl border border-[rgba(239,68,68,0.2)] bg-[rgba(239,68,68,0.05)] p-4"
                        >
                            <div className="flex items-center gap-1.5 mb-2">
                                <MessageCircle size={14} className="text-red-400" />
                                <span className="text-xs font-semibold text-red-400">
                                    Phantom Says
                                </span>
                            </div>
                            <p className="text-xs text-[#c0c5ce] leading-relaxed">
                                {ghostingMessage}
                            </p>
                        </motion.div>
                    )}

                    {/* Features list */}
                    <div className="space-y-2 pt-2 border-t border-[rgba(255,255,255,0.05)]">
                        <h4 className="text-[10px] uppercase tracking-wider text-[#5a5f6a] font-semibold">
                            Why PhantomForge Wins
                        </h4>
                        {[
                            { icon: "⚡", text: "Multi-agent debate (not yes-man)" },
                            { icon: "👁️", text: "Vision analysis with color psychology" },
                            { icon: "📊", text: "Real PuLP optimization (not LLM guess)" },
                            { icon: "🔥", text: "Competitor roast with live data" },
                            { icon: "🎯", text: "Copy-paste landing page code" },
                            { icon: "💀", text: "Sassy ghosting messages" },
                        ].map((feature, i) => (
                            <div
                                key={i}
                                className="flex items-center gap-2 text-xs text-[#8a8f98]"
                            >
                                <span>{feature.icon}</span>
                                {feature.text}
                            </div>
                        ))}
                    </div>

                    {/* Footer */}
                    <div className="text-center pt-3 border-t border-[rgba(255,255,255,0.05)]">
                        <p className="text-[10px] text-[#3a3f4a]">
                            Built for SpeedRun 2026 🔥
                        </p>
                    </div>
                </div>
            </motion.aside>
        </>
    );
}
