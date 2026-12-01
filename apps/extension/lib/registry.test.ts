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
    const found = await lookup(ID);
    expect(found.status === "found" && found.snapshot.entry.repos).toBe(2);
    await lookup(ID);
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(fetcher).toHaveBeenCalledWith(expect.stringMatching(/\/DL\.json$/));
  });

  it("tells a missing shard or contract apart from a registry that cannot be reached", async () => {
    const cases: [() => Promise<Response>, string][] = [
      [async () => new Response("", { status: 404 }), "none"],
      [async () => Response.json({ ...SHARD, contracts: {} }), "none"],
      [async () => Response.json({ nope: true }), "unavailable"],
      [
        async () => {
          throw new TypeError("offline");
        },
        "unavailable",
      ],
    ];
    for (const [respond, status] of cases) {
      vi.resetModules();
      vi.stubGlobal("fetch", vi.fn(respond));
      const { lookup } = await import("./registry");
      expect(await lookup(ID)).toEqual({ status });
    }
  });
});
