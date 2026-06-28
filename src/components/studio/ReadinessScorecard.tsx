import React from 'react';

interface ReadinessScorecardProps {
  scores: {
    consolidated: number;
    platform: number;
    aiStudio: number;
    dashboard: number;
    treasury: number;
    hemisync: number;
    knowledgeLayer: number;
  };
}

export default function ReadinessScorecard({ scores }: ReadinessScorecardProps) {
  return (
    <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-5 flex flex-col justify-between space-y-4">
      <div className="space-y-1">
        <span className="text-[9px] font-mono font-bold text-gray-500 uppercase tracking-widest block">Metrics Summary</span>
        <h3 className="text-xs font-bold uppercase text-white font-sans">Production Readiness</h3>
        <p className="text-[11px] text-gray-400">Autonomously generated scorecard across 7 core metrics.</p>
      </div>

      <div className="space-y-3">
        <div>
          <div className="flex justify-between text-[11px] font-mono mb-1">
            <span className="text-gray-400">Overall Consolidated</span>
            <span className="text-cyan-400 font-bold">{scores.consolidated}%</span>
          </div>
          <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
            <div className="bg-gradient-to-r from-cyan-500 to-indigo-500 h-1.5 rounded-full" style={{ width: `${scores.consolidated}%` }}></div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 text-[10px] font-mono pt-1 text-gray-300">
          <div className="p-2 bg-white/[0.02] border border-white/5 rounded-lg flex flex-col">
            <span className="text-gray-500 text-[8px] uppercase font-bold tracking-tight">Platform Core</span>
            <span className="text-white font-bold">{scores.platform}%</span>
          </div>
          <div className="p-2 bg-white/[0.02] border border-white/5 rounded-lg flex flex-col">
            <span className="text-gray-500 text-[8px] uppercase font-bold tracking-tight">AI Studio Plane</span>
            <span className="text-white font-bold">{scores.aiStudio}%</span>
          </div>
          <div className="p-2 bg-white/[0.02] border border-white/5 rounded-lg flex flex-col">
            <span className="text-gray-500 text-[8px] uppercase font-bold tracking-tight">Telemetry Hub</span>
            <span className="text-white font-bold">{scores.dashboard}%</span>
          </div>
          <div className="p-2 bg-white/[0.02] border border-white/5 rounded-lg flex flex-col">
            <span className="text-gray-500 text-[8px] uppercase font-bold tracking-tight">Treasury Limit</span>
            <span className="text-white font-bold">{scores.treasury}%</span>
          </div>
          <div className="p-2 bg-white/[0.02] border border-white/5 rounded-lg flex flex-col">
            <span className="text-gray-500 text-[8px] uppercase font-bold tracking-tight">HemiSync Git</span>
            <span className="text-white font-bold">{scores.hemisync}%</span>
          </div>
          <div className="p-2 bg-white/[0.02] border border-white/5 rounded-lg flex flex-col">
            <span className="text-gray-500 text-[8px] uppercase font-bold tracking-tight">Qdrant Vector</span>
            <span className="text-white font-bold">{scores.knowledgeLayer}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
