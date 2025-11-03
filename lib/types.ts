// Canonical data schemas for StatTeX Converter

export type UserId = string;

// StyleProfile JSON
export interface StyleProfile {
  version: number;
  priority: string[];
  header: {
    problem_label_pattern: string;
    bold_headers: boolean;
    section_spacing: string;
  };
  answer_presentation: {
    final_answer_wrap: string;
    summary_section: boolean;
  };
  theorem_citations: {
    format: string;
    preferred_sources: string[];
    always_cite: string[];
  };
  language: {
    formality: string;
    transitions: string[];
    preferred_terms: Record<string, string>;
  };
  notation: {
    [key: string]: string;
  };
  equation_format: {
    align_env: boolean;
    number_equations: boolean;
  };
  overrides: Record<string, unknown>;
}

// FeedbackProfile JSON
export interface FeedbackPreference {
  ts: string;
  rule: string;
  change: Record<string, unknown>;
}

export interface FeedbackProfile {
  version: number;
  preferences: FeedbackPreference[];
}

// Canonical Solution Representation (CSR)
export interface CSRStep {
  type: "derivation" | "application" | "definition" | "claim";
  math: string;
  justification?: string;
  theorem?: string;
}

export interface CSRPart {
  id: string;
  givens: string;
  goal: string;
  assumptions: string[];
  definitions: string[];
  steps: CSRStep[];
  result: {
    math: string;
    units: string | null;
  };
}

export interface CSRProblem {
  id: string;
  parts: CSRPart[];
}

export interface CanonicalSolutionRepresentation {
  problems: CSRProblem[];
  theorems_used: string[];
  notes: string;
}

// LaTeX Output
export interface LaTeXOutput {
  format: "Standalone" | "BodyOnly";
  content: string;
}

// QA Report
export interface QACheck {
  type: string;
  status: "pass" | "fail" | "warning";
  message: string;
}

export interface QAReport {
  summary: string;
  checks: QACheck[];
}

// AI Response Envelope
export interface AIResponse {
  mode: string;
  artifacts: {
    styleProfile?: StyleProfile;
    feedbackProfile?: FeedbackProfile;
    csr?: CanonicalSolutionRepresentation;
    latex?: LaTeXOutput;
    qa?: QAReport;
  };
  notes: string[];
}

