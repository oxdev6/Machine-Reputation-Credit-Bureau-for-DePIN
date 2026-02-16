import type { MachineScore, MachineIdentity } from "@mrcb/core";

export interface MRCBClientConfig {
  baseUrl: string;
  apiKey?: string;
}

/**
 * Client for Machine Reputation & Credit Bureau API.
 * Use from dApps, backends, or scripts.
 */
export function createClient(config: MRCBClientConfig) {
  const { baseUrl, apiKey } = config;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (apiKey) headers["Authorization"] = `Bearer ${apiKey}`;

  return {
    async getScore(machineId: string): Promise<MachineScore | null> {
      const res = await fetch(`${baseUrl}/v1/scores/${encodeURIComponent(machineId)}`, { headers });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`API error: ${res.status}`);
      return res.json() as Promise<MachineScore>;
    },

    async getMachine(machineId: string): Promise<MachineIdentity | null> {
      const res = await fetch(`${baseUrl}/v1/machines/${encodeURIComponent(machineId)}`, { headers });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`API error: ${res.status}`);
      return res.json() as Promise<MachineIdentity>;
    },

    async health(): Promise<{ status: string }> {
      const res = await fetch(`${baseUrl}/health`, { headers });
      if (!res.ok) throw new Error(`API error: ${res.status}`);
      return res.json();
    },
  };
}
