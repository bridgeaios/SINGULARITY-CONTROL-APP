import { CopilotRuntime } from "./copilot-runtime";

export const TreasuryCopilot = new CopilotRuntime({
  id: "cp-treasury",
  capabilities: ["audit_ledger", "approve_expense", "block_transaction"],
  safetyGate: true,
  financialAuth: true,
});

export const BURN_CAP = 1750;

export async function processExpense(
  amount: number,
  description: string,
  auroraToken?: string,
) {
  return await TreasuryCopilot.executeAction(
    "approve_expense",
    { amount, description },
    async (inputs) => {
      if (inputs.amount > BURN_CAP) {
        return {
          status: "REJECTED",
          reason: "EXCEEDS_BURN_CAP",
          amount: inputs.amount,
        };
      }

      // Simulate transaction processing
      return {
        status: "APPROVED",
        transactionId: `TXN-SIMULATED-DETERMINISTIC`,
        amount: inputs.amount,
      };
    },
    auroraToken,
  );
}
