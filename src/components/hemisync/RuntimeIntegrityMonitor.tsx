import React from "react";
import { ShieldCheck, Server, AlertTriangle } from "lucide-react";

interface RuntimeIntegrityMonitorProps {
  runtimeAuthority: string | null;
}

export default function RuntimeIntegrityMonitor({
  runtimeAuthority,
}: RuntimeIntegrityMonitorProps) {
  // Extract "Current Truth" section from the markdown content
  let currentTruthContent = "";
  if (runtimeAuthority) {
    const currentTruthMatch = runtimeAuthority.match(
      /### Current Truth\n+([\s\S]*?)(?=\n###|$)/
    );
    if (currentTruthMatch && currentTruthMatch[1]) {
      currentTruthContent = currentTruthMatch[1].trim();
    }
  }

  return (
    <div className="bg-gray-900 border border-emerald-500/30 rounded-lg p-6 mb-8 shadow-[0_0_15px_rgba(16,185,129,0.1)] relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-0 right-0 p-4 opacity-10">
        <Server className="h-32 w-32 text-emerald-500" />
      </div>

      <div className="flex items-center space-x-3 mb-6 relative z-10">
        <div className="p-2 bg-emerald-500/20 rounded-md">
          <ShieldCheck className="h-6 w-6 text-emerald-400" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-emerald-400 font-mono tracking-tight">
            Runtime Integrity Monitor
          </h2>
          <p className="text-sm text-gray-400 font-mono mt-1">
            Authoritative Governance Instructions
          </p>
        </div>
      </div>

      {runtimeAuthority ? (
        <div className="space-y-4 relative z-10">
          <div className="bg-gray-950 border border-gray-800 rounded-md p-5">
            <h3 className="text-sm font-bold text-gray-300 uppercase tracking-wider mb-4 flex items-center border-b border-gray-800 pb-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 mr-2 animate-pulse"></span>
              Current Truth
            </h3>
            <div className="prose prose-invert prose-emerald max-w-none prose-sm font-mono">
              {currentTruthContent ? (
                <div dangerouslySetInnerHTML={{ __html: parseMarkdown(currentTruthContent) }} />
              ) : (
                <p className="text-gray-500 italic">No current truth instructions found.</p>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-center p-8 bg-gray-950 rounded-md border border-gray-800 relative z-10">
          <div className="animate-pulse flex items-center space-x-2 text-gray-500">
            <Server className="h-5 w-5" />
            <span className="font-mono text-sm">Fetching runtime authority instructions...</span>
          </div>
        </div>
      )}
    </div>
  );
}

// Simple markdown parser for bold and list items
function parseMarkdown(text: string) {
  let html = text;
  // Bold
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  
  // Lists
  html = html.replace(/^- (.*)$/gm, '<li class="ml-4 mb-2 flex items-start"><span class="mr-2 text-emerald-500">•</span> <span>$1</span></li>');
  
  // Inline code
  html = html.replace(/`([^`]+)`/g, '<code class="bg-gray-800 text-emerald-300 px-1 py-0.5 rounded text-xs">$1</code>');
  
  // Wrap lists in ul
  if (html.includes('<li')) {
    html = '<ul class="space-y-1">' + html + '</ul>';
  }
  
  return html;
}
