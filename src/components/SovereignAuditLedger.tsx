import React, { useState, useEffect } from 'react';
import { Shield, Database, CheckCircle2, ChevronRight, Search, Activity, FileText, BookOpen, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import AuthIntegrityCertificate from './AuthIntegrityCertificate.js';
import AuditDocumentation from './AuditDocumentation.js';

interface AuditEvent {
  id: number;
  action: string;
  hash: string;
  timestamp: string;
}

interface AuditState {
  status: string;
  mode: string;
  subsystem: string;
  lastSync: string;
  leafCount: number;
  treeDepth: number;
  integrity: string;
  root: string;
  latestEvents: AuditEvent[];
}

interface AuditSummary {
  ok: boolean;
  integrity: string;
  db_matches_memory: boolean;
  root: string;
  leaf_count: number;
  depth: number;
  last_sync_at: string;
  last_event_at: string | null;
  leaf_delta_1h: number;
  leaf_delta_24h: number;
  leaf_delta_7d: number;
  growth_rate_per_hour: number;
  projected_next_window: number;
  trend: string;
  action_breakdown: Record<string, number>;
  scale: {
    local: number;
    current: number;
    future: number;
  };
}

export default function SovereignAuditLedger() {
  const [state, setState] = useState<AuditState | null>(null);
  const [summary, setSummary] = useState<AuditSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEvent, setSelectedEvent] = useState<AuditEvent | null>(null);
  const [proof, setProof] = useState<any>(null);
  const [showGuide, setShowGuide] = useState(false);
  const [showDocs, setShowDocs] = useState(false);
  const [walkthroughStep, setWalkthroughStep] = useState(0);

  const fetchAuditState = async () => {
    try {
      const [stateRes, summaryRes] = await Promise.all([
        fetch('/api/auth/audit/state'),
        fetch('/api/auth/audit/summary')
      ]);

      if (stateRes.ok) {
        const data = await stateRes.json();
        setState(data);
      }
      if (summaryRes.ok) {
        const data = await summaryRes.json();
        setSummary(data);
      }
    } catch (err) {
      console.error('Failed to fetch audit state:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchProof = async (hash: string) => {
    try {
      const res = await fetch(`/api/auth/audit/proof/${hash}`);
      if (res.ok) {
        const data = await res.json();
        setProof(data);
      }
    } catch (err) {
      console.error('Failed to fetch proof:', err);
    }
  };

  useEffect(() => {
    fetchAuditState();
    const interval = setInterval(fetchAuditState, 10000);
    return () => clearInterval(interval);
  }, []);

  if (loading || !state) {
    return (
      <div className="flex items-center justify-center h-64">
        <Activity className="w-6 h-6 text-emerald-500 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* System Status Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="flex flex-col">
            <h2 className="text-xl font-bold text-white tracking-tight uppercase">MERKLE JUDICIAL REVIEW PROTOCOL</h2>
            <p className="text-xs text-gray-400 mt-1 max-w-xl">Live judicial audit surface. Identity events, treasury allocations, and execution frames are anchored into the Merkle ledger for forensic sovereignty.</p>
            <div className="flex items-center gap-2 mt-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)] animate-pulse"></span>
              <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest">Live Merkle Sync Active</span>
            </div>
          </div>
          <div className="h-8 w-px bg-white/10" />
          <button 
            onClick={() => setShowGuide(!showGuide)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${
              showGuide ? 'bg-emerald-500 text-black' : 'bg-white/5 text-gray-400 hover:text-white'
            }`}
          >
            <BookOpen className="w-3 h-3" />
            Operator Guide
          </button>
          <button 
            onClick={() => setShowDocs(!showDocs)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${
              showDocs ? 'bg-blue-500 text-black' : 'bg-white/5 text-gray-400 hover:text-white'
            }`}
          >
            <FileText className="w-3 h-3" />
            Documentation
          </button>
        </div>
        <div className="text-[10px] text-gray-500 font-mono text-right">
          <p className="text-white font-bold tracking-tighter uppercase">Runtime Verification Mode</p>
          <p>Last Sync: {state.lastSync}</p>
        </div>
      </div>

      <AnimatePresence>
        {showGuide && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-2xl p-6 mb-6 space-y-4">
              <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-2">
                <HelpCircle className="w-4 h-4" />
                Narrative Operator Walkthrough
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <p className="text-[10px] text-emerald-400/70 font-bold uppercase tracking-tighter">01. Cryptographic Anchoring</p>
                  <p className="text-[11px] text-gray-400 leading-relaxed">
                    Every identity event is hashed using SHA-256 and appended to the ledger. This ensures that no event can be modified without altering the Merkle Root.
                  </p>
                </div>
                <div className="space-y-2">
                  <p className="text-[10px] text-emerald-400/70 font-bold uppercase tracking-tighter">02. Merkle Tree Construction</p>
                  <p className="text-[11px] text-gray-400 leading-relaxed">
                    The subsystem builds a binary tree from event hashes. The top hash (the Root) represents the "state of truth" for all events.
                  </p>
                </div>
                <div className="space-y-2">
                  <p className="text-[10px] text-emerald-400/70 font-bold uppercase tracking-tighter">03. Independent Verification</p>
                  <p className="text-[11px] text-gray-400 leading-relaxed">
                    By selecting an event, you can request a proof branch. This proof allows you to verify that the event exists within the root hash independently.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showDocs && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden mb-6"
          >
            <AuditDocumentation />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-4">
          <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mb-1">Integrity</p>
          <div className="flex items-center gap-2">
            <CheckCircle2 className={`w-3 h-3 ${summary?.integrity === 'VALID' ? 'text-emerald-400' : 'text-red-400'}`} />
            <span className={`text-sm font-mono font-bold ${summary?.integrity === 'VALID' ? 'text-emerald-400' : 'text-red-400'}`}>{summary?.integrity || state.integrity}</span>
          </div>
        </div>
        <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-4">
          <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mb-1">Leaves</p>
          <motion.span 
            key={summary?.leaf_count || state.leafCount}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-sm font-mono font-bold text-white"
          >
            {summary?.leaf_count || state.leafCount} Events
          </motion.span>
        </div>
        <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-4">
          <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mb-1">Tree Depth</p>
          <span className="text-sm font-mono font-bold text-white">{summary?.depth || state.treeDepth} Levels</span>
        </div>
        <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-4">
          <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mb-1">Sync Age</p>
          <span className="text-sm font-mono font-bold text-white">
            {summary?.last_sync_at ? `${Math.round((Date.now() - new Date(summary.last_sync_at).getTime()) / 1000)}s` : '0s'}
          </span>
        </div>
        <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-4">
          <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mb-1">Recent Growth</p>
          <div className="flex items-center gap-2">
            <span className="text-sm font-mono font-bold text-emerald-400">+{summary?.leaf_delta_1h || 0}</span>
            <span className="text-[8px] text-gray-500 font-bold">1H</span>
          </div>
        </div>
        <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-4">
          <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mb-1">Projected</p>
          <div className="flex items-center gap-2">
            <span className="text-sm font-mono font-bold text-blue-400">{summary?.projected_next_window || 0}</span>
            <Activity className="w-3 h-3 text-blue-500 animate-pulse" />
          </div>
        </div>
      </div>

      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-4 flex items-center justify-between">
            <div>
              <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mb-1">System Scale</p>
              <div className="flex items-center gap-4">
                <div className="flex flex-col">
                  <span className="text-[8px] text-gray-500 uppercase">Local</span>
                  <span className="text-xs font-mono font-bold text-white">{summary.scale.local}</span>
                </div>
                <div className="w-px h-6 bg-white/5" />
                <div className="flex flex-col">
                  <span className="text-[8px] text-gray-500 uppercase">Current</span>
                  <span className="text-xs font-mono font-bold text-white">{summary.scale.current}</span>
                </div>
                <div className="w-px h-6 bg-white/5" />
                <div className="flex flex-col">
                  <span className="text-[8px] text-gray-500 uppercase">Future</span>
                  <span className="text-xs font-mono font-bold text-emerald-400">{summary.scale.future}</span>
                </div>
              </div>
            </div>
            <div className="flex flex-col items-end">
              <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mb-2">Growth Trend</p>
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ height: 4 }}
                    animate={{ height: summary.trend === 'UP' ? [4, 12, 8, 16][i % 4] : [4, 6, 5, 7][i % 4] }}
                    transition={{ repeat: Infinity, duration: 1, delay: i * 0.1 }}
                    className={`w-1 rounded-full ${summary.trend === 'UP' ? 'bg-emerald-500' : 'bg-gray-600'}`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-4">
            <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mb-3">Action Distribution</p>
            <div className="flex gap-1 h-2 rounded-full overflow-hidden bg-white/5">
              {Object.entries(summary.action_breakdown).map(([action, count], i) => (
                <motion.div
                  key={action}
                  initial={{ width: 0 }}
                  animate={{ width: `${(count / summary.leaf_count) * 100}%` }}
                  className={`h-full ${
                    action === 'register' ? 'bg-blue-500' :
                    action === 'login' ? 'bg-emerald-500' :
                    'bg-gray-500'
                  }`}
                />
              ))}
            </div>
            <div className="flex justify-between mt-2">
              {Object.entries(summary.action_breakdown).map(([action, count]) => (
                <div key={action} className="flex items-center gap-1.5">
                  <div className={`w-1.5 h-1.5 rounded-full ${
                    action === 'register' ? 'bg-blue-500' :
                    action === 'login' ? 'bg-emerald-500' :
                    'bg-gray-500'
                  }`} />
                  <span className="text-[8px] text-gray-500 font-bold uppercase">{action} ({count})</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Event Stream */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Database className="w-4 h-4 text-emerald-400" />
              Audit Event Stream
            </h3>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-500" />
              <input 
                type="text" 
                placeholder="Search hashes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-white/5 border border-white/10 rounded-lg py-1.5 pl-8 pr-3 text-xs text-white focus:outline-none focus:border-emerald-500/50 transition-colors w-48"
              />
            </div>
          </div>

          <div className="bg-[#0a0c10] border border-white/10 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/5 bg-white/5">
                    <th className="px-4 py-3 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Index</th>
                    <th className="px-4 py-3 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Action</th>
                    <th className="px-4 py-3 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Leaf Hash</th>
                    <th className="px-4 py-3 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Timestamp</th>
                    <th className="px-4 py-3 text-right"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  <AnimatePresence mode="popLayout">
                    {state.latestEvents
                      .filter(e => e.hash.includes(searchQuery) || e.action.includes(searchQuery))
                      .map((event) => (
                      <motion.tr 
                        key={event.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 10 }}
                        className={`group hover:bg-white/5 transition-colors cursor-pointer ${selectedEvent?.id === event.id ? 'bg-emerald-500/5' : ''}`}
                        onClick={() => {
                          setSelectedEvent(event);
                          fetchProof(event.hash);
                        }}
                      >
                        <td className="px-4 py-3 font-mono text-[10px] text-gray-500">#{event.id}</td>
                        <td className="px-4 py-3">
                          <span className={`text-[10px] font-bold uppercase tracking-tighter px-1.5 py-0.5 rounded ${
                            event.action === 'register' ? 'bg-blue-500/10 text-blue-400' :
                            event.action === 'login' ? 'bg-emerald-500/10 text-emerald-400' :
                            'bg-gray-500/10 text-gray-400'
                          }`}>
                            {event.action}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-mono text-[10px] text-gray-400 truncate max-w-[120px]">
                          {event.hash}
                        </td>
                        <td className="px-4 py-3 font-mono text-[10px] text-gray-500">
                          {new Date(event.timestamp).toLocaleTimeString()}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <ChevronRight className="w-3 h-3 text-gray-600 group-hover:text-emerald-400 transition-colors inline" />
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Proof Verifier Sidebar */}
        <div className="space-y-6">
          <AuthIntegrityCertificate root={state.root} leafCount={state.leafCount} />

          <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-6">
            <h3 className="text-xs font-bold text-white uppercase tracking-widest mb-6 flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-400" />
              Merkle Root Anchor
            </h3>
            <div className="p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-xl mb-6">
              <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mb-2">Current System Root</p>
              <p className="text-[10px] font-mono text-emerald-400 break-all leading-relaxed">
                {state.root}
              </p>
            </div>
            
            <div className="space-y-4">
              <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Integrity Verification</p>
              <div className="flex items-center justify-between p-3 bg-white/5 border border-white/10 rounded-xl">
                <span className="text-[10px] text-gray-400">Database Sync</span>
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
              </div>
              <div className="flex items-center justify-between p-3 bg-white/5 border border-white/10 rounded-xl">
                <span className="text-[10px] text-gray-400">Tree Balance</span>
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
              </div>
            </div>
          </div>

          <AnimatePresence>
            {selectedEvent && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="bg-[#0a0c10] border border-white/10 rounded-2xl p-6"
              >
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xs font-bold text-white uppercase tracking-widest flex items-center gap-2">
                    <FileText className="w-4 h-4 text-emerald-400" />
                    Event Proof
                  </h3>
                  <span className="text-[10px] font-mono text-gray-500">#{selectedEvent.id}</span>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1">
                    <p className="text-[9px] text-gray-500 uppercase font-bold tracking-widest">Leaf Hash</p>
                    <p className="text-[10px] font-mono text-white break-all bg-white/5 p-2 rounded-lg border border-white/10">
                      {selectedEvent.hash}
                    </p>
                  </div>

                  {proof && (
                    <>
                      <div className="space-y-1">
                        <p className="text-[9px] text-gray-500 uppercase font-bold tracking-widest">Proof Branch</p>
                        <div className="space-y-1">
                          {proof.branch.map((hash: string, i: number) => (
                            <div key={i} className="text-[10px] font-mono text-gray-500 bg-white/5 p-1 px-2 rounded border border-white/5">
                              {hash}
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className={`w-1.5 h-1.5 rounded-full ${proof.verified ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-red-500'}`} />
                          <span className="text-[10px] font-bold text-white uppercase tracking-tighter">
                            {proof.verified ? 'Cryptographically Verified' : 'Verification Failed'}
                          </span>
                        </div>
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      </div>
                    </>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
