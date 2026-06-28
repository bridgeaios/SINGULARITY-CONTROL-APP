import { getClientFirestoreInstance } from "../lib/firebase.js";
import { SystemReadiness } from "../../src/types.js";
import { runDiscovery } from "../../scripts/governance-discovery.js";
import {
  collection,
  getDocs,
  query,
  orderBy,
  limit as fsLimit,
  doc,
  setDoc,
} from "firebase/firestore";

export interface DiagnosticRecord {
  id: string;
  startedAt: string;
  finishedAt: string;
  status: "healthy" | "degraded" | "pending";
  details: any;
  version: string;
  nodeId: string;
}

const COLLECTION = "diagnostic_cycles";

async function getDb() {
  return getClientFirestoreInstance();
}

export async function runDiagnosticCycle() {
  try {
    const startedAt = new Date().toISOString();
    const cycleId = `diag_${Date.now()}`;

    // Simulate checks
    const checks = {
      payfast_api: !!process.env.PAYFAST_MERCHANT_ID,
      keyforge_integrity: !!process.env.GOVERNANCE_SIGNING_KEY,
      digital_twin_bridge: !!process.env.ENCRYPTION_SECRET,
      vps_reachability: true,
    };

    const isHealthy = Object.values(checks).every((v) => v === true);

    const record: DiagnosticRecord = {
      id: cycleId,
      startedAt,
      finishedAt: new Date().toISOString(),
      status: isHealthy ? "healthy" : "degraded",
      details: checks,
      version: "1.0.0",
      nodeId: process.env.NODE_ID || "vps-za-01",
    };

    const db = await getDb();
    await setDoc(doc(db, COLLECTION, cycleId), record);

    // Also run governance discovery
    try {
      await runDiscovery();
    } catch (err) {
      console.error(
        "Governance discovery failed during diagnostic cycle:",
        err,
      );
    }

    return record;
  } catch (err) {
    console.error("Failed to run diagnostic cycle:", err);
    throw err;
  }
}

export async function getLastDiagnosticRun(): Promise<DiagnosticRecord | null> {
  try {
    const db = await getDb();
    const q = query(
      collection(db, COLLECTION),
      orderBy("finishedAt", "desc"),
      fsLimit(1),
    );
    const snapshot = await getDocs(q);

    if (snapshot.empty) return null;
    return snapshot.docs[0].data() as DiagnosticRecord;
  } catch (err) {
    console.error("Failed to fetch last diagnostic run:", err);
    return null;
  }
}

export async function getDiagnosticHistory(
  limitSize = 10,
): Promise<DiagnosticRecord[]> {
  try {
    const db = await getDb();
    const q = query(
      collection(db, COLLECTION),
      orderBy("finishedAt", "desc"),
      fsLimit(limitSize),
    );
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc: any) => doc.data() as DiagnosticRecord);
  } catch (err) {
    console.error("Failed to fetch diagnostic history:", err);
    return [];
  }
}
