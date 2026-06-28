import React from 'react';
import { Sparkles, RefreshCw } from 'lucide-react';
import Markdown from 'react-markdown';

interface GeminiAnalyticsProps {
  aiLoading: boolean;
  aiSummary: string;
  runAiSummarize: () => void;
}

export default function GeminiAnalytics({ aiLoading, aiSummary, runAiSummarize }: GeminiAnalyticsProps) {
  return (
    <div className="bg-[#0a0c10] border border-cyan-500/10 rounded-2xl p-6 relative overflow-hidden" id="gemini-analytical-summaries">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
        <div>
          <span className="text-[10px] font-mono text-cyan-400 tracking-wider font-bold block uppercase mb-1">Cognitive Diagnostics</span>
          <h3 className="text-sm font-semibold text-white flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" /> Google Gemini Telemetry AI Inspector
          </h3>
          <p className="text-xs text-gray-400 mt-1 font-sans">
            Invokes server-side Gemini analytics to query active buffers, find performance bottlenecks, and generate prescriptive terminal fixes.
          </p>
        </div>
        <button
          onClick={runAiSummarize}
          disabled={aiLoading}
          className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-sans font-bold text-xs px-4 py-2.5 rounded-xl disabled:opacity-40 transition shrink-0 cursor-pointer flex items-center gap-1.5"
        >
          {aiLoading ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Ingesting Telemetry...
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5" /> Analyze Cluster
            </>
          )}
        </button>
      </div>

      {aiSummary ? (
        <div className="bg-black/45 border border-white/5 rounded-2xl p-5 font-sans leading-relaxed text-xs text-gray-300">
          <div className="markdown-body prose prose-invert prose-xs max-w-none">
            <Markdown>{aiSummary}</Markdown>
          </div>
        </div>
      ) : (
        <div className="h-20 bg-black/20 rounded-2xl border border-white/5 border-dashed flex items-center justify-center text-center text-gray-500 text-xs font-sans">
          Click is required to initiate live VPS telemetry analyzer sequences using server-side Gemini.
        </div>
      )}
    </div>
  );
}
