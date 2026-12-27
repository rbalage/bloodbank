<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/bloodbank-dark.svg">
    <img alt="BloodBank" src="assets/bloodbank-light.svg" width="520">
  </picture>
</p>

<p align="center"><strong>The public library of Bloodshot community listings</strong> — films, packages, skills, looks and field guides built for <a href="https://github.com/anomalyco/bloodshot">Bloodshot</a>, each with a one-line way to get it, optional preview stills and reading content.</p>

<p align="center"><a href="https://bloodbank.top">bloodbank.top</a> · <a href="https://bloodbank.top/cli">CLI</a> · <a href="https://bloodbank.top/policy">Policy</a></p>

---

This repository is **the project description and the library data**. The BloodBank web app that serves it is self-hosted separately (Cloudflare Pages + D1) and is not part of this repo — here you will only find the catalog, the reading guides, the preview images, the hosted film sources and the CLI, so anyone can browse, reuse, correct or contribute listings.

## What is in the library

| Path | What it holds |
|---|---|
| `catalog/<type>/<slug>.json` | one listing per file — `film`, `package`, `skill`, `preset` or `guide` |
| `catalog/guide/<slug>.md` | the reading text of a guide (Markdown, rendered on its BloodBank page) |
| `catalog/skill/bloodshot.md` | the Bloodshot `SKILL.md` (rendered below the skill's product page) |
| `catalog/index.json` | generated list of ids |
| `previews/` | preview stills referenced by `"image": "/previews/…"` |
| `files/film/` | film sources hosted here — `orbital-decay.blood`, `bloodbank-showcase.blood` (+ a 720p cut of the showcase film) |
| `cli/bloodbank.mjs` | the companion CLI (zero dependencies, Node 18+) |
| `assets/` | the BloodBank wordmark (dark / light) and mark |

A listing's file path is its id: `catalog/film/celadon.json` ↔ `film/celadon`.

### Listing fields

| Field | Notes |
|---|---|
| `id`, `type` | `type` is `film` · `package` · `skill` · `preset` · `guide`; `id` = `"<type>/<slug>"` |
| `name`, `summary`, `description` | description supports blank-line paragraphs and `` `code` `` spans |
| `author: {handle, name}` | who made the thing (`anomalyco` for upstream Bloodshot items, a GitHub handle for community work) |
| `origin` | `official` (Anomaly / upstream Bloodshot) or `community` |
| `version`, `license` | e.g. `0.1.1`, `MIT` |
| `tags[]` | up to 6 lowercase tags |
| `source: {repo, path}` | where the code lives (optional) — `anomalyco/bloodshot` or `anomalyco/blood` upstream, `rbalage/bloodbank` for files hosted here (`files/film/orbital-decay.blood`) |
| `install` | how a visitor gets it (2–360 chars): a shell one-liner that works outside the repo, a copyable snippet (`stage.set_cinema_grade(…)`), an `https://` URL, or the in-app route `/item/guide/<slug>` / `/item/skill/bloodshot` for reading items |
| `requires[]` | optional — listing ids this listing depends on (`"package/noise"`); shown on the product page as “Requires / Also pulled in / Used by” |
| `look` | poster palette when there is no image: `apple_dark`, `crimson_halation`, `crimson_cinema`, `editorial_print`, `neon_dark`, `studio_neutral` |
| `image` | optional preview: `/previews/<file>` from this repo, or an absolute URL |

**Install lines, in practice**

- **Films** — one line that clones Bloodshot once (shallow, ~30 MB, reused on later films), sets up the toolchain and renders:
  ```sh
  [ -x bloodshot/scripts/bloodshot ] || git clone --depth 1 https://github.com/anomalyco/bloodshot.git; cd bloodshot && ./scripts/bloodshot setup && ./scripts/bloodshot render celadon
  ```
  Films hosted here (`orbital-decay`, `bloodbank-showcase`) `curl` their `.blood` from `files/film/` into `src/examples/flagship/` first.
- **Packages** — `blood pkg add <name>` plus the authority flags Blood asks for (`--caps Fs`, `--allow-ffi --allow-callback blood_ui_live_relayout_cb`). It needs the Blood toolchain (`blood` on PATH) and runs in your own Blood project (`blood new myfilm && cd myfilm`), then `blood pkg lock`; inside a Bloodshot checkout the package is already in `pkg/`.
- **Guides and the skill** — `install` is the in-app route (`/item/guide/<slug>`, `/item/skill/bloodshot`): the full text is rendered on the BloodBank page.

## The bloodbank CLI

One zero-dependency Node script (Node 18+), also served at [bloodbank.top/cli](https://bloodbank.top/cli):

```sh
curl -fsSL https://raw.githubusercontent.com/rbalage/bloodbank/main/cli/bloodbank.mjs -o ~/.local/bin/bloodbank
chmod +x ~/.local/bin/bloodbank
bloodbank search "path trace"
bloodbank info film/celadon
bloodbank get film/celadon --dry-run
bloodbank get film/celadon
bloodbank export film/orbital-decay --out catalog/film/orbital-decay.json
bloodbank publish . --author your-handle     # build a listing from a folder and submit it
bloodbank rate film/celadon 5                # 1–5 stars
bloodbank list --installed                   # what this machine has, with update hints
bloodbank update                             # re-run the Get-it line for items whose version changed
bloodbank pr catalog/film/my-film.json --dry-run
bloodbank stats
```

An agent-facing skill lives in `skills/bloodbank/SKILL.md` (also served at https://bloodbank.top/skill.md) — drop it into Claude Code / Codex / OpenCode so the agent knows the shelf.

`get` runs the listing's Get-it line and reports the install with an anonymous machine hash; `publish` reads `README.md` (summary + description), finds a `poster|preview|screenshot|cover.(jpg|png|webp)` image, detects the type (`package.blood` → package, `SKILL.md` → skill, `*.blood` → film, `*.md` → guide), uploads the preview and submits the listing — live with a publish key (`BLOODBANK_KEY` or `~/.bloodbank/key`), queued for review without one; `pr` validates a catalog file and opens a pull request against this repo (needs `gh`).

## Add or fix a listing (pull request)

1. Add or edit `catalog/<type>/<slug>.json` (path must match `id`).
2. Optional: `catalog/<type>/<slug>.md` for guides; a preview image under `previews/` referenced as `"/previews/<name>"`.
3. Keep `install` usable by someone who is **not** inside a Bloodshot checkout — a full command (max 360 chars), a snippet, an `https://` URL, or `/item/<type>/<slug>` for something readable on BloodBank. Repo-relative paths like `./scripts/bloodshot render x` are not useful on a public page.
4. Keep `summary` 12–200 chars, `description` ≤ 4000, up to 6 lowercase tags (letters, digits, `-`, `_`, `+`, `.`), valid `look` and `origin`.

Community listings can also be published through the BloodBank site's Publish form; published entries are exported back into this `catalog/` as reviewed files. Issue forms for **Report a listing** and **Submit a listing** live in `.github/ISSUE_TEMPLATE/`.

## Attribution and licenses

- Listing metadata describes [Bloodshot](https://github.com/anomalyco/bloodshot) (MIT). Package listings (`package/*`) point at `pkg/*` in [anomalyco/blood](https://github.com/anomalyco/blood).
- Guide text is vendored from Bloodshot's `skills/bloodshot/references/*.md` (MIT, © Anomaly / Kit Langton and contributors).
- Preview stills were rendered from the Bloodshot example films (MIT); `film/orbital-decay` and `film/bloodbank-showcase` are rbalage's own films.
- This repository's content is licensed MIT — see [LICENSE](LICENSE).
