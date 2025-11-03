// API route: Synthesize LaTeX (Mode C)

import { NextRequest, NextResponse } from "next/server";
import { getLLM } from "@/llm";
import { buildSynthPrompt, SYNTH_SYSTEM_PROMPT } from "@/llm/prompts/synth";
import { createLaTeXOutput } from "@/lib/latex";
import type { StyleProfile, CanonicalSolutionRepresentation } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const { csr, styleProfile, format = "Standalone" } = await request.json();

    if (!csr || !styleProfile) {
      return NextResponse.json(
        { error: "Missing csr or styleProfile" },
        { status: 400 }
      );
    }

    // For MVP, use deterministic synthesis
    // In production, optionally use LLM for advanced formatting
    const latex = createLaTeXOutput(
      csr as CanonicalSolutionRepresentation,
      styleProfile as StyleProfile,
      format
    );

    return NextResponse.json({
      success: true,
      mode: "C",
      latex,
    });
  } catch (error) {
    console.error("Synthesis error:", error);
    return NextResponse.json(
      { error: "Failed to synthesize LaTeX" },
      { status: 500 }
    );
  }
}

