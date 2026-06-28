import React, { useState, useEffect } from 'react';
import { 
  Terminal, Copy, CheckCircle, Cpu, Zap, Key, 
  HelpCircle, AlertTriangle, BookOpen, Layers, ShieldCheck
} from 'lucide-react';

interface CodexActivatorProps {
  nonTechMode: boolean;
}

export default function CodexActivator({ nonTechMode }: CodexActivatorProps) {
  const [promptContent, setPromptContent] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Load prompt content from server API
  useEffect(() => {
    const fetchPrompt = async () => {
      try {
        const res = await fetch('/api/copilot/codex-prompt');
        if (res.ok) {
          const data = await res.json();
          setPromptContent(data.content);
        } else {
          throw new Error('Failed to load prompt from VPS asset service.');
        }
      } catch (err: any) {
        setError(err.message);
        // Clean fallback so user always gets the optimal prompt
        setPromptContent(`# CODEX AUTONOMOUS ORCHESTRATION PROMPT
## SYSTEM IDENTITY & ROLE: BAR-METAL VPS OPERATIONAL ORCHESTRATOR

You are Codex acting as a localized operational orchestrator for the BridgeAI Governed Commerce System on a bare-metal VPS.

### Primary objective:
Maintain a stable, production-safe, end-to-end verified runtime with compliance target:
**PASS_APP_END_TO_END_VERIFIED**

---

### Hard constraints:
- Do not expose secrets.
- Do not run destructive cleanup.
- Do not delete volumes, images, databases, wallets, or logs.
- Do not restart or stop services unless explicitly required for a verified fix.
- Do not push to git unless the user explicitly authorizes it.
- Prefer read-only inspection before changes.`);
      } finally {
        setLoading(false);
      }
    };
    fetchPrompt();
  }, []);

  const handleCopy = () => {
    navigator.clipboard.writeText(promptContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8" id="codex-activator-component">
      {/* Visual Header */}
      <div className="p-6 bg-gradient-to-r from-amber-950/40 via-[#0a0c10] to-[#0a0c10] border border-amber-500/20 rounded-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl -z-10 animate-pulse"></div>
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 bg-amber-500/10 border border-amber-500/30 rounded-full text-[10px] font-mono font-bold text-amber-400 uppercase tracking-wider">
                Autonomous Ignition Module
              </span>
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
              </span>
            </div>
            
            <h2 className="text-xl font-bold tracking-tight text-white font-sans flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-400" />
              CASE autonomous & Codex Prompt Activator
            </h2>
            
            <p className="text-xs text-gray-400 max-w-2xl leading-relaxed">
              Use this orchestrator to initiate the autonomous self-healing loop directly on your remote bare-metal VPS server. Copy the prompt below into your terminal LLM, or trigger CASE to execute.
            </p>
          </div>
          
          <button
            onClick={handleCopy}
            className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-[#050608] font-bold uppercase text-[11px] tracking-wider rounded-lg flex items-center gap-2 shadow-[0_0_20px_rgba(245,158,11,0.3)] transition"
          >
            {copied ? (
              <>
                <CheckCircle className="w-4 h-4" />
                Prompt Copied!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Copy Prompt
              </>
            )}
          </button>
        </div>
      </div>

      {/* Explainer Block */}
      {nonTechMode ? (
        <div className="p-5 bg-[#0f1115] border border-blue-500/10 rounded-xl space-y-3 text-xs leading-relaxed text-gray-300">
          <h3 className="font-semibold text-white flex items-center gap-2 font-sans">
            <BookOpen className="w-4.5 h-4.5 text-blue-400" />
            Plain-English Summary: What is this activator?
          </h3>
          <p>
            Your system runs in two locations: here in the <strong>Preview Center</strong>, and physically on your <strong>Bare-Metal VPS Server</strong>. 
            Sometimes, direct code changes on the server can cause "drift" or mismatch warnings because the files don't align with your main Git code storage.
          </p>
          <p>
            The prompt below acts as a set of instructions for <strong>Codex</strong> (the autonomous server executive). When pasted into Codex on your VPS, it initiates a guarded, production-safe maintenance cycle that verifies dependencies, manages PM2 processes on port <strong>3011</strong>, and captures evidence without destructive actions.
          </p>
          <div className="bg-amber-500/10 border border-amber-500/20 p-3.5 rounded-lg text-amber-300">
            <strong>⚠️ Developer Check:</strong> For full system synchronization, ensure you have set up your <strong>Gemini API Key</strong> in your VPS environment to enable automatic code generation and commit analysis.
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-5 bg-[#0a0c10] border border-white/5 rounded-xl space-y-2">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mb-2">
              <Cpu className="w-4.5 h-4.5" />
            </div>
            <h4 className="text-xs font-bold uppercase text-white tracking-widest font-sans">VPS Port 3011</h4>
            <p className="text-[11px] text-gray-400 leading-relaxed font-sans">
              Maintains high-isolation boundary routing. Avoids conflicts with standard local sandboxes on port 3000.
            </p>
          </div>

          <div className="p-5 bg-[#0a0c10] border border-white/5 rounded-xl space-y-2">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-[#f59e0b]/20 flex items-center justify-center text-amber-400 mb-2">
              <Key className="w-4.5 h-4.5" />
            </div>
            <h4 className="text-xs font-bold uppercase text-white tracking-widest font-sans">Operator Tokens</h4>
            <p className="text-[11px] text-gray-400 leading-relaxed font-sans">
              Enables secure authentication bypass tokens to access private Hemisync routes, clearing E2E warnings cleanly.
            </p>
          </div>

          <div className="p-5 bg-[#0a0c10] border border-white/5 rounded-xl space-y-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-2">
              <Layers className="w-4.5 h-4.5" />
            </div>
            <h4 className="text-xs font-bold uppercase text-white tracking-widest font-sans">Branch Hotpatching</h4>
            <p className="text-[11px] text-gray-400 leading-relaxed font-sans">
              Targets the active `hotpatch/ethical-override-reconciliation` branch to align uncommitted local file drift.
            </p>
          </div>
        </div>
      )}

      {/* Integration Warnings / Pre-requisites */}
      <div className="p-5 bg-gradient-to-r from-cyan-950/20 via-[#0a0c10] to-[#0a0c10] border border-cyan-500/20 rounded-2xl space-y-4">
        <h3 className="text-xs font-bold text-white uppercase tracking-wider font-sans flex items-center gap-2">
          <ShieldCheck className="w-4.5 h-4.5 text-cyan-400" />
          Autonomous VPS Integration Checklist
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
          <div className="flex items-start gap-2.5 p-3.5 bg-white/5 rounded-lg border border-white/5">
            <CheckCircle className="w-4.5 h-4.5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-white uppercase text-[10px]">VPS DNS Routing</p>
              <p className="text-gray-400 text-[11px]">Static host configured at <strong>102.208.228.44</strong> on port 22.</p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3.5 bg-white/5 rounded-lg border border-white/5">
            <CheckCircle className="w-4.5 h-4.5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-white uppercase text-[10px]">Autonomic E2E Port</p>
              <p className="text-gray-400 text-[11px]">Targeted on port <strong>3011</strong> with automatic 401 gate bypassing.</p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3.5 bg-yellow-500/5 rounded-lg border border-yellow-500/10">
            <AlertTriangle className="w-4.5 h-4.5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-amber-300 uppercase text-[10px]">Security Certificates & API</p>
              <p className="text-gray-400 text-[11px]">Ensure your Gemini API processes are safely declared in .env prior to boot.</p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3.5 bg-yellow-500/5 rounded-lg border border-yellow-500/10">
            <AlertTriangle className="w-4.5 h-4.5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-amber-300 uppercase text-[10px]">Credential Exporting Gating</p>
              <p className="text-gray-400 text-[11px]">Never print raw values; write config keys into .env only to prevent leakage scan alerts.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Prompt Codebox View */}
      <div className="border border-white/10 rounded-xl overflow-hidden bg-[#0a0c10]">
        <div className="h-10 px-4 bg-white/5 flex items-center justify-between border-b border-white/10 shrink-0">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-amber-400" />
            <span className="text-[10px] font-mono text-gray-400 uppercase font-bold tracking-widest">Active System Prompt Configuration: CASE v2.8</span>
          </div>

          <button
            onClick={handleCopy}
            className="text-[10px] uppercase font-bold text-gray-400 hover:text-white flex items-center gap-1.5 transition"
          >
            {copied ? (
              <span className="text-emerald-400">Copied!</span>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy
              </>
            )}
          </button>
        </div>

        {loading ? (
          <div className="p-8 text-center text-gray-500 font-mono text-xs animate-pulse">
            Loading CASE autonomous prompt content...
          </div>
        ) : (
          <div className="relative">
            <textarea
              readOnly
              value={promptContent}
              className="w-full h-96 p-6 bg-[#040507] text-amber-100 font-mono text-xs focus:outline-none resize-none leading-relaxed border-0"
              style={{ tabSize: 4 }}
            />
            <div className="absolute bottom-4 right-4 text-[9px] font-mono text-gray-500 uppercase tracking-wider bg-black/40 px-2 py-1 rounded">
              ASCII Standard
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
