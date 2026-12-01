import type { Network } from "shared";
import { DEV_TOOLS_URL, PROJECT_URL } from "../../lib/config";
import type { Snapshot } from "../../lib/registry";
import styles from "./ContractCard.module.scss";

export interface ContractCardProps {
  id: string;
  network: Network;
  snapshot: Snapshot | null;
  unavailable?: boolean;
}

const SHOWN_REPOS = 3;

const DEV_TOOLS_NETWORKS: ReadonlySet<Network> = new Set([
  "mainnet",
  "testnet",
]);

function count(value: number): string {
  return value.toLocaleString("en-US");
}

export function ContractCard({
  id,
  network,
  snapshot,
  unavailable = false,
}: ContractCardProps) {
  if (!snapshot) {
    return (
      <div className={styles.quiet}>
        {unavailable
          ? "X-Ray: could not load the registry, check your connection."
          : "X-Ray: no public repository in the registry references this contract."}
      </div>
    );
  }
  const { entry, generatedAt } = snapshot;
  const kinds = Object.entries(entry.kinds).filter(([, value]) => value > 0);
  return (
    <section className={styles.root} aria-label="Stellar Expert X-Ray">
      <div className={styles.count}>
        <span className={styles.number}>{count(entry.repos)}</span>
        <span className={styles.label}>
          public {entry.repos === 1 ? "repo" : "repos"}
        </span>
      </div>
      <div className={styles.body}>
        <p className={styles.brand}>X-Ray</p>
        <p className={styles.headline}>
          {entry.repos === 1
            ? "A public repository references this contract"
            : `${count(entry.repos)} public repositories reference this contract`}
        </p>
        <p className={styles.note}>
          References from public code, not proof of who built it.
        </p>
        <ul className={styles.kinds}>
          {kinds.map(([kind, value]) => (
            <li key={kind} className={styles.kind}>
              {kind} {count(value)}
            </li>
          ))}
        </ul>
      </div>
      <ul className={styles.repos}>
        {entry.top.slice(0, SHOWN_REPOS).map((repo) => (
          <li key={repo.repo} className={styles.repo}>
            <a
              className={styles.name}
              href={`https://github.com/${repo.repo}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              {repo.repo}
            </a>
            <span className={styles.meta}>
              {count(repo.stars)} stars
              {repo.pushed ? `, last push ${repo.pushed}` : ""}
              {repo.fork ? ", fork" : ""}, {repo.kinds.join(" and ")}
            </span>
          </li>
        ))}
      </ul>
      <div className={styles.actions}>
        {DEV_TOOLS_NETWORKS.has(network) && (
          <a
            className={styles.button}
            href={`${DEV_TOOLS_URL}?address=${id}&network=${network}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Decompile in Inferara Dev Tools
          </a>
        )}
        <span>
          Snapshot {generatedAt.slice(0, 10)}.{" "}
          <a
            className={styles.link}
            href={PROJECT_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            How X-Ray works
          </a>
        </span>
      </div>
    </section>
  );
}
