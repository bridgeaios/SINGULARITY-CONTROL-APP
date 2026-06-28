import React, { useState, useRef, useEffect } from "react";
import {
  Terminal,
  ShieldAlert,
  TrendingUp,
  HelpCircle,
  ArrowRight,
  Bot,
  RefreshCw,
  Send,
  Sparkles,
  AlertCircle,
} from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface AICopilotsProps {
  onSendMessage: (messages: Message[], copilot: string) => Promise<string>;
}

const CHIPS_SET = {
  Ops_Copilot: [
    "Why is Speech Embodiment Pipeline stopped?",
    "Generate troubleshooting command list for port 8085",
    "Show historical active connections anomaly logs",
    "Explain Caddy/Cloudflare routing table parameters",
  ],
  Dev_Copilot: [
    "Help me draft TypeScript executor for a custom Reddit Scraper skill",
    "Analyze code overrides in src/agents/ceo_twin.ts",
    "Draft a conventional PR description to fix current VPS code drift",
    "How do I bind skill sk-7 (YouTube transcriber) securely?",
  ],
  Economy_Copilot: [
    "Recommend B2B marketing funnel conversion scaling strategy",
    "Forecast Central Treasury totals for next month",
    "Will doubling UBI allocation micro-payouts crash the Treasury?",
    "Explain economic ROI anomalies in YouTube influencer spend",
  ],
};

export default function AICopilots({ onSendMessage }: AICopilotsProps) {
  const [activeCopilot, setActiveCopilot] = useState<
    "Ops_Copilot" | "Dev_Copilot" | "Economy_Copilot"
  >("Ops_Copilot");
  const [messages, setMessages] = useState<Record<string, Message[]>>({
    Ops_Copilot: [
      {
        role: "assistant",
        content: `### Systemic Ops Copilot Activated
I monitor server directories, container statuses, and local system handshakes on your VPS. How can I assist with your operations today?`,
      },
    ],
    Dev_Copilot: [
      {
        role: "assistant",
        content: `### Senior Dev Copilot Activated
I assist with draft codebases, TypeScript skill compilations, unit test templates, and Git branch reconciliation. What module are we building today?`,
      },
    ],
    Economy_Copilot: [
      {
        role: "assistant",
        content: `### Macro-Economic Copilot Activated
I monitor Central Treasury metrics, lead conversion loops, and forecast social dividend payouts. Ask me about budget allocations or revenue forecasting.`,
      },
    ],
  });

  const [input, setInput] = useState("");
  const [fetching, setFetching] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chats
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, activeCopilot]);

  const handleSubmit = async (textToSend: string) => {
    if (!textToSend.trim() || fetching) return;

    const userMsg: Message = { role: "user", content: textToSend };
    const currentThread = [...(messages[activeCopilot] || []), userMsg];

    // Update local immediately
    setMessages((prev) => ({
      ...prev,
      [activeCopilot]: currentThread,
    }));
    setInput("");
    setFetching(true);

    try {
      const responseText = await onSendMessage(currentThread, activeCopilot);
      setMessages((prev) => ({
        ...prev,
        [activeCopilot]: [
          ...currentThread,
          { role: "assistant", content: responseText },
        ],
      }));
    } catch (err: any) {
      setMessages((prev) => ({
        ...prev,
        [activeCopilot]: [
          ...currentThread,
          {
            role: "assistant",
            content: `System Error: Failed to retrieve copilot instructions stream. Exception details: ${err.message}`,
          },
        ],
      }));
    } finally {
      setFetching(false);
    }
  };

  const activeHistory = messages[activeCopilot] || [];
  const activeChips = CHIPS_SET[activeCopilot] || [];

  return (
    <div
      className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[580px]"
      id="copilots-panel"
    >
      {/* 1. Left Selection Navigator Tabs (Span 1) */}
      <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-5 flex flex-col justify-between h-full">
        <div className="space-y-5">
          <div>
            <span className="text-[9px] font-mono text-cyan-400 font-bold uppercase tracking-widest block mb-1">
              GEMINI-NEURAL LINK
            </span>
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              Singularity Copilot Clusters
            </h3>
            <p className="text-xs text-gray-500 mt-1">
              Select an AI model specific to your immediate technical task
              domain.
            </p>
          </div>

          <div className="space-y-2 pt-2">
            {/* Ops Copilot button */}
            <button
              onClick={() => setActiveCopilot("Ops_Copilot")}
              className={`w-full text-left p-3 rounded-xl border text-xs font-semibold flex items-center gap-3 transition cursor-pointer ${
                activeCopilot === "Ops_Copilot"
                  ? "bg-cyan-950/20 border-cyan-500/50 text-cyan-400"
                  : "bg-white/[0.02] border-transparent text-gray-400 hover:bg-white/[0.05]"
              }`}
            >
              <Terminal className="w-4 h-4 text-cyan-400 flex-shrink-0" />
              <div>
                <p className="text-white font-semibold">Ops & System Copilot</p>
                <span className="text-[10px] text-gray-500 font-normal">
                  Containers / CLI outputs
                </span>
              </div>
            </button>

            {/* Dev Copilot button */}
            <button
              onClick={() => setActiveCopilot("Dev_Copilot")}
              className={`w-full text-left p-3 rounded-xl border text-xs font-semibold flex items-center gap-3 transition cursor-pointer ${
                activeCopilot === "Dev_Copilot"
                  ? "bg-purple-950/20 border-purple-500/50 text-purple-400"
                  : "bg-white/[0.02] border-transparent text-gray-400 hover:bg-white/[0.05]"
              }`}
            >
              <Sparkles className="w-4 h-4 text-purple-400 flex-shrink-0 animate-pulse" />
              <div>
                <p className="text-white font-semibold">Developer Copilot</p>
                <span className="text-[10px] text-gray-500 font-normal">
                  TypeScript / Git Diffs
                </span>
              </div>
            </button>

            {/* Economy Copilot button */}
            <button
              onClick={() => setActiveCopilot("Economy_Copilot")}
              className={`w-full text-left p-3 rounded-xl border text-xs font-semibold flex items-center gap-3 transition cursor-pointer ${
                activeCopilot === "Economy_Copilot"
                  ? "bg-emerald-950/20 border-emerald-500/50 text-emerald-400"
                  : "bg-white/[0.02] border-transparent text-gray-400 hover:bg-white/[0.05]"
              }`}
            >
              <TrendingUp className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <div>
                <p className="text-white font-semibold">Economic Analytics</p>
                <span className="text-[10px] text-gray-500 font-normal">
                  Funnel ROI / UBI limits
                </span>
              </div>
            </button>
          </div>
        </div>

        {/* Neural system status bar */}
        <div className="pt-4 border-t border-white/5 text-[10px] font-mono text-gray-500 space-y-1">
          <div>
            MODEL:{" "}
            <span className="text-cyan-400 font-semibold font-mono">
              gemini-3.5-flash
            </span>
          </div>
          <div>
            CONTEXT LENGTH:{" "}
            <span className="text-emerald-400 font-semibold font-mono">
              Dynamic VPS JSON
            </span>
          </div>
          <div className="flex items-center gap-1.5 mt-2">
            <span className="w-2 h-2 bg-emerald-500 rounded-full shadow-[0_0_8px_#22c55e]" />
            <span className="text-[9px] uppercase font-bold tracking-wider text-gray-400">
              Synchronized
            </span>
          </div>
          <p className="text-[9px] text-gray-500 mt-2 leading-relaxed">
            *Must be determined based on the tasks at hand to optimize and
            create safety.
          </p>
        </div>
      </div>

      {/* 2. Interactive Thread and Chats (Span 3) */}
      <div className="lg:col-span-3 bg-[#0a0c10] border border-white/10 rounded-2xl flex flex-col justify-between overflow-hidden h-full">
        {/* Thread Header */}
        <div className="bg-[#0d1117] p-4 px-6 border-b border-white/10 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Bot className="w-5 h-5 text-cyan-400" />
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-white">
              neural-stream:/{activeCopilot.toLowerCase()}
            </h4>
          </div>
          <span className="text-[9px] bg-cyan-500/10 text-cyan-400 font-mono border border-cyan-500/20 p-1 px-3 rounded-full uppercase font-bold tracking-widest">
            Grounding: ACTIVE
          </span>
        </div>

        {/* Chat Stream Messages (Scroll area) */}
        <div
          ref={scrollRef}
          className="flex-1 p-5 overflow-y-auto space-y-4 max-h-[350px]"
        >
          {activeHistory.map((msg, idx) => (
            <div
              key={idx}
              className={`flex gap-3 max-w-2xl ${msg.role === "user" ? "ml-auto flex-row-reverse" : ""}`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 font-mono text-xs font-bold border ${
                  msg.role === "user"
                    ? "bg-cyan-500 border-cyan-400 text-black"
                    : "bg-white/5 text-cyan-400 border-white/10"
                }`}
              >
                {msg.role === "user" ? "U" : "AI"}
              </div>

              <div
                className={`p-4 rounded-2xl text-xs leading-relaxed font-sans ${
                  msg.role === "user"
                    ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg"
                    : "bg-[#0d1117] border border-white/5 text-gray-300"
                }`}
              >
                {/* Renders basic format lines cleanly */}
                <span className="whitespace-pre-wrap">{msg.content}</span>
              </div>
            </div>
          ))}

          {fetching && (
            <div className="flex gap-3 max-w-xs items-center text-xs text-gray-500 font-mono">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-cyan-400" />
              <span>Gemini is compiling systemic variables...</span>
            </div>
          )}
        </div>

        {/* Suggested Prompt Chips */}
        <div className="p-3 px-5 border-t border-white/5 bg-black/25 flex flex-wrap gap-2 overflow-x-auto max-h-24">
          {activeChips.map((chip) => (
            <button
              key={chip}
              onClick={() => handleSubmit(chip)}
              disabled={fetching}
              className="text-[10px] font-sans font-semibold text-cyan-400 hover:text-white bg-cyan-950/10 border border-cyan-500/20 hover:border-cyan-400/50 p-1.5 px-3 rounded-full transition text-left shrink-0 cursor-pointer"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Input Form Box */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit(input);
          }}
          className="p-4 bg-[#0d1117]/80 border-t border-white/10 flex gap-3"
        >
          <input
            type="text"
            placeholder={`Ask your ${activeCopilot.replace("_", " ")}...`}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={fetching}
            className="flex-1 bg-[#050608] border border-white/10 text-gray-200 text-xs px-4 py-2.5 rounded-xl focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 font-sans"
          />
          <button
            type="submit"
            disabled={fetching || !input.trim()}
            className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-40 text-white p-2.5 rounded-xl flex items-center justify-center transition cursor-pointer"
          >
            <Send className="w-4 h-4 text-black font-extrabold" />
          </button>
        </form>
      </div>
    </div>
  );
}
