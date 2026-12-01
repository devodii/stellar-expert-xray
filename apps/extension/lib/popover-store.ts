import type { Network } from "shared";
import type { Snapshot } from "./registry";

export interface ActivePopover {
  id: string;
  network: Network;
  snapshot: Snapshot;
  x: number;
  top: number;
  bottom: number;
}

const CLOSE_DELAY_MS = 180;
const listeners = new Set<() => void>();
let active: ActivePopover | null = null;
let closing: ReturnType<typeof setTimeout> | undefined;

function set(next: ActivePopover | null): void {
  active = next;
  for (const listener of listeners) listener();
}

export function openPopover(next: ActivePopover): void {
  clearTimeout(closing);
  set(next);
}

export function closePopover(): void {
  clearTimeout(closing);
  closing = setTimeout(() => set(null), CLOSE_DELAY_MS);
}

export function keepPopover(): void {
  clearTimeout(closing);
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getActive(): ActivePopover | null {
  return active;
}
