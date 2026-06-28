import React from 'react';
import { Skill } from '../../types';

interface ProposeSkillModalProps {
  name: string;
  setName: (val: string) => void;
  description: string;
  setDescription: (val: string) => void;
  tags: string;
  setTags: (val: string) => void;
  owner: string;
  setOwner: (val: string) => void;
  riskLevel: 'low' | 'medium' | 'high';
  setRiskLevel: (val: 'low' | 'medium' | 'high') => void;
  handleFormSubmit: (e: React.FormEvent) => void;
  setShowCreateModal: (show: boolean) => void;
}

export default function ProposeSkillModal({
  name, setName, description, setDescription, tags, setTags,
  owner, setOwner, riskLevel, setRiskLevel, handleFormSubmit, setShowCreateModal
}: ProposeSkillModalProps) {
  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
      <div className="bg-[#0a0c10] border border-white/10 w-full max-w-md rounded-2xl p-6 space-y-4 shadow-2xl">
        <h3 className="text-xs font-bold uppercase tracking-wider text-white font-sans">Propose New Intelligence skill</h3>
        <p className="text-xs text-gray-500 font-sans">Blueprinted skills undergo validation sandboxing tests before promotion to VPS active memory.</p>

        <form onSubmit={handleFormSubmit} className="space-y-4 text-xs font-sans">
          <div className="space-y-1">
            <label className="text-gray-500 font-mono tracking-wider font-bold text-[10px] uppercase">Skill Name</label>
            <input 
              type="text" 
              placeholder="e.g., Reddit Opportunity Sifter" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-[#050608] border border-white/10 text-gray-200 rounded-lg px-3 py-2 focus:ring-1 focus:ring-cyan-500 focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-gray-500 font-mono tracking-wider font-bold text-[10px] uppercase">Technical Objective Details</label>
            <textarea 
              placeholder="e.g., Scans specified subreddit RSS streams looking for matching project categories." 
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-[#050608] border border-white/10 text-gray-200 rounded-lg px-3 py-2 focus:ring-1 focus:ring-cyan-500 focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-gray-500 font-mono tracking-wider font-bold text-[10px] uppercase">Keywords (comma separated)</label>
            <input 
              type="text" 
              placeholder="reddit, scrape, alert-system" 
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className="w-full bg-[#050608] border border-white/10 text-gray-200 rounded-lg px-3 py-2 focus:ring-1 focus:ring-cyan-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-gray-500 font-mono tracking-wider font-bold text-[10px] uppercase">Owner / Agent Assigned</label>
              <input 
                type="text" 
                placeholder="Finder-Pro" 
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
                className="w-full bg-[#050608] border border-white/10 text-gray-200 rounded-lg px-3 py-2 focus:ring-1 focus:ring-cyan-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-gray-500 font-mono tracking-wider font-bold text-[10px] uppercase block mb-1">Risk Weight</label>
              <select 
                value={riskLevel} 
                onChange={(e) => setRiskLevel(e.target.value as any)}
                className="w-full bg-[#050608] border border-white/10 text-gray-200 rounded-lg px-2.5 py-2 focus:ring-1 focus:ring-cyan-500 focus:outline-none cursor-pointer"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          <div className="flex gap-2 pt-2 justify-end">
            <button 
              type="button" 
              onClick={() => setShowCreateModal(false)}
              className="text-gray-550 hover:text-white px-3 py-1.5 font-bold uppercase tracking-wider text-[10px] font-mono cursor-pointer"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 font-bold text-xs text-white px-4 py-2 rounded-lg shadow-lg shadow-cyan-500/10 border border-cyan-400/20 duration-250 cursor-pointer"
            >
              Propose Blueprint
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
