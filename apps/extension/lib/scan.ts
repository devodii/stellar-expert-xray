import { type ContractLink, parseContractHref } from "shared";

export interface FoundContract extends ContractLink {
  anchor: HTMLAnchorElement;
}

export const MARK = "data-xray";

const SELECTOR = 'a[href*="/contract/C"]';

function endsAtContract(href: string, id: string): boolean {
  return (href.split(/[?#]/)[0] ?? "").endsWith(`/contract/${id}`);
}

export function findContracts(root: ParentNode = document): FoundContract[] {
  const found: FoundContract[] = [];
  for (const anchor of root.querySelectorAll<HTMLAnchorElement>(SELECTOR)) {
    const href = anchor.getAttribute("href") ?? "";
    const link = parseContractHref(href);
    if (!link || !endsAtContract(href, link.id)) continue;
    if (anchor.getAttribute(MARK) === link.id) continue;
    found.push({ ...link, anchor });
  }
  return found;
}

export function watchPage(onChange: () => void): () => void {
  let queued = false;
  const observer = new MutationObserver(() => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      onChange();
    });
  });
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
  });
  onChange();
  return () => observer.disconnect();
}
