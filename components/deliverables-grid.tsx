"use client";

// ============================================================
// PhantomForge v2 — Deliverables Dashboard
// Bento grid layout for all generated outputs
// ============================================================

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
    Palette,
    TrendingUp,
    Calendar,
    Flame,
    Code,
    Copy,
    Check,
    ChevronDown,
    ChevronUp,
} from "lucide-react";
import { Deliverables } from "@/lib/types";

interface DeliverablesGridProps {
    deliverables: Deliverables;
}

export default function DeliverablesGrid({
    deliverables,
}: DeliverablesGridProps) {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="w-full max-w-5xl mx-auto"
        >
            <div className="text-center mb-8">
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[rgba(0,255,200,0.2)] bg-[rgba(0,255,200,0.05)] text-[#00ffc8] text-sm mb-3"
                >
                    <Flame size={14} />
                    Deliverables Ready
                </motion.div>
                <h2 className="text-3xl font-bold text-white mb-2">
                    Your Launch Kit Is{" "}
                    <span className="bg-gradient-to-r from-[#00ffc8] to-[#7c3aed] bg-clip-text text-transparent">
                        Ready
                    </span>
                </h2>
                <p className="text-[#8a8f98] text-sm">
                    Everything your startup needs, generated from the boardroom debate
                </p>
            </div>

            {/* Bento grid */}
            <div className="grid md:grid-cols-2 gap-4">
                {/* Branding Kit — full width */}
                <div className="md:col-span-2">
                    <BrandingCard branding={deliverables.brandingKit} />
                </div>

                {/* Financial Model */}
                <FinancialCard financial={deliverables.financialModel} />

                {/* Competitor Roast */}
                <RoastCard roast={deliverables.competitorRoast} />

                {/* Marketing Calendar — full width */}
                <div className="md:col-span-2">
                    <MarketingCard plan={deliverables.marketingPlan} />
                </div>

                {/* Landing Page — full width */}
                <div className="md:col-span-2">
                    <LandingPageCard html={deliverables.landingPageHtml} />
                </div>
            </div>
        </motion.div>
    );
}

// ========== Branding Kit Card ==========
function BrandingCard({ branding }: { branding: Deliverables["brandingKit"] }) {
    return (
        <CardWrapper
            icon={<Palette size={16} />}
            title="Branding Kit"
            color="#00ffc8"
            delay={0}
        >
            <div className="grid md:grid-cols-3 gap-4">
                <div>
                    <h4 className="text-xs uppercase tracking-wider text-[#00ffc8] font-semibold mb-1.5">
                        Positioning
                    </h4>
                    <p className="text-sm text-[#c0c5ce] leading-relaxed">
                        {branding.positioning}
                    </p>
                </div>
                <div>
                    <h4 className="text-xs uppercase tracking-wider text-[#00ffc8] font-semibold mb-1.5">
                        Tone
                    </h4>
                    <p className="text-sm text-[#c0c5ce] leading-relaxed">
                        {branding.tone}
                    </p>
                </div>
                <div>
                    <h4 className="text-xs uppercase tracking-wider text-[#00ffc8] font-semibold mb-1.5">
                        Name Ideas
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                        {branding.namingIdeas?.map((name, i) => (
                            <span
                                key={i}
                                className="px-2.5 py-1 text-xs rounded-full bg-[rgba(0,255,200,0.08)] border border-[rgba(0,255,200,0.2)] text-[#00ffc8]"
                            >
                                {name}
                            </span>
                        ))}
                    </div>
                </div>
            </div>
            {/* Color palette */}
            {branding.colorPalette && branding.colorPalette.length > 0 && (
                <div className="mt-4 pt-4 border-t border-[rgba(255,255,255,0.05)]">
                    <h4 className="text-xs uppercase tracking-wider text-[#00ffc8] font-semibold mb-2">
                        Color Palette
                    </h4>
                    <div className="flex gap-2">
                        {branding.colorPalette.map((color, i) => (
                            <div key={i} className="text-center">
                                <div
                                    className="w-12 h-12 rounded-lg border border-[rgba(255,255,255,0.1)] shadow-lg"
                                    style={{ backgroundColor: color }}
                                />
                                <span className="text-[10px] text-[#8a8f98] mt-1 block font-mono">
                                    {color}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
            {branding.summary && (
                <div className="mt-3 p-3 rounded-lg bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.05)]">
                    <p className="text-xs text-[#8a8f98] leading-relaxed">
                        {branding.summary}
                    </p>
                </div>
            )}
        </CardWrapper>
    );
}

// ========== Financial Model Card ==========
function FinancialCard({
    financial,
}: {
    financial: Deliverables["financialModel"];
}) {
    return (
        <CardWrapper
            icon={<TrendingUp size={16} />}
            title="Financial Model"
            color="#fbbf24"
            delay={0.1}
        >
            <div className="space-y-3">
                {/* Key metrics row */}
                <div className="grid grid-cols-3 gap-2">
                    <MetricBox
                        label="Optimal Units"
                        value={financial.optimalUnits?.toString() || "—"}
                        color="#fbbf24"
                    />
                    <MetricBox
                        label="Revenue"
                        value={
                            financial.projectedRevenue
                                ? `₹${financial.projectedRevenue.toLocaleString()}`
                                : "—"
                        }
                        color="#00ffc8"
                    />
                    <MetricBox
                        label="Profit"
                        value={
                            financial.projectedProfit
                                ? `₹${financial.projectedProfit.toLocaleString()}`
                                : "—"
                        }
                        color="#7c3aed"
                    />
                </div>

                <div className="space-y-2.5">
                    <FinanceRow label="Cost Assumptions" value={financial.costAssumptions} />
                    <FinanceRow label="Pricing Strategy" value={financial.pricingStrategy} />
                    <FinanceRow label="Break-Even" value={financial.breakEven} />
                    <FinanceRow label="Profit Projection" value={financial.profitProjection} />
                </div>
            </div>
        </CardWrapper>
    );
}

function MetricBox({
    label,
    value,
    color,
}: {
    label: string;
    value: string;
    color: string;
}) {
    return (
        <div
            className="rounded-lg p-2.5 border text-center"
            style={{
                backgroundColor: `${color}08`,
                borderColor: `${color}20`,
            }}
        >
            <div
                className="text-lg font-bold font-mono"
                style={{ color }}
            >
                {value}
            </div>
            <div className="text-[10px] text-[#8a8f98] uppercase tracking-wider">
                {label}
            </div>
        </div>
    );
}

function FinanceRow({ label, value }: { label: string; value: string }) {
    return (
        <div>
            <span className="text-[10px] uppercase tracking-wider text-[#fbbf24] font-semibold">
                {label}
            </span>
            <p className="text-xs text-[#c0c5ce] mt-0.5 leading-relaxed">{value}</p>
        </div>
    );
}

// ========== Competitor Roast Card ==========
function RoastCard({ roast }: { roast: string }) {
    return (
        <CardWrapper
            icon={<Flame size={16} />}
            title="Competitor Roast"
            color="#ef4444"
            delay={0.2}
        >
            <div className="p-3 rounded-lg bg-[rgba(239,68,68,0.04)] border border-[rgba(239,68,68,0.12)]">
                <p className="text-sm text-[#c0c5ce] leading-relaxed whitespace-pre-line">
                    {roast}
                </p>
            </div>
        </CardWrapper>
    );
}

// ========== Marketing Calendar Card ==========
function MarketingCard({ plan }: { plan: Deliverables["marketingPlan"] }) {
    return (
        <CardWrapper
            icon={<Calendar size={16} />}
            title="7-Day Marketing Plan"
            color="#f472b6"
            delay={0.3}
        >
            {plan.channelStrategy && (
                <p className="text-sm text-[#c0c5ce] mb-3">{plan.channelStrategy}</p>
            )}
            <div className="overflow-x-auto">
                <table className="w-full text-xs">
                    <thead>
                        <tr className="text-left border-b border-[rgba(255,255,255,0.06)]">
                            <th className="py-2 pr-3 text-[#f472b6] font-semibold">Day</th>
                            <th className="py-2 pr-3 text-[#f472b6] font-semibold">
                                Action
                            </th>
                            <th className="py-2 pr-3 text-[#f472b6] font-semibold">
                                Channel
                            </th>
                            <th className="py-2 text-[#f472b6] font-semibold">Goal</th>
                        </tr>
                    </thead>
                    <tbody>
                        {plan.days?.map((day, i) => (
                            <tr
                                key={i}
                                className="border-b border-[rgba(255,255,255,0.03)]"
                            >
                                <td className="py-2 pr-3">
                                    <span className="inline-flex w-6 h-6 items-center justify-center rounded-full bg-[rgba(244,114,182,0.1)] text-[#f472b6] font-bold text-[10px]">
                                        {day.day}
                                    </span>
                                </td>
                                <td className="py-2 pr-3 text-[#c0c5ce]">{day.action}</td>
                                <td className="py-2 pr-3">
                                    <span className="px-2 py-0.5 rounded-full bg-[rgba(244,114,182,0.08)] border border-[rgba(244,114,182,0.15)] text-[#f472b6] text-[10px]">
                                        {day.channel}
                                    </span>
                                </td>
                                <td className="py-2 text-[#8a8f98]">{day.goal}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </CardWrapper>
    );
}

// ========== Landing Page Code Card ==========
function LandingPageCard({ html }: { html: string }) {
    const [copied, setCopied] = useState(false);
    const [expanded, setExpanded] = useState(false);

    const handleCopy = async () => {
        await navigator.clipboard.writeText(html);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <CardWrapper
            icon={<Code size={16} />}
            title="Landing Page Code"
            color="#7c3aed"
            delay={0.4}
        >
            <div className="relative">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] text-[#8a8f98] uppercase tracking-wider">
                        HTML + Tailwind — Ready to deploy
                    </span>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setExpanded(!expanded)}
                            className="flex items-center gap-1 text-[10px] text-[#7c3aed] hover:text-[#9d6eff] transition-colors"
                        >
                            {expanded ? (
                                <>
                                    <ChevronUp size={12} /> Collapse
                                </>
                            ) : (
                                <>
                                    <ChevronDown size={12} /> Expand
                                </>
                            )}
                        </button>
                        <button
                            onClick={handleCopy}
                            className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-[rgba(124,58,237,0.1)] border border-[rgba(124,58,237,0.2)] text-[#7c3aed] hover:bg-[rgba(124,58,237,0.2)] transition-colors text-[10px]"
                        >
                            {copied ? (
                                <>
                                    <Check size={12} /> Copied!
                                </>
                            ) : (
                                <>
                                    <Copy size={12} /> Copy Code
                                </>
                            )}
                        </button>
                    </div>
                </div>
                <pre
                    className={`text-xs text-[#c0c5ce] bg-[rgba(0,0,0,0.3)] rounded-lg p-4 overflow-x-auto font-mono border border-[rgba(255,255,255,0.05)] transition-all ${expanded ? "max-h-none" : "max-h-48"
                        } overflow-y-auto custom-scrollbar`}
                >
                    <code>{html}</code>
                </pre>
            </div>
        </CardWrapper>
    );
}

// ========== Reusable Card Wrapper ==========
function CardWrapper({
    icon,
    title,
    color,
    delay,
    children,
}: {
    icon: React.ReactNode;
    title: string;
    color: string;
    delay: number;
    children: React.ReactNode;
}) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay }}
            className="glass-card p-5 hover:translate-y-[-2px] transition-transform"
            style={{ borderColor: `${color}15` }}
        >
            <div className="flex items-center gap-2 mb-3">
                <span style={{ color }}>{icon}</span>
                <h3 className="text-sm font-semibold text-white">{title}</h3>
            </div>
            {children}
        </motion.div>
    );
}
