// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from "vitest";
import { findContracts, MARK } from "./scan";

const ID = "CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC";

function page(html: string): void {
  document.body.innerHTML = html;
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("findContracts", () => {
  it("finds explorer contract links the way the explorer renders them", () => {
    page(
      `<a class="account-address" title="${ID}" href="/explorer/public/contract/${ID}"><span class="account-key">CDLZ...GYSC</span></a>` +
        `<a href="/explorer/public/account/GBZXN7PIRZGNMHGA7MUUUF4GWPY5AYPV6LY4UV2GL6VJGIQRXFDNMADI">account</a>`,
    );
    const found = findContracts();
    expect(found).toHaveLength(1);
    expect(found[0]).toMatchObject({ id: ID, network: "mainnet" });
  });

  it("skips links that are already marked", () => {
    page(`<a ${MARK} href="/explorer/testnet/contract/${ID}">x</a>`);
    expect(findContracts()).toHaveLength(0);
  });
});
