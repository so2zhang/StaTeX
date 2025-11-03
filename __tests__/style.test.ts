import { extractStyleFromText, mergeStyleProfiles } from "@/lib/style";
import type { StyleProfile } from "@/lib/types";

describe("Style utilities", () => {
  describe("extractStyleFromText", () => {
    it("should extract a default style profile", async () => {
      const text = "This is a reference LaTeX document.";
      const profile = await extractStyleFromText(text);

      expect(profile).toBeDefined();
      expect(profile.version).toBe(1);
      expect(profile.header).toBeDefined();
      expect(profile.answer_presentation).toBeDefined();
      expect(profile.theorem_citations).toBeDefined();
    });
  });

  describe("mergeStyleProfiles", () => {
    it("should merge multiple profiles", () => {
      const profile1: StyleProfile = {
        version: 1,
        priority: [],
        header: {
          problem_label_pattern: "Prob. {n}",
          bold_headers: false,
          section_spacing: "\n",
        },
        answer_presentation: {
          final_answer_wrap: "\\boxed{${expr}}",
          summary_section: false,
        },
        theorem_citations: {
          format: "(By {source})",
          preferred_sources: [],
          always_cite: [],
        },
        language: {
          formality: "medium",
          transitions: [],
          preferred_terms: {},
        },
        notation: {},
        equation_format: {
          align_env: false,
          number_equations: false,
        },
        overrides: {},
      };

      const profile2: StyleProfile = {
        version: 1,
        priority: [],
        header: {
          problem_label_pattern: "Problem {n}",
          bold_headers: true,
          section_spacing: "\n\n",
        },
        answer_presentation: {
          final_answer_wrap: "\\fbox{${expr}}",
          summary_section: true,
        },
        theorem_citations: {
          format: "(Thm {id})",
          preferred_sources: [],
          always_cite: [],
        },
        language: {
          formality: "high",
          transitions: [],
          preferred_terms: {},
        },
        notation: {},
        equation_format: {
          align_env: true,
          number_equations: true,
        },
        overrides: {},
      };

      const merged = mergeStyleProfiles([profile1, profile2]);
      expect(merged).toBeDefined();
      expect(merged.header.bold_headers).toBe(false); // First profile wins in MVP
    });
  });
});

