import React from 'react';

interface TabButtonProps {
  id: string;
  label: string;
  active: boolean;
  onClick: () => void;
  color?: 'cyan' | 'indigo' | 'amber' | 'white';
}

function TabButton({ label, active, onClick, color = 'cyan' }: TabButtonProps) {
  const colorClasses = {
    cyan: 'from-cyan-500 to-blue-600 border-cyan-400/30 shadow-cyan-500/40',
    indigo: 'from-indigo-500 to-slate-900 border-indigo-400/30 shadow-indigo-500/40',
    amber: 'from-amber-500 to-orange-600 border-amber-400/30 shadow-amber-500/40',
    white: 'from-gray-700 to-black border-white/20 shadow-white/10',
  };

  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 text-[11px] font-bold uppercase tracking-wider rounded-lg transition shrink-0 cursor-pointer ${
        active 
          ? `bg-gradient-to-r ${colorClasses[color]} text-white shadow-[0_0_15px] border` 
          : 'text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 border border-white/5'
      }`}
    >
      {label}
    </button>
  );
}

interface AppTabBarProps {
  activeCategory: 'operations' | 'intelligence' | 'governance' | 'economy';
  setActiveCategory: (cat: any) => void;
  activeTab: string;
  setActiveTab: (tab: any) => void;
}

export default function AppTabBar({ activeCategory, setActiveCategory, activeTab, setActiveTab }: AppTabBarProps) {
  return (
    <div className="bg-[#0a0c10]/40 border-b border-white/10">
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-3 flex flex-col md:flex-row gap-4 md:items-center">
        <div className="flex bg-black/40 p-1 rounded-xl border border-white/5 self-start">
          {(['operations', 'intelligence', 'governance', 'economy'] as const).map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest transition cursor-pointer ${
                activeCategory === cat 
                  ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' 
                  : 'text-gray-500 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 no-scrollbar">
          {activeCategory === 'operations' && (
            <>
              <TabButton id="overview" label="Telemetry" active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} />
              <TabButton id="control" label="Processes" active={activeTab === 'control'} onClick={() => setActiveTab('control')} />
              <TabButton id="agents" label="Agents" active={activeTab === 'agents'} onClick={() => setActiveTab('agents')} />
              <TabButton id="ssh" label="SSH" active={activeTab === 'ssh'} onClick={() => setActiveTab('ssh')} />
              <TabButton id="search" label="Search" active={activeTab === 'search'} onClick={() => setActiveTab('search')} color="cyan" />
            </>
          )}
          {activeCategory === 'intelligence' && (
            <>
              <TabButton id="ai-studio" label="AI Studio" active={activeTab === 'ai-studio'} onClick={() => setActiveTab('ai-studio')} />
              <TabButton id="skills" label="Skills" active={activeTab === 'skills'} onClick={() => setActiveTab('skills')} />
              <TabButton id="copilots" label="Copilots" active={activeTab === 'copilots'} onClick={() => setActiveTab('copilots')} />
            </>
          )}
          {activeCategory === 'governance' && (
            <>
              <TabButton id="executive" label="Executive" active={activeTab === 'executive'} onClick={() => setActiveTab('executive')} color="indigo" />
              <TabButton id="hemisync" label="Git & Sync" active={activeTab === 'hemisync'} onClick={() => setActiveTab('hemisync')} />
              <TabButton id="github" label="GitHub" active={activeTab === 'github'} onClick={() => setActiveTab('github')} color="white" />
              <TabButton id="audits" label="Logs" active={activeTab === 'audits'} onClick={() => setActiveTab('audits')} />
              <TabButton id="integrity-audit" label="Integrity" active={activeTab === 'integrity-audit'} onClick={() => setActiveTab('integrity-audit')} />
              <TabButton id="governance" label="Policy" active={activeTab === 'governance'} onClick={() => setActiveTab('governance')} />
              <TabButton id="evidence" label="Evidence" active={activeTab === 'evidence'} onClick={() => setActiveTab('evidence')} color="indigo" />
            </>
          )}
          {activeCategory === 'economy' && (
            <>
              <TabButton id="treasury" label="Treasury" active={activeTab === 'treasury'} onClick={() => setActiveTab('treasury')} color="cyan" />
              <TabButton id="economy" label="Flow Map" active={activeTab === 'economy'} onClick={() => setActiveTab('economy')} />
              <TabButton id="codex" label="Codex" active={activeTab === 'codex'} onClick={() => setActiveTab('codex')} color="amber" />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
