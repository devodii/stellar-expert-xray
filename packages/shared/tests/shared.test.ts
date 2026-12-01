import { describe, expect, it } from "vitest";
import { parseContractHref, shardKey, shardSchema } from "../src";

const ID = "CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC";

describe("contract links", () => {
  it("reads the network and id from explorer paths, public means mainnet", () => {
    expect(parseContractHref(`/explorer/public/contract/${ID}`)).toEqual({
      id: ID,
      network: "mainnet",
    });
    expect(
      parseContractHref(
        `https://stellar.expert/explorer/testnet/contract/${ID}?x=1`,
      ),
    ).toEqual({
      id: ID,
      network: "testnet",
    });
  });

  it("ignores anything that is not a contract link", () => {
    expect(parseContractHref(`/explorer/public/account/${ID}`)).toBeNull();
    expect(parseContractHref("/explorer/public/contract/not-an-id")).toBeNull();
    expect(parseContractHref(`/explorer/mainnet/contract/${ID}`)).toBeNull();
  });

  it("shards on the second and third characters", () => {
    expect(shardKey(ID)).toBe("DL");
  });
});

describe("registry shard", () => {
  it("accepts the shape the registry stage writes", () => {
    const shard = {
      generated_at: "2026-12-01T09:52:33Z",
      contracts: {
        [ID]: {
          networks: ["testnet"],
          repos: 2,
          kinds: { docs: 1, rust: 1 },
          top: [
            {
              repo: "a/b",
              kinds: ["docs"],
              stars: 3,
              pushed: "2026-11-24",
              fork: false,
            },
          ],
        },
      },
    };
    expect(shardSchema.parse(shard).contracts[ID]?.repos).toBe(2);
  });

  it("rejects a shard without contracts", () => {
    expect(() => shardSchema.parse({ generated_at: "x" })).toThrow();
  });
});
