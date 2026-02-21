"use client";

// ============================================================
// PhantomForge v2 — Vision Analysis Panel
// Displays product image analysis with styled badges
// ============================================================

import React from "react";
import { motion } from "framer-motion";
import { Eye, Palette, Box, Gem, ThumbsUp, ThumbsDown } from "lucide-react";
import { VisionAnalysis } from "@/lib/types";

interface VisionPanelProps {
    imagePreview: string;
    analysis: VisionAnalysis | null;
    isAnalyzing: boolean;
}

export default function VisionPanel({
    imagePreview,
    analysis,
    isAnalyzing,
}: VisionPanelProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-4xl mx-auto mb-6"
        >
            <div className="glass-card p-5 md:p-6">
                <div className="flex items-center gap-2 mb-4">
                    <Eye size={18} className="text-[#7c3aed]" />
                    <h3 className="text-lg font-semibold text-white">
                        Vision Analysis
                    </h3>
                    {isAnalyzing && (
                        <span className="text-xs text-[#7c3aed] animate-pulse ml-2">
                            Analyzing...
                        </span>
                    )}
                </div>

                <div className="grid md:grid-cols-[240px_1fr] gap-5">
                    {/* Product image */}
                    <div className="rounded-xl overflow-hidden border border-[rgba(124,58,237,0.2)] aspect-square">
                        <img
                            src={imagePreview}
                            alt="Product"
                            className="w-full h-full object-cover"
                        />
                    </div>

                    {/* Analysis results */}
                    {analysis ? (
                        <div className="space-y-3">
                            {/* Key insight badges */}
                            <div className="grid grid-cols-2 gap-2.5">
                                <InsightBadge
                                    icon={<Box size={14} />}
                                    label="Shape Language"
                                    value={analysis.shapeLanguage}
                                    color="#00ffc8"
                                />
                                <InsightBadge
                                    icon={<Palette size={14} />}
                                    label="Color Psychology"
                                    value={analysis.colorPsychology}
                                    color="#f472b6"
                                />
                                <InsightBadge
                                    icon={<Gem size={14} />}
                                    label="Material Feel"
                                    value={analysis.materialFeel}
                                    color="#fbbf24"
                                />
                                <InsightBadge
                                    icon={<Eye size={14} />}
                                    label="Premium Vibe"
                                    value={analysis.premiumVibe}
                                    color="#7c3aed"
                                />
                            </div>

                            {/* Strengths & Weaknesses */}
                            <div className="grid grid-cols-2 gap-3 mt-3">
                                <div className="rounded-xl border border-[rgba(0,255,200,0.15)] bg-[rgba(0,255,200,0.03)] p-3">
                                    <div className="flex items-center gap-1.5 mb-2">
                                        <ThumbsUp size={12} className="text-[#00ffc8]" />
                                        <span className="text-xs font-semibold text-[#00ffc8]">
                                            Strengths
                                        </span>
                                    </div>
                                    <ul className="space-y-1">
                                        {analysis.strengths.map((s, i) => (
                                            <li
                                                key={i}
                                                className="text-xs text-[#c0c5ce] flex items-start gap-1.5"
                                            >
                                                <span className="text-[#00ffc8] mt-0.5">•</span>
                                                {s}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                                <div className="rounded-xl border border-[rgba(239,68,68,0.15)] bg-[rgba(239,68,68,0.03)] p-3">
                                    <div className="flex items-center gap-1.5 mb-2">
                                        <ThumbsDown size={12} className="text-red-400" />
                                        <span className="text-xs font-semibold text-red-400">
                                            Weaknesses
                                        </span>
                                    </div>
                                    <ul className="space-y-1">
                                        {analysis.weaknesses.map((w, i) => (
                                            <li
                                                key={i}
                                                className="text-xs text-[#c0c5ce] flex items-start gap-1.5"
                                            >
                                                <span className="text-red-400 mt-0.5">•</span>
                                                {w}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>

                            {/* Raw analysis */}
                            <div className="mt-2 p-3 rounded-lg bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.05)]">
                                <p className="text-xs text-[#8a8f98] leading-relaxed">
                                    {analysis.rawAnalysis}
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="flex items-center justify-center">
                            <div className="text-center">
                                <motion.div
                                    animate={{ rotate: 360 }}
                                    transition={{
                                        duration: 2,
                                        repeat: Infinity,
                                        ease: "linear",
                                    }}
                                    className="w-10 h-10 border-2 border-[#7c3aed] border-t-transparent rounded-full mx-auto mb-3"
                                />
                                <p className="text-sm text-[#8a8f98]">
                                    Analyzing visual identity...
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </motion.div>
    );
}

function InsightBadge({
    icon,
    label,
    value,
    color,
}: {
    icon: React.ReactNode;
    label: string;
    value: string;
    color: string;
}) {
    return (
        <div
            className="rounded-lg border p-2.5"
            style={{
                backgroundColor: `${color}08`,
                borderColor: `${color}20`,
            }}
        >
            <div className="flex items-center gap-1.5 mb-1">
                <span style={{ color }}>{icon}</span>
                <span
                    className="text-[10px] font-semibold uppercase tracking-wider"
                    style={{ color }}
                >
                    {label}
                </span>
            </div>
            <p className="text-xs text-[#c0c5ce] leading-snug line-clamp-2">
                {value}
            </p>
        </div>
    );
}
