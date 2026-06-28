import React, { useState, useEffect } from 'react';

interface Bid {
  id: string;
  agent: string;
  task: string;
  cost: string;
  time: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
}

export default function DeepSwarmMarket() {
  const [bids, setBids] = useState<Bid[]>([
    { id: 'b-101', agent: 'gemini-3.5-flash', task: 'Lead Scoring & Routing', cost: '$0.003', time: '120ms', status: 'ACCEPTED' },
    { id: 'b-102', agent: 'ollama-llama3', task: 'Local Regex Pre-processing', cost: '$0.000', time: '45ms', status: 'ACCEPTED' },
    { id: 'b-103', agent: 'gpt-4o', task: 'Lead Scoring & Routing', cost: '$0.040', time: '350ms', status: 'REJECTED' }
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
      const newBid: Bid = {
        id: `b-${Math.floor(Math.random() * 900) + 100}`,
        agent: Math.random() > 0.5 ? 'gemini-3.5-flash' : 'ollama-llama3',
        task: ['Funnel Analysis', 'Treasury Verification', 'Security Scan'][Math.floor(Math.random() * 3)],
        cost: Math.random() > 0.5 ? '$0.001' : '$0.000',
        time: `${Math.floor(Math.random() * 200) + 20}ms`,
        status: 'ACCEPTED'
      };
      setBids(prev => [newBid, ...prev.slice(0, 4)]);
    }, 4500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-[#0d1117] border border-fuchsia-500/20 rounded-lg p-6 shadow-[0_0_15px_rgba(217,70,239,0.1)]">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-white">Deep-Swarm Market Bidding</h3>
          <p className="text-xs text-gray-400 mt-1">Live visualization of agent task allocation and economic optimization.</p>
        </div>
        <div className="px-3 py-1 bg-fuchsia-500/10 border border-fuchsia-500/30 rounded text-xs text-fuchsia-400 font-mono">
          MARKET_ACTIVE
        </div>
      </div>
      
      <div className="space-y-2 mt-4">
        <div className="grid grid-cols-5 text-[10px] text-gray-500 uppercase tracking-wider font-bold pb-2 border-b border-white/5">
          <div className="col-span-1">Task ID</div>
          <div className="col-span-1">Agent</div>
          <div className="col-span-1">Operation</div>
          <div className="col-span-1">Cognitive Cost</div>
          <div className="col-span-1 text-right">Status</div>
        </div>
        
        {bids.map((bid) => (
          <div key={bid.id} className="grid grid-cols-5 text-xs text-gray-300 items-center py-2 border-b border-white/5">
            <div className="col-span-1 font-mono text-gray-500">{bid.id}</div>
            <div className="col-span-1 text-fuchsia-300 font-mono">{bid.agent}</div>
            <div className="col-span-1 truncate pr-2">{bid.task}</div>
            <div className="col-span-1 font-mono">{bid.cost} <span className="text-gray-600">({bid.time})</span></div>
            <div className="col-span-1 text-right">
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                bid.status === 'ACCEPTED' ? 'bg-emerald-500/10 text-emerald-400' :
                bid.status === 'REJECTED' ? 'bg-red-500/10 text-red-400' :
                'bg-yellow-500/10 text-yellow-400'
              }`}>
                {bid.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
