import React from 'react';
import { RefreshCw } from 'lucide-react';
import CountUp from '../common/CountUp';

interface TelemetryChartProps {
  selectedMetric: 'cpuUsage' | 'queueLatency' | 'treasuryTotal';
  setSelectedMetric: (metric: 'cpuUsage' | 'queueLatency' | 'treasuryTotal') => void;
  history: any[];
}

export default function TelemetryChart({ selectedMetric, setSelectedMetric, history }: TelemetryChartProps) {
  const getGraphData = () => {
    const width = 600;
    const height = 150;
    if (!history || history.length === 0) return { points: "", min: 0, max: 100, width, height };
    
    const vals = history.map(h => h[selectedMetric] || 0);
    const maxVal = Math.max(...vals, 1);
    const minVal = Math.min(...vals, 0);
    const range = maxVal - minVal;
    
    const points = history.map((point, index) => {
      const x = (index / (history.length - 1)) * width;
      const pct = range === 0 ? 0.5 : ((point[selectedMetric] || 0) - minVal) / range;
      const y = height - (pct * (height - 20)) - 10;
      return `${x},${y}`;
    }).join(" ");
    
    return { points, min: minVal, max: maxVal, width, height };
  };

  const graph = getGraphData();

  return (
    <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-6 relative flex flex-col justify-between">
      <div className="absolute top-2 right-2 flex items-center gap-1.5 bg-black/40 px-2 py-1 rounded border border-white/5 font-mono text-[9px] text-cyan-400">
        <RefreshCw className="w-2.5 h-2.5 animate-spin" /> Live Data-Feed Active
      </div>

      <div>
        <div className="flex items-start justify-between mb-4 flex-col md:flex-row gap-4">
          <div>
            <span className="text-[10px] font-mono text-cyan-400 tracking-wider font-bold block uppercase mb-1">Time-Series Logging Engine</span>
            <h3 className="text-sm font-semibold text-white">VPS Operations Metrics Curves</h3>
          </div>

          <div className="flex gap-1.5 bg-black/65 p-1 rounded-lg border border-white/5">
            {(['cpuUsage', 'queueLatency', 'treasuryTotal'] as const).map(metric => (
              <button
                key={metric}
                onClick={() => setSelectedMetric(metric)}
                className={`px-2.5 py-1 rounded text-[10px] uppercase font-bold tracking-wider transition cursor-pointer ${
                  selectedMetric === metric ? 'bg-cyan-500/15 text-cyan-400 font-extrabold border border-cyan-500/20' : 'text-gray-500 hover:text-gray-300'
                }`}
              >
                {metric === 'cpuUsage' ? 'CPU (%)' : metric === 'queueLatency' ? 'Latency (ms)' : 'Treasury ($)'}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-black/40 border border-white/5 rounded-2xl p-4 relative mb-4">
          {history.length > 0 ? (
            <div className="w-full">
              <svg viewBox={`0 0 ${graph.width} ${graph.height}`} className="w-full h-44 overflow-visible" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.15" />
                    <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                <polyline fill="none" stroke="#22d3ee" strokeWidth="2" points={graph.points} strokeLinecap="round" strokeLinejoin="round" />
                {graph.points && <polygon fill="url(#chartGradient)" points={`0,${graph.height} ${graph.points} ${graph.width},${graph.height}`} />}
                {graph.points && (
                  <circle cx={graph.width} cy={(graph.points || '').split(" ").pop()?.split(",")[1] || 0} r="4" fill="#22d3ee" className="animate-ping" />
                )}
              </svg>
              <div className="absolute top-4 left-4 text-[9px] font-mono text-gray-500 font-bold bg-black/60 px-1 py-0.5 rounded">
                MAX: <CountUp value={graph.max} decimals={1} />
              </div>
              <div className="absolute bottom-4 left-4 text-[9px] font-mono text-gray-500 font-bold bg-black/60 px-1 py-0.5 rounded">
                MIN: <CountUp value={graph.min} decimals={1} />
              </div>
            </div>
          ) : (
            <div className="h-44 flex items-center justify-center text-gray-550 font-mono animate-pulse">
              Aggregating time series buffer frames...
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-between items-center text-[10px] font-mono text-gray-550 border-t border-white/5 pt-3.5">
        <span>Window Resolution: 15min Rolling</span>
        <span>Update interval: 5000ms</span>
      </div>
    </div>
  );
}
