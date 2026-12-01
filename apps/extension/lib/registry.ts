import { type ContractEntry, type Shard, shardKey, shardSchema } from "shared";
import { REGISTRY_URL } from "./config";

export interface Snapshot {
  entry: ContractEntry;
  generatedAt: string;
}

export type Lookup =
  | { status: "found"; snapshot: Snapshot }
  | { status: "none" }
  | { status: "unavailable" };

type Loaded = Shard | "none" | "unavailable";

const shards = new Map<string, Promise<Loaded>>();

async function loadShard(key: string): Promise<Loaded> {
  try {
    const response = await fetch(`${REGISTRY_URL}/${key}.json`);
    if (response.status === 404) return "none";
    if (!response.ok) return "unavailable";
    return shardSchema.parse(await response.json());
  } catch {
    return "unavailable";
  }
}

export async function lookup(contractId: string): Promise<Lookup> {
  const key = shardKey(contractId);
  let pending = shards.get(key);
  if (!pending) {
    pending = loadShard(key);
    shards.set(key, pending);
    pending.then((loaded) => {
      if (loaded === "unavailable") shards.delete(key);
    });
  }
  const shard = await pending;
  if (shard === "unavailable") return { status: "unavailable" };
  const entry = shard === "none" ? undefined : shard.contracts[contractId];
  if (!shard || shard === "none" || !entry) return { status: "none" };
  return {
    status: "found",
    snapshot: { entry, generatedAt: shard.generated_at },
  };
}
