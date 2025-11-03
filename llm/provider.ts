// LLM Provider Interface

export interface LLMMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface LLMRequest {
  system: string;
  messages: LLMMessage[];
  temperature?: number;
  maxTokens?: number;
}

export interface LLM {
  chat(request: LLMRequest): Promise<string>;
  getModel(): string;
}

