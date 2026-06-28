import React, { useState, useEffect } from 'react';
import { 
  DollarSign, ArrowUpRight, ArrowDownLeft, Globe, Database, 
  Cpu, Users, ShieldCheck, HelpCircle, Info, RefreshCw, 
  Play, Pause, Sliders, Sparkles, AlertCircle, Coins, ArrowRightLeft,
  BookOpen
} from 'lucide-react';
import { VPSState } from '../types';

interface EconomyMapProps {
  state: VPSState;
  nonTechMode: boolean;
}

interface Transaction {
  id: string;
  timestamp: string;
  from: string;
  to: string;
  amount: number;
  type: 'incoming' | 'outgoing' | 'internal';
  description: string;
  status: 'completed' | 'processing';
}

export default function EconomyMap({ state, nonTechMode }: EconomyMapProps) {
  const [selectedNode, setSelectedNode] = useState<string>('treasury');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [simTransactions, setSimTransactions] = useState<Transaction[]>([
    {
      id: 'tx-001',
      timestamp: new Date(Date.now() - 40000).toLocaleTimeString(),
      from: 'Customer Conversion Pipeline',
      to: 'Central Treasury',
      amount: 450.00,
      type: 'incoming',
      description: 'Acquired 1 new customer via high-tier corporate campaign',
      status: 'completed'
    },
    {
      id: 'tx-002',
      timestamp: new Date(Date.now() - 75000).toLocaleTimeString(),
      from: 'Central Treasury',
      to: 'UBI Redistribution Pool',
      amount: 25.00,
      type: 'internal',
      description: 'Distributed baseline cycle dividend to active system nodes',
      status: 'completed'
    },
    {
      id: 'tx-003',
      timestamp: new Date(Date.now() - 110000).toLocaleTimeString(),
      from: 'Central Treasury',
      to: 'VPS Host Infrastructure',
      amount: 48.50,
      type: 'outgoing',
      description: 'Settled microsecond computing & memory allocation utility fee',
      status: 'completed'
    },
    {
      id: 'tx-004',
      timestamp: new Date(Date.now() - 150000).toLocaleTimeString(),
      from: 'Central Treasury',
      to: 'LinkedIn Outreach Campaign',
      amount: 250.00,
      type: 'outgoing',
      description: 'Funded AI lead generation crawler credits',
      status: 'completed'
    },
    {
      id: 'tx-005',
      timestamp: new Date(Date.now() - 200000).toLocaleTimeString(),
      from: 'Customer Conversion Pipeline',
      to: 'Central Treasury',
      amount: 320.00,
      type: 'incoming',
      description: 'Lead converted via automated twin consultative sequence',
      status: 'completed'
    }
  ]);

  const [activeAnimatePulse, setActiveAnimatePulse] = useState(true);
  const [customPayoutAmount, setCustomPayoutAmount] = useState<number>(state.businessMetrics.ubiAllocation);
  const [isInjecting, setIsInjecting] = useState(false);

  // Periodic simulated transaction generator to bring the page to life
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      const isIncome = Math.random() > 0.45;
      let newTx: Transaction;

      if (isIncome) {
        const amt = Math.floor(50 + Math.random() * 400);
        newTx = {
          id: `tx-in-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
          timestamp: new Date().toLocaleTimeString(),
          from: 'Global Inbound Revenue Stream',
          to: 'Central Treasury',
          amount: amt,
          type: 'incoming',
          description: `Discovered & converted incoming corporate consumer target ($${amt} closed)`,
          status: 'completed'
        };
      } else {
        const outcomes = [
          { name: 'VPS Host Infrastructure', desc: 'Resolved hardware scaling storage lease', type: 'outgoing', base: 12 },
          { name: 'UBI Redistribution Pool', desc: 'Sovereign operator base distribution cycle payout', type: 'internal', base: 25 },
          { name: 'Active Campaign Growth', desc: 'Acquired additional targeted newsletter influencer lead lists', type: 'outgoing', base: 75 },
          { name: 'Ethical Auditor Cluster', desc: 'Pre-flight scanning safety compliance verification run', type: 'internal', base: 15 }
        ];
        const selected = outcomes[Math.floor(Math.random() * outcomes.length)];
        const amt = Math.floor(selected.base * (0.8 + Math.random() * 0.4));
        newTx = {
          id: `tx-out-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
          timestamp: new Date().toLocaleTimeString(),
          from: selected.type === 'internal' ? 'Central Treasury' : 'Central Treasury',
          to: selected.name,
          amount: amt,
          type: selected.type as any,
          description: selected.desc,
          status: 'completed'
        };
      }

      setSimTransactions(prev => [newTx, ...prev.slice(0, 14)]);
    }, 6000);

    return () => clearInterval(interval);
  }, [isPlaying]);

  const triggerManualTx = (e: React.FormEvent) => {
    e.preventDefault();
    setIsInjecting(true);
    
    setTimeout(() => {
      const manualTx: Transaction = {
        id: `tx-usr-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
        timestamp: new Date().toLocaleTimeString(),
        from: 'User Injected Event',
        to: 'UBI Redistribution Pool',
        amount: customPayoutAmount,
        type: 'internal',
        description: `Manual override: Dispatched $${customPayoutAmount} allocation from balance reserves`,
        status: 'completed'
      };
      setSimTransactions(prev => [manualTx, ...prev]);
      setIsInjecting(false);
    }, 800);
  };

  // Node details setup
  const nodes = {
    treasury: {
      title: 'Central Treasury reserves',
      techName: 'vpsState.businessMetrics.treasuryTotal',
      simplifiedDesc: 'Your primary virtual bank vault. This holds all the cash generated by the AI campaigns, paid in real-time. This is used to pay server rent (infrastructure fees) and distributed back to systems to fund automation.',
      technicalDesc: 'Sovereign system fiscal treasury buffer holding real liquid reserves. Integrates standard payment pipelines. Subject to automated smart contract governance policies of the lead-gen cluster.',
      icon: <Coins className="w-6 h-6 text-yellow-450" />,
      color: 'border-yellow-500/30 text-yellow-500',
      bgColor: 'bg-yellow-500/5',
      metrics: [
        { label: 'Current Assets', val: `$${(state.businessMetrics.treasuryTotal ?? 0).toLocaleString()}` },
        { label: 'Projected Month Income', val: `$${(state.businessMetrics.monthlyRevenue ?? 0).toLocaleString()}` },
        { label: 'Estimated Month Cost', val: `$${(state.businessMetrics.monthlyBurn ?? 0).toLocaleString()}` }
      ]
    },
    ubi: {
      title: 'UBI Redistribution Pool',
      techName: 'vpsState.businessMetrics.ubiAllocation',
      simplifiedDesc: 'The Shared Universal Basic Income (UBI) bucket. Every hour, the system automatically pays out a small divider amount (currently $25) to independent digital nodes to keep them running happily.',
      technicalDesc: 'Decentralized Sovereign Universal Basic Income microcurrency yield engine. Executes dynamic reward drops across distributed active containers to satisfy algorithmic stability rules.',
      icon: <Users className="w-6 h-6 text-cyan-450" />,
      color: 'border-cyan-500/30 text-cyan-400',
      bgColor: 'bg-cyan-500/5',
      metrics: [
        { label: 'Weekly Allocation', val: `$${(25 * 168).toLocaleString()}` },
        { label: 'Dividends per cycle', val: `$${customPayoutAmount}` },
        { label: 'Current Participants', val: `${state.agents.length} active digital twins` }
      ]
    },
    campaigns: {
      title: 'Marketing Campaign Budgets',
      techName: 'vpsState.campaigns[]',
      simplifiedDesc: 'Money invested into active prospect finders. These are automated systems finding sales prospects on platforms like LinkedIn and YouTube. The return on investment (ROI) returns directly back into your main wallet.',
      technicalDesc: 'Self-feeding customer acquisition vector. Tracks conversion funnels, microsecond tracking points, and CAC/LTV parameters across configured dynamic campaign modules.',
      icon: <Globe className="w-6 h-6 text-purple-400" />,
      color: 'border-purple-500/30 text-purple-400',
      bgColor: 'bg-purple-500/5',
      metrics: [
        { label: 'Budget Allocations', val: '$550.00' },
        { label: 'Total Inbound Leads', val: `${state.businessMetrics.leadFunnel.leads} generated` },
        { label: 'System Conversion Rate', val: `${((state.businessMetrics.leadFunnel.closed / state.businessMetrics.leadFunnel.leads) * 100).toFixed(1)}% Closed` }
      ]
    },
    infrastructure: {
      title: 'VPS Cluster Infrastructure fees',
      techName: 'vpsState.systemMetrics.cpuUsage / ramUsage',
      simplifiedDesc: 'The raw computing electricity bill. This is what it costs to lease the virtual computers (nodes) in the cloud that support your twin network. It drains money based on how hard the CPUs are working.',
      technicalDesc: 'Direct computational CPU/RAM overhead lease cost calculated recursively on bare-metal telemetry buffers. Higher core workloads directly scale cloud run container utility charges.',
      icon: <Cpu className="w-6 h-6 text-emerald-400" />,
      color: 'border-emerald-500/30 text-emerald-400',
      bgColor: 'bg-emerald-500/5',
      metrics: [
        { label: 'Compute Cost Peak', val: `$${(state.systemMetrics.cpuUsage * 0.45).toFixed(2)} /hr` },
        { label: 'Active RAM Lease', val: `${state.systemMetrics.ramUsage} GB / 8.0 GB` },
        { label: 'Monthly Fixed Server Rent', val: '$145.00' }
      ]
    }
  };

  const selectedNodeData = nodes[selectedNode as keyof typeof nodes] || nodes.treasury;

  return (
    <div className="space-y-6" id="economy-mapping-main-section">
      
      {/* Overview Card with Guided Explainer Banner for Non-Tech */}
      <div className="bg-[#0a0c10] border border-cyan-500/10 rounded-2xl p-6 relative overflow-hidden" id="explainer-mode-banner">
        <div className="absolute -right-16 -top-16 w-44 h-44 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono text-cyan-400 font-extrabold tracking-widest uppercase bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-800/10">Ledger Mapping Platform</span>
              {nonTechMode && (
                <span className="text-[9px] font-mono text-emerald-400 font-extrabold tracking-widest uppercase bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-800/10 animate-pulse">
                  🌱 Simplified mode ON
                </span>
              )}
            </div>
            <h2 className="text-lg font-bold text-white font-sans flex items-center gap-1.5 mt-1">
              <Coins className="w-5 h-5 text-cyan-400" />
              Sovereign Value & Transaction Flows
            </h2>
            <p className="text-xs text-gray-450 max-w-3xl">
              {nonTechMode 
                ? "This interactive dashboard maps the system's economic pipeline. See where the money comes from (automated sales) and where it flows to (system computing bills and shared operator bonuses)." 
                : "Real-time, server-authoritative double-entry ledger map. Analyzes liquidity pathways, campaign costs, computational resource overhead allocations, and algorithmic UBI payouts."
              }
            </p>
          </div>

          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="px-3.5 py-2 bg-white/5 hover:bg-white/10 text-white rounded-xl border border-white/10 text-xs font-semibold flex items-center gap-1.5 select-none transition shrink-0 self-start md:self-auto"
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5 text-amber-500" />
                Pause Live Flows
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 text-emerald-400" />
                Resume Live Feed
              </>
            )}
          </button>
        </div>
      </div>

      {/* Primary Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Visual Map Canvas / SVG (Column Span 7) */}
        <div className="lg:col-span-7 bg-[#0a0c10] border border-white/10 rounded-2xl p-6 flex flex-col justify-between min-h-[460px] relative">
          
          <div className="flex justify-between items-start mb-2">
            <div>
              <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest font-bold">Flow Conduit Visualization</span>
              <h3 className="text-sm font-semibold text-white mt-0.5">Interactive Value System</h3>
            </div>
            <div className="flex items-center gap-2 bg-black/40 px-2 py-1 rounded border border-white/5 text-[10px] text-gray-400">
              <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping"></span>
              Live Conduits
            </div>
          </div>

          {/* SVG Animated Flow Map */}
          <div className="bg-black/30 border border-white/5 rounded-2xl p-4 flex-1 flex items-center justify-center relative overflow-hidden my-4 min-h-[280px]">
            
            {/* SVG Lines connecting the nodes */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none" xmlns="http://www.w3.org/2000/svg">
              {/* Node coordinate markers (approximate bounding boxes) */}
              
              {/* Path 1: Customers -> Treasury */}
              <path d="M 90,80 Q 200,60 270,140" fill="none" stroke="rgba(34, 197, 94, 0.25)" strokeWidth="2.5" />
              {activeAnimatePulse && (
                <circle r="4" fill="#22c55e">
                  <animateMotion dur="4.5s" repeatCount="indefinite" path="M 90,80 Q 200,60 270,140" />
                </circle>
              )}

              {/* Path 2: Treasury -> Campaigns */}
              <path d="M 330,170 Q 260,250 110,240" fill="none" stroke="rgba(168, 85, 247, 0.25)" strokeWidth="2.5" />
              {activeAnimatePulse && (
                <circle r="3.5" fill="#a855f7">
                  <animateMotion dur="6s" repeatCount="indefinite" path="M 330,170 Q 260,250 110,240" />
                </circle>
              )}

              {/* Path 3: Treasury -> Infrastructure */}
              <path d="M 360,180 Q 420,260 480,240" fill="none" stroke="rgba(16, 185, 129, 0.2)" strokeWidth="2.5" />
              {activeAnimatePulse && (
                <circle r="3.5" fill="#10b981">
                  <animateMotion dur="5s" repeatCount="indefinite" path="M 360,180 Q 420,260 480,240" />
                </circle>
              )}

              {/* Path 4: Treasury -> UBI Pool */}
              <path d="M 330,145 Q 380,60 480,90" fill="none" stroke="rgba(6, 182, 212, 0.25)" strokeWidth="2.5" />
              {activeAnimatePulse && (
                <circle r="4" fill="#06b6d4">
                  <animateMotion dur="3.5s" repeatCount="indefinite" path="M 330,145 Q 380,60 480,90" />
                </circle>
              )}
            </svg>

            {/* Inbound Customers Node (Top Left) */}
            <button 
              type="button"
              onClick={() => setSelectedNode('campaigns')}
              className={`absolute top-6 left-6 p-4 rounded-xl border transition-all text-left w-48 bg-black/60 z-10 hover:border-purple-500/60 shadow-xl ${
                selectedNode === 'campaigns' ? 'border-purple-500 ring-1 ring-purple-500/40' : 'border-white/5'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <div className="p-1 rounded-md bg-purple-500/10 text-purple-400 font-bold"><Globe className="w-4 h-4" /></div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-purple-400">Campaigns & Sales</span>
              </div>
              <p className="text-[11px] font-bold text-white">Prospective Inflow</p>
              <div className="flex items-center justify-between mt-2.5 text-[9px] text-gray-500 font-mono">
                <span>REVENUE IN:</span>
                <span className="text-green-400 font-bold font-mono">+${(state.businessMetrics.monthlyRevenue ?? 0).toLocaleString()}</span>
              </div>
            </button>

            {/* Central Treasury Node (Centered) */}
            <button 
              type="button"
              onClick={() => setSelectedNode('treasury')}
              className={`absolute top-[100px] left-[calc(50%-100px)] w-52 p-4 rounded-2xl border transition-all text-left bg-[#0e121a] z-10 hover:border-yellow-500/50 shadow-2xl ${
                selectedNode === 'treasury' ? 'border-yellow-500 ring-2 ring-yellow-500/20 scale-[1.03]' : 'border-white/10'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <div className="p-1 rounded-md bg-yellow-500/10 text-yellow-400 font-semibold"><Coins className="w-4.5 h-4.5" /></div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-yellow-405">Central Vault</span>
              </div>
              <p className="text-[12px] font-extrabold text-white">Central Treasury</p>
              <div className="flex items-center justify-between mt-2 text-[10px] font-mono">
                <span className="text-gray-500">LIQUIDITY:</span>
                <span className="text-yellow-400 font-extrabold font-mono">${(state.businessMetrics.treasuryTotal ?? 0).toLocaleString()}</span>
              </div>
            </button>

            {/* UBI Dividend Allocation Pool (Top Right) */}
            <button 
              type="button"
              onClick={() => setSelectedNode('ubi')}
              className={`absolute top-6 right-6 p-4 rounded-xl border transition-all text-left w-48 bg-black/60 z-10 hover:border-cyan-500/60 shadow-xl ${
                selectedNode === 'ubi' ? 'border-cyan-500 ring-1 ring-cyan-500/40' : 'border-white/5'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <div className="p-1 rounded-md bg-cyan-500/10 text-cyan-400 font-semibold"><Users className="w-4 h-4" /></div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-cyan-400">System Yield</span>
              </div>
              <p className="text-[11px] font-bold text-white">UBI Payouts</p>
              <div className="flex items-center justify-between mt-2.5 text-[9px] text-gray-500 font-mono">
                <span>RATE/CYCLE:</span>
                <span className="text-cyan-450 font-bold font-mono">${customPayoutAmount}</span>
              </div>
            </button>

            {/* Computational Hardware Fees Server lease (Bottom Right) */}
            <button 
              type="button"
              onClick={() => setSelectedNode('infrastructure')}
              className={`absolute bottom-6 right-6 p-4 rounded-xl border transition-all text-left w-48 bg-black/60 z-10 hover:border-emerald-500/60 shadow-xl ${
                selectedNode === 'infrastructure' ? 'border-emerald-500 ring-1 ring-emerald-500/40' : 'border-white/5'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <div className="p-1 rounded-md bg-emerald-500/10 text-emerald-400 font-semibold"><Cpu className="w-4 h-4" /></div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-400">Server Costs</span>
              </div>
              <p className="text-[11px] font-bold text-white">Hosting Drain</p>
              <div className="flex items-center justify-between mt-2.5 text-[9px] text-gray-500 font-mono">
                <span>EST:</span>
                <span className="text-red-400 font-bold font-mono">-$145.00 /mo</span>
              </div>
            </button>
            
          </div>

          {/* Interactive Guide tips based on selection */}
          <div className="text-[11px] font-mono text-gray-400 flex items-center gap-2 bg-black/50 p-3 rounded-xl border border-white/5">
            <Info className="w-4 h-4 text-cyan-405 shrink-0" />
            <span>
              {nonTechMode 
                ? "💡 Info: Each node represents an account. Click any node above to inspect details and trace cash streams flowing between them!"
                : "💡 Operator Guidance: Value vectors display transaction velocity. Inbound streams represent net closures. Outbound vectors represent hardware lease overheads and coin drops."
              }
            </span>
          </div>
        </div>

        {/* Selected Node Inspector panel (Column Span 5) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          
          {/* Node detailed specifications */}
          <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-6 relative">
            <span className="absolute top-2 right-2 font-mono text-[9px] text-cyan-400 bg-cyan-950/40 px-1.5 py-0.5 rounded border border-cyan-800/20 uppercase">
              Selected account Node
            </span>

            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className={`p-2.5 bg-black/40 rounded-xl border ${selectedNodeData.color}`}>
                  {selectedNodeData.icon}
                </div>
                <div>
                  <span className="text-[10px] font-mono text-gray-500 block uppercase tracking-tight">Active Entity Inspector</span>
                  <h3 className="text-sm font-semibold text-white mt-0.5">{selectedNodeData.title}</h3>
                </div>
              </div>

              {/* Technical Code Label */}
              <div className="bg-black/55 p-2 rounded-lg border border-white/5 font-mono text-[10px] text-cyan-500 mb-4 flex items-center justify-between">
                <span>Variable Binding:</span>
                <span className="text-gray-400 font-semibold">{selectedNodeData.techName}</span>
              </div>

              {/* Description Block based on nonTechMode */}
              <div className="space-y-3.5 mb-5 text-xs">
                <div>
                  <h4 className="text-[10px] font-mono text-gray-500 uppercase tracking-widest mb-1 font-bold">Functional description</h4>
                  <p className="text-gray-300 leading-relaxed font-sans bg-[#050608] p-3 rounded-xl border border-white/5">
                    {nonTechMode ? selectedNodeData.simplifiedDesc : selectedNodeData.technicalDesc}
                  </p>
                </div>

                <div>
                  <h4 className="text-[10px] font-mono text-gray-500 uppercase tracking-widest mb-2 font-bold flex items-center gap-1">
                    <Sliders className="w-3 h-3 text-gray-500" /> Metrics Ledger values
                  </h4>
                  <div className="grid grid-cols-2 gap-2.5">
                    {selectedNodeData.metrics.map((m, i) => (
                      <div key={i} className="p-3 bg-[#0d121c] border border-white/5 rounded-xl text-left">
                        <span className="text-[9px] font-mono text-gray-500 block uppercase font-bold tracking-tight">{m.label}</span>
                        <strong className="text-xs text-white mt-1 block font-mono font-bold">{m.val}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Custom payout sandbox control center */}
            <div className="border-t border-white/5 pt-4 mt-4 bg-black/60 p-4 rounded-xl border border-white/5">
              <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest font-bold block mb-1">
                Interactive Yield Sandbox
              </span>
              <p className="text-[11px] text-gray-450 leading-relaxed mb-3.5 font-sans">
                Change the amount of UBI nodes receive per cycle to simulate different economic sharing ratios.
              </p>

              <form onSubmit={triggerManualTx} className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <span className="absolute left-3 top-2.5 text-xs font-mono text-gray-500">$</span>
                    <input 
                      type="number"
                      value={customPayoutAmount}
                      onChange={(e) => setCustomPayoutAmount(parseFloat(e.target.value) || 0)}
                      placeholder="e.g. 25"
                      className="w-full bg-[#050608] text-white font-mono text-xs border border-white/10 focus:border-cyan-550 focus:outline-none pl-6 pr-3 py-2 rounded-xl"
                      min="1"
                      max="1000"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isInjecting}
                    className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-sans font-bold text-xs px-4 py-2.5 rounded-xl disabled:opacity-50 transition cursor-pointer flex items-center justify-center gap-1.5 shrink-0"
                  >
                    {isInjecting ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Ingesting...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" /> Force Allocation
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>

          </div>

        </div>

      </div>

      {/* Live Transaction Ledger Stream (Full Width Table) */}
      <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-mono text-cyan-400 tracking-wider font-bold uppercase bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-800/20">Audit Trail Journal</span>
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping"></span>
            </div>
            <h3 className="text-sm font-semibold text-white mt-1">Live Economic Transaction Ledger</h3>
            <p className="text-xs text-gray-500 mt-1 font-sans">
              This double-entry ledger verifies incoming revenue receipts and outgoings automatically generated by automated micro-agents.
            </p>
          </div>
        </div>

        {/* Transaction Ledger Table List */}
        <div className="border border-white/5 rounded-2xl overflow-hidden bg-black/25">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/5 bg-[#080b0f] text-[10px] font-mono text-gray-500 uppercase tracking-wider">
                  <th className="p-3.5 pl-4">Transaction ID</th>
                  <th className="p-3.5">Timestamp</th>
                  <th className="p-3.5">Conduit Path</th>
                  <th className="p-3.5">Description</th>
                  <th className="p-3.5 text-right pr-6">Value / Impact</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {simTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-white/5 transition-colors font-sans">
                    <td className="p-3.5 pl-4 font-mono text-gray-400 font-bold">{tx.id}</td>
                    <td className="p-3.5 font-mono text-gray-500">{tx.timestamp}</td>
                    <td className="p-3.5 font-sans">
                      <div className="flex items-center gap-2">
                        <span className="text-gray-300 font-semibold">{tx.from}</span>
                        <ArrowRightLeft className="w-3.5 h-3.5 text-gray-600" />
                        <span className="text-cyan-400 font-semibold">{tx.to}</span>
                      </div>
                    </td>
                    <td className="p-3.5 text-gray-400 italic text-[11px]">"{tx.description}"</td>
                    <td className="p-3.5 text-right pr-6 font-mono font-bold">
                      {tx.type === 'incoming' && (
                        <span className="text-emerald-400 text-xs flex items-center justify-end gap-1 font-extrabold">
                          <ArrowDownLeft className="w-3.5 h-3.5" />
                          +${tx.amount.toFixed(2)}
                        </span>
                      )}
                      {tx.type === 'outgoing' && (
                        <span className="text-red-400 text-xs flex items-center justify-end gap-1 font-extrabold">
                          <ArrowUpRight className="w-3.5 h-3.5" />
                          -${tx.amount.toFixed(2)}
                        </span>
                      )}
                      {tx.type === 'internal' && (
                        <span className="text-cyan-400 text-xs flex items-center justify-end gap-1 font-extrabold">
                          <ArrowRightLeft className="w-3.5 h-3.5" />
                          ${tx.amount.toFixed(2)}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

    </div>
  );
}
