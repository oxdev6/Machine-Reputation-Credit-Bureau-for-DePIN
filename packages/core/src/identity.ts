/**
 * Machine Passport — persistent device identity
 */

export interface MachineIdentity {
  machineId: string;
  manufacturer: string;
  model: string;
  capabilities: string[];
  installDate: string; // ISO8601
  operatorId: string;
  ownershipTransfers?: OwnershipTransfer[];
  compliance?: Compliance;
  status?: "active" | "inactive" | "revoked";
}

export interface OwnershipTransfer {
  fromOperatorId: string;
  toOperatorId: string;
  timestamp: string; // ISO8601
  txHash?: string;
}

export interface Compliance {
  certifications?: string[];
  jurisdiction?: string;
  [key: string]: unknown;
}
