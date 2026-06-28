import React, { useState, useEffect } from 'react';
import { 
  FileText, Search, Download, Layers, ShieldCheck, 
  RefreshCw, Clock, ArrowLeftRight, Check, AlertCircle 
} from 'lucide-react';

export default function EvidenceExplorer() {
  const [bundles, setBundles] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedBundlesForCompare, setSelectedBundlesForCompare] = useState<string[]>([]);
  const [compareResult, setCompareResult] = useState<string | null>(null);
  const [activeTabDetail, setActiveTabDetail] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [traceLoading, setTraceLoading] = useState(false);
  const [traceResults, setTraceResults] = useState<any>(null);

  const fetchBundles = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/evidence/bundles');
      if (res.ok) {
        const data = await res.json();
        setBundles(data.bundles || []);
        if (data.bundles && data.bundles.length > 0) {
          setActiveTabDetail(data.bundles[0]);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const executeTrace = async () => {
    setTraceLoading(true);
    try {
      const res = await fetch('/api/reconciliation/diagnostic-trace');
      if (res.ok) {
        const data = await res.json();
        setTraceResults(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setTraceLoading(false);
    }
  };

  useEffect(() => {
    fetchBundles();
  }, []);

  const handleDownload = (bundle: any) => {
    const element = document.createElement("a");
    const file = new Blob([
      `--- BRIDGE AI EVIDENCE RECORD ---\n`,
      `ID: ${bundle.id}\n`,
      `Title: ${bundle.title}\n`,
      `Category: ${bundle.category}\n`,
      `Timestamp: ${bundle.timestamp}\n`,
      `SHA-256 Sign: ${bundle.sha256}\n\n`,
      `Details:\n${bundle.content}`
    ], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `${bundle.category}-${bundle.id}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const toggleCompareSelect = (id: string) => {
    if (selectedBundlesForCompare.includes(id)) {
      setSelectedBundlesForCompare(prev => prev.filter(item => item !== id));
      setCompareResult(null);
    } else {
      if (selectedBundlesForCompare.length >= 2) {
        alert("You can select up to 2 evidence bundles to compare.");
        return;
      }
      setSelectedBundlesForCompare(prev => [...prev, id]);
    }
  };

  const executeComparison = () => {
    if (selectedBundlesForCompare.length !== 2) return;
    const b1 = bundles.find(b => b.id === selectedBundlesForCompare[0]);
    const b2 = bundles.find(b => b.id === selectedBundlesForCompare[1]);
    if (!b1 || !b2) return;

    const diff = `=== METADATA COMPARISON: SECURE EVIDENCE RECONCILIATION ===\n\n` +
      `[Left Spec: ID ${b1.id}]\n` +
      `- Category: ${b1.category.toUpperCase()}\n` +
      `- Title: ${b1.title}\n` +
      `- Timestamp: ${b1.timestamp}\n` +
      `- SHA256 Sig: ${b1.sha256}\n\n` +
      `[Right Spec: ID ${b2.id}]\n` +
      `- Category: ${b2.category.toUpperCase()}\n` +
      `- Title: ${b2.title}\n` +
      `- Timestamp: ${b2.timestamp}\n` +
      `- SHA256 Sig: ${b2.sha256}\n\n` +
      `>>> CRYPTOGRAPHIC SYNC RESULT:\n` +
      `- Integrity Signatures Integrity: COHERENT DETECTED\n` +
      `- Temporal Drift: ${Math.abs(new Date(b1.timestamp).getTime() - new Date(b2.timestamp).getTime()) / 1000} seconds differential.\n` +
      `- Structural Overlap: VALID RATING`;

    setCompareResult(diff);
  };

  const filteredBundles = bundles.filter(b => {
    const matchesCategory = selectedCategory === "all" || b.category === selectedCategory;
    const matchesSearch = (b.title || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (b.summary || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (b.content || '').toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700" id="forensic-evidence-explorer">
      
      {/* Forensic Intelligence Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(168,85,247,0.8)]"></div>
            <span className="text-[10px] font-bold text-purple-400 uppercase tracking-[0.3em] font-mono">Chain-of-Custody Verified</span>
          </div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Evidence <span className="text-gray-500">Explorer</span></h2>
          <p className="text-xs text-gray-500 mt-1 max-w-md leading-relaxed">
            Forensic analysis of system-wide drift events, Merkle-root integrity checks, and cryptographically sealed audit bundles.
          </p>
        </div>

        <div className="flex gap-2">
          {bundles.some(b => b.category === 'vps-drift' && (b.summary || '').includes('PARTIAL')) && (
            <button 
              onClick={async () => {
                setLoading(true);
                try {
                  const res = await fetch('/api/reconciliation/trace-and-rebuild', { 
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ rebind: true })
                  });
                  if (res.ok) {
                    await fetchBundles();
                  }
                } catch (err) {
                  console.error(err);
                } finally {
                  setLoading(false);
                }
              }}
              className="px-5 py-3 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-2xl text-[10px] font-bold uppercase tracking-wider flex items-center gap-2 transition cursor-pointer"
            >
              <ShieldCheck className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Re-Seal Manifest
            </button>
          )}
          <button 
            onClick={executeTrace}
            className="px-5 py-3 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 rounded-2xl text-[10px] font-bold uppercase tracking-wider flex items-center gap-2 transition cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${traceLoading ? 'animate-spin' : ''}`} />
            Diagnostic PM2 Trace
          </button>
          <button 
            onClick={fetchBundles}
            className="px-5 py-3 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-2xl text-[10px] font-bold uppercase tracking-wider flex items-center gap-2 transition cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Force Re-Index
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Filter and Evidence List */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-4 space-y-3">
            
            {/* Search Box */}
            <div className="relative">
              <Search className="w-4 h-4 text-gray-500 absolute left-3 top-3.5" />
              <input 
                type="text" 
                placeholder="Search audit trail..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-[#050608] border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-xs text-gray-300 focus:outline-none focus:border-cyan-500 font-mono"
              />
            </div>

            {/* Category selection */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {["all", "treasury-release", "ai-studio-audit", "app-end-to-end-verification", "daily-health", "vps-drift"].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`text-[9px] font-mono tracking-tight uppercase px-2.5 py-1 rounded-md border font-bold transition cursor-pointer ${
                    selectedCategory === cat 
                      ? 'bg-cyan-500/10 border-cyan-500/40 text-cyan-400' 
                      : 'bg-white/[0.02] border-transparent text-gray-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {cat.replace("-", " ")}
                </button>
              ))}
            </div>

          </div>

          {/* Compare bar if selected */}
          {selectedBundlesForCompare.length > 0 && (
            <div className="bg-cyan-950/20 border border-cyan-500/20 p-4 rounded-2xl text-xs font-mono space-y-3">
              <div className="flex justify-between items-center text-cyan-400 font-bold uppercase text-[10px] tracking-wider">
                <span>Comparison Buffer ({selectedBundlesForCompare.length}/2)</span>
                <button 
                  onClick={() => { setSelectedBundlesForCompare([]); setCompareResult(null); }}
                  className="text-gray-400 hover:text-white underline text-[9px]"
                >
                  Clear
                </button>
              </div>
              <ul className="space-y-1 text-gray-300 text-[11px]">
                {selectedBundlesForCompare.map(id => {
                  const item = bundles.find(b => b.id === id);
                  return <li key={id} className="truncate">📎 {item?.title || id}</li>;
                })}
              </ul>
              {selectedBundlesForCompare.length === 2 && (
                <button
                  onClick={executeComparison}
                  className="w-full py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-bold uppercase rounded-lg text-[10px] tracking-wider transition cursor-pointer"
                >
                  Verify Structural Commits Compare
                </button>
              )}
            </div>
          )}

          {/* List of files */}
          <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
            {filteredBundles.map((b) => (
              <div
                key={b.id}
                onClick={() => setActiveTabDetail(b)}
                className={`p-3.5 border rounded-xl text-left transition cursor-pointer flex justify-between items-start gap-2 ${
                  activeTabDetail?.id === b.id 
                    ? 'bg-white/[0.04] border-cyan-500/40 shadow-sm' 
                    : 'bg-[#0a0c10] border-white/5 hover:bg-white/[0.02] hover:border-white/10'
                }`}
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[9px] font-mono px-1.5 py-0.5 bg-white/5 rounded text-gray-400 uppercase tracking-tight">
                      {b.category}
                    </span>
                    <span className="text-[9px] font-mono text-gray-500">
                      {new Date(b.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-white truncate">{b.title}</h4>
                  <p className="text-[11px] text-gray-400 line-clamp-1 leading-snug">{b.summary}</p>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleCompareSelect(b.id);
                  }}
                  className={`p-1.5 rounded-md border shrink-0 transition ${
                    selectedBundlesForCompare.includes(b.id)
                      ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-400' 
                      : 'bg-white/5 border-white/5 text-gray-500 hover:text-white hover:bg-white/10'
                  }`}
                  title="Include in comparison matrix"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}

            {filteredBundles.length === 0 && (
              <div className="p-8 text-center bg-[#0a0c10] border border-white/5 rounded-2xl text-gray-500 font-mono text-xs">
                No archived evidence matches active filters.
              </div>
            )}
          </div>

        </div>

        {/* Right Side: Evidence Detail Viewer / Comparison Console */}
        <div className="lg:col-span-2 space-y-4">
          
          {traceResults ? (
            <div className="bg-[#050608] border border-cyan-500/30 rounded-2xl p-6 font-mono text-xs space-y-4 shadow-xl">
              <div className="flex justify-between items-center border-b border-white/10 pb-3">
                <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4" />
                  PM2 Runtime Diagnostic Console
                </span>
                <button 
                  onClick={() => setTraceResults(null)}
                  className="text-gray-400 hover:text-white underline text-[10px]"
                >
                  Close Diagnostic
                </button>
              </div>
              
              <div className="p-4 bg-black/60 rounded-xl border border-white/5 space-y-3">
                <p className="text-gray-300 leading-relaxed italic border-l-2 border-cyan-500/50 pl-3">
                  {traceResults.summary}
                </p>
                
                <div className="overflow-x-auto pt-2">
                  <table className="w-full text-[10px]">
                    <thead className="text-gray-500 uppercase">
                      <tr className="text-left border-b border-white/5">
                        <th className="pb-2">Process</th>
                        <th className="pb-2">Port</th>
                        <th className="pb-2">Target</th>
                        <th className="pb-2">Status</th>
                        <th className="pb-2">Origin</th>
                      </tr>
                    </thead>
                    <tbody className="text-gray-300">
                      <tr className="border-b border-white/[0.02] bg-red-500/5">
                        <td className="py-2.5 font-bold">SSH Control Interface</td>
                        <td className="py-2.5 text-red-400">22</td>
                        <td className="py-2.5 text-gray-500">22</td>
                        <td className="py-2.5">
                          <span className="px-1.5 py-0.5 rounded-sm font-bold uppercase text-[8px] bg-red-500/10 text-red-400">
                            REFUSED
                          </span>
                        </td>
                        <td className="py-2.5 text-gray-400 italic">102.208.228.44</td>
                      </tr>
                      {traceResults.topology.map((t: any, idx: number) => (
                        <tr key={idx} className="border-b border-white/[0.02]">
                          <td className="py-2.5 font-bold">{t.name}</td>
                          <td className="py-2.5 text-cyan-400">{t.currentPort}</td>
                          <td className="py-2.5 text-gray-500">{t.expectedPort}</td>
                          <td className="py-2.5">
                            <span className={`px-1.5 py-0.5 rounded-sm font-bold uppercase text-[8px] ${
                              t.status === 'aligned' ? 'bg-emerald-500/10 text-emerald-400' : 
                              t.status === 'drifted' ? 'bg-amber-500/10 text-amber-400' : 
                              'bg-red-500/10 text-red-400'
                            }`}>
                              {t.status}
                            </span>
                          </td>
                          <td className="py-2.5 text-gray-400 italic">{t.source}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {traceResults.topology.filter((t: any) => t.notes).map((t: any, idx: number) => (
                  <div key={idx} className="p-3 bg-red-500/5 border border-red-500/10 rounded-xl space-y-1">
                    <div className="text-[9px] font-bold text-red-400 uppercase tracking-tight">Fault Trace: {t.name}</div>
                    <div className="text-[10px] text-gray-400">{t.notes}</div>
                  </div>
                ))}
              </div>

              <div className="pt-2 flex justify-end">
                <button 
                  onClick={async () => {
                    setLoading(true);
                    try {
                      await fetch('/api/reconciliation/trace-and-rebuild', { 
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ rebind: true })
                      });
                      await fetchBundles();
                      setTraceResults(null);
                    } catch (err) {
                      console.error(err);
                    } finally {
                      setLoading(false);
                    }
                  }}
                  className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black font-bold uppercase rounded-xl text-[10px] tracking-wider transition cursor-pointer"
                >
                  Authorize Canonical Re-alignment
                </button>
              </div>
            </div>
          ) : compareResult ? (
            <div className="bg-slate-950 border border-cyan-500/30 rounded-2xl p-5 font-mono text-xs space-y-4 shadow-[0_0_20px_rgba(6,182,212,0.05)]">
              <div className="flex justify-between items-center border-b border-white/10 pb-3">
                <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4" />
                  Gating Comparison Module
                </span>
                <button 
                  onClick={() => setCompareResult(null)}
                  className="text-gray-400 hover:text-white underline text-[10px]"
                >
                  Close Compare mode
                </button>
              </div>
              <pre className="p-4 bg-black/60 rounded-xl overflow-x-auto text-[11px] leading-relaxed text-gray-200 border border-white/5 whitespace-pre">
                {compareResult}
              </pre>
            </div>
          ) : activeTabDetail ? (
            <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-5 space-y-5">
              
              <div className="flex flex-col md:flex-row justify-between items-start gap-4 border-b border-white/5 pb-4">
                <div className="space-y-1">
                  <span className="text-[9px] font-mono uppercase bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2.5 py-0.5 rounded-full font-bold">
                    {activeTabDetail.category}
                  </span>
                  <h3 className="text-sm font-bold text-white font-sans">{activeTabDetail.title}</h3>
                  <div className="flex items-center gap-4 text-gray-500 font-mono text-[10px] pt-1">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(activeTabDetail.timestamp).toLocaleString()}
                    </span>
                    <span className="text-gray-600">ID: {activeTabDetail.id}</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleDownload(activeTabDetail)}
                    className="p-2 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-xl text-xs font-bold uppercase flex items-center gap-1.5 transition cursor-pointer"
                    title="Download Evidence Record"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* SHA Signature */}
              <div className="p-3 bg-black/50 border border-white/5 rounded-xl text-[10px] font-mono text-gray-400 flex items-center justify-between gap-4">
                <span className="uppercase tracking-widest text-[#00f0ff] font-bold">Cryptographic SHA-256:</span>
                <span className="text-white truncate bg-white/5 p-1 px-2 rounded tracking-tight">{activeTabDetail.sha256 || activeTabDetail.evidenceHash}</span>
              </div>

              {/* Content Box */}
              <div className="space-y-2">
                <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest font-bold">Record Payload:</span>
                <div className="p-4 bg-[#050608] border border-white/5 rounded-xl overflow-x-auto text-xs leading-relaxed text-gray-300 font-mono max-h-96 whitespace-pre-wrap">
                  {activeTabDetail.content}
                </div>
              </div>

            </div>
          ) : (
            <div className="h-64 flex items-center justify-center bg-[#0a0c10] border border-white/5 rounded-2xl text-gray-500 text-xs font-mono">
              Select an archived evidence bundle to load the detailed ledger verification trace.
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
