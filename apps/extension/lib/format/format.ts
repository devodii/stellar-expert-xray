import styles from "../../components/CallView/CallView.module.scss";
import callCss from "../../components/CallView/CallView.module.scss?inline";
import { parseCall } from "./parse";
import { renderCall } from "./render";

const MIN_LENGTH = 80;
const FORMATTED = "data-xray-fmt";
const RAW = "data-xray-raw";
const OWN = "data-xray-ui";
const CALL_START = /^\s*[A-Za-z_]\w*\(/;

const signatures = new WeakMap<Element, string>();
const views = new WeakMap<Element, Element>();
let styled = false;

function installStyles(): void {
  if (styled) return;
  styled = true;
  const style = document.createElement("style");
  style.setAttribute(OWN, "call-styles");
  style.textContent = `${callCss}[${FORMATTED}]:not([${RAW}]){display:none !important}`;
  document.head.append(style);
}

function show(
  code: Element,
  view: HTMLElement,
  back: HTMLElement,
  raw: boolean,
): void {
  code.toggleAttribute(RAW, raw);
  view.hidden = raw;
  back.hidden = !raw;
}

export function formatCalls(): void {
  for (const code of document.querySelectorAll("code")) {
    if (code.closest(`[${OWN}]`) || code.classList.contains("block")) continue;
    const text = code.textContent ?? "";
    if (text.length < MIN_LENGTH || !CALL_START.test(text)) continue;
    if (signatures.get(code) === text && views.get(code)?.isConnected) continue;
    views.get(code)?.nextElementSibling?.matches(`[${OWN}=call-toggle]`) &&
      views.get(code)?.nextElementSibling?.remove();
    views.get(code)?.remove();
    const call = parseCall(code);
    if (!call) continue;
    installStyles();
    const back = document.createElement("button");
    const view = renderCall(call, () => show(code, view, back, true));
    view.setAttribute(OWN, "call");
    back.type = "button";
    back.className = styles.raw ?? "";
    back.textContent = "formatted";
    back.title = "Show the formatted call";
    back.hidden = true;
    back.setAttribute(OWN, "call-toggle");
    back.addEventListener("click", () => show(code, view, back, false));
    code.setAttribute(FORMATTED, "");
    code.after(view, back);
    signatures.set(code, text);
    views.set(code, view);
  }
}
