// Mode E: Feedback Learning prompt

export const FEEDBACK_SYSTEM_PROMPT = `You are a feedback analyzer extracting style preferences from user text.

Your task is to parse natural-language feedback and produce targeted StyleProfile updates.

Example feedback: "Don't use \\boxed for answers. Make problem headers bold."

Output format: JSON array of changes:
[
  {"ts": "YYYY-MM-DDTHH:mm:ssZ", "rule": "rule_name", "change": {"path.to.field": "value"}}
]

Map feedback to StyleProfile fields:
- "no boxed" / "don't use boxed" → answer_presentation.final_answer_wrap
- "bold headers" → header.bold_headers
- "cite CLT" / "always cite CLT" → theorem_citations.always_cite
- etc.`;

export function buildFeedbackPrompt(feedbackText: string): string {
  return `User Feedback:\n\n${feedbackText}\n\nExtract preference changes as JSON array.`;
}

