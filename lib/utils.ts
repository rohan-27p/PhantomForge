// ============================================================
// PhantomForge v2 — Utility Functions
// ============================================================

import { SessionState, FounderBrief } from "./types";

const STORAGE_KEY = "phantomforge_session";

const LEVELS = [
    { threshold: 0, name: "Idea Stage", emoji: "💡" },
    { threshold: 100, name: "Seed Round", emoji: "🌱" },
    { threshold: 300, name: "Series A", emoji: "🚀" },
    { threshold: 600, name: "Series B", emoji: "⚡" },
    { threshold: 1000, name: "Unicorn", emoji: "🦄" },
    { threshold: 2000, name: "Decacorn", emoji: "👑" },
];

export function getLevel(xp: number): { name: string; emoji: string } {
    let current = LEVELS[0];
    for (const level of LEVELS) {
        if (xp >= level.threshold) current = level;
    }
    return current;
}

export function getNextLevel(xp: number): {
    name: string;
    threshold: number;
} | null {
    for (const level of LEVELS) {
        if (xp < level.threshold) return level;
    }
    return null;
}

export function getXpProgress(xp: number): number {
    const current = LEVELS.filter((l) => xp >= l.threshold).pop()!;
    const next = LEVELS.find((l) => l.threshold > current.threshold);
    if (!next) return 100;
    const range = next.threshold - current.threshold;
    const progress = xp - current.threshold;
    return Math.min(100, Math.round((progress / range) * 100));
}

export function loadSession(): SessionState {
    if (typeof window === "undefined") {
        return {
            xp: 0,
            level: "Idea Stage",
            sessionsCompleted: 0,
            lastVisit: null,
            personality: [],
        };
    }
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) return JSON.parse(stored);
    } catch { }
    return {
        xp: 0,
        level: "Idea Stage",
        sessionsCompleted: 0,
        lastVisit: null,
        personality: [],
    };
}

export function saveSession(state: SessionState): void {
    if (typeof window === "undefined") return;
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch { }
}

export function getGhostingMessage(lastVisit: string | null): string | null {
    if (!lastVisit) return null;
    const daysSince = Math.floor(
        (Date.now() - new Date(lastVisit).getTime()) / (1000 * 60 * 60 * 24)
    );
    if (daysSince >= 7)
        return "A WEEK?! I've been running your entire empire alone. I found 3 new competitor threats and a supplier who'll cut your costs 30%. But sure, take your time... 😤";
    if (daysSince >= 5)
        return "5 days of silence. I've been brainstorming revenue ideas while you ghosted me. Ready to hear them, or should I keep talking to myself? 💀";
    if (daysSince >= 3)
        return "Miss me? I've been analyzing your market while you were away. Come back before your competitors steal your lunch. 🔥";
    if (daysSince >= 1)
        return "Welcome back, founder. I processed some new market data overnight. Let's get to work. 💪";
    return null;
}

export function parseFounderBrief(text: string): FounderBrief {
    const lines = text.toLowerCase();

    const extractField = (
        keys: string[],
        fallback: string
    ): string => {
        for (const key of keys) {
            const regex = new RegExp(`${key}[:\\s]*(.+)`, "i");
            const match = text.match(regex);
            if (match) return match[1].trim();
        }
        return fallback;
    };

    const extractNumber = (keys: string[], fallback: number): number => {
        for (const key of keys) {
            const regex = new RegExp(`${key}[:\\s]*[₹$]?([\\d,]+)`, "i");
            const match = text.match(regex);
            if (match) return parseInt(match[1].replace(/,/g, ""));
        }
        return fallback;
    };

    return {
        productName: extractField(
            ["product", "idea", "product/idea"],
            "Product"
        ),
        description: text.slice(0, 200),
        targetMarket: extractField(
            ["target audience", "target market", "audience", "target"],
            "General consumers"
        ),
        pricePoint: extractNumber(["price point", "price", "mrp"], 999),
        budget: extractNumber(["budget", "investment", "capital"], 50000),
        stage: extractField(
            ["stage", "current stage"],
            "Idea stage"
        ),
        painPoints: extractField(
            ["pain", "biggest pain", "problem", "challenge"],
            "Need market validation"
        ),
        style: extractField(
            ["style", "personal style", "aesthetic", "vibe"],
            "Modern & professional"
        ),
        rawText: text,
    };
}

export function cn(...classes: (string | undefined | false)[]): string {
    return classes.filter(Boolean).join(" ");
}
