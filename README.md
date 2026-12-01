# Stellar Expert X-Ray

A Chrome extension that shows which public GitHub repos reference a contract, right on its [stellar.expert](https://stellar.expert) page.

![The chip beside a contract's title, with its popover open](docs/images/popover.png)

- A chip beside every contract that public repos mention, with the repo count.
- Hover it to see the top repos, a link to every mention on GitHub, and a link to decompile the contract in [Inferara Dev Tools](https://stellarsecurityportal.com/dev-tools).
- Long function calls in transactions are shown one argument per line, with a `raw` switch to see the original.

It only shows facts. A repo that mentions a contract is a reference, not proof of who built it. Most contracts have no chip because no public repo mentions them.

## Install

1. Download the zip from the latest [release](../../releases) and unzip it.
2. Open `chrome://extensions` and turn on Developer mode.
3. Click Load unpacked and pick the folder.

## Data

A snapshot of 14,209 contracts from the [state-of-soroban](https://github.com/devodii/state-of-soroban) index, served as static JSON from [`data/registry`](data/registry). Nothing about your browsing is sent anywhere, see [docs/privacy.md](docs/privacy.md). Why things are built this way is in [decisions.md](decisions.md).

## Develop

```sh
pnpm install
pnpm dev
pnpm lint && pnpm typecheck && pnpm test
```

MIT licensed.
