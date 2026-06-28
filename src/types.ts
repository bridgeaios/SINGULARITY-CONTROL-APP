export interface Service {
  id: string;
  name: string;
  status: "running" | "stopped" | "failed" | "rebuilding";
  cpu: number; // percentage
  ram: number; // MB
  port: number;
  lastStart: string;
  errorCount: number;
  description: string;
}

export interface Skill {
  id: string;
  name: string;
  description: string;
  tags: string[];
  version: string;
  status: "active" | "deprecated" | "proposal";
  owner: string;
  riskLevel: "low" | "medium" | "high";
  performanceScore: number; // 0-100
  usageCount: number;
}

export interface Agent {
  id: string;
  name: string;
  status: "idle" | "executing" | "offline";
  currentTask: string;
  skills: string[]; // skill IDs
  utilization: number; // percentage
  faultRate: number; // percentage
  hourlyCost: number; // USD
  capabilities?: string[];
  tools?: string[];
  workflows?: string[];
  sectors?: string[];
  workload?: number; // 0-100
  availability?: "high" | "medium" | "low";
  version?: string;
  dependencies?: string[];
}

export interface Deployment {
  id: string;
  version: string;
  timestamp: string;
  status: "success" | "failed" | "rolled_back";
  commitMessage: string;
  deployedBy: string;
  logs: string[];
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userEmail: string;
  userRole: string;
  action: string;
  details: string;
}

export interface DriftFile {
  filePath: string;
  status: "modified" | "added" | "deleted" | "synced";
  lastModifiedVPS: string;
  lastModifiedGit: string;
  vpsDiff?: string;
  classification?:
    | "SAFE_TO_MERGE"
    | "NEEDS_MANUAL_REVIEW"
    | "REJECT_SECURITY_RISK";
  riskNote?: string;
}

export interface Campaign {
  id: string;
  name: string;
  status: "active" | "paused" | "completed";
  leadsGenerated: number;
  cost: number;
  revenue: number;
  conversionRate: number; // percentage
}

export interface TwinData {
  id: string;
  name: string;
  fitnessScore: number;
  decisionsMade: number;
  accuracy: number; // percentage
  status: "competing" | "winning" | "idle" | "quarantined";
}

export interface SystemMetrics {
  cpuUsage: number;
  ramUsage: number;
  diskUsage: number;
  networkIn: number; // KB/s
  networkOut: number; // KB/s
  activeConnections: number;
}

export interface BusinessMetrics {
  treasuryTotal: number;
  monthlyRevenue: number;
  monthlyBurn: number;
  ubiAllocation: number;
  leadFunnel: {
    visitors: number;
    leads: number;
    nurtured: number;
    closed: number;
  };
  swarmHealth: {
    queueLatency: number; // ms
    workerUtilization: number; // percentage
    profitability: number; // score
    faultRate: number; // percentage
  };
  revenueInventory?: {
    name: string;
    status: string;
    health: number;
    lastRevenue: number;
    type: string;
  }[];
  financialObligations: FinancialObligation[];
  liquidityForecast: LiquidityForecast;
}

export interface FinancialObligation {
  id: string;
  source: "Gmail" | "Manual" | "System";
  type:
    | "Invoice"
    | "Debit Order"
    | "Subscription"
    | "Payroll"
    | "Tax"
    | "Other";
  description: string;
  amount: number;
  currency: string;
  dueDate: string;
  status:
    | "Pending Validation"
    | "Verified"
    | "Awaiting Approval"
    | "Scheduled"
    | "Paid"
    | "Rejected";
  vendor: string;
  referenceEmail?: string;
}

export interface LiquidityForecast {
  currentFunds: number;
  expectedReceivables: number;
  scheduledObligations: number;
  forecastCashFlow: number;
  runwayDays: number;
  lastUpdated: string;
}

export type PayoutProvider =
  | "PayFast"
  | "Stripe"
  | "Bankserv"
  | "Paystack"
  | "Manual";
export type TransactionStatus =
  | "pending"
  | "signed"
  | "processing"
  | "completed"
  | "failed"
  | "rejected";
export type DestinationType = "Bank" | "DigitalWallet" | "InternalLedger";

export interface FinancialDestination {
  id: string;
  name: string;
  type: DestinationType;
  provider: PayoutProvider;
  accountIdentifier: string; // Masked in UI, encrypted in DB
  bankName?: string;
  routingNumber?: string;
  isVerified: boolean;
  kycStatus: "unverified" | "pending" | "verified" | "flagged";
  metadata?: Record<string, any>;
}

export interface GovernanceSignature {
  id: string;
  signerEmail: string;
  role: string;
  timestamp: string;
  hash: string; // SHA-256 of transaction details + secret
  decision: "approve" | "deny";
}

export interface FinancialTransaction {
  id: string;
  type: "inflow" | "outflow" | "transfer" | "drawdown";
  amount: number;
  currency: string;
  source: string;
  destinationId: string;
  status: TransactionStatus;
  timestamp: string;
  executedAt?: string;
  providerReference?: string;
  description: string;
  tags: string[];
  governanceSignatures: GovernanceSignature[];
  complianceCheck: {
    ethicalClassifierScore: number;
    governanceGuardPassed: boolean;
    auditHash: string;
  };
}

export interface TreasuryLedgerState {
  id: string;
  totalBalance: number;
  availableBalance: number;
  lockedBalance: number;
  currency: string;
  lastReconciled: string;
  isSealed: boolean;
  withdrawalsEnabled: boolean;
}

export interface HemisyncState {
  lastSyncTime: string;
  lastEnvSync?: string;
  syncStatus: "in_sync" | "drift_detected" | "syncing" | "error";
  syncIntegrityScore: number; // 0-100
  connectionType: "SSH" | "API";
  vpsIp: string;
  unresolvedConflicts: number;
  complianceStatus?: string;
  securityLeakageScan?: string;
  processManagerStatus?: string;
  hemisyncSyncStatus?: string;
}

export interface SftpFile {
  path: string;
  size: string;
  lastMod: string;
  content: string;
}

export interface ReadinessState {
  platform: number;
  aiStudio: number;
  treasury: number;
  knowledgeLayer: number;
  security: number;
  hemisync: number;
  dashboard: number;
  consolidated: number;
}

export interface VPSState {
  services: Service[];
  skills: Skill[];
  agents: Agent[];
  deployments: Deployment[];
  auditLogs: AuditLog[];
  driftFiles: DriftFile[];
  oldDriftFilesIgnored?: any;
  campaigns: Campaign[];
  twins: TwinData[];
  systemMetrics: SystemMetrics;
  businessMetrics: BusinessMetrics;
  hemisync: HemisyncState;
  sftpFiles: SftpFile[];
  currentSshDir: string;
  readiness: ReadinessState;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: "Owner" | "Superadmin" | "Admin" | "Operator" | "Developer" | "Viewer";
  avatarUrl: string | null;
}

export interface SystemReadiness {
  system: {
    environment: "za";
    mode: "preview" | "live";
    diagnostic_cycle_status: "healthy" | "degraded" | "pending";
  };
  payfast: {
    ready: boolean;
    merchant_id_present: boolean;
    merchant_key_present: boolean;
    passphrase_present: boolean;
  };
  digital_twin: {
    ready: boolean;
    preview_mode: boolean;
    competition_integrity: "valid" | "warning" | "failed";
  };
  keyforge: {
    ready: boolean;
    governance_signing_key_present: boolean;
    signature_validation: "valid" | "warning" | "failed";
  };
  treasury: {
    mode: "preview" | "payfast_live";
    za_outflow_cap_active: boolean;
  };
}

export interface GovernanceDiscoveryEvent {
  timestamp: string;
  event_type: string;
  status: string;
  discovery_status: string;
  signature_validation: string;
  rotation_detected: boolean;
  selected_sources: Record<string, string>;
}

export interface RuntimeSummary {
  service: string;
  mode: "production" | "preview" | "live";
  protocol: string;
  port: number;
  uptime: number;
  timestamp: string;
  queue: {
    mode: "memory" | "redis";
    redisAvailable: boolean;
    queueNames: string[];
    backend: "memory" | "redis";
  };
  health: string;
}

export interface ReadinessCertificate {
  id: string;
  timestamp: string;
  version: string;
  issuer: string;
  subsystems: {
    name: string;
    status: "verified" | "unverified";
    integrity_hash: string;
    validation_protocol: string;
  }[];
  signature: string;
  status: "PENULTIMATE_READY";
}

export interface AuditSummary {
  ok: boolean;
  integrity: string;
  db_matches_memory: boolean;
  root: string;
  leaf_count: number;
  depth: number;
  last_sync_at: string;
  last_event_at: string | null;
  leaf_delta_1h: number;
  leaf_delta_24h: number;
  leaf_delta_7d: number;
  growth_rate_per_hour: number;
  projected_next_window: number;
  trend: string;
  action_breakdown: Record<string, number>;
  scale: {
    local: number;
    current: number;
    future: number;
  };
}

export interface GovernedTreasurySummary {
  treasuryStatus: string;
  stage2AState: string;
  runtimeHealth: string;
  withdrawalBlockState: string;
  settlementProgress: number;
  observedSettlementCount: number;
  governanceReadiness: number;
  providerStatus: string;
  driftQueueCounts: number;
  lastSyncTimestamp: string;
  balanceUsd: number;
  economicAnchor: string;
}
