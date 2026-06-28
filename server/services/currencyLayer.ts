import { logAudit } from "../state/index.js";
import { MerkleAuditService } from "./merkleAudit.js";

/**
 * Multi-Region Currency Layer
 *
 * Enforces FX invariants for multi-currency treasury operations.
 * Treasury operates in USD internally, but settles in local currencies (ZAR).
 */
export class CurrencyLayer {
  private static readonly ZAR_USD_BASE = 19.0;
  private static readonly MAX_FX_DRIFT = 0.05; // 5% max deviation

  static getRate(currency: string): number {
    if (currency === "ZAR") {
      // In a real system this would query an oracle.
      // We simulate a stable rate with tiny noise for realism.
      return this.ZAR_USD_BASE + (Math.random() * 0.1 - 0.05);
    }
    return 1.0;
  }

  static convert(
    amount: number,
    fromCurrency: string,
    toCurrency: string,
  ): number {
    if (fromCurrency === toCurrency) return amount;

    let amountUsd = amount;
    if (fromCurrency !== "USD") {
      const rate = this.getRate(fromCurrency);
      this.validateRate(fromCurrency, rate);
      amountUsd = amount / rate;
    }

    if (toCurrency === "USD") return amountUsd;

    const toRate = this.getRate(toCurrency);
    this.validateRate(toCurrency, toRate);
    return amountUsd * toRate;
  }

  private static validateRate(currency: string, rate: number) {
    let base = 1.0;
    if (currency === "ZAR") base = this.ZAR_USD_BASE;

    const drift = Math.abs(rate - base) / base;

    if (drift > this.MAX_FX_DRIFT) {
      logAudit(
        "SYSTEM",
        "Currency",
        "CRITICAL HALT",
        `FX Invariant Violation: ${currency} rate ${rate} drifted by ${(drift * 100).toFixed(2)}%`,
      );
      MerkleAuditService.appendEvent(
        `FX_HALT:${Date.now()}:${currency}=${rate}`,
      );
      throw new Error(
        `FX_INVARIANT_VIOLATION: ${currency} oracle manipulation detected.`,
      );
    }
  }
}
