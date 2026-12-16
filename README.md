# Diego Mínguez de León

[Open the portfolio](https://diciminuti.github.io/) · [Ver en español](https://diciminuti.github.io/es/)

Five small tools I built while developing FI3LD. Each cover opens a working example. Use the guide for a short exercise or go straight to the source.

[![Five interactive demos illustrated by two documents, a lighthouse, a ginkgo leaf, a record and a mountain landscape](src/preview.png)](https://diciminuti.github.io/)

| Demo | Try it | Source |
| --- | --- | --- |
| [File Views](https://diciminuti.github.io/#file-views) | Edit the beginning of a document while keeping the checklist in view. | [TypeScript](https://github.com/fi3ld-org/file-views) |
| [Split](https://diciminuti.github.io/#split) | Choose Grid. Scroll one manuscript and close the illustration above it. | [React](https://github.com/fi3ld-org/split) |
| [Map](https://diciminuti.github.io/#map) | Collapse the tree and search for “maple” to reopen its branch. | [TypeScript and SVG](https://github.com/fi3ld-org/map) |
| [Gestures](https://diciminuti.github.io/#gestures) | Drag an album cover, tap two covers or use the keyboard to reorder tracks. | [Pointer Events](https://github.com/fi3ld-org/gestures) |
| [Git file history](https://diciminuti.github.io/#git) | Create a branch, change the sky and compare it with the original. | [Node.js and Git](https://github.com/fi3ld-org/git) |

## Run locally

Use Git, Node.js 24 and pnpm 10.24.0. The recursive clone brings in the public examples at their pinned revisions.

```sh
git clone --recurse-submodules https://github.com/DiciMinuti/diciminuti.github.io.git
cd diciminuti.github.io
pnpm install --frozen-lockfile
pnpm build
pnpm preview
```

Open [the local site](http://127.0.0.1:4190/). If the working copy is missing examples, run `git submodule update --init --recursive` and rebuild.

## How it works

The build generates [two static pages](src/page.mjs) with [English and Spanish guides](src/projects.mjs). Each demo loads in its own frame when first opened. The [viewer](src/site.ts) keeps those frames mounted while you switch projects, so you can return to an unfinished edit. The demo interfaces are in English.

The Git and File Views examples usually run a local Node.js server. At build time, [a script](scripts/seeds.mjs) starts both public examples on loopback, reads the sample history from temporary Git repositories and shuts them down. The Pages bundle uses [a small adapter](src/history) to keep subsequent edits and branches in memory. Reloading the page clears them. No visitor edits go to a server.

The adapter only handles the fixed UTF-8 sample files. [Tests](tests/history.test.mjs) compare the generated object IDs with native Git for nested files and two branches. For a real repository, use the [Git library](https://github.com/fi3ld-org/git).

## Verify and publish

```sh
pnpm check
pnpm build
pnpm test
pnpm exec playwright install chromium
pnpm test:browser
```

The [browser tests](tests/browser.mjs) exercise all five examples at desktop and phone sizes, including touch, keyboard resizing, accessibility checks, revision history and navigation. To repeat the interactions on WebKit, install it with `pnpm exec playwright install webkit` and run `node tests/browser.mjs --webkit`.

Run `pnpm screenshot` after building to regenerate both social previews from the page. Rebuild to include them in the site.

[GitHub Actions](.github/workflows/pages.yml) runs the checks on pull requests and on main. Only a verified build of main can deploy the contents of `dist/` to GitHub Pages.

The [five FI3LD repositories](https://github.com/fi3ld-org) use the MIT license. The deployed [notices](https://diciminuti.github.io/licenses.txt) include their licenses and those of React, React DOM, DM Sans and Instrument Serif.
