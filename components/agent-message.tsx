"use client";

// ============================================================
// PhantomForge v2 — Agent Message Bubble
// Individual chat bubble for each agent in the debate
// ============================================================

import React from "react";
import { motion } from "framer-motion";
import { AgentMessage as AgentMessageType } from "@/lib/types";

interface AgentMessageProps {
    message: AgentMessageType;
    index: number;
}

export default function AgentMessage({ message, index }: AgentMessageProps) {
    // Detect disagreement phrases for highlight
    const hasDisagreement =
        message.content.toLowerCase().includes("i disagree") ||
        message.content.toLowerCase().includes("that's wrong") ||
        message.content.toLowerCase().includes("flawed");

    // Highlight disagreement text
    const renderContent = () => {
        const text = message.content;
        // Find and highlight "I disagree with..." patterns
        const disagreeRegex =
            /(I disagree with [^.!?]+[.!?]?)/gi;
        const parts = text.split(disagreeRegex);

        return parts.map((part, i) => {
            if (disagreeRegex.test(part)) {
                return (
                    <span
                        key={i}
                        className="inline-block mt-2 px-2 py-1 rounded-md text-red-300 bg-[rgba(239,68,68,0.12)] border border-[rgba(239,68,68,0.2)] text-sm"
                    >
                        ⚡ {part}
                    </span>
                );
            }
            return <span key={i}>{part}</span>;
        });
    };

    return (
        <motion.div
            initial={{ opacity: 0, x: -20, y: 10 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            transition={{
                duration: 0.4,
                delay: index * 0.08,
                ease: "easeOut",
            }}
            className="group"
        >
            <div
                className="relative rounded-2xl p-4 md:p-5 border transition-all hover:translate-y-[-1px]"
                style={{
                    backgroundColor: `${message.color}08`,
                    borderColor: `${message.color}25`,
                }}
            >
                {/* Agent header */}
                <div className="flex items-center gap-2.5 mb-2.5">
                    <div
                        className="w-9 h-9 rounded-full flex items-center justify-center text-lg shrink-0"
                        style={{
                            backgroundColor: `${message.color}18`,
                            boxShadow: `0 0 12px ${message.color}20`,
                        }}
                    >
                        {message.emoji}
                    </div>
                    <div>
                        <span
                            className="font-semibold text-sm"
                            style={{ color: message.color }}
                        >
                            {message.agentName}
                        </span>
                        <span className="text-[#5a5f6a] text-xs ml-2">
                            Round {message.round}
                        </span>
                    </div>
                    {hasDisagreement && (
                        <span className="ml-auto text-[10px] uppercase tracking-wider font-semibold text-red-400 bg-[rgba(239,68,68,0.1)] px-2 py-0.5 rounded-full">
                            Conflict
                        </span>
                    )}
                </div>

                {/* Message body */}
                <div className="text-[#c0c5ce] text-sm leading-relaxed pl-[46px]">
                    {renderContent()}
                </div>

                {/* Glow line at bottom */}
                <div
                    className="absolute bottom-0 left-4 right-4 h-px opacity-20"
                    style={{
                        background: `linear-gradient(to right, transparent, ${message.color}, transparent)`,
                    }}
                />
            </div>
        </motion.div>
    );
}
