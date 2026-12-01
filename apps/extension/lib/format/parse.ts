export type Value = Atom | List;

export interface Atom {
  type: "atom";
  nodes: Node[];
}

export interface List {
  type: "list";
  open: string;
  close: string;
  items: Item[];
}

export interface Item {
  key?: Value;
  value: Value;
}

export interface Call {
  name: Node[];
  args: List;
  result?: Value;
}

type Token = { kind: "delim"; value: string } | { kind: "atom"; nodes: Node[] };

const SPLIT = /([()[\]{}]|,\s*|:\s*|→\s*)/;
const OPEN = new Map([
  ["(", ")"],
  ["[", "]"],
  ["{", "}"],
]);
const CLOSERS = new Set(OPEN.values());
const OWN_ATTRIBUTES = ["data-xray", "data-xray-ui", "data-xray-fmt"];

function clean(node: Node): Node {
  const copy = node.cloneNode(true);
  if (copy instanceof Element) {
    for (const own of OWN_ATTRIBUTES) {
      copy.removeAttribute(own);
      for (const inner of copy.querySelectorAll(`[${own}]`)) {
        if (own === "data-xray-ui") inner.remove();
        else inner.removeAttribute(own);
      }
    }
  }
  return copy;
}

export function tokenize(code: Element): Token[] {
  const tokens: Token[] = [];
  let atom: Node[] = [];
  const flush = (): void => {
    if (atom.length === 0) return;
    tokens.push({ kind: "atom", nodes: atom });
    atom = [];
  };
  for (const child of code.childNodes) {
    if (child instanceof Element) {
      if (child.hasAttribute("data-xray-ui")) continue;
      atom.push(clean(child));
      continue;
    }
    for (const piece of (child.textContent ?? "").split(SPLIT)) {
      if (!piece) continue;
      const first = piece[0] ?? "";
      if (
        OPEN.has(first) ||
        CLOSERS.has(first) ||
        first === "," ||
        first === ":" ||
        first === "→"
      ) {
        flush();
        tokens.push({ kind: "delim", value: first });
      } else if (piece.trim() !== "" || atom.length > 0) {
        atom.push(document.createTextNode(piece));
      }
    }
  }
  flush();
  return tokens;
}

class Cursor {
  position = 0;
  constructor(private readonly tokens: Token[]) {}

  peek(): Token | undefined {
    return this.tokens[this.position];
  }

  next(): Token | undefined {
    return this.tokens[this.position++];
  }

  done(): boolean {
    return this.position >= this.tokens.length;
  }
}

function parseValue(cursor: Cursor): Value | null {
  const token = cursor.next();
  if (!token) return null;
  if (token.kind === "atom") return { type: "atom", nodes: token.nodes };
  const close = OPEN.get(token.value);
  return close ? parseList(cursor, token.value, close) : null;
}

function parseList(cursor: Cursor, open: string, close: string): List | null {
  const items: Item[] = [];
  for (;;) {
    const token = cursor.peek();
    if (!token) return null;
    if (token.kind === "delim" && token.value === close) {
      cursor.next();
      return { type: "list", open, close, items };
    }
    let value = parseValue(cursor);
    if (!value) return null;
    let key: Value | undefined;
    const after = cursor.peek();
    if (after?.kind === "delim" && after.value === ":") {
      cursor.next();
      key = value;
      value = parseValue(cursor);
      if (!value) return null;
    }
    items.push(key ? { key, value } : { value });
    const separator = cursor.peek();
    if (separator?.kind === "delim" && separator.value === ",") cursor.next();
  }
}

export function parseCall(code: Element): Call | null {
  const cursor = new Cursor(tokenize(code));
  const name: Node[] = [];
  const head = cursor.next();
  if (head?.kind !== "atom") return null;
  name.push(...head.nodes);
  const paren = cursor.next();
  if (paren?.kind !== "delim" || paren.value !== "(") return null;
  const args = parseList(cursor, "(", ")");
  if (!args) return null;
  let result: Value | undefined;
  if (!cursor.done()) {
    const arrow = cursor.next();
    if (arrow?.kind !== "delim" || arrow.value !== "→") return null;
    result = parseValue(cursor) ?? undefined;
    if (!result || !cursor.done()) return null;
  }
  return { name, args, ...(result ? { result } : {}) };
}
