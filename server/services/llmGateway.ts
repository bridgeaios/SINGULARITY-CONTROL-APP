import { GoogleGenAI } from "@google/genai";
import { MerkleAuditService } from "./merkleAudit.js";

// Initialize AI clients gracefully
let geminiClient: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  geminiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
}

export interface AIGatewayRequest {
  provider?: "gemini" | "openrouter" | "openai" | "auto";
  model?: string;
  prompt: string;
  systemInstruction?: string;
}

export class AIGateway {
  static async generate(req: AIGatewayRequest): Promise<string> {
    const provider = req.provider || "gemini";
    let responseText = "";

    try {
      if (provider === "openai") {
        const apiKey = process.env.OPENAI_API_KEY;
        if (!apiKey) {
          throw new Error(
            "OPENAI_API_KEY is not configured in the Sovereign Node",
          );
        }

        const response = await fetch(
          "https://api.openai.com/v1/chat/completions",
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${apiKey}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              model: req.model || "gpt-4o-mini",
              messages: [
                ...(req.systemInstruction
                  ? [{ role: "system", content: req.systemInstruction }]
                  : []),
                { role: "user", content: req.prompt },
              ],
            }),
          },
        );

        if (!response.ok) {
          const errBody = await response.text();
          throw new Error(`OpenAI API error: ${response.status} ${errBody}`);
        }

        const data = await response.json();
        responseText = data.choices?.[0]?.message?.content || "";
      } else if (provider === "openrouter") {
        const apiKey = process.env.OPENROUTER_API_KEY;
        if (!apiKey) {
          throw new Error(
            "OPENROUTER_API_KEY is not configured in the Sovereign Node",
          );
        }

        const response = await fetch(
          "https://openrouter.ai/api/v1/chat/completions",
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${apiKey}`,
              "Content-Type": "application/json",
              "HTTP-Referer":
                process.env.VITE_APP_URL || "https://bridgeai.com",
              "X-Title": "BRIDGE AI Sovereign OS",
            },
            body: JSON.stringify({
              model: req.model || "anthropic/claude-3.5-sonnet",
              messages: [
                ...(req.systemInstruction
                  ? [{ role: "system", content: req.systemInstruction }]
                  : []),
                { role: "user", content: req.prompt },
              ],
            }),
          },
        );

        if (!response.ok) {
          const errBody = await response.text();
          throw new Error(
            `OpenRouter API error: ${response.status} ${errBody}`,
          );
        }

        const data = await response.json();
        responseText = data.choices?.[0]?.message?.content || "";
      } else {
        // Default to Gemini
        if (!geminiClient) {
          throw new Error(
            "GEMINI_API_KEY is not configured in the Sovereign Node",
          );
        }

        const response = await geminiClient.models.generateContent({
          model: req.model || "gemini-2.5-flash",
          contents: req.prompt,
          config: req.systemInstruction
            ? {
                systemInstruction: req.systemInstruction,
              }
            : undefined,
        });

        responseText = response.text || "";
      }

      // Anchor telemetry for AI usage
      MerkleAuditService.appendEvent(`AI_CALL_${provider.toUpperCase()}`);

      return responseText;
    } catch (error: any) {
      console.error("AIGateway Error:", error);
      MerkleAuditService.appendEvent("AI_CALL_FAILED");
      throw new Error(`AI Orchestration Error: ${error.message}`);
    }
  }
}
