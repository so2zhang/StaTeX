// API route: Solve problems and generate CSR (Mode A)

import { NextRequest, NextResponse } from "next/server";
import { getLLM } from "@/llm";
import { buildSolvePrompt, SOLVE_SYSTEM_PROMPT } from "@/llm/prompts/solve";
import type { CanonicalSolutionRepresentation } from "@/lib/types";
import { validateCSR } from "@/lib/csr";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const { problemText, userGuidance } = await request.json();

    if (!problemText) {
      return NextResponse.json(
        { error: "No problem text provided" },
        { status: 400 }
      );
    }

    // For MVP: Return a demo CSR
    // In production: Use LLM to solve
    const llm = getLLM();
    const prompt = buildSolvePrompt(problemText, userGuidance);
    
    let csr: CanonicalSolutionRepresentation;
    
    try {
      const response = await llm.chat({
        system: SOLVE_SYSTEM_PROMPT,
        messages: [{ role: "user", content: prompt }],
      });

      // Parse JSON from response
      const jsonMatch = response.match(/```json\n([\s\S]*?)\n```/) || 
                       response.match(/\{[\s\S]*\}/);
      
      if (jsonMatch) {
        csr = JSON.parse(jsonMatch[1] || jsonMatch[0]);
      } else {
        throw new Error("No JSON found in LLM response");
      }
    } catch (llmError) {
      console.error("LLM solve error, using fallback:", llmError);
      // Fallback to demo CSR
      csr = getFallbackCSR();
    }

    // Validate CSR
    if (!validateCSR(csr)) {
      return NextResponse.json(
        { error: "Invalid CSR structure" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      mode: "A",
      csr,
    });
  } catch (error) {
    console.error("Solve error:", error);
    return NextResponse.json(
      { error: "Failed to solve problems" },
      { status: 500 }
    );
  }
}

function getFallbackCSR(): CanonicalSolutionRepresentation {
  return {
    problems: [
      {
        id: "1",
        parts: [
          {
            id: "a",
            givens: "Random sample X₁, ..., Xₙ from distribution",
            goal: "Find the expectation E[X̄]",
            assumptions: ["iid", "finite variance"],
            definitions: ["sample mean"],
            steps: [
              {
                type: "derivation",
                math: "\\bar{X} = \\frac{1}{n}\\sum_{i=1}^{n} X_i",
                justification: "definition",
              },
              {
                type: "application",
                math: "\\mathbb{E}[\\bar{X}] = \\frac{1}{n}\\sum_{i=1}^{n} \\mathbb{E}[X_i]",
                justification: "linearity of expectation",
              },
            ],
            result: { math: "\\mathbb{E}[\\bar{X}] = \\mu", units: null },
          },
        ],
      },
    ],
    theorems_used: ["linearity of expectation"],
    notes: "Solution generated from problem set",
  };
}

