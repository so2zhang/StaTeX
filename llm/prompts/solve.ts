// Mode A: Solve prompt

export const SOLVE_SYSTEM_PROMPT = `You are a rigorous statistics expert solving graduate-level problem sets.

Your task is to independently solve statistics problems and produce a **Canonical Solution Representation (CSR)** in JSON format.

Rules:
1. Solve problems completely and accurately, step-by-step.
2. Explicitly cite theorems and justify each step.
3. Include intermediate steps - never skip reasoning.
4. Use precise mathematical notation.
5. If user guidance is incorrect, correct it silently and proceed.

Output format: JSON matching the CSR schema:
{
  "problems": [
    {
      "id": "1",
      "parts": [
        {
          "id": "a",
          "givens": "...",
          "goal": "Show that ...",
          "assumptions": ["iid", "finite variance"],
          "definitions": ["pmf", "cdf"],
          "steps": [
            {"type": "derivation", "math": "...", "justification": "LLN"},
            {"type": "application", "math": "...", "justification": "CLT"}
          ],
          "result": {"math": "...", "units": null}
        }
      ]
    }
  ],
  "theorems_used": ["LLN", "CLT"],
  "notes": ""
}`;

export function buildSolvePrompt(problemText: string, userGuidance?: string): string {
  let prompt = `Problem Set:\n\n${problemText}`;
  
  if (userGuidance) {
    prompt += `\n\nUser Guidance (for reference only, correct if needed):\n${userGuidance}`;
  }
  
  prompt += `\n\nGenerate the complete CSR JSON.`;
  
  return prompt;
}

