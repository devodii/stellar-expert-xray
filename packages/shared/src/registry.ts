import { z } from "zod";

export const KINDS = ["docs", "frontend", "rust", "config", "other"] as const;

export const repoRefSchema = z.object({
  repo: z.string(),
  kinds: z.array(z.string()),
  stars: z.number(),
  pushed: z.string().nullable(),
  fork: z.boolean(),
});

export const contractEntrySchema = z.object({
  networks: z.array(z.string()),
  repos: z.number(),
  kinds: z.record(z.string(), z.number()),
  top: z.array(repoRefSchema),
});

export const shardSchema = z.object({
  generated_at: z.string(),
  contracts: z.record(z.string(), contractEntrySchema),
});

export type RepoRef = z.infer<typeof repoRefSchema>;
export type ContractEntry = z.infer<typeof contractEntrySchema>;
export type Shard = z.infer<typeof shardSchema>;
