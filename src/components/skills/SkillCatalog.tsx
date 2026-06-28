import React from 'react';
import { Search, Plus } from 'lucide-react';
import { Skill } from '../../types';

interface SkillCatalogProps {
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  filteredSkills: Skill[];
  selectedSkill: Skill | null;
  setSelectedSkill: (skill: Skill) => void;
  canEdit: boolean;
  setShowCreateModal: (show: boolean) => void;
}

export default function SkillCatalog({
  searchQuery, setSearchQuery, filteredSkills, selectedSkill,
  setSelectedSkill, canEdit, setShowCreateModal
}: SkillCatalogProps) {
  return (
    <div className="lg:col-span-2 bg-[#0a0c10] border border-white/10 rounded-2xl p-6 space-y-5">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-white font-sans">Swarm Skill Registry Catalog</h3>
          <p className="text-xs text-gray-500 mt-1">Add, deprecate, or assign functional behaviors to Digital Twin and Swarm Agents.</p>
        </div>

        <div className="flex gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-48">
            <input 
              type="text" 
              placeholder="Search skills..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#050608] border border-white/10 text-gray-200 pl-8 pr-3 py-1.5 rounded-lg text-xs focus:ring-1 focus:ring-cyan-500 focus:outline-none font-sans"
            />
            <Search className="w-3.5 h-3.5 text-gray-600 absolute left-2.5 top-2.5" />
          </div>

          <button
            onClick={() => {
              if (!canEdit) {
                 alert("Unauthorized: Your role limits skill creation blueprints.");
                 return;
              }
              setShowCreateModal(true);
            }}
            className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 shadow-lg shadow-cyan-500/10 border border-cyan-400/20 duration-200 transition shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Propose Skill
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[480px] overflow-y-auto pr-1 custom-scrollbar">
        {filteredSkills.map((skill) => (
          <div 
            key={skill.id} 
            onClick={() => setSelectedSkill(skill)}
            className={`p-4 rounded-xl border text-xs cursor-pointer transition flex flex-col justify-between ${
              selectedSkill?.id === skill.id 
                ? 'bg-cyan-950/20 border-cyan-500/40 shadow-[0_0_12px_rgba(6,182,212,0.15)]' 
                : 'bg-[#0d1117] border-white/5 hover:border-white/10'
            }`}
          >
            <div>
              <div className="flex justify-between items-start mb-2">
                <div className="space-y-0.5">
                  <h4 className="font-semibold text-white text-xs">{skill.name}</h4>
                  <span className="font-mono text-[9px] text-gray-500 block">ID: {skill.id} | Rev: {skill.version}</span>
                </div>
                
                <span className={`px-2 py-0.5 rounded-full text-[9px] uppercase font-mono border ${
                  skill.status === 'active' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                }`}>
                  {skill.status}
                </span>
              </div>

              <p className="text-gray-400 line-clamp-2 text-xs leading-relaxed mb-3 font-sans">{skill.description}</p>
              <div className="flex flex-wrap gap-1 mb-4">
                {skill.tags.map(t => (
                  <span key={t} className="bg-[#050608] border border-white/5 text-gray-500 px-2 py-0.5 rounded-full text-[9px] font-mono font-semibold">#{t}</span>
                ))}
              </div>
            </div>

            <div className="flex justify-between items-center pt-2.5 border-t border-white/5 text-[10px] text-gray-500 font-mono">
              <span>By: <strong className="text-gray-300">{skill.owner}</strong></span>
              <span className={`uppercase font-bold ${
                skill.riskLevel === 'high' ? 'text-red-400' : skill.riskLevel === 'medium' ? 'text-amber-400' : 'text-cyan-400'
              }`}>
                Risk: {skill.riskLevel}
              </span>
              <span>Usages: {skill.usageCount}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
