import { useLayoutEffect, useRef } from "react";
import type { ContractEntry, Network } from "shared";
import { DEV_TOOLS_URL } from "../../lib/config";
import styles from "./ContractPopover.module.scss";

export interface ContractPopoverProps {
  id: string;
  network: Network;
  entry: ContractEntry;
  generatedAt: string;
  x: number;
  y: number;
  isOpen?: boolean;
  onEnter?: () => void;
  onLeave?: () => void;
}

const DEV_TOOLS_NETWORK: Partial<Record<Network, string>> = {
  mainnet: "mainnet",
  testnet: "testnet",
};

function plural(count: number): string {
  return `${count.toLocaleString("en-US")} public ${count === 1 ? "repo" : "repos"}`;
}

export function ContractPopover({
  id,
  network,
  entry,
  generatedAt,
  x,
  y,
  isOpen = true,
  onEnter,
  onLeave,
}: ContractPopoverProps) {
  const panel = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = panel.current;
    if (!element) return;
    element.style.setProperty("--x", `${x}px`);
    element.style.setProperty("--y", `${y}px`);
    element.togglePopover(isOpen);
  }, [x, y, isOpen]);

  const devTools = DEV_TOOLS_NETWORK[network];
  const kinds = Object.entries(entry.kinds).filter(([, count]) => count > 0);

  return (
    <div
      ref={panel}
      role="tooltip"
      popover="manual"
      className={styles.root}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
    >
      <p className={styles.title}>Referenced in {plural(entry.repos)}</p>
      <p className={styles.note}>
        References from public code, not proof of who built it.
      </p>
      <ul className={styles.kinds}>
        {kinds.map(([kind, count]) => (
          <li key={kind} className={styles.kind}>
            {kind} {count.toLocaleString("en-US")}
          </li>
        ))}
      </ul>
      <ul className={styles.repos}>
        {entry.top.map((repo) => (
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
              {repo.stars.toLocaleString("en-US")} stars
              {repo.pushed ? `, last push ${repo.pushed}` : ""}
              {repo.fork ? ", fork" : ""}, {repo.kinds.join(" and ")}
            </span>
          </li>
        ))}
      </ul>
      <div className={styles.footer}>
        {devTools ? (
          <a
            className={styles.link}
            href={`${DEV_TOOLS_URL}?address=${id}&network=${devTools}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Decompile in Inferara Dev Tools
          </a>
        ) : (
          <span />
        )}
        <span>Snapshot {generatedAt.slice(0, 10)}</span>
      </div>
    </div>
  );
}
