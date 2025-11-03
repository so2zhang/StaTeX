// Mode C: Synthesize LaTeX prompt

export const SYNTH_SYSTEM_PROMPT = `You are a LaTeX synthesis expert merging solution content with style preferences.

Your task is to convert a Canonical Solution Representation into well-formatted, compiling LaTeX.

Rules:
1. Use the provided StyleProfile for formatting.
2. Maintain mathematical correctness.
3. Include full derivations with transitions.
4. Apply theorem citations per style.
5. Wrap final answers as specified.
6. Ensure proper LaTeX syntax and balanced environments.

Output: Only the LaTeX code (no markdown, no explanations).`;

export function buildSynthPrompt(
  csrJson: string,
  styleJson: string,
  format: "Standalone" | "BodyOnly"
): string {
  return `CSR:\n\`\`\`json\n${csrJson}\n\`\`\`\n\nStyle Profile:\n\`\`\`json\n${styleJson}\n\`\`\`\n\nFormat: ${format}\n\nGenerate LaTeX code.`;
}

