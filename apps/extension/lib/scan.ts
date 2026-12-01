import { type ContractLink, parseContractHref } from "shared";

export interface FoundContract extends ContractLink {
  anchor: HTMLAnchorElement;
}

export const MARK = "data-xray";

const SELECTOR = 'a[href*="/contract/C"]';

export function findContracts(root: ParentNode = document): FoundContract[] {
  const found: FoundContract[] = [];
  for (const anchor of root.querySelectorAll<HTMLAnchorElement>(SELECTOR)) {
    if (anchor.hasAttribute(MARK)) continue;
    const link = parseContractHref(anchor.getAttribute("href") ?? "");
    if (link) found.push({ ...link, anchor });
  }
  return found;
}

export function watchContracts(
  onFound: (found: FoundContract[]) => void,
): () => void {
  let queued = false;
  const flush = (): void => {
    queued = false;
    const found = findContracts();
    if (found.length > 0) onFound(found);
  };
  const observer = new MutationObserver(() => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(flush);
  });
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
  });
  flush();
  return () => observer.disconnect();
}
