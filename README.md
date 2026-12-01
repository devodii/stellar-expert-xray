# stellar-expert-xray

Facts from public repositories, placed right next to every contract on [stellar.expert](https://stellar.expert).

A Chrome extension that reads the page you already have open and adds context the explorer cannot know, because it lives off chain, in public code.

![The chip beside a contract's title, with its popover open](docs/images/contract-title.png)

## What it adds

- **A chip beside every contract** that public repositories reference, with the number of repos. It appears wherever a contract appears, in history, events, transactions and call arguments.
- **A hover popover** on each chip: the top repositories with stars and last push, a "See all repos on GitHub" link that searches the contract ID in code, and a link to decompile it in [Inferara Dev Tools](https://stellarsecurityportal.com/dev-tools).
- **The same chip in the title of each contract page**, so the contract you are looking at gets the same facts.
- **Readable function calls.** The explorer prints a call as one long line. X-Ray adds an indented tree beside it, one argument per line, with long arrays folded to their first three items. A `raw` switch shows the original.

![The popover opened on a chip](docs/images/hover-popover.png)

![A function call shown as an indented tree](docs/images/call-tree.png)

It follows the explorer's light and dark themes.

![The chip in the light theme](docs/images/light-theme.png)

## What it will never do

- Say who owns or built a contract. A repository that mentions a contract ID is a reference, not proof.
- Score, rank, flag or judge a contract, a team or a repository.
- Show vulnerability results.
- Write to the page, click for you, or send anything about what you browse.

## Install

1. Download `stellar-expert-xray-<version>.zip` from the latest [release](../../releases) and unzip it into a folder you keep.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Choose **Load unpacked** and select the folder.

To update, repeat with the new release.

## Where the data comes from

A static registry of which public repositories reference which contract, built from the [state-of-soroban](https://github.com/devodii/state-of-soroban) index (`uv run state-of-soroban run --only registry`). It is published as 128 small JSON files in [`data/registry`](data/registry) and served from GitHub Pages. The extension fetches one file per contract it sees. The current snapshot has 14,209 contracts from 6,153 repositories.

The registry is a snapshot. It is refreshed by running the stage and copying the output into `data/registry`.

What leaves your device is described in [docs/privacy.md](docs/privacy.md). The reasoning behind every choice is in [decisions.md](decisions.md).

## Develop

```sh
pnpm install
pnpm dev            # watch and load output/chrome-mv3 as an unpacked extension
pnpm lint
pnpm typecheck
pnpm test
pnpm build:prod && pnpm zip
```

Set `WXT_REGISTRY_URL` to read the registry from somewhere else, for example a local server.

Structure follows [better-scf](https://github.com/devodii/better-scf): a pnpm workspace with `apps/extension` (WXT, React, SCSS modules) and `packages/shared` (registry types and link parsing).

## Licence

MIT. The explorer's open source UI framework is MIT licensed and was studied, not copied.
