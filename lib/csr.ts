// Canonical Solution Representation utilities

import type {
  CanonicalSolutionRepresentation,
  CSRProblem,
  CSRPart,
  CSRStep,
} from "./types";

/**
 * Validate CSR structure
 */
export function validateCSR(csr: CanonicalSolutionRepresentation): boolean {
  if (!csr.problems || !Array.isArray(csr.problems)) {
    return false;
  }

  for (const problem of csr.problems) {
    if (!problem.id || !problem.parts || !Array.isArray(problem.parts)) {
      return false;
    }

    for (const part of problem.parts) {
      if (!part.id || !part.steps || !Array.isArray(part.steps)) {
        return false;
      }
    }
  }

  return true;
}

/**
 * Create an empty CSR
 */
export function createEmptyCSR(): CanonicalSolutionRepresentation {
  return {
    problems: [],
    theorems_used: [],
    notes: "",
  };
}

/**
 * Add a problem to CSR
 */
export function addProblem(
  csr: CanonicalSolutionRepresentation,
  problem: CSRProblem
): void {
  csr.problems.push(problem);
}

/**
 * Get all theorem names used in a CSR
 */
export function extractTheorems(
  csr: CanonicalSolutionRepresentation
): string[] {
  const theorems = new Set<string>();

  for (const problem of csr.problems) {
    for (const part of problem.parts) {
      for (const step of part.steps) {
        if (step.justification) {
          theorems.add(step.justification);
        }
        if (step.theorem) {
          theorems.add(step.theorem);
        }
      }
    }
  }

  return Array.from(theorems);
}

/**
 * Format CSR summary as markdown
 */
export function formatCSRSummary(csr: CanonicalSolutionRepresentation): string {
  let md = `# Canonical Solution Representation\n\n`;
  md += `**Theorems Used:** ${csr.theorems_used.join(", ")}\n\n`;

  for (const problem of csr.problems) {
    md += `## Problem ${problem.id}\n\n`;

    for (const part of problem.parts) {
      md += `### Part ${part.id}\n\n`;
      md += `**Goal:** ${part.goal}\n\n`;
      md += `**Steps:**\n\n`;

      for (let i = 0; i < part.steps.length; i++) {
        const step = part.steps[i];
        md += `${i + 1}. **${step.type}**: ${step.math}\n`;
        if (step.justification) {
          md += `   *Justification: ${step.justification}*\n`;
        }
      }

      md += `\n**Result:** $${part.result.math}$\n\n`;
    }
  }

  return md;
}

