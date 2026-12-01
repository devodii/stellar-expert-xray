import { defineContentScript } from "wxt/utils/define-content-script";

export default defineContentScript({
  matches: ["https://stellar.expert/explorer/*"],
  runAt: "document_idle",
  main() {},
});
