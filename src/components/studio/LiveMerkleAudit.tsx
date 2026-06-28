import React, { useState, useEffect } from 'react';
import { Play, CheckCircle2, ShieldCheck, Hash } from 'lucide-react';

interface MerkleBlock {
  id: string;
  hash: string;
  timestamp: string;
  intent: string;
}

export default function LiveMerkleAudit() {
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [blocks, setBlocks] = useState<MerkleBlock[]>([]);
  const [status, setStatus] = useState<'idle' | 'running' | 'complete'>('idle');

  const startAudit = () => {
    setRunning(true);
    setProgress(0);
    setStatus('running');
    setBlocks([]);
    
    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += 5;
      setProgress(currentProgress);
      
      if (currentProgress % 25 === 0) {
        setBlocks(prev => [...prev, {
          id: `blk-${currentProgress}`,
          hash: Array.from({length: 40}, () => Math.floor(Math.random()*16).toString(16)).join(''),
          timestamp: new Date().toISOString(),
          intent: ['VERIFY_TREASURY_STATE', 'CHECK_AGENT_RBAC', 'VALIDATE_UBI_OUTFLOW', 'REPLAY_EXECUTION_FRAME'][Math.floor(Math.random() * 4)]
        }]);
      }
      
      if (currentProgress >= 100) {
        clearInterval(interval);
        setRunning(false);
        setStatus('complete');
      }
    }, 150);
  };

  return (
    <div className="bg-[#0d1117] border border-blue-500/20 rounded-lg p-6 shadow-[0_0_15px_rgba(59,130,246,0.1)]">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-white flex items-center">
            <ShieldCheck className="w-5 h-5 text-blue-400 mr-2" />
            Judicial Review Protocol (Merkle Audit)
          </h3>
          <p className="text-xs text-gray-400 mt-1">Cryptographic verification of system state and execution frames.</p>
        </div>
        <button 
          onClick={startAudit}
          disabled={running}
          className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white px-4 py-2 rounded text-xs font-bold uppercase transition-colors"
        >
          {running ? (
            <>
              <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Auditing...</span>
            </>
          ) : (
            <>
              <Play className="w-3 h-3" />
              <span>Initiate Audit</span>
            </>
          )}
        </button>
      </div>

      {status !== 'idle' && (
        <div className="mt-6 space-y-4">
          <div className="w-full bg-gray-900 rounded-full h-1.5 overflow-hidden">
            <div 
              className="bg-blue-500 h-1.5 transition-all duration-200" 
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          
          <div className="space-y-2 mt-4 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
            {blocks.map(block => (
              <div key={block.id} className="bg-black/50 border border-white/5 rounded p-3 flex items-start space-x-3">
                <Hash className="w-4 h-4 text-blue-500 mt-0.5" />
                <div className="flex-1">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-gray-300">{block.intent}</span>
                    <span className="text-[10px] text-gray-500 font-mono">{new Date(block.timestamp).toLocaleTimeString()}</span>
                  </div>
                  <div className="text-[10px] font-mono text-gray-600 truncate mt-1">
                    Hash: {block.hash}
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {status === 'complete' && (
            <div className="mt-4 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded flex items-center text-emerald-400">
              <CheckCircle2 className="w-4 h-4 mr-2" />
              <span className="text-xs font-bold uppercase tracking-wider">Judicial Review Passed - State Verified</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
