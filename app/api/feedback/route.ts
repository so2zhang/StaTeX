// API route: Process feedback and update profiles (Mode E)

import { NextRequest, NextResponse } from "next/server";
import { getLLM } from "@/llm";
import { buildFeedbackPrompt, FEEDBACK_SYSTEM_PROMPT } from "@/llm/prompts/feedback";
import { mergeFeedbackOverrides } from "@/lib/kv";
import { getFeedback } from "@/lib/kv";
import type { FeedbackPreference } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const { feedbackText, userId } = await request.json();

    if (!feedbackText) {
      return NextResponse.json(
        { error: "No feedback text provided" },
        { status: 400 }
      );
    }

    // For MVP: Parse basic feedback patterns
    // In production: Use LLM to extract preferences
    const llm = getLLM();
    const prompt = buildFeedbackPrompt(feedbackText);
    
    let preferences: FeedbackPreference[] = [];
    
    try {
      const response = await llm.chat({
        system: FEEDBACK_SYSTEM_PROMPT,
        messages: [{ role: "user", content: prompt }],
      });

      // Parse JSON from response
      const jsonMatch = response.match(/```json\n([\s\S]*?)\n```/) || 
                       response.match(/\[[\s\S]*\]/);
      
      if (jsonMatch) {
        preferences = JSON.parse(jsonMatch[1] || jsonMatch[0]);
      } else {
        // Fallback: simple pattern matching
        preferences = parseBasicFeedback(feedbackText);
      }
    } catch (llmError) {
      console.error("LLM feedback parsing error, using fallback:", llmError);
      preferences = parseBasicFeedback(feedbackText);
    }

    // Save to KV
    if (userId && preferences.length > 0) {
      await mergeFeedbackOverrides(userId, preferences);
    }

    const updatedProfile = await getFeedback(userId || "demo_user");

    return NextResponse.json({
      success: true,
      mode: "E",
      preferences,
      feedbackProfile: updatedProfile,
    });
  } catch (error) {
    console.error("Feedback processing error:", error);
    return NextResponse.json(
      { error: "Failed to process feedback" },
      { status: 500 }
    );
  }
}

function parseBasicFeedback(text: string): FeedbackPreference[] {
  const preferences: FeedbackPreference[] = [];
  const now = new Date().toISOString();

  if (/don'?t use \\(boxed|fbox)/i.test(text)) {
    preferences.push({
      ts: now,
      rule: "no_boxed",
      change: { "answer_presentation.final_answer_wrap": "" },
    });
  }

  if (/bold.*header/i.test(text)) {
    preferences.push({
      ts: now,
      rule: "bold_problem_headers",
      change: { "header.bold_headers": true },
    });
  }

  if (/cite.*CLT/i.test(text)) {
    preferences.push({
      ts: now,
      rule: "always_cite_clt",
      change: { "theorem_citations.always_cite": ["CLT"] },
    });
  }

  return preferences;
}

