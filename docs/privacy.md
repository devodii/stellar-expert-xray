# Privacy

X-Ray adds no analytics, no telemetry and no tracking. It has no account and no server of its own.

## What leaves your device

When a stellar.expert page shows a contract, the extension fetches one static file:

`https://devodii.github.io/stellar-expert-xray/registry/<two characters>.json`

The two characters are the second and third characters of the contract ID. They pick one of 128 files that each hold about a hundred contracts, so the request tells GitHub Pages which group you looked at, not which contract. Requests are made by your browser to GitHub Pages and are covered by GitHub's own privacy policy.

Links to GitHub repositories and to Inferara Dev Tools are plain links. Nothing is sent to them unless you click.

## What the extension reads

Only the stellar.expert pages it runs on, to find contract links and function calls. Nothing is copied off the page and nothing is stored.

## What it stores

Nothing. It requests no storage permission and sets no cookies.

## Permissions

- `https://stellar.expert/*`, to run on the explorer.
- `https://devodii.github.io/*`, to read the registry.
