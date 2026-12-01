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

  it("skips a link already marked for the same contract but not a reused link now pointing elsewhere", () => {
    page(`<a ${MARK}="${ID}" href="/explorer/testnet/contract/${ID}">x</a>`);
    expect(findContracts()).toHaveLength(0);
    page(
      `<a ${MARK}="CAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA" href="/explorer/testnet/contract/${ID}">x</a>`,
    );
    expect(findContracts()).toHaveLength(1);
  });

  it("ignores sub pages of a contract such as its storage link", () => {
    page(`<a href="/explorer/public/contract/${ID}/storage">7,248 entries</a>`);
    expect(findContracts()).toHaveLength(0);
  });
});
