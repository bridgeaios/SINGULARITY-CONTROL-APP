import { vpsState, db_payments, logAudit } from "../state/index.js";
import { TreasuryService } from "./treasury.js";
import { AgentCreditMarket } from "./agentCreditMarket.js";

/**
 * Agent Economy Simulator
 *
 * Demonstrates the path to 58M USD by modeling the micro-transactions of
 * the agent swarm.
 */
export class AgentEconomySimulator {
  // Baseline configuration per the Deterministic Engine
  private static AGENT_DAILY_YIELD = 0.2; // 20 cents per agent per day
  private static MARKETPLACE_DAILY_BASE = 8000;
  private static OPERATIONAL_COST_BASE = 5000;

  /**
   * Executes one step of the agent economy, scaled to the tick frequency.
   * If tick is every 60s, this is 1/1440 of a day.
   */
  static simulateTick(tickMs: number) {
    const fractionOfDay = tickMs / (1000 * 60 * 60 * 24);

    // 1. Agent Revenue (A_i)
    const activeAgents = vpsState.agents.filter(
      (a) => a.status === "executing",
    ).length;
    // We assume the system scales up to 10k agents in the background for modeling
    const simulatedSwarmScale = activeAgents * 1000; // Scaling factor for the simulation

    const agentRevenueTick =
      simulatedSwarmScale * this.AGENT_DAILY_YIELD * fractionOfDay;

    // 2. Marketplace Revenue (M_n)
    const marketplaceRevenueTick = this.MARKETPLACE_DAILY_BASE * fractionOfDay;

    // Process repayments
    AgentCreditMarket.processYieldRepayments(agentRevenueTick);

    // 3. Operational Costs (C_n)
    const costTick = this.OPERATIONAL_COST_BASE * fractionOfDay;

    // 4. Deterministic Growth / Yield (G_n)
    // 0.5% per cycle (daily)
    const growthTick =
      vpsState.businessMetrics.treasuryTotal * 0.005 * fractionOfDay;

    // Net Delta
    const netDelta =
      agentRevenueTick + marketplaceRevenueTick - costTick + growthTick;

    if (netDelta > 0) {
      // Inject deterministic micropayment settlement
      db_payments.push({
        id: `pay-econ-${Date.now()}`,
        source: "Agent Economy Yield",
        amount: parseFloat(netDelta.toFixed(4)),
        currency: "USD",
        status: "settled",
        timestamp: new Date().toISOString(),
      });

      // Ensure treasury reconciles this new payment
      TreasuryService.reconcile();
    }
  }
}
