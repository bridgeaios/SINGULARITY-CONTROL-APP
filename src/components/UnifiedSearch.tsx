import React, { useState, useEffect } from 'react';
import { 
  Search, Terminal, Database, Shield, GitPullRequest, 
  HelpCircle, Sparkles, Filter, ChevronRight, Activity, Cpu 
} from 'lucide-react';
import { VPSState } from '../types.js';

interface UnifiedSearchProps {
  vpsState: VPSState;
}

export default function UnifiedSearch({ vpsState }: UnifiedSearchProps) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const [activeFilter, setActiveFilter] = useState<string>("all");

  const runGlobalSearch = () => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    setLoading(true);

    const matchString = (str: string | undefined | null) => {
      if (!str) return false;
      return str.toLowerCase().includes(query.toLowerCase());
    };

    const tempResults: any[] = [];

    // 1. Audit Logs
    vpsState.auditLogs.forEach(log => {
      if (matchString(log.action) || matchString(log.details) || matchString(log.userEmail)) {
        tempResults.push({
          id: log.id,
          type: "Audit Log",
          title: log.action,
          subtitle: `By ${log.userEmail} (${log.userRole})`,
          badge: "audit",
          desc: log.details,
          time: log.timestamp
        });
      }
    });

    // 2. Hemisync / VPS Drift Files
    vpsState.driftFiles.forEach(file => {
      if (matchString(file.filePath) || matchString(file.status) || matchString(file.vpsDiff)) {
        tempResults.push({
          id: `drift-${file.filePath}`,
          type: "Hemisync Drift",
          title: `Drift File: ${file.filePath.split('/').pop()}`,
          subtitle: `Path: ${file.filePath} | Status: ${file.status.toUpperCase()}`,
          badge: "drift",
          desc: "Uncommitted local code differences identified on bare-metal host filesystem.",
          time: file.lastModifiedVPS
        });
      }
    });

    // 3. Treasury Details
    const treasuryQuery = String(vpsState.businessMetrics.treasuryTotal);
    if (matchString("Central Treasury") || matchString("treasury") || matchString(treasuryQuery)) {
      tempResults.push({
        id: "treasury-general",
        type: "Treasury Status",
        title: "Central Ledger Accounts",
        subtitle: `Total balance: $${vpsState.businessMetrics.treasuryTotal} USD`,
        badge: "treasury",
        desc: `Monthly Operational Burn: $${vpsState.businessMetrics.monthlyBurn} | UBI Allocated Dividend: $${vpsState.businessMetrics.ubiAllocation}`,
        time: new Date().toISOString()
      });
    }

    // 4. Knowledge Base Collections (using preset items from Codex)
    const KNOWLEDGE_ITEMS = [
      { name: "Swarms Cognitive Rules vector index", items: "42,510 vectors", state: "Coherent RAG active" },
      { name: "Legal compliance boundaries", items: "15,800 entries", state: "Dual-Hemisphere aligned" },
      { name: "YouTube skill-set commands", items: "12,940 items", state: "Syncing" }
    ];
    KNOWLEDGE_ITEMS.forEach(kb => {
      if (matchString(kb.name) || matchString(kb.items) || matchString(kb.state)) {
        tempResults.push({
          id: `kb-${kb.name}`,
          type: "Knowledge Base",
          title: kb.name,
          subtitle: `Payload: ${kb.items}`,
          badge: "knowledge",
          desc: `Coherent search database availability status: ${kb.state}.`,
          time: new Date().toISOString()
        });
      }
    });

    // 5. AI Studio Auditing
    if (matchString("AI Studio") || matchString("credentials") || matchString("bypass")) {
      tempResults.push({
        id: "ai-studio-general",
        type: "AI Studio Metrics",
        title: "Model Boundaries Status & Authorization",
        subtitle: "Models in use: gemini-3.5-flash",
        badge: "aistudio",
        desc: "Strict automated scans verified; 0 credential leakage check occurred.",
        time: new Date().toISOString()
      });
    }

    // 6. Active Swarm Agents
    vpsState.agents.forEach(agent => {
      if (matchString(agent.name) || matchString(agent.currentTask) || matchString(agent.status)) {
        tempResults.push({
          id: agent.id,
          type: "Agent Operator",
          title: agent.name,
          subtitle: `Status: ${agent.status.toUpperCase()} | Task: ${agent.currentTask}`,
          badge: "agents",
          desc: `Agent Cognitive Utilization: ${agent.utilization}% | Cost quota: $${agent.hourlyCost}/hr`,
          time: new Date().toISOString()
        });
      }
    });

    setResults(tempResults);
    setLoading(false);
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      runGlobalSearch();
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  const filteredResults = results.filter(item => {
    if (activeFilter === "all") return true;
    return item.badge === activeFilter;
  });

  return (
    <div className="space-y-6 animate-fade-in" id="unified-global-search">
      
      {/* Dynamic search container */}
      <div className="p-6 bg-[#0a0c10] border border-white/10 rounded-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl -z-10 animate-pulse"></div>

        <div className="space-y-4">
          <div className="space-y-1">
            <span className="text-[9px] font-mono text-cyan-405 font-bold uppercase tracking-widest block">
              ENTERPRISE SEARCH
            </span>
            <h3 className="text-sm font-bold uppercase text-white font-sans flex items-center gap-1.5">
              <Search className="w-4 h-4 text-[#00f0ff]" />
              Unified Cognitive Search Center
            </h3>
            <p className="text-xs text-gray-400">
              Query variables, ledger indices, drift file structures, and active swarm telemetry across Singularity VPS hemispheres.
            </p>
          </div>

          {/* Large search query input */}
          <div className="relative">
            <Search className="w-5 h-5 text-gray-500 absolute left-4 top-4" />
            <input 
              type="text" 
              placeholder="Type keywords (e.g. 'ceo_twin', 'audit', 'treasury', 'payout', 'Broker', 'RAG')..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-[#050608] border-2 border-white/10 focus:border-cyan-500 rounded-xl pl-12 pr-4 py-3.5 text-xs text-gray-200 focus:outline-none font-mono placeholder:text-gray-600 shadow-[inset_0_2px_4px_rgba(0,0,0,0.6)]"
              autoFocus
            />
          </div>

          {/* Quick Filters */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {[
              { id: "all", label: "Show All" },
              { id: "audit", label: "Audit Logs" },
              { id: "drift", label: "Hemisync Drift" },
              { id: "treasury", label: "Crypto Treasury" },
              { id: "knowledge", label: "RAG Knowledge" },
              { id: "aistudio", label: "AI Studio" },
              { id: "agents", label: "Swarm Agents" }
            ].map(f => (
              <button
                key={f.id}
                onClick={() => setActiveFilter(f.id)}
                className={`text-[10px] font-mono uppercase px-3 py-1.5 rounded-lg border font-bold transition cursor-pointer ${
                  activeFilter === f.id 
                    ? 'bg-cyan-500/10 border-cyan-500/40 text-cyan-400 font-extrabold shadow-[0_0_10px_rgba(6,182,212,0.1)]' 
                    : 'bg-white/[0.02] border-white/5 text-gray-500 hover:text-white hover:bg-white/5'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

        </div>
      </div>

      {/* Results panel */}
      {query.trim() ? (
        <div className="space-y-4">
          <div className="flex justify-between items-center px-2">
            <span className="text-[10px] font-mono text-gray-400 capitalize">
              Found {filteredResults.length} index matches for &ldquo;{query}&rdquo;
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredResults.map(item => (
              <div 
                key={item.id}
                className="bg-[#0a0c10] border border-white/10 rounded-xl p-4 flex flex-col justify-between hover:bg-white/[0.012] hover:border-white/15 transition space-y-3 font-mono text-xs"
              >
                <div className="space-y-1.5">
                  <div className="flex justify-between items-start gap-2">
                    <span className="text-[9px] bg-white/5 border border-white/10 text-gray-400 px-2 py-0.5 rounded uppercase tracking-wider font-extrabold">
                      {item.type}
                    </span>
                    <span className="text-[9px] text-gray-500">
                      {new Date(item.time).toLocaleTimeString()}
                    </span>
                  </div>

                  <h4 className="text-xs font-bold text-white leading-tight">{item.title}</h4>
                  <p className="text-[10px] text-gray-500">{item.subtitle}</p>
                  <p className="text-[11px] text-gray-300 font-sans leading-relaxed">{item.desc}</p>
                </div>

                <div className="pt-2 border-t border-white/5 flex justify-between items-center text-[9px] text-gray-500">
                  <span>ID Index: {item.id}</span>
                  <div className="flex items-center gap-1.5 text-cyan-400">
                    <span>Explore Row</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            ))}

            {filteredResults.length === 0 && (
              <div className="p-12 text-center col-span-2 bg-[#0a0c10] border border-white/5 rounded-2xl font-mono text-xs text-gray-500">
                No indexed variables matched your filter parameters.
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="p-12 text-center bg-[#0a0c10]/40 border border-white/5 rounded-2xl font-mono text-xs text-gray-500 space-y-2">
          <Sparkles className="w-6 h-6 text-cyan-400 animate-pulse mx-auto opacity-30" />
          <p>The system is primed. Type your query above to index variables globally in real-time.</p>
        </div>
      )}

    </div>
  );
}
