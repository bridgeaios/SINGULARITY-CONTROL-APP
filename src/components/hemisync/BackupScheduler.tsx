import React from 'react';
import { Calendar, Clock, Lock } from 'lucide-react';

interface BackupSchedulerProps {
  gitSettings: any;
  gitBackups: any[];
  updateBackupScheduler: (enabled: boolean, interval: number) => void;
}

export default function BackupScheduler({
  gitSettings,
  gitBackups,
  updateBackupScheduler
}: BackupSchedulerProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" id="git-backups-scheduler-layout">
      {/* Scheduled Backups Policy options */}
      <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-3.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-cyan-400" /> Automated Replication Scheduler
            </h3>
            <span className={`px-2 py-0.5 rounded text-[9px] font-mono tracking-widest font-bold ${
              gitSettings.autoBackupEnabled ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-500 border border-red-500/20'
            }`}>
              {gitSettings.autoBackupEnabled ? 'ACTIVE POLICY' : 'SCHEDULER OFF'}
            </span>
          </div>
          
          <p className="text-xs text-gray-500 leading-relaxed mb-4 font-sans">
            Configures a background cron job running directly on the VPS system host environment to backup, verify local code integrity, and register tags periodically.
          </p>

          <div className="bg-black/45 border border-white/5 rounded-xl p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-300 font-sans">Policy State</span>
              <button
                type="button"
                onClick={() => updateBackupScheduler(!gitSettings.autoBackupEnabled, gitSettings.intervalHours)}
                className={`text-xs font-mono font-bold px-3 py-1 rounded-lg border transition ${
                  gitSettings.autoBackupEnabled 
                    ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' 
                    : 'bg-white/5 text-gray-400 border-white/10'
                }`}
              >
                {gitSettings.autoBackupEnabled ? 'Enabled' : 'Disabled'}
              </button>
            </div>

            <div>
              <label className="text-[10px] font-mono text-gray-400 uppercase tracking-widest block mb-2">Polling Cycle Frequency</label>
              <div className="grid grid-cols-3 gap-2">
                {[12, 24, 48].map((hours) => (
                  <button
                    key={hours}
                    type="button"
                    onClick={() => updateBackupScheduler(gitSettings.autoBackupEnabled, hours)}
                    className={`text-xs font-mono py-2 rounded-xl border transition ${
                      gitSettings.intervalHours === hours 
                        ? 'bg-cyan-500/15 text-cyan-400 font-bold border-cyan-500/30' 
                        : 'bg-[#0d1117] text-gray-400 border-white/5 hover:border-white/10'
                    }`}
                  >
                    {hours} Hours
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="text-[10px] text-gray-500 font-mono mt-5 flex justify-between items-center bg-black/30 p-2 rounded-lg border border-white/5">
          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-gray-400" /> Next replication:</span>
          <span className="text-gray-300">{gitSettings.lastScheduledRun ? new Date(new Date(gitSettings.lastScheduledRun).getTime() + (gitSettings.intervalHours * 3600000)).toLocaleTimeString() : 'Determining queue...'}</span>
        </div>
      </div>

      {/* Backups replication history log queue */}
      <div className="bg-[#0a0c10] border border-white/10 rounded-2xl p-5 flex flex-col justify-between">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-3.5 flex items-center gap-2">
            <Lock className="w-4 h-4 text-cyan-400" /> Replication History Ledger
          </h3>

          <div className="space-y-2.5 max-h-[170px] overflow-y-auto pr-1">
            {gitBackups.length === 0 ? (
              <div className="h-32 flex items-center justify-center text-gray-500 text-xs font-mono border border-dashed border-white/5 rounded-xl">
                Replication ledger sequence initialized.
              </div>
            ) : (
              gitBackups.map((backup) => (
                <div key={backup.id} className="p-3 bg-[#0d1117] border border-white/5 rounded-xl flex items-start justify-between gap-3 text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-cyan-400 font-bold">{backup.branch}</span>
                      {backup.tags && backup.tags.map((tg: string) => (
                        <span key={tg} className="bg-white/5 px-1 rounded text-[8px] font-mono text-gray-500 border border-white/10">{tg}</span>
                      ))}
                    </div>
                    <p className="text-gray-400 italic text-[11px]">"{backup.commitMessage}"</p>
                    <div className="flex gap-3 text-[10px] text-gray-500 font-mono">
                      <span>Pushed: {new Date(backup.timestamp).toLocaleTimeString()}</span>
                      <span>Author: {backup.author}</span>
                    </div>
                  </div>
                  <span className="bg-emerald-500/10 text-emerald-400 text-[9px] uppercase font-mono px-1.5 py-0.5 rounded border border-emerald-500/20 font-bold shrink-0">
                    RESOLVED
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="text-[10px] text-gray-500 font-mono pt-3 border-t border-white/5 mt-4 text-right">
          Ledger holds up to 10 persistent archival sequences
        </div>
      </div>
    </div>
  );
}
