import {
  ExecutionFrame,
  createExecutionFrame,
} from "../../lib/execution-frame";

export interface CopilotRuntimeConfig {
  id: string;
  capabilities: string[];
  safetyGate: boolean;
  financialAuth: boolean;
}

export class CopilotRuntime {
  private config: CopilotRuntimeConfig;

  constructor(config: CopilotRuntimeConfig) {
    this.config = config;
  }

  async executeAction(
    action: string,
    inputs: any,
    actionFn: (inputs: any) => Promise<any>,
    auroraToken?: string,
  ): Promise<ExecutionFrame> {
    if (!this.config.capabilities.includes(action)) {
      throw new Error(
        `Codex Violation: Copilot ${this.config.id} is not authorized for action: ${action}`,
      );
    }

    if (
      this.config.safetyGate &&
      this.requiresAuroraOversight(action) &&
      !auroraToken
    ) {
      throw new Error(
        `Codex Violation: Action ${action} requires Aurora signed policy token.`,
      );
    }

    const outputs = await actionFn(inputs);

    // Wrap in an Execution Frame for Merkle anchoring
    const frame = createExecutionFrame(this.config.id, action, inputs, outputs);

    // Dispatch telemetry
    this.emitTelemetry(frame);

    return frame;
  }

  private requiresAuroraOversight(action: string): boolean {
    const sensitiveActions = [
      "rebalance_treasury",
      "set_dividend",
      "approve_expense",
    ];
    return sensitiveActions.includes(action);
  }

  private emitTelemetry(frame: ExecutionFrame) {
    console.log(
      `[COPILOT_TELEMETRY] ${this.config.id} executed ${frame.action}. Merkle: ${frame.merkleLeaf}`,
    );
  }
}
