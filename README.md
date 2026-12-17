# Papillon site

Static site for Papillon, the made-to-order gifting studio in Cairo, part of Aphrodite Holding.

## What is on each branch

- `main` and `live-142` are the same commit: a full static capture of the live site as published by ChatGPT Sites, **version 142**, taken on 17 December 2026 at 19:40 Cairo time. 44 pages (English, plus the same set under `/ar/`), 186 files in `/assets` (stylesheets, woff2 fonts, webp and avif images, JS modules), 12 MB.
- `lane-1-homepage` is the older 13 December build: 12 pages with all CSS and markup inlined into large HTML files. GitHub Pages still serves this branch, so the preview at https://super77programmer.github.io/papillon-site/ shows that older build, not what is live.

The live site is published from ChatGPT Sites at https://papillon-atelier-refinement.ahmedramy-713.chatgpt.site/ . Nothing in this repository deploys to it, and there is no build step: this is the published output, not the ChatGPT Sites source.

## Read this before you change anything

- Links and asset references in the captured HTML are root-absolute (`/assets/...`, `/catalogue/`, `/ar/`), exactly as the live host serves them. They only resolve when the files are served from a domain root. GitHub Pages serves this repository from the subpath `/papillon-site/`, so the capture will not render correctly there until the paths are rewritten (or the site is served from its own domain root).
- There are no GitHub Actions workflows and none should be added: Actions cannot run on this account (billing is locked), so nothing here may depend on a workflow.
- The design-system work done inside the Codex cloud environment (commit `e9ccc2b70877352f164e6b63da36680eb7d000fc`) is **not** in this repository. That environment was not reachable when this capture was published, so its source is not here.

## History

- 10 December 2026: first build on `main` (purple catalogue).
- 13 December 2026: 12-page build on `lane-1-homepage`.
- 17 December 2026: capture of live version 142 published to `live-142`, and `main` brought to the same tree.
