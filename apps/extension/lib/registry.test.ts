import { afterEach, describe, expect, it, vi } from "vitest";

const ID = "CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC";
const SHARD = {
  generated_at: "2026-12-01T09:52:33Z",
  contracts: {
    [ID]: {
      networks: ["testnet"],
      repos: 2,
      kinds: { docs: 2 },
      top: [
        { repo: "a/b", kinds: ["docs"], stars: 1, pushed: null, fork: false },
      ],
    },
  },
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

describe("lookup", () => {
  it("fetches the shard for the contract once and returns its entry", async () => {
    const fetcher = vi.fn(async () => Response.json(SHARD));
    vi.stubGlobal("fetch", fetcher);
    const { lookup } = await import("./registry");
    expect((await lookup(ID))?.entry.repos).toBe(2);
    await lookup(ID);
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(fetcher).toHaveBeenCalledWith(expect.stringMatching(/\/DL\.json$/));
  });

  it("returns nothing when the shard is missing, broken or lacks the contract", async () => {
    const { lookup } = await import("./registry");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("", { status: 404 })),
    );
    expect(await lookup(ID)).toBeNull();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ nope: true })),
    );
    expect(await lookup(ID)).toBeNull();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ ...SHARD, contracts: {} })),
    );
    expect(await lookup(ID)).toBeNull();
  });
});
