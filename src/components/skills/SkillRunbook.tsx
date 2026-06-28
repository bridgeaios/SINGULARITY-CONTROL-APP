import React from 'react';
import { BookOpen, Trash2 } from 'lucide-react';
import { Skill, Agent } from '../../types';

interface SkillRunbookProps {
  selectedSkill: Skill | null;
  getDocumentationMD: (skill: Skill) => string;
  assignAgentId: string;
  setAssignAgentId: (id: string) => void;
  agents: Agent[];
  executeAssignSkill: (skillId: string) => void;
  canEdit: boolean;
  onUpdateSkill: (id: string, updates: Partial<Skill>) => void;
  setSelectedSkill: (skill: Skill | null) => void;
  onDeleteSkill: (id: string) => void;
}

export default function SkillRunbook({
  selectedSkill, getDocumentationMD, assignAgentId, setAssignAgentId,
  agents, executeAssignSkill, canEdit, onUpdateSkill,
  setSelectedSkill, onDeleteSkill
}: SkillRunbookProps) {
  if (!selectedSkill) {
    return (
      <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-12 text-center text-xs text-gray-500 font-sans">
        Select an active skill on the left database grid to compile documentation runbooks or deploy modular actions.
      </div>
    );
  }

  return (
    <div className="bg-[#0a0c10] border border-white/10 rounded-2xl overflow-hidden p-6 space-y-4">
      <h3 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5 mb-2 font-sans">
        <BookOpen className="w-4 h-4 text-cyan-400" /> Module Blueprint Runbook
      </h3>

      <div className="bg-[#050608]/80 rounded-xl p-4 font-mono text-xs overflow-y-auto max-h-[300px] leading-relaxed text-gray-400 select-all border border-white/10 custom-scrollbar">
        <pre className="whitespace-pre-wrap">{getDocumentationMD(selectedSkill)}</pre>
      </div>

      {selectedSkill.status === 'active' && (
        <div className="pt-4 border-t border-white/5 space-y-3">
          <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest font-bold block">Swarm Deployment Optimizer</span>
          
          <div className="flex gap-2">
            <select
              value={assignAgentId}
              onChange={(e) => setAssignAgentId(e.target.value)}
              className="flex-1 bg-[#050608] border border-white/10 text-gray-200 text-xs px-2.5 py-2 rounded-lg focus:ring-1 focus:ring-cyan-500 focus:outline-none font-sans"
            >
              <option value="">Choose Agent Target...</option>
              {agents.map((agent) => (
                <option key={agent.id} value={agent.id}>
                  {agent.name} (Util: {agent.utilization}%)
                </option>
              ))}
            </select>

            <button
              onClick={() => executeAssignSkill(selectedSkill.id)}
              disabled={!assignAgentId}
              className="bg-gradient-to-r from-cyan-500 to-blue-600 font-semibold text-xs px-4 py-2 rounded-lg text-white disabled:opacity-40 shadow-lg shadow-cyan-500/10 border border-cyan-400/20 transition cursor-pointer font-sans"
            >
              Deploy
            </button>
          </div>
        </div>
      )}

      {canEdit && (
        <div className="flex gap-2 pt-2 border-t border-white/5 justify-between font-mono">
          {selectedSkill.status === 'proposal' && (
            <button 
              onClick={() => {
                onUpdateSkill(selectedSkill.id, { status: 'active' });
                setSelectedSkill({ ...selectedSkill, status: 'active' });
              }}
              className="text-green-400 hover:underline text-[10px] uppercase font-bold cursor-pointer"
            >
              🚀 Approve Proposal
            </button>
          )}
          {selectedSkill.status === 'active' && (
            <button 
              onClick={() => {
                onUpdateSkill(selectedSkill.id, { status: 'deprecated' });
                setSelectedSkill({ ...selectedSkill, status: 'deprecated' });
              }}
              className="text-amber-400 hover:underline text-[10px] uppercase font-bold cursor-pointer"
            >
              ⚠️ Deprecate Skill
            </button>
          )}
          <button
            onClick={() => {
               if (window.confirm(`Are you absolutely sure you want to permanently delete skill: ${selectedSkill.name}?`)) {
                 onDeleteSkill(selectedSkill.id);
                 setSelectedSkill(null);
               }
            }}
            className="text-red-400 hover:underline text-[10px] uppercase font-bold flex items-center gap-1 ml-auto cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" /> Revoke Module
          </button>
        </div>
      )}
    </div>
  );
}
