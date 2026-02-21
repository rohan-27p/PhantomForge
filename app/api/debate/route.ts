// ============================================================
// PhantomForge v2 — Debate API Route
// Parallel 4-agent debate with dynamic rounds & loophole hunting
// Multi-key round-robin: each agent uses a different API key
// Falls back to sequential if only 1 key is provided
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";
import {
    AGENTS,
    buildProposalPrompt,
    buildDebatePrompt,
    buildSummaryPrompt,
    buildFollowUpPrompt,
} from "@/lib/agents";

export const maxDuration = 120;

interface AgentMsg {
    agentId: string;
    agentName: string;
    emoji: string;
    color: string;
    content: string;
    round: number;
    roundLabel: string;
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const SEQUENTIAL_DELAY_MS = 16000; // delay between sequential calls (single key)

// ---- Create a pool of Groq clients from comma-separated keys ----
function createClientPool(apiKeyInput: string): Groq[] {
    const keys = apiKeyInput
        .split(",")
        .map((k) => k.trim())
        .filter(Boolean);
    return keys.map((k) => new Groq({ apiKey: k }));
}

// ---- Get the client for a given agent index (round-robin) ----
function getClient(pool: Groq[], index: number): Groq {
    return pool[index % pool.length];
}

// ---- Call a single agent with retry logic ----
async function callAgent(
    client: Groq,
    prompt: string,
    maxRetries = 4
): Promise<string> {
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
        try {
            const response = await client.chat.completions.create({
                model: "llama-3.3-70b-versatile",
                messages: [{ role: "user", content: prompt }],
                temperature: 0.92,
                top_p: 0.95,
                max_tokens: 800,
            });
            return response.choices[0].message.content?.trim() || "";
        } catch (err: unknown) {
            const status = (err as { status?: number }).status;
            if (status === 429 && attempt < maxRetries) {
                let waitMs = 2000 * Math.pow(2, attempt);
                try {
                    const errBody = (err as { error?: { message?: string } }).error;
                    const match = errBody?.message?.match(/try again in ([\d.]+)s/i);
                    if (match) waitMs = Math.ceil(parseFloat(match[1]) * 1000) + 500;
                } catch { /* use default */ }
                console.warn(`Rate limited (attempt ${attempt + 1}/${maxRetries}), waiting ${waitMs}ms...`);
                await delay(waitMs);
                continue;
            }
            throw err;
        }
    }
    throw new Error("Max retries exceeded for Groq API call");
}

// ---- Run agents: parallel if multiple keys, sequential if single key ----
async function runAgents(
    pool: Groq[],
    agents: typeof AGENTS,
    buildPrompt: (agent: typeof AGENTS[0]) => string,
    buildResult: (agent: typeof AGENTS[0], content: string) => AgentMsg
): Promise<AgentMsg[]> {
    const hasMultipleKeys = pool.length >= agents.length;

    if (hasMultipleKeys) {
        // PARALLEL — each agent gets its own API key
        console.log(`Running ${agents.length} agents in PARALLEL across ${pool.length} keys`);
        return Promise.all(
            agents.map(async (agent, i) => {
                const client = getClient(pool, i);
                const content = await callAgent(client, buildPrompt(agent));
                return buildResult(agent, content);
            })
        );
    } else {
        // SEQUENTIAL — one key, stagger calls to avoid TPM limit
        console.log(`Running ${agents.length} agents SEQUENTIALLY (${pool.length} key${pool.length > 1 ? "s" : ""})`);
        const results: AgentMsg[] = [];
        for (let i = 0; i < agents.length; i++) {
            if (i > 0) await delay(SEQUENTIAL_DELAY_MS);
            const client = getClient(pool, i);
            const content = await callAgent(client, buildPrompt(agents[i]));
            results.push(buildResult(agents[i], content));
        }
        return results;
    }
}

export async function POST(req: NextRequest) {
    try {
        const {
            founderBrief,
            visionAnalysis,
            apiKey,
            mode,             // "initial" | "followup"
            previousMessages, // for follow-up rounds
            userFeedback,     // user's review feedback
            totalRounds,      // how many rounds to run (default 5)
        } = await req.json();

        // Prefer server-side env var (supports multi-key from .env.local)
        // Fall back to UI-provided key if env var is not set
        const keySource = process.env.GROQ_API_KEY || apiKey;

        if (!keySource) {
            return NextResponse.json(
                { error: "API key is required — set GROQ_API_KEY in .env.local or enter it in the UI" },
                { status: 400 }
            );
        }

        const pool = createClientPool(keySource);
        console.log(`API key pool size: ${pool.length} (source: ${process.env.GROQ_API_KEY ? "env" : "ui"})`);

        const allMessages: AgentMsg[] = previousMessages ? [...previousMessages] : [];
        const rounds = totalRounds || 5;
        const visionText = visionAnalysis || "No product image provided — analyze from text description only.";

        if (mode === "followup" && userFeedback) {
            // ===== FOLLOW-UP MODE: User sent agents back with feedback =====
            const debateHistory = allMessages
                .map((m: AgentMsg) => `${m.emoji} ${m.agentName} (Round ${m.round}): ${m.content}`)
                .join("\n\n");

            const followUpRound = Math.max(...allMessages.map((m: AgentMsg) => m.round)) + 1;

            const results = await runAgents(
                pool,
                AGENTS,
                (agent) => buildFollowUpPrompt(agent, founderBrief, visionText, debateHistory, userFeedback),
                (agent, content) => ({
                    agentId: agent.id,
                    agentName: agent.name,
                    emoji: agent.emoji,
                    color: agent.color,
                    content,
                    round: followUpRound,
                    roundLabel: `Founder Review Response`,
                })
            );

            allMessages.push(...results);

            // Generate updated summary
            const fullHistory = allMessages
                .map((m: AgentMsg) => `${m.emoji} ${m.agentName} (Round ${m.round}): ${m.content}`)
                .join("\n\n");

            const summaryClient = getClient(pool, 0);
            const summaryResponse = await summaryClient.chat.completions.create({
                model: "llama-3.3-70b-versatile",
                messages: [{ role: "user", content: buildSummaryPrompt(founderBrief, visionText, fullHistory) }],
                temperature: 0.5,
                max_tokens: 1000,
                response_format: { type: "json_object" },
            });

            let summary;
            try {
                summary = JSON.parse(summaryResponse.choices[0].message.content || "{}");
            } catch {
                summary = { keyDecisions: [], unresolvedIssues: [], consensus: "Summary generation failed", agentSummaries: [] };
            }

            return NextResponse.json({ messages: allMessages, summary });
        }

        // ===== INITIAL MODE: Full multi-round debate =====
        const roundLabels: Record<number, string> = {
            1: "Deep Analysis",
            2: "Critique & Attack",
            3: "Loophole Hunt",
            4: "Stress Test",
            5: "Final Positions",
        };

        // ------- Round 1: Initial Proposals -------
        const round1Results = await runAgents(
            pool,
            AGENTS,
            (agent) => buildProposalPrompt(agent, founderBrief, visionText),
            (agent, content) => ({
                agentId: agent.id,
                agentName: agent.name,
                emoji: agent.emoji,
                color: agent.color,
                content,
                round: 1,
                roundLabel: roundLabels[1],
            })
        );
        allMessages.push(...round1Results);

        // ------- Rounds 2-N: Debate rounds -------
        for (let round = 2; round <= rounds; round++) {
            const recentMessages = allMessages
                .filter((m) => m.round >= Math.max(1, round - 2))
                .map((m) => `${m.emoji} ${m.agentName} (Round ${m.round}): ${m.content}`)
                .join("\n\n");

            const roundResults = await runAgents(
                pool,
                AGENTS,
                (agent) => buildDebatePrompt(agent, founderBrief, visionText, recentMessages, round),
                (agent, content) => ({
                    agentId: agent.id,
                    agentName: agent.name,
                    emoji: agent.emoji,
                    color: agent.color,
                    content,
                    round,
                    roundLabel: roundLabels[round] || `Round ${round}`,
                })
            );
            allMessages.push(...roundResults);
        }

        // ------- Generate Debate Summary -------
        const fullHistory = allMessages
            .map((m) => `${m.emoji} ${m.agentName} (Round ${m.round}): ${m.content}`)
            .join("\n\n");

        // Wait before summary if single key
        if (pool.length < AGENTS.length) await delay(SEQUENTIAL_DELAY_MS);

        const summaryClient = getClient(pool, 0);
        const summaryResponse = await summaryClient.chat.completions.create({
            model: "llama-3.3-70b-versatile",
            messages: [{ role: "user", content: buildSummaryPrompt(founderBrief, visionText, fullHistory) }],
            temperature: 0.5,
            max_tokens: 1000,
            response_format: { type: "json_object" },
        });

        let summary;
        try {
            summary = JSON.parse(summaryResponse.choices[0].message.content || "{}");
        } catch {
            summary = { keyDecisions: [], unresolvedIssues: [], consensus: "Summary generation failed", agentSummaries: [] };
        }

        return NextResponse.json({ messages: allMessages, summary });
    } catch (error: unknown) {
        console.error("Debate API error:", error);
        const message =
            error instanceof Error ? error.message : "Debate failed";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
