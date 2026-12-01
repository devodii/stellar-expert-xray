import { type ContractLink, parseContractHref } from "shared";
import { PopoverHost } from "../components/PopoverHost/PopoverHost";
import { XrayIcon } from "../components/XrayIcon/XrayIcon";
import { formatCalls } from "./format/format";
import { closePopover, openPopover } from "./popover-store";
import { lookup } from "./registry";
import { findContracts, MARK, watchPage } from "./scan";
import { type MountedUi, mountShadowUi } from "./ui/mount";

const icons = new WeakMap<Element, MountedUi>();

async function decorate(
  { id, network, anchor }: ContractLink & { anchor: Element },
  append: "after" | "last" = "after",
): Promise<void> {
  icons.get(anchor)?.remove();
  icons.delete(anchor);
  anchor.setAttribute(MARK, id);
  const found = await lookup(id);
  if (found.status !== "found" || found.snapshot.entry.repos === 0) return;
  const { snapshot } = found;
  if (!anchor.isConnected || anchor.getAttribute(MARK) !== id) return;
  const ui: MountedUi = mountShadowUi({
    name: "icon",
    anchor,
    append,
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
            top: rect.top,
            bottom: rect.bottom,
          });
        }}
        onClose={closePopover}
      />
    ),
  });
  icons.set(anchor, ui);
}

export function startOverlay(): () => void {
  const popover = mountShadowUi({
    name: "popover",
    anchor: document.body,
    children: <PopoverHost />,
  });
  const stop = watchPage(() => {
    formatCalls();
    const own = parseContractHref(location.pathname);
    const title = document.querySelector("h2");
    if (own && title && title.getAttribute(MARK) !== own.id) {
      title.setAttribute(MARK, own.id);
      void decorate({ ...own, anchor: title }, "last");
    }
    for (const found of findContracts()) {
      if (found.anchor.closest("[data-xray-fmt]:not([data-xray-raw])"))
        continue;
      if (found.id === own?.id) found.anchor.setAttribute(MARK, found.id);
      else void decorate(found);
    }
  });
  return () => {
    stop();
    popover.remove();
  };
}
