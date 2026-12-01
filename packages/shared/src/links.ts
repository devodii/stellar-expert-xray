export type Network = "mainnet" | "testnet" | "futurenet";

export interface ContractLink {
  id: string;
  network: Network;
}

const NETWORK_BY_PATH = {
  public: "mainnet",
  testnet: "testnet",
  futurenet: "futurenet",
} as const;

const CONTRACT_ID = /^C[A-Z2-7]{55}$/;
const EXPLORER_CONTRACT =
  /\/explorer\/(public|testnet|futurenet)\/contract\/(C[A-Z2-7]{55})(?:[/?#]|$)/;

export function isContractId(value: string): boolean {
  return CONTRACT_ID.test(value);
}

export function parseContractHref(href: string): ContractLink | null {
  const match = EXPLORER_CONTRACT.exec(href);
  if (!match) return null;
  const [, path, id] = match;
  if (!path || !id) return null;
  return { id, network: NETWORK_BY_PATH[path as keyof typeof NETWORK_BY_PATH] };
}

export function shardKey(contractId: string): string {
  return contractId.slice(1, 3);
}
