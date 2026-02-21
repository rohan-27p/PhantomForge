// ============================================================
// PhantomForge v2 — Synthesize API Route
// Takes debate history and produces final deliverables
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";
import { buildSynthesisPrompt } from "@/lib/agents";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
    try {
        const { founderBrief, visionAnalysis, debateHistory, apiKey } =
            await req.json();

        const keySource = process.env.GROQ_API_KEY || apiKey;
        const firstKey = keySource?.split(",")[0]?.trim();

        if (!firstKey) {
            return NextResponse.json(
                { error: "API key is required" },
                { status: 400 }
            );
        }

        const client = new Groq({ apiKey: firstKey });

        const prompt = buildSynthesisPrompt(
            founderBrief,
            visionAnalysis || "No image provided.",
            debateHistory
        );

        const response = await client.chat.completions.create({
            model: "llama-3.3-70b-versatile",
            messages: [{ role: "user", content: prompt }],
            temperature: 0.7,
            max_tokens: 4000,
            response_format: { type: "json_object" },
        });

        const content = response.choices[0].message.content || "{}";

        try {
            const deliverables = JSON.parse(content);
            return NextResponse.json({ deliverables });
        } catch {
            // Try to extract JSON from the response
            const jsonMatch = content.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                const deliverables = JSON.parse(jsonMatch[0]);
                return NextResponse.json({ deliverables });
            }
            return NextResponse.json(
                { error: "Failed to parse deliverables" },
                { status: 500 }
            );
        }
    } catch (error: unknown) {
        console.error("Synthesize API error:", error);
        const message =
            error instanceof Error ? error.message : "Synthesis failed";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
