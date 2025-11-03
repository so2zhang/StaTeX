// API route: Extract style from reference materials (Mode B)

import { NextRequest, NextResponse } from "next/server";
import { getLLM } from "@/llm";
import { buildStylePrompt, STYLE_EXTRACT_SYSTEM_PROMPT } from "@/llm/prompts/style";
import { extractStyleFromText } from "@/lib/style";
import { getStyleProfile, saveStyleProfile } from "@/lib/kv";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const { text, userId } = await request.json();

    if (!text) {
      return NextResponse.json(
        { error: "No text provided" },
        { status: 400 }
      );
    }

    // For MVP, use heuristic extraction
    // In production, enhance with LLM:
    // const llm = getLLM();
    // const prompt = buildStylePrompt(text);
    // const response = await llm.chat({
    //   system: STYLE_EXTRACT_SYSTEM_PROMPT,
    //   messages: [{ role: "user", content: prompt }],
    // });
    // Parse response as StyleProfile

    const styleProfile = await extractStyleFromText(text);

    // Save to KV if userId provided
    if (userId) {
      await saveStyleProfile(userId, styleProfile);
    }

    return NextResponse.json({
      success: true,
      mode: "B",
      styleProfile,
    });
  } catch (error) {
    console.error("Style extraction error:", error);
    return NextResponse.json(
      { error: "Failed to extract style" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get("userId") || "demo_user";

    const profile = await getStyleProfile(userId);

    if (!profile) {
      return NextResponse.json(
        { error: "No style profile found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      styleProfile: profile,
    });
  } catch (error) {
    console.error("Style fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch style profile" },
      { status: 500 }
    );
  }
}

