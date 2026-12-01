import { defineContentScript } from "wxt/utils/define-content-script";
import { startOverlay } from "../../lib/overlay";

export default defineContentScript({
  matches: ["https://stellar.expert/explorer/*"],
  runAt: "document_idle",
  cssInjectionMode: "manual",
  main(context) {
    const stop = startOverlay();
    context.onInvalidated(stop);
  },
});
