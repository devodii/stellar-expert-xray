import styles from "../../components/CallView/CallView.module.scss";
import type { Call, List, Value } from "./parse";

const INLINE_LIMIT = 64;
const VISIBLE_ITEMS = 3;
const COLLAPSE_ABOVE = 6;

function make<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function flatLength(value: Value): number {
  if (value.type === "atom") {
    return value.nodes.reduce(
      (sum, node) => sum + (node.textContent?.length ?? 0),
      0,
    );
  }
  return (
    2 +
    value.items.reduce(
      (sum, item) =>
        sum +
        2 +
        (item.key ? flatLength(item.key) + 2 : 0) +
        flatLength(item.value),
      0,
    )
  );
}

function appendItem(
  parent: HTMLElement,
  key: Value | undefined,
  value: Value,
): void {
  if (key) {
    parent.append(renderValue(key), make("span", styles.key, ": "));
  }
  parent.append(renderValue(value));
}

function inlineList(list: List): HTMLElement {
  const span = make("span");
  span.append(list.open);
  list.items.forEach((item, index) => {
    if (index > 0) span.append(", ");
    appendItem(span, item.key, item.value);
  });
  span.append(list.close);
  return span;
}

function blockList(list: List): HTMLElement {
  const root = make("span");
  root.append(list.open);
  const block = make("div", styles.block);
  const collapsible = list.open === "[" && list.items.length > COLLAPSE_ABOVE;
  const hidden = list.items.length - VISIBLE_ITEMS;
  if (collapsible) root.classList.add(styles.collapsed ?? "");
  const more = make(
    "button",
    styles.more,
    `… ${hidden.toLocaleString("en-US")} more`,
  );
  more.type = "button";
  more.addEventListener("click", () => {
    const open = root.classList.toggle(styles.collapsed ?? "");
    more.textContent = open
      ? `… ${hidden.toLocaleString("en-US")} more`
      : "show fewer";
  });
  list.items.forEach((item, index) => {
    if (collapsible && index === VISIBLE_ITEMS) block.append(more);
    const line = make(
      "div",
      collapsible && index >= VISIBLE_ITEMS
        ? `${styles.item} ${styles.extra}`
        : styles.item,
    );
    appendItem(line, item.key, item.value);
    if (index < list.items.length - 1) line.append(",");
    block.append(line);
  });
  root.append(block, list.close);
  return root;
}

function renderValue(value: Value): HTMLElement {
  if (value.type === "atom") {
    const span = make("span");
    span.append(...value.nodes);
    return span;
  }
  if (value.items.length === 0 || flatLength(value) <= INLINE_LIMIT)
    return inlineList(value);
  return blockList(value);
}

export function renderCall(call: Call, onRaw: () => void): HTMLElement {
  const view = make("div", styles.call);
  const head = make("div", styles.head);
  const title = make("span");
  const name = make("span", styles.name);
  name.append(...call.name);
  title.append(name, "(");
  const raw = make("button", styles.raw, "raw");
  raw.type = "button";
  raw.title = "Show the original, unformatted call";
  raw.addEventListener("click", onRaw);
  head.append(title, raw);
  view.append(head);
  const block = make("div", styles.block);
  call.args.items.forEach((item, index) => {
    const line = make("div", styles.item);
    appendItem(line, item.key, item.value);
    if (index < call.args.items.length - 1) line.append(",");
    block.append(line);
  });
  view.append(block, ")");
  if (call.result) {
    const result = make("div", styles.result, "→ ");
    result.append(renderValue(call.result));
    view.append(result);
  }
  return view;
}
