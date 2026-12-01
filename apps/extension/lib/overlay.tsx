import { parseContractHref } from "shared";
import { ContractCard } from "../components/ContractCard/ContractCard";
import { PopoverHost } from "../components/PopoverHost/PopoverHost";
import { XrayIcon } from "../components/XrayIcon/XrayIcon";
import { formatCalls } from "./format/format";
import { closePopover, openPopover } from "./popover-store";
import { lookup } from "./registry";
import { type FoundContract, findContracts, MARK, watchPage } from "./scan";
import { type MountedUi, mountShadowUi } from "./ui/mount";

const POPOVER_GAP_PX = 6;

const icons = new WeakMap<Element, MountedUi>();
let card: { id: string; ui: MountedUi } | null = null;
let cardPending: string | null = null;

async function decorate({ id, network, anchor }: FoundContract): Promise<void> {
  icons.get(anchor)?.remove();
  icons.delete(anchor);
  anchor.setAttribute(MARK, id);
  const snapshot = await lookup(id);
  if (!snapshot || snapshot.entry.repos === 0) return;
  if (!anchor.isConnected || anchor.getAttribute(MARK) !== id) return;
  const ui: MountedUi = mountShadowUi({
    name: "icon",
    anchor,
    append: "after",
    children: (
      <XrayIcon
        count={snapshot.entry.repos}
        onOpen={() => {
          const rect = ui.host.getBoundingClientRect();
          openPopover({
            id,
            network,
            snapshot,
            x: rect.left,
            y: rect.bottom + POPOVER_GAP_PX,
          });
        }}
        onClose={closePopover}
      />
    ),
  });
  icons.set(anchor, ui);
}

async function syncCard(): Promise<void> {
  const link = parseContractHref(location.pathname);
  if (!link) {
    card?.ui.remove();
    card = null;
    return;
  }
  if (card?.id === link.id && card.ui.host.isConnected) return;
  if (cardPending === link.id) return;
  const title = document.querySelector("h2");
  if (!title) return;
  card?.ui.remove();
  card = null;
  cardPending = link.id;
  const snapshot = await lookup(link.id);
  cardPending = null;
  if (
    parseContractHref(location.pathname)?.id !== link.id ||
    !title.isConnected
  )
    return;
  card = {
    id: link.id,
    ui: mountShadowUi({
      name: "card",
      anchor: title,
      append: "after",
      block: true,
      children: (
        <ContractCard id={link.id} network={link.network} snapshot={snapshot} />
      ),
    }),
  };
}

export function startOverlay(): () => void {
  const popover = mountShadowUi({
    name: "popover",
    anchor: document.body,
    children: <PopoverHost />,
  });
  const stop = watchPage(() => {
    void syncCard();
    formatCalls();
    const own = parseContractHref(location.pathname)?.id;
    for (const found of findContracts()) {
      if (found.anchor.closest("[data-xray-fmt]:not([data-xray-raw])"))
        continue;
      if (found.id === own) found.anchor.setAttribute(MARK, found.id);
      else void decorate(found);
    }
  });
  return () => {
    stop();
    popover.remove();
    card?.ui.remove();
  };
}
