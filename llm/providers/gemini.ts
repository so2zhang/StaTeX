// Gemini LLM provider implementation

import { GoogleGenerativeAI } from "@google/generative-ai";
import type { LLM, LLMRequest } from "../provider";

export class GeminiProvider implements LLM {
  private client: GoogleGenerativeAI;
  private modelName: string;

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required");
    }
    this.client = new GoogleGenerativeAI(apiKey);
    this.modelName = process.env.GEMINI_MODEL || "gemini-1.5-flash";
  }

  getModel(): string {
    return this.modelName;
  }

  async chat(request: LLMRequest): Promise<string> {
    try {
      const model = this.client.getGenerativeModel({
        model: this.modelName,
      });

      // Gemini uses a different message format
      const parts: string[] = [];
      parts.push(`System: ${request.system}`);
      
      for (const msg of request.messages) {
        if (msg.role === "system") continue; // Already added
        parts.push(`${msg.role === "user" ? "User" : "Assistant"}: ${msg.content}`);
      }

      const prompt = parts.join("\n\n");

      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error("Gemini API error:", error);
      throw new Error("Failed to get response from Gemini");
    }
  }
}

