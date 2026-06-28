import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, ShieldCheck, Link, AlertTriangle, RefreshCw, CheckCircle, XCircle, FileText, Landmark } from 'lucide-react';
import { fetchJson } from '../utils/fetchHelper';

interface TreasuryItem {
  id: string;
  source: string;
  type: string;
  description: string;
  amount: number;
  currency: string;
  vendor: string;
  reference: string;
  timestamp: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'LINKED';
  crmLeadId?: string;
}

export function TreasuryDiscovery() {
  const [queue, setQueue] = useState<TreasuryItem[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSync, setLastSync] = useState<string | null>(null);

  const fetchQueue = async () => {
    try {
      const data = await fetchJson<any>('/api/workspace/treasury/queue');
      if (data && data.success) {
        setQueue(data.queue);
      }
    } catch (err) {
      console.error('Failed to fetch treasury queue:', err);
    }
  };

  const handleSync = async () => {
    setIsSyncing(true);
    try {
      const data = await fetchJson<any>('/api/workspace/gmail/discover');
      if (data && data.success) {
        setLastSync(new Date().toLocaleTimeString());
        await fetchQueue();
      }
    } catch (err) {
      console.error('Gmail discovery failed:', err);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleValidate = async (id: string) => {
    try {
      const data = await fetchJson<any>('/api/treasury/validate-item', {
        method: 'POST',
        body: JSON.stringify({ id })
      });
      if (data && data.success) {
        await fetchQueue();
      }
    } catch (err) {
      console.error('Validation failed:', err);
    }
  };

  useEffect(() => {
    fetchQueue();
    const interval = setInterval(fetchQueue, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-gray-900/50 rounded-lg border border-gray-800 p-6 backdrop-blur-sm">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Mail className="w-5 h-5 text-blue-400" />
            Treasury Discovery Queue
          </h2>
          <p className="text-sm text-gray-400">Classified financial data from Gmail & banking nodes.</p>
        </div>
        <button
          onClick={handleSync}
          disabled={isSyncing}
          className={`flex items-center gap-2 px-4 py-2 rounded-md font-mono text-xs uppercase tracking-wider transition-all ${
            isSyncing 
              ? 'bg-blue-500/20 text-blue-400 cursor-not-allowed' 
              : 'bg-blue-600 text-white hover:bg-blue-500 shadow-lg shadow-blue-900/20'
          }`}
        >
          <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} />
          {isSyncing ? 'Syncing...' : 'Sync Gmail'}
        </button>
      </div>

      <div className="space-y-4">
        {queue.length === 0 ? (
          <div className="text-center py-12 border-2 border-dashed border-gray-800 rounded-xl">
            <Mail className="w-10 h-10 text-gray-700 mx-auto mb-3" />
            <p className="text-gray-500 font-mono text-sm">NO DISCOVERED ITEMS IN QUEUE</p>
            <p className="text-xs text-gray-600 mt-1 uppercase">Run sync to discover financial obligations</p>
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {queue.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-gray-800/40 border border-gray-700/50 rounded-lg p-4 flex items-center justify-between group hover:border-gray-600 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className={`p-2 rounded-lg ${
                    item.type === 'INVOICE' ? 'bg-orange-500/10 text-orange-400' :
                    item.type === 'BANK_NOTIFICATION' ? 'bg-emerald-500/10 text-emerald-400' :
                    'bg-blue-500/10 text-blue-400'
                  }`}>
                    {item.type === 'INVOICE' ? <FileText className="w-5 h-5" /> :
                     item.type === 'BANK_NOTIFICATION' ? <Landmark className="w-5 h-5" /> :
                     <Mail className="w-5 h-5" />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-white font-medium">{item.vendor}</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded uppercase font-bold tracking-tighter ${
                        item.status === 'LINKED' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-gray-700 text-gray-400'
                      }`}>
                        {item.status}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 line-clamp-1 max-w-md">{item.description}</p>
                    <div className="flex items-center gap-3 mt-1 text-[10px] font-mono text-gray-500 uppercase">
                      <span>Ref: {item.reference}</span>
                      <span className="text-gray-700">•</span>
                      <span>Discovered: {new Date(item.timestamp).toLocaleTimeString()}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p className="text-white font-mono font-bold">
                      {item.amount.toLocaleString('en-US', { style: 'currency', currency: item.currency })}
                    </p>
                    <div className="flex items-center justify-end gap-1 mt-0.5">
                      {item.crmLeadId ? (
                        <div className="flex items-center gap-1 text-emerald-500 text-[10px] uppercase font-bold">
                          <ShieldCheck className="w-3 h-3" />
                          Validated
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 text-gray-500 text-[10px] uppercase font-bold">
                          <Link className="w-3 h-3" />
                          Pending CRM Link
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {item.status !== 'LINKED' && (
                      <button 
                        onClick={() => handleValidate(item.id)}
                        className="p-2 hover:bg-gray-700 rounded-lg text-gray-400 hover:text-white transition-colors"
                        title="Validate & Link"
                      >
                        <ShieldCheck className="w-5 h-5" />
                      </button>
                    )}
                    <button className="p-2 hover:bg-gray-700 rounded-lg text-gray-400 hover:text-red-400 transition-colors" title="Reject">
                      <XCircle className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>

      {lastSync && (
        <div className="mt-4 pt-4 border-t border-gray-800 flex items-center justify-between text-[10px] font-mono text-gray-500 uppercase tracking-widest">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Integrity Ledger Verified
          </div>
          <div>Last Global Sync: {lastSync}</div>
        </div>
      )}
    </div>
  );
}
