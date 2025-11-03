// LLM provider factory

import type { LLM } from "./provider";
import { GeminiProvider } from "./providers/gemini";

let llmInstance: LLM | null = null;

export function getLLM(): LLM {
  if (!llmInstance) {
    const provider = process.env.LLM_PROVIDER || "gemini";
    
    switch (provider) {
      case "gemini":
        llmInstance = new GeminiProvider();
        break;
      default:
        throw new Error(`Unsupported LLM provider: ${provider}`);
    }
  }

  return llmInstance;
}

