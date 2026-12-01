import type { ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import cardCss from "../../components/ContractCard/ContractCard.module.scss?inline";
import popoverCss from "../../components/ContractPopover/ContractPopover.module.scss?inline";
import iconCss from "../../components/XrayIcon/XrayIcon.module.scss?inline";

export const OWN_ATTRIBUTE = "data-xray-ui";

export type MountAppend = "first" | "last" | "before" | "after";

export interface MountOptions {
  name: string;
  anchor: Element;
  append?: MountAppend;
  block?: boolean;
  children: ReactNode;
}

export interface MountedUi {
  readonly host: HTMLElement;
  remove(): void;
}

let sheet: CSSStyleSheet | undefined;

function styles(): CSSStyleSheet {
  if (!sheet) {
    sheet = new CSSStyleSheet();
    sheet.replaceSync(`${iconCss}${popoverCss}${cardCss}`);
  }
  return sheet;
}

function place(anchor: Element, host: Element, append: MountAppend): void {
  switch (append) {
    case "first":
      anchor.prepend(host);
      return;
    case "before":
      anchor.before(host);
      return;
    case "after":
      anchor.after(host);
      return;
    default:
      anchor.append(host);
  }
}

export function mountShadowUi({
  name,
  anchor,
  append = "last",
  block = false,
  children,
}: MountOptions): MountedUi {
  const host = document.createElement(`xray-${name}`);
  if (block) host.style.display = "block";
  host.setAttribute(OWN_ATTRIBUTE, name);
  const shadow = host.attachShadow({ mode: "open" });
  shadow.adoptedStyleSheets = [styles()];
  const container = document.createElement("div");
  container.style.display = block ? "block" : "inline";
  shadow.append(container);
  place(anchor, host, append);
  let root: Root | null = createRoot(container);
  root.render(children);
  return {
    host,
    remove() {
      if (!root) return;
      root.unmount();
      root = null;
      host.remove();
    },
  };
}
