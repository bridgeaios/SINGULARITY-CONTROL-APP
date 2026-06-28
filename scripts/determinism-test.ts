import { processExpense } from "../src/agents/treasury-copilot";
import { generateMerkleLeaf } from "../lib/execution-frame";

async function runDeterminismTest() {
  console.log("Starting Determinism Test for cp-treasury...");
  const ITERATIONS = 10;
  const testInput = { amount: 1500, description: "Canary Operation Expense" };

  const results = [];

  for (let i = 0; i < ITERATIONS; i++) {
    const frame = await processExpense(
      testInput.amount,
      testInput.description,
      "TEST_AURORA_TOKEN",
    );
    results.push(frame);
  }

  const firstRoot = results[0].merkleLeaf;
  const firstOutputHash = generateMerkleLeaf(
    testInput,
    "approve_expense",
    results[0].outputs,
  );

  let isDeterministic = true;
  for (let i = 1; i < ITERATIONS; i++) {
    if (results[i].merkleLeaf !== firstRoot) {
      isDeterministic = false;
      console.error(
        `Mismatch at iteration ${i}! Expected ${firstRoot}, got ${results[i].merkleLeaf}`,
      );
    }

    const outputHash = generateMerkleLeaf(
      testInput,
      "approve_expense",
      results[i].outputs,
    );
    if (outputHash !== firstOutputHash) {
      isDeterministic = false;
      console.error(`Output hash mismatch at iteration ${i}!`);
    }
  }

  if (isDeterministic) {
    console.log(`[PASS] Determinism verified across ${ITERATIONS} iterations.`);
    console.log(`[PASS] Merkle Root: ${firstRoot}`);
  } else {
    console.error("[FAIL] Copilot execution is non-deterministic!");
    process.exit(1);
  }
}

runDeterminismTest().catch(console.error);
