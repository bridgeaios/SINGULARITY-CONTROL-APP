import { GovernanceDiscoveryEvent } from '../types';

export const ledgerService = {
  /**
   * Fetches the governance discovery ledger from the API and formats it
   * into a readable Unified System Integrity Ledger.
   */
  getUnifiedIntegrityLedger: async (): Promise<GovernanceDiscoveryEvent[]> => {
    try {
      // In a real app, this might be a more complex formatting logic
      // but for now we fetch the history which is already parsed from JSONL on the server.
      const response = await fetch('/api/system/governance/ledger');
      if (!response.ok) {
        throw new Error(`Failed to fetch ledger: ${response.statusText}`);
      }
      const data = await response.json();
      
      // Ensure data is sorted by timestamp descending for the terminal view
      return data.sort((a: GovernanceDiscoveryEvent, b: GovernanceDiscoveryEvent) => 
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );
    } catch (err) {
      console.error('Unified Ledger Service Error:', err);
      return [];
    }
  }
};
