// ============================================================
// PhantomForge v2 — Vision Analysis API Route
// Analyzes product photo for color psychology, shape language, etc.
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";

export const maxDuration = 30;

export async function POST(req: NextRequest) {
    try {
        const { imageBase64, apiKey } = await req.json();

        const keySource = process.env.GROQ_API_KEY || apiKey;
        const firstKey = keySource?.split(",")[0]?.trim();

        if (!firstKey) {
            return NextResponse.json(
                { error: "API key is required" },
                { status: 400 }
            );
        }

        if (!imageBase64) {
            return NextResponse.json(
                { error: "No image provided" },
                { status: 400 }
            );
        }

        const client = new Groq({ apiKey: firstKey });

        const response = await client.chat.completions.create({
            model: "llama-3.2-11b-vision-preview",
            messages: [
                {
                    role: "user",
                    content: [
                        {
                            type: "text",
                            text: `You are a world-class product design analyst. Analyze this product photo and provide insights in the following JSON format:

{
  "shapeLanguage": "Describe the shape language — is it ergonomic, angular, organic, minimal, etc.",
  "colorPsychology": "Analyze the dominant colors and their psychological impact on consumers",
  "materialFeel": "Describe the material appearance — matte, glossy, metallic, natural, etc.",
  "premiumVibe": "Rate and describe the premium feel on a scale of 1-10",
  "strengths": ["strength1", "strength2", "strength3"],
  "weaknesses": ["weakness1", "weakness2", "weakness3"],
  "rawAnalysis": "A 2-3 sentence brutally honest overall assessment of this product's visual appeal for a 2026 market launch"
}

Return ONLY valid JSON. Be brutally honest and specific.`,
                        },
                        {
                            type: "image_url",
                            image_url: {
                                url: `data:image/jpeg;base64,${imageBase64}`,
                            },
                        },
                    ],
                },
            ],
            temperature: 0.7,
            max_tokens: 500,
        });

        const content = response.choices[0].message.content || "";

        // Try to parse JSON from the response
        try {
            const jsonMatch = content.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                const analysis = JSON.parse(jsonMatch[0]);
                return NextResponse.json({ analysis });
            }
        } catch {
            // If JSON parse fails, return as raw analysis
        }

        return NextResponse.json({
            analysis: {
                shapeLanguage: "Analysis available in raw format",
                colorPsychology: "See raw analysis",
                materialFeel: "See raw analysis",
                premiumVibe: "See raw analysis",
                strengths: ["Visual analysis completed"],
                weaknesses: ["Detailed parsing unavailable"],
                rawAnalysis: content,
            },
        });
    } catch (error: unknown) {
        console.error("Vision API error:", error);
        const message =
            error instanceof Error ? error.message : "Vision analysis failed";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
