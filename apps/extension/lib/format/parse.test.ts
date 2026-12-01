// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import { type List, parseCall } from "./parse";

function code(html: string): Element {
  const element = document.createElement("code");
  element.innerHTML = html;
  return element;
}

const SWAP =
  'swap(<a class="account-address" href="/explorer/public/contract/CAS3J7GYLGXMF6TDJBBYYSE3HQ6BBSMLNUQ34T6TZMYMW2EVH34XOWMA">GBOT…DPLR</a>, 1<sub>u32</sub>, 0<sub>u32</sub>, 2580184080<sub>i128</sub>)';

describe("parseCall", () => {
  it("reads a function name and flat arguments", () => {
    const call = parseCall(code(SWAP));
    expect(call?.name.map((node) => node.textContent).join("")).toBe("swap");
    expect(call?.args.items).toHaveLength(4);
    expect(call?.args.items[1]?.value.type).toBe("atom");
  });

  it("rebuilds nested lists and maps from the flat output", () => {
    const call = parseCall(
      code(
        'update(<a href="/x">GDQJ…EOHU</a>, [{<span>"amount"<sub>sym</sub></span>: 752654464<sub>i128</sub>, <span>"id"<sub>sym</sub></span>: 7<sub>u64</sub>}, {<span>"amount"<sub>sym</sub></span>: 1<sub>i128</sub>}])',
      ),
    );
    const list = call?.args.items[1]?.value as List;
    expect(list.open).toBe("[");
    expect(list.items).toHaveLength(2);
    const first = list.items[0]?.value as List;
    expect(first.open).toBe("{");
    expect(first.items).toHaveLength(2);
    expect(first.items[0]?.key?.type).toBe("atom");
  });

  it("keeps a result after the arrow", () => {
    const call = parseCall(
      code("get(1<sub>u32</sub>) →&nbsp;5<sub>i128</sub>"),
    );
    expect(call?.result?.type).toBe("atom");
  });

  it("returns nothing for text that is not a call or is unbalanced", () => {
    expect(parseCall(code("just some text"))).toBeNull();
    expect(
      parseCall(code("swap(1<sub>u32</sub>, [2<sub>u32</sub>)")),
    ).toBeNull();
  });
});
