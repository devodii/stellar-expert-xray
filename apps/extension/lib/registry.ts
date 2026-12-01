import { type ContractEntry, type Shard, shardKey, shardSchema } from "shared";
import { REGISTRY_URL } from "./config";

export interface Snapshot {
  entry: ContractEntry;
  generatedAt: string;
}

const shards = new Map<string, Promise<Shard | null>>();

async function loadShard(key: string): Promise<Shard | null> {
  try {
    const response = await fetch(`${REGISTRY_URL}/${key}.json`);
    if (!response.ok) return null;
    return shardSchema.parse(await response.json());
  } catch {
    return null;
  }
}

export async function lookup(contractId: string): Promise<Snapshot | null> {
  const key = shardKey(contractId);
  let pending = shards.get(key);
  if (!pending) {
    pending = loadShard(key);
    shards.set(key, pending);
    pending.then((shard) => {
      if (!shard) shards.delete(key);
    });
  }
  const shard = await pending;
  const entry = shard?.contracts[contractId];
  return shard && entry ? { entry, generatedAt: shard.generated_at } : null;
}
