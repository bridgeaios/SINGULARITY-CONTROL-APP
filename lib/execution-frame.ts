import crypto from "crypto";

export interface ExecutionFrame {
  id: string;
  copilotId: string;
  timestamp: string;
  inputs: Record<string, any>;
  action: string;
  outputs: Record<string, any>;
  merkleLeaf: string;
  signature: string;
}

function canonicalize(obj: any): any {
  if (obj === null || typeof obj !== "object") {
    return obj;
  }
  if (Array.isArray(obj)) {
    return obj.map(canonicalize);
  }
  const keys = Object.keys(obj).sort();
  const res: Record<string, any> = {};
  for (const key of keys) {
    res[key] = canonicalize(obj[key]);
  }
  return res;
}

export function generateMerkleLeaf(
  inputs: any,
  action: string,
  outputs: any,
): string {
  const hash = crypto.createHash("sha256");
  const payload = JSON.stringify(canonicalize({ inputs, action, outputs }));
  hash.update(payload);
  return hash.digest("hex");
}

export function createExecutionFrame(
  copilotId: string,
  action: string,
  inputs: any,
  outputs: any,
): ExecutionFrame {
  const leaf = generateMerkleLeaf(inputs, action, outputs);

  // In a real system, this signature would be generated using KeyForge HSM
  const signature = `SIG_${crypto.randomBytes(8).toString("hex").toUpperCase()}`;

  return {
    id: `FRAME-${Date.now()}`,
    copilotId,
    timestamp: new Date().toISOString(),
    inputs,
    action,
    outputs,
    merkleLeaf: leaf,
    signature,
  };
}

export function verifyExecutionFrame(frame: ExecutionFrame): boolean {
  const expectedLeaf = generateMerkleLeaf(
    frame.inputs,
    frame.action,
    frame.outputs,
  );
  return frame.merkleLeaf === expectedLeaf;
}
