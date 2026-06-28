import { describe, it, expect, vi, beforeEach } from "vitest";
import { AIGateway } from "../../server/services/llmGateway.js";
import { MerkleAuditService } from "../../server/services/merkleAudit.js";

// Mock MerkleAuditService
vi.mock("../../server/services/merkleAudit.js", () => ({
  MerkleAuditService: {
    appendEvent: vi.fn()
  }
}));

// Mock @google/genai module
vi.mock("@google/genai", () => {
  const mockGenerateContent = vi.fn();
  return {
    GoogleGenAI: function() {
      return {
        models: {
          generateContent: mockGenerateContent
        }
      };
    }
  };
});

describe("LLM Gateway Service", () => {
  
  beforeEach(() => {
    vi.clearAllMocks();
    // Reset global fetch mock
    global.fetch = vi.fn();
  });

  describe("Provider: OpenAI", () => {
    it("should generate content using OpenAI provider if configured", async () => {
      const origKey = process.env.OPENAI_API_KEY;
      process.env.OPENAI_API_KEY = "test-openai-key";
      
      const mockResponseData = {
        choices: [{ message: { content: "OpenAI mock response" } }]
      };
      
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => mockResponseData
      });

      const res = await AIGateway.generate({
        provider: "openai",
        prompt: "Hello",
        systemInstruction: "Be polite"
      });

      expect(res).toBe("OpenAI mock response");
      expect(global.fetch).toHaveBeenCalledWith(
        "https://api.openai.com/v1/chat/completions",
        expect.objectContaining({
          method: "POST",
          headers: {
            "Authorization": "Bearer test-openai-key",
            "Content-Type": "application/json"
          }
        })
      );
      
      const reqBody = JSON.parse(vi.mocked(global.fetch).mock.calls[0][1]?.body as string);
      expect(reqBody.messages).toEqual([
        { role: "system", content: "Be polite" },
        { role: "user", content: "Hello" }
      ]);
      
      expect(MerkleAuditService.appendEvent).toHaveBeenCalledWith("AI_CALL_OPENAI");
      
      process.env.OPENAI_API_KEY = origKey;
    });

    it("should throw error if OPENAI_API_KEY is missing", async () => {
      const origKey = process.env.OPENAI_API_KEY;
      delete process.env.OPENAI_API_KEY;
      
      await expect(AIGateway.generate({
        provider: "openai",
        prompt: "Hello"
      })).rejects.toThrow("OPENAI_API_KEY is not configured");
      
      expect(MerkleAuditService.appendEvent).toHaveBeenCalledWith("AI_CALL_FAILED");
      
      process.env.OPENAI_API_KEY = origKey;
    });
  });

  describe("Provider: OpenRouter", () => {
    it("should generate content using OpenRouter provider if configured", async () => {
      const origKey = process.env.OPENROUTER_API_KEY;
      process.env.OPENROUTER_API_KEY = "test-or-key";
      
      const mockResponseData = {
        choices: [{ message: { content: "OpenRouter mock response" } }]
      };
      
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => mockResponseData
      });

      const res = await AIGateway.generate({
        provider: "openrouter",
        prompt: "Hello",
      });

      expect(res).toBe("OpenRouter mock response");
      expect(global.fetch).toHaveBeenCalledWith(
        "https://openrouter.ai/api/v1/chat/completions",
        expect.objectContaining({
          method: "POST",
          headers: expect.objectContaining({
            "Authorization": "Bearer test-or-key",
            "X-Title": "BRIDGE AI Sovereign OS"
          })
        })
      );
      
      process.env.OPENROUTER_API_KEY = origKey;
    });
  });
});
