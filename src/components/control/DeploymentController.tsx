import React from 'react';
import { History, RotateCw, ArrowUpRight } from 'lucide-react';
import { Deployment } from '../../types';

interface DeploymentControllerProps {
  activeDeploymentTab: 'deploy' | 'history';
  setActiveDeploymentTab: (tab: 'deploy' | 'history') => void;
  customCommit: string;
  setCustomCommit: (val: string) => void;
  isDeploying: boolean;
  submitDeployment: () => void;
  deployments: Deployment[];
  selectedDeployment: Deployment | null;
  setSelectedDeployment: (dep: Deployment) => void;
  onRollback: (id: string) => void;
  setTerminalHistory: (updater: (prev: string[]) => string[]) => void;
}

export default function DeploymentController({
  activeDeploymentTab, setActiveDeploymentTab, customCommit, setCustomCommit,
  isDeploying, submitDeployment, deployments, selectedDeployment,
  setSelectedDeployment, onRollback, setTerminalHistory
}: DeploymentControllerProps) {
  return (
    <div className="bg-[#0a0c10] border border-white/10 rounded-2xl overflow-hidden flex flex-col justify-between">
      <div className="flex border-b border-white/10 h-11 bg-white/[0.02]">
        <button 
          onClick={() => setActiveDeploymentTab('deploy')}
          className={`flex-1 text-xs font-semibold uppercase tracking-wider text-center border-b duration-200 transition cursor-pointer ${
            activeDeploymentTab === 'deploy' ? 'border-cyan-500 text-cyan-400 bg-cyan-950/10' : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          Trigger Build
        </button>
        <button 
          onClick={() => setActiveDeploymentTab('history')}
          className={`flex-1 text-xs font-semibold uppercase tracking-wider text-center border-b duration-200 transition cursor-pointer ${
            activeDeploymentTab === 'history' ? 'border-cyan-500 text-cyan-400 bg-cyan-950/10' : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          Revision History
        </button>
      </div>

      <div className="p-6">
        {activeDeploymentTab === 'deploy' ? (
          <div className="space-y-4">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-2 flex items-center gap-1.5">
                <History className="w-4 h-4 text-cyan-400 animate-pulse" /> Trigger Production compilation
              </h4>
              <p className="text-xs text-gray-400 leading-relaxed mb-4 font-sans">
                Will rebuild server assets, update the active directory, migrate state schematics, and restart essential micro-services automatically.
              </p>
            </div>

            <div className="space-y-3">
              <label className="block text-[10px] font-mono text-gray-500 uppercase tracking-widest font-bold">Commit / Release Note description</label>
              <input 
                type="text" 
                placeholder="e.g., feat(safety): enforce strict outbound classifier configs" 
                value={customCommit}
                onChange={(e) => setCustomCommit(e.target.value)}
                disabled={isDeploying}
                className="w-full bg-[#050608] border border-white/10 text-gray-200 text-xs px-3 py-2 rounded-lg focus:ring-1 focus:ring-cyan-500 focus:outline-none font-sans"
              />

              <button
                onClick={submitDeployment}
                disabled={isDeploying || !customCommit.trim()}
                className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-semibold text-xs py-2.5 rounded-lg disabled:opacity-40 shadow-lg shadow-cyan-500/10 transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {isDeploying ? (
                  <>
                    <RotateCw className="w-3.5 h-3.5 animate-spin" />
                    Compiling Assets...
                  </>
                ) : (
                  <>
                    <ArrowUpRight className="w-4 h-4" />
                    Deploy Release Codebase
                  </>
                )}
              </button>
            </div>

            {isDeploying && (
              <div className="bg-[#050608] p-3 rounded-lg text-[10px] font-mono text-cyan-400 animate-pulse border border-cyan-950">
                STATUS: Processing esbuild script bundle triggers. Please await VPS reload parameters.
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <h4 className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest mb-3 font-bold">Historical VPS builds</h4>
            
            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
              {deployments.map((dep) => (
                <div 
                  key={dep.id} 
                  onClick={() => setSelectedDeployment(dep)}
                  className={`p-3 rounded-xl border text-xs cursor-pointer transition ${
                    selectedDeployment?.id === dep.id ? 'bg-cyan-950/20 border-cyan-500/40' : 'bg-[#0d1117] border-white/5 hover:border-white/10'
                  }`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-mono font-bold text-white">{dep.version}</span>
                    <span className="text-[10px] text-gray-500">{new Date(dep.timestamp).toLocaleDateString()}</span>
                  </div>
                  <p className="text-gray-450 line-clamp-1 italic text-[11px]">"{dep.commitMessage}"</p>
                  
                  <div className="flex justify-between items-center mt-2.5 pt-2 border-t border-white/5 text-[10px] font-mono">
                    <span className="text-gray-550">By: {(dep.deployedBy || '').split('@')[0] || 'Unknown'}</span>
                    <span className={`px-1 rounded ${
                      dep.status === 'success' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-100 border border-red-500/20'
                    }`}>
                      {dep.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {selectedDeployment && selectedDeployment.status === 'success' && (
              <button
                onClick={() => {
                   if (window.confirm(`Are you absolutely sure you want to rollback to operating version ${selectedDeployment.version}? This will restart containers immediately.`)) {
                     onRollback(selectedDeployment.id);
                     setTerminalHistory(prev => [...prev, `[Rollback] Reverting active operating environment version index to ${selectedDeployment.version}`]);
                   }
                }}
                className="w-full bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-[11px] font-mono py-2 rounded-lg transition cursor-pointer"
              >
                Rollback VPS to {selectedDeployment.version}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
