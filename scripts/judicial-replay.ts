import {
  verifyExecutionFrame,
  ExecutionFrame,
  generateMerkleLeaf,
} from "../lib/execution-frame";

// Mock fetching a frame from SovereignAuditLedger
async function fetchFrameFromLedger(frameId: string): Promise<ExecutionFrame> {
  // In a real scenario, this queries the Merkle tree/DB
  console.log(`Fetching frame ${frameId} from SovereignAuditLedger...`);

  const inputs = { amount: 1500, description: "Canary Operation Expense" };
  const action = "approve_expense";
  const outputs = {
    status: "APPROVED",
    transactionId: `TXN-SIMULATED-DETERMINISTIC`,
    amount: 1500,
  };
  const merkleLeaf = generateMerkleLeaf(inputs, action, outputs);

  return {
    id: frameId,
    copilotId: "cp-treasury",
    timestamp: new Date().toISOString(),
    inputs,
    action,
    outputs,
    merkleLeaf,
    signature: "SIG_DUMMY",
  };
}

async function runJudicialReplay(frameId: string) {
  console.log(`Starting Judicial Replay for ${frameId}...`);

  const frame = await fetchFrameFromLedger(frameId);

  // Re-generate the leaf based on inputs and outputs
  const isValid = verifyExecutionFrame(frame);

  if (isValid) {
    console.log(
      `[PASS] Judicial Review: Frame ${frameId} is cryptographically valid.`,
    );
    console.log(`[PASS] Merkle Leaf verified: ${frame.merkleLeaf}`);
  } else {
    console.error(
      `[FAIL] Judicial Review: Frame ${frameId} failed cryptographic verification!`,
    );
    console.error(
      `[FAIL] Potential ledger tampering or non-deterministic execution detected.`,
    );
    process.exit(1);
  }
}

const targetFrame = process.argv[2] || "FRAME-CANARY-001";
runJudicialReplay(targetFrame).catch(console.error);
