import {
  vpsState,
  logAudit,
  db_payments,
  db_treasury_state,
} from "../state/index.js";
import { MerkleAuditService } from "./merkleAudit.js";
import { TreasuryService } from "./treasury.js";

interface AgentCreditLine {
  agentId: string;
  principalUsd: number;
  outstandingBalance: number;
  interestRate: number; // Daily compound rate
  maturityDays: number;
  issuedAt: string;
}

export const db_credit_market: AgentCreditLine[] = [];

/**
 * Agent Credit Market
 *
 * Allows agents to borrow against their future execution yield to fund
 * external compute or API resources immediately.
 */
export class AgentCreditMarket {
  private static readonly MAX_CREDIT_UTILIZATION = 0.1; // Max 10% of treasury

  static requestCredit(agentId: string, amountUsd: number): boolean {
    // Invariant: Max utilization
    const currentUtilization = db_credit_market.reduce(
      (sum, loan) => sum + loan.outstandingBalance,
      0,
    );
    if (
      currentUtilization + amountUsd >
      db_treasury_state.balance_usd * this.MAX_CREDIT_UTILIZATION
    ) {
      logAudit(
        "SYSTEM",
        "Credit Market",
        "Loan Rejected",
        `Agent ${agentId} request exceeds max credit utilization.`,
      );
      return false;
    }

    // Invariant: Agent existence and standing
    const agent = vpsState.agents.find((a) => a.id === agentId);
    if (!agent || agent.faultRate > 0.05) {
      logAudit(
        "SYSTEM",
        "Credit Market",
        "Loan Rejected",
        `Agent ${agentId} fault rate too high or agent not found.`,
      );
      return false;
    }

    // Issue Credit
    db_credit_market.push({
      agentId,
      principalUsd: amountUsd,
      outstandingBalance: amountUsd,
      interestRate: 0.001, // 0.1% daily
      maturityDays: 30,
      issuedAt: new Date().toISOString(),
    });

    logAudit(
      "SYSTEM",
      "Credit Market",
      "Loan Issued",
      `Agent ${agentId} issued $${amountUsd} credit line against future yield.`,
    );
    MerkleAuditService.appendEvent(`CREDIT_ISSUED:${agentId}:${amountUsd}`);

    return true;
  }

  static processYieldRepayments(dailyAgentYield: number) {
    db_credit_market.forEach((loan) => {
      if (loan.outstandingBalance > 0) {
        // Compound interest
        loan.outstandingBalance *= 1 + loan.interestRate;

        // Repay from yield (assume up to 50% of daily yield goes to repayment)
        const repayment = Math.min(
          dailyAgentYield * 0.5,
          loan.outstandingBalance,
        );
        loan.outstandingBalance -= repayment;

        // Settle repayment to treasury
        if (repayment > 0) {
          db_payments.push({
            id: `pay-repay-${Date.now()}-${loan.agentId}`,
            source: `Agent Yield Repayment: ${loan.agentId}`,
            amount: repayment,
            currency: "USD",
            status: "settled",
            timestamp: new Date().toISOString(),
          });
        }

        if (loan.outstandingBalance < 0.01) {
          loan.outstandingBalance = 0;
          logAudit(
            "SYSTEM",
            "Credit Market",
            "Loan Settled",
            `Agent ${loan.agentId} fully settled credit line.`,
          );
        }
      }
    });
  }
}
