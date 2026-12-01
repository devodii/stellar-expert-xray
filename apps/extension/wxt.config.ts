import { readFileSync } from "node:fs";
import { defineConfig } from "wxt";

interface Package {
  version: string;
}

const { version } = JSON.parse(
  readFileSync(new URL("./package.json", import.meta.url), "utf8"),
) as Package;

export default defineConfig({
  outDir: "output",
  modules: ["@wxt-dev/module-react"],
  manifest: {
    name: "Stellar Expert X-Ray",
    version,
    description:
      "Facts from public repositories, placed right next to every contract on stellar.expert.",
    minimum_chrome_version: "111",
    permissions: [],
    host_permissions: [
      "https://stellar.expert/*",
      "https://devodii.github.io/*",
    ],
  },
});
