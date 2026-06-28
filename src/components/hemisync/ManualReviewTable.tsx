import React, { useState } from 'react';
import { 
  FileText, CheckSquare, Square, GitPullRequest, Search, 
  ChevronRight, AlertCircle, Filter, X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { DriftFile } from '../../types';

interface ManualReviewTableProps {
  driftFiles: DriftFile[];
  onQueuePR: (files: string[]) => void;
  isProcessing: boolean;
}

export default function ManualReviewTable({ 
  driftFiles, 
  onQueuePR, 
  isProcessing 
}: ManualReviewTableProps) {
  const [selectedPaths, setSelectedPaths] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const candidates = driftFiles.filter(f => f.classification === 'NEEDS_MANUAL_REVIEW');
  const filteredCandidates = candidates.filter(f => 
    f.filePath.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleAll = () => {
    if (selectedPaths.length === filteredCandidates.length) {
      setSelectedPaths([]);
    } else {
      setSelectedPaths(filteredCandidates.map(f => f.filePath));
    }
  };

  const toggleOne = (path: string) => {
    setSelectedPaths(prev => 
      prev.includes(path) 
        ? prev.filter(p => p !== path) 
        : [...prev, path]
    );
  };

  const handleQueueBatch = () => {
    if (selectedPaths.length > 0) {
      onQueuePR(selectedPaths);
      setSelectedPaths([]);
    }
  };

  return (
    <div className="bg-[#0A0C10] border border-white/5 rounded-3xl overflow-hidden shadow-2xl flex flex-col h-full">
      {/* Header */}
      <div className="px-6 py-5 border-b border-white/5 bg-white/[0.02] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <GitPullRequest className="w-5 h-5 text-cyan-400" />
            Manual Review Candidates
          </h3>
          <p className="text-[10px] text-gray-500 uppercase tracking-widest mt-1">
            {candidates.length} files flagged for batch PR generation
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="text"
              placeholder="Filter candidates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-black/40 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-gray-300 focus:outline-none focus:border-cyan-500/50 w-full sm:w-48 transition-all"
            />
          </div>
          <button 
            onClick={handleQueueBatch}
            disabled={selectedPaths.length === 0 || isProcessing}
            className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider flex items-center gap-2 transition-all ${
              selectedPaths.length > 0 
                ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20 hover:scale-105 active:scale-95' 
                : 'bg-white/5 text-gray-500 border border-white/5 cursor-not-allowed'
            }`}
          >
            {isProcessing ? (
              <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <GitPullRequest className="w-3.5 h-3.5" />
            )}
            Queue PR ({selectedPaths.length})
          </button>
        </div>
      </div>

      {/* Table Content */}
      <div className="flex-1 overflow-auto min-h-[300px]">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/5 text-[9px] font-bold text-gray-500 uppercase tracking-widest bg-black/20 sticky top-0 z-10">
              <th className="px-6 py-4 w-12">
                <button onClick={toggleAll} className="text-gray-400 hover:text-white transition">
                  {selectedPaths.length === filteredCandidates.length && filteredCandidates.length > 0 ? (
                    <CheckSquare className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Square className="w-4 h-4" />
                  )}
                </button>
              </th>
              <th className="px-4 py-4">File Path</th>
              <th className="px-4 py-4">Last Sync</th>
              <th className="px-4 py-4">Classification</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            <AnimatePresence initial={false}>
              {filteredCandidates.map((file) => (
                <motion.tr 
                  key={file.filePath}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, x: -20 }}
                  className={`group hover:bg-white/[0.02] transition-colors ${
                    selectedPaths.includes(file.filePath) ? 'bg-emerald-500/5' : ''
                  }`}
                >
                  <td className="px-6 py-4">
                    <button onClick={() => toggleOne(file.filePath)} className="text-gray-600 hover:text-white transition">
                      {selectedPaths.includes(file.filePath) ? (
                        <CheckSquare className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Square className="w-4 h-4" />
                      )}
                    </button>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-cyan-500/10 flex items-center justify-center text-cyan-400">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-medium text-white truncate max-w-xs">{file.filePath}</span>
                        <span className="text-[10px] text-gray-500 font-mono italic">{file.status}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] text-gray-400 font-mono">VPS: {new Date(file.lastModifiedVPS).toLocaleTimeString()}</span>
                      <span className="text-[10px] text-gray-500 font-mono">GIT: {new Date(file.lastModifiedGit).toLocaleTimeString()}</span>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="px-2 py-1 bg-yellow-500/10 border border-yellow-500/20 rounded text-yellow-400 text-[9px] font-bold uppercase tracking-tight w-fit">
                      {file.classification?.replace(/_/g, ' ')}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => onQueuePR([file.filePath])}
                      className="p-2 bg-white/5 hover:bg-emerald-500/20 text-gray-400 hover:text-emerald-400 rounded-lg transition-all group-hover:scale-110"
                      title="Quick PR"
                    >
                      <GitPullRequest className="w-4 h-4" />
                    </button>
                  </td>
                </motion.tr>
              ))}
            </AnimatePresence>
            {filteredCandidates.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-20 text-center">
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-gray-600">
                      <Search className="w-6 h-6" />
                    </div>
                    <p className="text-sm text-gray-500 font-medium">No candidates found matching your criteria</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Footer / Summary */}
      <div className="px-6 py-4 bg-black/40 border-t border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]"></div>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono">Ready for Convergence</span>
          </div>
          {selectedPaths.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20"
            >
              {selectedPaths.length} SELECTED
            </motion.div>
          )}
        </div>
        
        <div className="flex items-center gap-2 text-[10px] text-gray-500 font-mono">
          <AlertCircle className="w-3 h-3 text-yellow-500" />
          Batch processing generates individual hotpatch branches
        </div>
      </div>
    </div>
  );
}
