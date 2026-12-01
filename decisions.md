# Decisions

A running log of what was decided while building X-Ray, and why. Newest at the bottom of each section. Read this before changing behaviour.

## Product rules

- **Facts only.** The page says "referenced by N public repos" and how (docs, frontend, Rust, config). It never says owner, never scores, never ranks, never judges. Same promise as better-scf.
- **No probe results or vulnerability flags on a public page.** That would disclose findings, including contracts nobody has been told about yet, and the probes only reach about a third of a contract. Audit links will only appear when a contract can be matched to a report with proof.
- **A repo list is a claim, not proof.** Anyone can write a README that names any contract ID, so repos are shown as references sorted by stars (forks last), and the popover says "References from public code, not proof of who built it."
- **The network comes from the explorer URL**, never from our data. The registry's per reference network label is noisy: the most referenced contract appears under four labels.
- **Nothing is added that the page does not already have a place for.** A contract with no references gets no chip and no message. There is no separate card: it was removed because it sat on the page like an add-on, and the same facts now live in the chip beside the contract's name.
- **The Stellar Expert API is not used.** The extension only reads the page it is on and the static registry. This follows the state-of-soroban rule.

## Data

- **One static registry on GitHub Pages**, built by the `registry` stage in state-of-soroban (`uv run state-of-soroban run --only registry`). No server to keep alive, so it can be handed over.
- **128 shards named by characters two and three of the contract ID**, about 28 KB each. A contract ID only varies from its third character (contract strkeys start `CA` to `CD`), so sharding on one character gave four 900 KB files. Two characters means one tiny fetch per contract page.
- **The registry is a snapshot**, copied into `data/registry` by hand. A nightly refresh needs the indexer to run on Actions, which it does not yet.
- **Shards are validated with zod** on arrival. The data crosses a network boundary, so a broken or hostile shard returns "nothing", never an exception.
- **Missing shard, broken shard or unknown contract all mean "no data"**, and a failed shard is not cached so it is retried.

## How the page is hooked

- **Hook on `a[href*="/contract/C"]`** and parse the href. The explorer renders every contract link as `a.account-address` with the full ID in `title`. The href is stable, the layout is not.
- **Only links that end at the contract** are decorated. A link such as `/contract/<id>/storage` ("7,248 entries") is a sub page and gets no chip.
- **A marker stores the contract ID** (`data-xray="<id>"`), not just "done". The explorer reuses DOM nodes when content changes, so a node can start pointing at a different contract. The ID comparison catches that.
- **The page is a single page app**, so one `MutationObserver` batched with `requestAnimationFrame` re-scans on every change. No route patching.
- **The contract page's own title gets a chip too**, appended inside the first `h2` ("Contract C..."), because the title is plain text, not a link. The hover popover is the same one used everywhere.

## UI

- **Shadow DOM for chips and popover.** Page CSS cannot break them. The explorer exposes its theme as CSS variables (`--color-bg`, `--color-text`, `--color-primary`, `data-theme="day|night"`) and custom properties pass through a shadow root, so everything follows their light and dark themes with no copied colours. The variables carry fallbacks.
- **Chips are solid and high contrast** (the explorer's primary colour with white text, one short pulse on arrival, none for reduced motion). The goal is that people notice them at once without us adding anything loud.
- **One shared popover for every chip.** A page with 130 contracts does not mount 130 popovers.
- **The popover uses the native `popover="manual"` API.** It sits in the top layer, so no table cell or overflow can clip it, and it needs no z-index fight. This is also what better-scf does.
- **The popover has a short close delay** (180 ms) and stays open while the pointer is inside it, so its links can be clicked.
- **The chip container is `display: inline`.** A block container inside an inline host splits the line and strands punctuation (a comma ended up on its own line). Found by testing on the live site.
- **No `all: initial` on the host.** It wiped the inherited page font and the card rendered in a serif font. Fonts now inherit.
- **Styles come from `?inline` imports of the same SCSS modules** that provide the class names, adopted as one constructable stylesheet. `cssInjectionMode: 'manual'` keeps WXT from also injecting them into the page.

## Formatting function calls

- **The explorer prints a call as one long inline string** (`swap(a, 1, [{...}, {...}], ...)`). For calls longer than 80 characters X-Ray adds an indented tree beside it: one argument per line, maps as `key: value` lines, long arrays showing the first three items and a "… N more" switch.
- **The original node is hidden, not rewritten.** The explorer's React owns that DOM, and moving its nodes could make React throw on the next update. We tokenize the flat output, build a copy, hide the original with a data attribute and CSS, and rebuild the copy when the original text changes.
- **Parsing is by tokens** (brackets, commas, colons, the arrow). Anything that does not parse into a balanced call is left exactly as the explorer rendered it.
- **A "raw" switch** shows the original and a "formatted" switch brings the copy back. Anyone can check our copy against the explorer's.
- **Values are never changed.** Digits stay as they were, types stay as small subscripts.
- **Our buttons reset the explorer's global button style**, including its `button::before` pseudo element. That skewed cyan pseudo element is not removed by `all: unset` on the button, and it drew giant shapes across the rows. Found by elimination on the live site.

- **No kind tags in the popover** (docs, frontend, rust). People can open a repo and see what it is. The popover lists the top five repos and a "See all N repos on GitHub" link that opens GitHub code search for the contract ID, so people can see how it is used. Code search needs a GitHub sign in.

## Polish decisions

- **The popover flips above its chip** when it would not fit below and there is room above. It measures itself after rendering, so the decision uses its real height.
- **The extension icon is an SVG source plus rendered PNGs** (16, 32, 48, 96, 128) in `public/icon`. WXT adds them to the manifest by name.
- **Storybook is part of CI**, with a story for each component and a theme switch, using the explorer's own day and night variables so a story looks like the page. The call tree is built from the explorer's own DOM, so it is covered by the unit tests and the live checks rather than a story.
- **Releases are made by tag.** `v*.*.*` builds, lints, tests, zips, attests the zip and publishes it, so there is something to install that cannot be swapped silently.

## Repo and tooling

- **Same conventions as better-scf**: pnpm workspace (`apps/*`, `packages/*`), WXT with React and SCSS modules, Biome plus Prettier, changesets, zero tracking, a privacy page, an unpacked GitHub release.
- **pnpm 10.12.1 is pinned** because it is what is installed here. better-scf uses 11. Everything else matches, and the workspace uses the pnpm 10 form of the build script allow list.
- **Actions are pinned to commit hashes** with workflow permissions set to none and granted per job.
- **The extension test script was briefly `--passWithNoTests`** while no tests existed, to keep CI green. It is back to plain `vitest run` now that tests exist.
- **Tests are few and aimed at the parts that break silently**: the link parser, the scanner, the registry lookup, and the call parser.
- **Real browser checks use puppeteer with `enableExtensions`.** Branded Chrome ignores `--load-extension`, so the unpacked build is installed through puppeteer's extension support.

## Mistakes made and fixed (so they are not repeated)

- `react` and `react-dom` were never actually installed, because the command that added them also listed `shared`, which is not on the registry, and failed silently. The old empty content script still built, so CI stayed green. Added properly, and the build job now fails if the content script cannot build.
- A text replacement script missed edits after Prettier changed the quote style. Check that an edit applied, never assume.
