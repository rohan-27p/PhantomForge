"use client";

// ============================================================
// PhantomForge v2 — Onboarding Panel
// Handles product photo upload, text input, and launch CTA
// ============================================================

import React, { useCallback, useState } from "react";
import { motion } from "framer-motion";
import { Upload, Sparkles, ImageIcon, X } from "lucide-react";

interface OnboardingPanelProps {
    onLaunch: (brief: string, imageBase64: string | null) => void;
    isLoading: boolean;
}

const TEMPLATE = `Product/Idea: Smart water bottle that glows when dehydrated
Target audience: Office workers 25-35 in metro cities
Price point: ₹1499
Budget: ₹50,000
Current stage: Just idea + 3D model
Biggest pain: No time for marketing or landing page
Personal style: Cyber-mint + matte black, hate cute/pink`;

export default function OnboardingPanel({
    onLaunch,
    isLoading,
}: OnboardingPanelProps) {
    const [brief, setBrief] = useState(TEMPLATE);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [imageBase64, setImageBase64] = useState<string | null>(null);
    const [isDragOver, setIsDragOver] = useState(false);

    const handleImage = useCallback((file: File) => {
        if (!file.type.startsWith("image/")) return;
        const reader = new FileReader();
        reader.onload = (e) => {
            const result = e.target?.result as string;
            setImagePreview(result);
            // Extract base64 data (remove data:image/...;base64, prefix)
            setImageBase64(result.split(",")[1]);
        };
        reader.readAsDataURL(file);
    }, []);

    const handleDrop = useCallback(
        (e: React.DragEvent) => {
            e.preventDefault();
            setIsDragOver(false);
            const file = e.dataTransfer.files[0];
            if (file) handleImage(file);
        },
        [handleImage]
    );

    const handleFileInput = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const file = e.target.files?.[0];
            if (file) handleImage(file);
        },
        [handleImage]
    );

    const removeImage = useCallback(() => {
        setImagePreview(null);
        setImageBase64(null);
    }, []);

    return (
        <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="w-full max-w-4xl mx-auto"
        >
            {/* Header */}
            <div className="text-center mb-8">
                <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.2, duration: 0.5 }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[rgba(0,255,200,0.2)] bg-[rgba(0,255,200,0.05)] text-[#00ffc8] text-sm mb-4"
                >
                    <Sparkles size={14} />
                    AI Co-Founder That Actually Disagrees With You
                </motion.div>
                <h1 className="text-4xl md:text-5xl font-bold text-white mb-3 tracking-tight">
                    Welcome to the{" "}
                    <span className="bg-gradient-to-r from-[#00ffc8] to-[#7c3aed] bg-clip-text text-transparent">
                        Boardroom
                    </span>
                </h1>
                <p className="text-[#8a8f98] text-lg max-w-xl mx-auto">
                    Drop your idea below. Four phantom co-founders will debate, fight,
                    and build your entire launch plan.
                </p>
            </div>

            {/* Main card */}
            <div className="glass-card p-6 md:p-8">
                <div className="grid md:grid-cols-[1fr_280px] gap-6">
                    {/* Text input */}
                    <div className="space-y-3">
                        <label className="text-sm font-medium text-[#c0c5ce] flex items-center gap-2">
                            <Sparkles size={14} className="text-[#00ffc8]" />
                            Founder Brief
                        </label>
                        <textarea
                            value={brief}
                            onChange={(e) => setBrief(e.target.value)}
                            rows={10}
                            className="w-full bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.08)] rounded-xl px-4 py-3 text-white text-sm font-mono resize-none focus:outline-none focus:border-[rgba(0,255,200,0.4)] focus:ring-1 focus:ring-[rgba(0,255,200,0.2)] transition-all placeholder:text-[#3a3f4a]"
                            placeholder="Describe your product idea..."
                        />
                    </div>

                    {/* Image upload */}
                    <div className="space-y-3">
                        <label className="text-sm font-medium text-[#c0c5ce] flex items-center gap-2">
                            <ImageIcon size={14} className="text-[#7c3aed]" />
                            Product Photo{" "}
                            <span className="text-[#5a5f6a] text-xs">(optional)</span>
                        </label>

                        {imagePreview ? (
                            <div className="relative group">
                                <div className="rounded-xl overflow-hidden border border-[rgba(124,58,237,0.3)] aspect-square">
                                    <img
                                        src={imagePreview}
                                        alt="Product"
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                                <button
                                    onClick={removeImage}
                                    className="absolute top-2 right-2 p-1.5 rounded-full bg-[rgba(0,0,0,0.7)] border border-[rgba(255,255,255,0.1)] text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500/50"
                                >
                                    <X size={14} />
                                </button>
                            </div>
                        ) : (
                            <div
                                onDrop={handleDrop}
                                onDragOver={(e) => {
                                    e.preventDefault();
                                    setIsDragOver(true);
                                }}
                                onDragLeave={() => setIsDragOver(false)}
                                className={`relative border-2 border-dashed rounded-xl aspect-square flex flex-col items-center justify-center gap-3 cursor-pointer transition-all ${isDragOver
                                        ? "border-[#7c3aed] bg-[rgba(124,58,237,0.1)]"
                                        : "border-[rgba(255,255,255,0.08)] hover:border-[rgba(124,58,237,0.3)] bg-[rgba(255,255,255,0.02)]"
                                    }`}
                            >
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleFileInput}
                                    className="absolute inset-0 opacity-0 cursor-pointer"
                                />
                                <Upload
                                    size={28}
                                    className={
                                        isDragOver ? "text-[#7c3aed]" : "text-[#5a5f6a]"
                                    }
                                />
                                <div className="text-center">
                                    <p className="text-xs text-[#8a8f98]">
                                        Drag & drop or click
                                    </p>
                                    <p className="text-[10px] text-[#5a5f6a] mt-1">
                                        JPG, PNG up to 5MB
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Launch button */}
                <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => onLaunch(brief, imageBase64)}
                    disabled={isLoading || !brief.trim()}
                    className="w-full mt-6 py-4 rounded-xl font-bold text-lg text-black bg-gradient-to-r from-[#00ffc8] to-[#7c3aed] hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-all relative overflow-hidden group"
                >
                    <span className="relative z-10 flex items-center justify-center gap-2">
                        {isLoading ? (
                            <>
                                <motion.div
                                    animate={{ rotate: 360 }}
                                    transition={{
                                        duration: 1,
                                        repeat: Infinity,
                                        ease: "linear",
                                    }}
                                >
                                    <Sparkles size={20} />
                                </motion.div>
                                Phantoms are analyzing...
                            </>
                        ) : (
                            <>
                                🚀 SEND TO BOARDROOM
                            </>
                        )}
                    </span>
                    {/* Animated gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-r from-[#7c3aed] to-[#00ffc8] opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                </motion.button>
            </div>
        </motion.div>
    );
}
