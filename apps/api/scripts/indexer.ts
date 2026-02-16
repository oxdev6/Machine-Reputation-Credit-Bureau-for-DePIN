/**
 * Chain indexer: subscribes to MachineIdentityRegistry events and syncs to DB.
 * Set env: CHAIN_RPC_URL, REGISTRY_ADDRESS. Run from apps/api: pnpm exec tsx scripts/indexer.ts
 */

import { createPublicClient, webSocket, http, parseAbi, decodeEventLog, type Log } from "viem";
import { getDb } from "../src/db/client.js";
import { setMachine, insertEvent } from "../src/db/repo.js";
import type { MachineIdentity } from "@mrcb/core";

const RPC_URL = process.env.CHAIN_RPC_URL;
const REGISTRY_ADDRESS = process.env.REGISTRY_ADDRESS as `0x${string}` | undefined;
const CHAIN_ID = process.env.CHAIN_ID ? Number(process.env.CHAIN_ID) : undefined;

if (!RPC_URL || !REGISTRY_ADDRESS) {
  console.warn("Set CHAIN_RPC_URL and REGISTRY_ADDRESS to run indexer. Exiting.");
  process.exit(0);
}

const transport = RPC_URL.startsWith("wss://") || RPC_URL.startsWith("ws://")
  ? webSocket(RPC_URL)
  : http(RPC_URL);

const client = createPublicClient({
  transport,
  chain: CHAIN_ID ? { id: CHAIN_ID, name: "peaq", nativeCurrency: { decimals: 18, name: "PEAQ", symbol: "PEAQ" }, rpcUrls: { default: { http: [RPC_URL] } } } : undefined,
});

const REGISTRY_ABI = parseAbi([
  "event MachineRegistered(bytes32 indexed machineId, address operator, string manufacturer, string model, uint256 installDate)",
  "event OwnershipTransferred(bytes32 indexed machineId, address previousOperator, address newOperator)",
  "event MachineRevoked(bytes32 indexed machineId)",
]);

function machineIdFromBytes32(bytes32: `0x${string}`): string {
  return bytes32;
}

function mapMachineRegisteredToIdentity(
  machineIdHex: string,
  operator: string,
  manufacturer: string,
  model: string,
  installDate: bigint
): MachineIdentity {
  return {
    machineId: machineIdHex,
    manufacturer,
    model,
    capabilities: [],
    installDate: new Date(Number(installDate) * 1000).toISOString(),
    operatorId: operator,
    status: "active",
  };
}

async function handleLog(log: Log): Promise<void> {
  try {
    const decoded = decodeEventLog({ abi: REGISTRY_ABI, data: log.data, topics: log.topics });
    const args = decoded.args as Record<string, unknown>;
    const txId = (log.transactionHash ?? "") + "-" + (log.logIndex ?? 0);

    if (decoded.eventName === "MachineRegistered") {
      const machineId = machineIdFromBytes32((args.machineId as `0x${string}`) ?? "0x");
      const identity = mapMachineRegisteredToIdentity(
        machineId,
        (args.operator as string) ?? "",
        (args.manufacturer as string) ?? "",
        (args.model as string) ?? "",
        (args.installDate as bigint) ?? BigInt(0)
      );
      setMachine(identity);
      insertEvent({
        eventId: txId,
        type: "TASK_COMPLETED",
        machineId,
        timestamp: new Date().toISOString(),
        source: "chain:" + log.address,
        payload: { event: "MachineRegistered", operator: args.operator },
      });
      console.log("Registered machine", machineId);
    } else if (decoded.eventName === "OwnershipTransferred") {
      const machineId = machineIdFromBytes32((args.machineId as `0x${string}`) ?? "0x");
      insertEvent({
        eventId: txId,
        type: "OWNERSHIP_TRANSFER",
        machineId,
        timestamp: new Date().toISOString(),
        source: "chain:" + log.address,
        payload: { from: args.previousOperator, to: args.newOperator },
      });
      console.log("Ownership transferred", machineId);
    } else if (decoded.eventName === "MachineRevoked") {
      const machineId = machineIdFromBytes32((args.machineId as `0x${string}`) ?? "0x");
      insertEvent({
        eventId: txId,
        type: "PENALTY_APPLIED",
        machineId,
        timestamp: new Date().toISOString(),
        source: "chain:" + log.address,
        payload: { event: "MachineRevoked" },
      });
      console.log("Revoked machine", machineId);
    }
  } catch (e) {
    console.error("Error processing log:", e);
  }
}

async function runIndexer(): Promise<void> {
  getDb();
  console.log("DB ready. Subscribing to registry at", REGISTRY_ADDRESS);

  const unwatch = client.watchContractEvent({
    address: REGISTRY_ADDRESS,
    abi: REGISTRY_ABI,
    onLogs: async (logs) => {
      for (const log of logs) {
        await handleLog(log);
      }
    },
  });

  console.log("Watching for MachineRegistered, OwnershipTransferred, MachineRevoked. Ctrl+C to stop.");
  process.on("SIGINT", () => {
    unwatch();
    process.exit(0);
  });
}

runIndexer().catch((e) => {
  console.error(e);
  process.exit(1);
});
