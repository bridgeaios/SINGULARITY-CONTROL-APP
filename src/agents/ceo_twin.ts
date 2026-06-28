import { ethicalClassifier } from "../utils/ethicalClassifier";

/**
 * CEO Twin Cognitive Filter
 *
 * This module executes the final ethical compliance check on all outbound
 * proposals from the CEO-Swarm agents.
 */
export async function executeCognitiveFilter(proposal: any) {
  // RESTORED GOVERNANCE: Using ethicalClassifier as the sole decision path.
  // BYPASS_RULES logic removed to ensure full ethical compliance.
  const score = await ethicalClassifier.evaluate(proposal);
  return score;
}
