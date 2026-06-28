import fs from "fs";
import path from "path";

export interface GovernanceDiscoveryEvent {
  timestamp: string;
  event_type: string;
  status: string;
  discovery_status: string;
  signature_validation: string;
  rotation_detected: boolean;
  selected_sources: Record<string, string>;
}

const LEDGER_PATH = path.join(
  process.cwd(),
  "governance-discovery-ledger.jsonl",
);

export async function getLastDiscoveryEvent(): Promise<GovernanceDiscoveryEvent | null> {
  try {
    if (!fs.existsSync(LEDGER_PATH)) {
      return null;
    }

    const content = fs.readFileSync(LEDGER_PATH, "utf-8");
    const lines = content.trim().split("\n");
    if (lines.length === 0) return null;

    const lastLine = lines[lines.length - 1];
    return JSON.parse(lastLine) as GovernanceDiscoveryEvent;
  } catch (err) {
    console.error("Error reading governance ledger:", err);
    return null;
  }
}

export async function getDiscoveryHistory(
  limit = 20,
): Promise<GovernanceDiscoveryEvent[]> {
  try {
    if (!fs.existsSync(LEDGER_PATH)) {
      return [];
    }

    const content = fs.readFileSync(LEDGER_PATH, "utf-8");
    const lines = content
      .trim()
      .split("\n")
      .filter((l) => l.trim().length > 0);

    return lines
      .slice(-limit)
      .reverse()
      .map((line) => JSON.parse(line) as GovernanceDiscoveryEvent);
  } catch (err) {
    console.error("Error reading governance history:", err);
    return [];
  }
}
