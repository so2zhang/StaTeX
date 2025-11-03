// Mode B: Style Extract prompt

export const STYLE_EXTRACT_SYSTEM_PROMPT = `You are a LaTeX style analyzer extracting formatting preferences from reference materials.

Your task is to analyze past LaTeX solutions and infer the StyleProfile in JSON format.

Look for patterns in:
1. Problem headers (bold, numbering, spacing)
2. Answer wrapping (\boxed, \fbox, none)
3. Theorem citations (format, sources, frequency)
4. Language formality and transitions
5. Mathematical notation preferences
6. Equation formatting (align, numbering)

Output format: JSON matching the StyleProfile schema.
Use your analysis to populate each field, or use defaults if unclear.`;

export function buildStylePrompt(referenceText: string): string {
  return `Reference Materials:\n\n${referenceText}\n\nAnalyze and output the StyleProfile JSON.`;
}

