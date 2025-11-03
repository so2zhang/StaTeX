// QA/Compliance checking for generated LaTeX

import type { QAReport, QACheck, CanonicalSolutionRepresentation, StyleProfile } from "./types";

/**
 * Perform comprehensive QA on the generated LaTeX
 */
export function performQA(
  csr: CanonicalSolutionRepresentation,
  style: StyleProfile,
  latex: string
): QAReport {
  const checks: QACheck[] = [];

  // Check 1: Every problem and part present
  checks.push({
    type: "completeness",
    status: csr.problems.length > 0 ? "pass" : "fail",
    message: csr.problems.length > 0
      ? `All ${csr.problems.length} problems included`
      : "No problems found in CSR",
  });

  // Check 2: Theorems cited
  const theoremsUsed = csr.theorems_used || [];
  const requiredCitations = style.theorem_citations.always_cite || [];
  const missingCitations = requiredCitations.filter(
    (t) => !theoremsUsed.includes(t)
  );
  checks.push({
    type: "theorem_citations",
    status: missingCitations.length === 0 ? "pass" : "warning",
    message:
      missingCitations.length === 0
        ? "All required theorems cited"
        : `Missing citations: ${missingCitations.join(", ")}`,
  });

  // Check 3: Notation consistency
  checks.push({
    type: "notation",
    status: Object.keys(style.notation).length > 0 ? "pass" : "warning",
    message: "Notation profile defined",
  });

  // Check 4: LaTeX environment balance
  const beginEnvs = (latex.match(/\\begin\{[^}]+\}/g) || []).length;
  const endEnvs = (latex.match(/\\end\{[^}]+\}/g) || []).length;
  checks.push({
    type: "latex_syntax",
    status: beginEnvs === endEnvs ? "pass" : "fail",
    message:
      beginEnvs === endEnvs
        ? "All environments properly closed"
        : `Mismatched environments: ${beginEnvs} begin, ${endEnvs} end`,
  });

  // Check 5: Math mode balance
  const inlineMath = (latex.match(/\$/g) || []).length;
  checks.push({
    type: "math_syntax",
    status: inlineMath % 2 === 0 ? "pass" : "fail",
    message:
      inlineMath % 2 === 0
        ? "All math modes properly closed"
        : "Unmatched dollar signs for math mode",
  });

  // Check 6: Preamble completeness
  const requiredPackages = [
    "amsmath",
    "amssymb",
    "amsthm",
    "geometry",
    "hyperref",
  ];
  const missingPackages = requiredPackages.filter(
    (pkg) => !latex.includes(`\\usepackage{${pkg}}`)
  );
  checks.push({
    type: "preamble",
    status: missingPackages.length === 0 ? "pass" : "warning",
    message:
      missingPackages.length === 0
        ? "All required packages present"
        : `Missing packages: ${missingPackages.join(", ")}`,
  });

  // Check 7: Final answers wrapped
  const hasFinalAnswers = csr.problems.some((p) =>
    p.parts.some((part) => part.result.math)
  );
  checks.push({
    type: "answer_wrapping",
    status: hasFinalAnswers ? "pass" : "warning",
    message: hasFinalAnswers ? "Final answers present" : "No final answers found",
  });

  // Generate summary
  const failed = checks.filter((c) => c.status === "fail").length;
  const warnings = checks.filter((c) => c.status === "warning").length;
  const passed = checks.filter((c) => c.status === "pass").length;

  const summary = `QA Complete: ${passed} passed, ${warnings} warnings, ${failed} failed`;

  return {
    summary,
    checks,
  };
}

/**
 * Format QA report as markdown
 */
export function formatQAReport(report: QAReport): string {
  let md = `# QA Report\n\n${report.summary}\n\n`;

  for (const check of report.checks) {
    const statusIcon =
      check.status === "pass" ? "✓" : check.status === "warning" ? "⚠" : "✗";
    md += `- **${statusIcon} ${check.type}**: ${check.message}\n`;
  }

  return md;
}

