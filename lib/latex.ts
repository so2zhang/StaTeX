// LaTeX builders and preamble generators

import type { StyleProfile, CanonicalSolutionRepresentation, LaTeXOutput } from "./types";

/**
 * Generate LaTeX preamble based on StyleProfile
 */
export function generatePreamble(style: StyleProfile): string {
  let preamble = `\\documentclass[11pt]{article}
\\usepackage[a4paper,margin=1in]{geometry}
\\usepackage{amsmath,amssymb,amsthm,mathtools,bm}
\\usepackage{hyperref}
\\usepackage[capitalize,noabbrev]{cleveref}

`;

  // Add macros only for notation that exists
  const usedNotation = findUsedNotation(style);
  if (usedNotation.length > 0) {
    preamble += `% === Macros ===\n`;
    for (const [name, value] of Object.entries(style.notation)) {
      if (usedNotation.includes(name)) {
        preamble += `\\newcommand{\\${name}}{${value}}\n`;
      }
    }
    preamble += `\n`;
  }

  preamble += `\\theoremstyle{plain}\\newtheorem{theorem}{Theorem}
\\theoremstyle{remark}\\newtheorem*{remark}{Remark}
\\begin{document}

`;

  return preamble;
}

/**
 * Find which notation macros are used in the content
 */
function findUsedNotation(style: StyleProfile): string[] {
  // For now, return all notation. In production, scan the CSR for usage.
  return Object.keys(style.notation);
}

/**
 * Apply style to a problem label
 */
function formatProblemLabel(
  problemId: string,
  partId: string | null,
  style: StyleProfile
): string {
  const pattern = style.header.problem_label_pattern;
  let label = pattern
    .replace("{n}", problemId)
    .replace("{part}", partId || "");

  if (style.header.bold_headers) {
    label = `\\textbf{${label}}`;
  }

  return label;
}

/**
 * Format a step with justification
 */
function formatStep(
  step: any,
  style: StyleProfile,
  stepNum: number
): string {
  let tex = "";

  // Add transitions if needed
  if (stepNum > 0 && step.type === "derivation" && style.language.transitions.length > 0) {
    const transition = style.language.transitions[stepNum % style.language.transitions.length];
    tex += `${transition}, `;
  }

  // Add citation if justification is a theorem
  if (step.justification) {
    const citation = style.theorem_citations.format
      .replace("{source}", step.theorem?.source || "Textbook")
      .replace("{id}", step.justification);
    tex += `${citation}, `;
  }

  // Add math
  tex += step.math;

  // Check if step needs aligned environment
  if (style.equation_format.align_env && step.math.includes("\\\\")) {
    tex = `\\begin{align}
  ${step.math}
\\end{align}`;
  }

  return tex;
}

/**
 * Format final answer
 */
function formatFinalAnswer(math: string, style: StyleProfile): string {
  const wrap = style.answer_presentation.final_answer_wrap;
  return wrap.replace("${expr}", math);
}

/**
 * Synthesize LaTeX from CSR + StyleProfile
 */
export function synthesizeLaTeX(
  csr: CanonicalSolutionRepresentation,
  style: StyleProfile,
  format: "Standalone" | "BodyOnly"
): string {
  let content = "";

  // Add title block for standalone (optional)
  if (format === "Standalone") {
    // content += "\\title{<Course> — <Assignment>}\n\\author{<Name>}\n\\date{<Date>}\n\\maketitle\n\n";
  }

  // Process each problem
  for (const problem of csr.problems) {
    // Problem header
    content += formatProblemLabel(problem.id, null, style);
    if (style.header.section_spacing) {
      content += style.header.section_spacing;
    }

    // Process each part
    for (const part of problem.parts) {
      content += formatProblemLabel(problem.id, part.id, style);
      if (style.header.section_spacing) {
        content += style.header.section_spacing;
      }

      // Add goal statement
      content += `\\textbf{Goal:} ${part.goal}\n\n`;

      // Add steps
      for (let i = 0; i < part.steps.length; i++) {
        const step = part.steps[i];
        content += formatStep(step, style, i);
        content += "\n\n";
      }

      // Add final answer
      content += `\\textbf{Answer:} ${formatFinalAnswer(part.result.math, style)}\n\n`;

      // Summary section if enabled
      if (style.answer_presentation.summary_section) {
        content += "\\textit{Summary}: The result follows from the above steps.\n\n";
      }

      content += "\\newpage\n\n";
    }
  }

  // Wrap based on format
  if (format === "Standalone") {
    const preamble = generatePreamble(style);
    return preamble + content + "\\end{document}\n";
  } else {
    return content;
  }
}

/**
 * Create LaTeX output object
 */
export function createLaTeXOutput(
  csr: CanonicalSolutionRepresentation,
  style: StyleProfile,
  format: "Standalone" | "BodyOnly"
): LaTeXOutput {
  const content = synthesizeLaTeX(csr, style, format);
  return {
    format,
    content,
  };
}

