import type { Meta, StoryObj } from "@storybook/react-vite";
import { ContractCard } from "./ContractCard";

const ID = "CAS3J7GYLGXMF6TDJBBYYSE3HQ6BBSMLNUQ34T6TZMYMW2EVH34XOWMA";

const meta = {
  title: "Contract/ContractCard",
  component: ContractCard,
  args: {
    id: ID,
    network: "mainnet",
    snapshot: {
      generatedAt: "2026-12-01T09:52:33Z",
      entry: {
        networks: ["mainnet"],
        repos: 321,
        kinds: { config: 11, docs: 137, frontend: 167, other: 51, rust: 50 },
        top: [
          {
            repo: "ShoeSafari-Org/ShoeSafari",
            kinds: ["docs", "frontend"],
            stars: 166,
            pushed: "2026-11-23",
            fork: false,
          },
          {
            repo: "Stellar-Promiscope/promiscope-contracts",
            kinds: ["docs"],
            stars: 129,
            pushed: "2026-10-08",
            fork: false,
          },
          {
            repo: "stellar-scaffold/cli",
            kinds: ["rust"],
            stars: 53,
            pushed: "2026-11-06",
            fork: false,
          },
        ],
      },
    },
  },
} satisfies Meta<typeof ContractCard>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Referenced: Story = {};

export const OneRepo: Story = {
  args: {
    snapshot: {
      generatedAt: "2026-12-01T09:52:33Z",
      entry: {
        networks: ["testnet"],
        repos: 1,
        kinds: { docs: 1 },
        top: [
          { repo: "a/b", kinds: ["docs"], stars: 0, pushed: null, fork: false },
        ],
      },
    },
  },
};

export const NoReferences: Story = { args: { snapshot: null } };

export const RegistryUnavailable: Story = {
  args: { snapshot: null, unavailable: true },
};
