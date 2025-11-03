import { validateCSR, createEmptyCSR, extractTheorems } from "@/lib/csr";
import type { CanonicalSolutionRepresentation } from "@/lib/types";

describe("CSR utilities", () => {
  describe("validateCSR", () => {
    it("should validate a correct CSR", () => {
      const validCSR: CanonicalSolutionRepresentation = {
        problems: [
          {
            id: "1",
            parts: [
              {
                id: "a",
                givens: "X₁, ..., Xₙ ~ N(μ, σ²)",
                goal: "Find E[X̄]",
                assumptions: ["iid"],
                definitions: [],
                steps: [
                  {
                    type: "derivation",
                    math: "\\bar{X} = \\frac{1}{n}\\sum_{i=1}^{n} X_i",
                  },
                ],
                result: { math: "\\mu", units: null },
              },
            ],
          },
        ],
        theorems_used: ["linearity of expectation"],
        notes: "",
      };

      expect(validateCSR(validCSR)).toBe(true);
    });

    it("should reject invalid CSR", () => {
      const invalidCSR = {
        problems: null,
        theorems_used: [],
        notes: "",
      };

      expect(validateCSR(invalidCSR as any)).toBe(false);
    });
  });

  describe("createEmptyCSR", () => {
    it("should create an empty CSR", () => {
      const csr = createEmptyCSR();
      expect(csr.problems).toEqual([]);
      expect(csr.theorems_used).toEqual([]);
      expect(csr.notes).toBe("");
    });
  });

  describe("extractTheorems", () => {
    it("should extract unique theorem names", () => {
      const csr: CanonicalSolutionRepresentation = {
        problems: [
          {
            id: "1",
            parts: [
              {
                id: "a",
                givens: "",
                goal: "",
                assumptions: [],
                definitions: [],
                steps: [
                  {
                    type: "derivation",
                    math: "...",
                    justification: "LLN",
                  },
                  {
                    type: "application",
                    math: "...",
                    justification: "CLT",
                  },
                ],
                result: { math: "", units: null },
              },
            ],
          },
        ],
        theorems_used: [],
        notes: "",
      };

      const theorems = extractTheorems(csr);
      expect(theorems).toContain("LLN");
      expect(theorems).toContain("CLT");
      expect(theorems).toHaveLength(2);
    });
  });
});

