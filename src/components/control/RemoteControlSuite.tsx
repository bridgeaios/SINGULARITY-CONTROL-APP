import React from 'react';
import { Terminal, RefreshCw, Folder, FileText, Upload, Shield } from 'lucide-react';

interface RemoteControlSuiteProps {
  sshTab: 'terminal' | 'sftp' | 'logs';
  setSshTab: (tab: 'terminal' | 'sftp' | 'logs') => void;
  terminalHistory: string[];
  terminalCommand: string;
  setTerminalCommand: (cmd: string) => void;
  handleTerminalSubmit: (e: React.FormEvent) => void;
  sftpLoading: boolean;
  sftpFileList: any[];
  loadSftpFiles: () => void;
  handleSftpFileClick: (file: any) => void;
  selectedSftpFile: any | null;
  editedSftpContent: string;
  setEditedSftpContent: (content: string) => void;
  saveSftpFile: () => void;
  sshLogs: { auditLogs: any[], systemLogs: string[] };
}

export default function RemoteControlSuite({
  sshTab, setSshTab, terminalHistory, terminalCommand, setTerminalCommand,
  handleTerminalSubmit, sftpLoading, sftpFileList, loadSftpFiles,
  handleSftpFileClick, selectedSftpFile, editedSftpContent, setEditedSftpContent,
  saveSftpFile, sshLogs
}: RemoteControlSuiteProps) {
  return (
    <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-5 font-mono text-xs">
      <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-3">
        <span className="flex items-center gap-1.5 font-sans font-bold text-sm text-white">
          <Terminal className="w-4 h-4 text-cyan-400 animate-pulse" /> Hemisync Remote Integration Suite
        </span>
        <div className="flex gap-1.5 bg-black/40 p-1 rounded-lg border border-white/5 font-sans">
          {(['terminal', 'sftp', 'logs'] as const).map(tab => (
            <button 
              key={tab}
              onClick={() => setSshTab(tab)}
              className={`px-2.5 py-1 rounded text-[10px] uppercase font-bold tracking-wider transition cursor-pointer ${
                sshTab === tab ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/20' : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              {tab === 'terminal' ? 'SSH Console' : tab === 'sftp' ? 'SFTP Client' : 'Access Audits'}
            </button>
          ))}
        </div>
      </div>

      {sshTab === 'terminal' && (
        <div>
          <div className="space-y-1.5 bg-black/60 p-4 rounded-xl h-56 overflow-y-auto leading-normal text-gray-300 mb-3 select-all border border-white/5 custom-scrollbar">
            {terminalHistory.map((line, i) => (
              <div key={i} className="whitespace-pre-wrap">{line}</div>
            ))}
          </div>

          <form onSubmit={handleTerminalSubmit} className="flex gap-2">
            <span className="text-cyan-400 font-bold self-center">vps-terminal:~$</span>
            <input 
              type="text" 
              placeholder='e.g., help, uname -a, df -h, docker ps, git status...' 
              value={terminalCommand}
              onChange={(e) => setTerminalCommand(e.target.value)}
              className="flex-1 bg-transparent border-b border-white/10 focus:border-cyan-400 focus:outline-none text-gray-100 py-1 font-mono text-xs"
            />
            <button type="submit" className="hidden" />
          </form>
        </div>
      )}

      {sshTab === 'sftp' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <div className="flex items-center justify-between mb-2 text-gray-400 font-sans font-bold text-[10px] uppercase tracking-wider">
              <span>Remote Directory File Explorer</span>
              <button onClick={loadSftpFiles} className="text-cyan-400 hover:text-cyan-300 transition flex items-center gap-1 font-sans cursor-pointer">
                <RefreshCw className="w-3 h-3" /> Refresh
              </button>
            </div>
            
            <div className="space-y-1 h-56 overflow-y-auto bg-black/40 border border-white/5 p-2.5 rounded-xl custom-scrollbar">
              {sftpLoading ? (
                <div className="text-gray-500 animate-pulse text-center pt-10 font-sans">Lifting sftp filesystem descriptors...</div>
              ) : sftpFileList.length === 0 ? (
                <div className="text-gray-500 text-center pt-10 font-sans">No SFTP partition maps defined.</div>
              ) : (
                sftpFileList.map((f, idx) => (
                  <div 
                    key={idx}
                    onClick={() => handleSftpFileClick(f)}
                    className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition ${
                      selectedSftpFile?.path === f.path ? 'bg-cyan-955/40 border border-cyan-500/30 text-cyan-400' : 'hover:bg-white/[0.03] text-gray-300'
                    }`}
                  >
                    <div className="flex items-center gap-2 overflow-hidden">
                      <Folder className="w-3.5 h-3.5 text-yellow-500/70 shrink-0" />
                      <span className="truncate text-[11px] font-mono">{f.name}</span>
                    </div>
                    <span className="text-[9px] text-gray-500 font-mono shrink-0">{f.size}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2 text-gray-400 font-sans font-bold text-[10px] uppercase tracking-wider">
              <span>VPS Virtual Code Frame Editor</span>
              {selectedSftpFile && (
                <button 
                  onClick={saveSftpFile} 
                  className="bg-cyan-500 text-black px-2 py-0.5 rounded uppercase font-bold tracking-wider text-[9px] hover:bg-cyan-400 flex items-center gap-1.5 font-sans font-extrabold cursor-pointer"
                >
                  <Upload className="w-3 h-3" /> Save via SFTP
                </button>
              )}
            </div>

            {selectedSftpFile ? (
              <div className="relative">
                <textarea 
                  value={editedSftpContent}
                  onChange={(e) => setEditedSftpContent(e.target.value)}
                  className="w-full h-56 bg-[#050608] border border-white/10 rounded-xl p-3 font-mono text-[10px] text-green-450 focus:outline-none focus:border-cyan-500 leading-relaxed"
                />
                <div className="absolute bottom-2.5 right-2 text-[9px] text-cyan-600 font-mono bg-black/60 px-1.5 py-0.5 rounded">
                  PATH: {selectedSftpFile.path.replace("/opt/bridge-os", "~")}
                </div>
              </div>
            ) : (
              <div className="h-56 bg-black/35 rounded-xl border border-white/5 border-dashed flex flex-col items-center justify-center text-center p-4">
                <FileText className="w-6 h-6 text-gray-600 mb-2" />
                <p className="text-gray-500 font-sans text-xs">Verify connections & select a configuration file from the SFTP explorer tree to write live overrides on the remote VPS.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {sshTab === 'logs' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <div className="flex items-center gap-1 text-[10px] font-sans text-gray-450 font-bold uppercase tracking-wider mb-2">
              <Shield className="w-3.5 h-3.5 text-cyan-400" /> Remote PAM Secure Logs (/var/log/secure)
            </div>
            <div className="h-56 bg-black/40 border border-white/5 rounded-xl p-3 overflow-y-auto space-y-2 font-mono text-[10px] text-gray-400 custom-scrollbar">
              {sshLogs.systemLogs?.map((log, i) => (
                <div key={i} className="border-b border-white/[0.02] pb-1 hover:text-gray-300 transition">{log}</div>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-1 text-[10px] font-sans text-gray-450 font-bold uppercase tracking-wider mb-2">
              <Shield className="w-3.5 h-3.5 text-cyan-400" /> Active VPS Audit Governance Trail
            </div>
            <div className="h-56 bg-black/40 border border-white/5 rounded-xl p-3 overflow-y-auto space-y-2 font-mono text-[10px] text-gray-400 text-xs custom-scrollbar">
              {sshLogs.auditLogs?.length === 0 ? (
                <div className="text-gray-500 text-center pt-12">No secure audits retrieved.</div>
              ) : (
                sshLogs.auditLogs?.map((log, i) => (
                  <div key={i} className="border-b border-white/[0.02] pb-1.5 text-[11px]">
                    <div className="flex justify-between items-center text-[10px] mb-0.5">
                      <span className="text-cyan-400 font-bold">[{log.action}]</span>
                      <span className="text-gray-500">{new Date(log.timestamp).toLocaleTimeString()}</span>
                    </div>
                    <p className="text-gray-300 text-[11px] font-sans">{log.details}</p>
                    <div className="text-[9px] text-gray-600 mt-0.5 font-sans">By: {log.userEmail} ({log.userRole})</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
