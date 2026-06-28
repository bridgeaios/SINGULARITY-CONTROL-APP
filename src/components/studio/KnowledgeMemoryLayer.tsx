import React from 'react';

interface Collection {
  name: string;
  points: number;
  dimensions: number;
}

interface KnowledgeMemoryLayerProps {
  kb: {
    pointCount: number;
    collections: Collection[];
    indexingPipeline: string;
    retrievalLatency: number;
  };
}

export default function KnowledgeMemoryLayer({ kb }: KnowledgeMemoryLayerProps) {
  return (
    <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-5 space-y-4">
      <div className="border-b border-white/5 pb-2.5 flex items-center justify-between">
        <div className="space-y-0.5">
          <span className="text-[9px] font-mono text-cyan-400 font-bold uppercase tracking-widest block">DATABASE MEMORY LEDGER</span>
          <h3 className="text-xs font-bold uppercase text-white font-sans">F. Knowledge & Vector Memory Layer</h3>
        </div>
        <span className="text-[10px] text-emerald-400 font-mono bg-emerald-500/10 border border-emerald-500/20 p-0.5 px-2 rounded-full uppercase">
          Fully Indexed
        </span>
      </div>

      <div className="font-mono text-xs space-y-3.5">
        <div className="grid grid-cols-2 gap-4 text-[11px]">
          <div className="p-3 bg-white/[0.015] border border-white/5 rounded-xl">
            <span className="text-gray-500 text-[9px] uppercase tracking-wider block">Vector Connect status</span>
            <span className="text-emerald-400 font-bold uppercase flex items-center gap-1.5 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]"></span>
              CONNECTED (Qdrant Cloud)
            </span>
          </div>
          <div className="p-3 bg-white/[0.015] border border-white/5 rounded-xl">
            <span className="text-gray-500 text-[9px] uppercase tracking-wider block">Indexed points</span>
            <span className="text-white font-bold">{kb.pointCount.toLocaleString()} Vectors</span>
          </div>
        </div>

        <span className="text-[9px] text-gray-500 uppercase tracking-widest block font-bold">Collections list:</span>
        
        <div className="space-y-2 text-[11px]">
          {kb.collections.map((col, idx) => (
            <div key={idx} className="flex justify-between items-center p-2.5 bg-white/[0.01] border border-white/5 rounded-lg">
              <span className="text-white font-bold">{col.name}</span>
              <span className="text-gray-400">{col.points.toLocaleString()} points ({col.dimensions}d)</span>
            </div>
          ))}
        </div>

        <div className="flex justify-between items-center border-t border-white/5 pt-2.5 text-[10px] text-gray-500">
          <div>EMBEDDING PIPLINE: <strong className="text-white uppercase font-bold">{kb.indexingPipeline}</strong></div>
          <div>RETRIEVAL LATENCY: <strong className="text-cyan-400 font-bold">{kb.retrievalLatency} ms</strong></div>
        </div>
      </div>
    </div>
  );
}
