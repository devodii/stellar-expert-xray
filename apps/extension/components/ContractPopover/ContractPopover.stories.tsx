import type { Meta, StoryObj } from "@storybook/react-vite";
import { ContractPopover } from "./ContractPopover";

const ID = "CAS3J7GYLGXMF6TDJBBYYSE3HQ6BBSMLNUQ34T6TZMYMW2EVH34XOWMA";

const meta = {
  title: "Contract/ContractPopover",
  component: ContractPopover,
  args: {
    id: ID,
    network: "mainnet",
    generatedAt: "2026-12-01T09:52:33Z",
    x: 40,
    top: 24,
    bottom: 44,
    isOpen: true,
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
          fork: true,
        },
      ],
    },
  },
} satisfies Meta<typeof ContractPopover>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Mainnet: Story = {};

export const Futurenet: Story = { args: { network: "futurenet" } };
