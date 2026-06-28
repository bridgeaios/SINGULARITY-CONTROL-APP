import {
  db_treasury_state,
  logAudit,
  vpsState,
  db_treasury_ledger,
} from "../state/index.js";
import { TreasuryService } from "./treasury.js";
import { MerkleAuditService } from "./merkleAudit.js";

/**
 * Treasury Drift Sentinel
 *
 * Watchdog that halts the system if real treasury deviates from
 * deterministicProjection() beyond a tolerance band.
 */
export class TreasurySentinel {
  private static readonly DRIFT_TOLERANCE_PERCENT = 5.0; // 5% max deviation

  static checkDrift() {
    // Current actual balance
    const actualBalance = db_treasury_state.balance_usd;

    // Calculate expected balance based on cycles elapsed (using 1 cycle as baseline for now if we don't have start date)
    // We will just do a simplified check for the current cycle
    const projectedBalance = TreasuryService.deterministicProjection(1);

    const delta = Math.abs(actualBalance - projectedBalance);
    const deltaPercent =
      (delta / Math.max(actualBalance, projectedBalance)) * 100;

    if (deltaPercent > this.DRIFT_TOLERANCE_PERCENT) {
      this.triggerHalt(deltaPercent, actualBalance, projectedBalance);
      return false;
    }

    return true;
  }

  private static triggerHalt(
    driftPercent: number,
    actual: number,
    projected: number,
  ) {
    const msg = `TREASURY DRIFT SENTINEL TRIPPED: Deviation of ${driftPercent.toFixed(2)}% exceeds ${this.DRIFT_TOLERANCE_PERCENT}% tolerance. Actual: $${actual}, Projected: $${projected}.`;
    logAudit("SYSTEM", "Sentinel", "CRITICAL HALT", msg);

    // Append to immutable ledger
    MerkleAuditService.appendEvent(
      `SENTINEL_HALT:${Date.now()}:DRIFT=${driftPercent.toFixed(2)}%`,
    );

    // Degrade system readiness to force manual intervention
    vpsState.readiness.treasury = 0;
    vpsState.readiness.consolidated = Math.max(
      0,
      vpsState.readiness.consolidated - 50,
    );

    // Seal the treasury automatically
    db_treasury_ledger.isSealed = true;
    db_treasury_state.treasury_sealed = true;
    db_treasury_ledger.withdrawalsEnabled = false;
    db_treasury_state.withdrawals_enabled = false;
  }
}
