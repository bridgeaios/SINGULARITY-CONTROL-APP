import React from 'react';
import { TwinData } from '../../types';
import CountUp from '../common/CountUp';

interface TwinLeaderboardProps {
  twins: TwinData[];
}

export default function TwinLeaderboard({ twins }: TwinLeaderboardProps) {
  return (
    <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-6">
      <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-1">Evolving Digital Twins</h3>
      <p className="text-[11px] text-gray-500 mb-6 font-mono">Competing agents executing ethical decisions models.</p>

      <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
        {twins.map((twin) => (
          <div key={twin.id} className="p-3 bg-[#0d1117] border border-white/5 rounded-xl hover:border-white/10 transition">
            <div className="flex justify-between items-center mb-1.5">
              <span className="text-xs font-semibold text-white">{twin.name}</span>
              <span className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded-full ${
                twin.status === 'winning' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-white/5 text-gray-400 border border-white/10'
              }`}>
                {twin.status}
              </span>
            </div>
            <div className="flex justify-between text-[11px] text-gray-400 font-mono">
              <span>Fitness: <strong className="text-cyan-400"><CountUp value={twin.fitnessScore} decimals={2} /></strong></span>
              <span>Accuracy: <CountUp value={twin.accuracy} decimals={1} suffix="%" /></span>
              <span>Decisions: <CountUp value={twin.decisionsMade} /></span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
