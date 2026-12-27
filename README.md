# BloodBank

**The public library of Bloodshot community listings** — films, packages, skills, looks/presets and field guides built for [Bloodshot](https://github.com/anomalyco/bloodshot), each with a one-line way to get it, optional preview stills and reading content.

This repository is **the project description and the library data**. The BloodBank web app that serves it is self-hosted separately (Cloudflare Pages + D1 + R2) and is not part of this repo — here you will only find the catalog, the reading guides and the preview images, so anyone can browse, reuse, correct or contribute listings.

## What is in the library

```
catalog/
  film/celadon.json          one listing per file — film, package, skill, preset or guide
  guide/lighting.md          guides carry their reading text as Markdown beside the JSON
  skill/bloodshot.md         the skill carries its SKILL.md as Markdown beside the JSON
  index.json                 generated list of ids
previews/
  film-celadon.jpg           preview stills referenced by `"image": "/previews/…"`
files/
  film/orbital-decay.blood   film sources hosted here — the orbital-decay Get-it curls this file
```

A listing's file path is its id: `catalog/film/celadon.json` ↔ `film/celadon`.

| Field | Notes |
|---|---|
| `id`, `type` | `type` is `film` · `package` · `skill` · `preset` · `guide`; `id` = `"<type>/<slug>"` |
| `name`, `summary`, `description` | description supports blank-line paragraphs and `` `code` `` spans |
| `author: {handle, name}` | who made the thing (`anomalyco` for upstream Bloodshot items, a GitHub handle for community work) |
| `origin` | `official` (Anomaly / upstream Bloodshot) or `community` |
| `version`, `license` | e.g. `0.1.1`, `MIT` |
| `tags[]` | up to 6 lowercase tags |
| `source: {repo, path}` | where the code lives (optional) — `anomalyco/bloodshot` or `anomalyco/blood` upstream, `rbalage/bloodbank` for files hosted in this library (`files/film/orbital-decay.blood`) |
| `install` | how a visitor gets it: a shell one-liner that works outside the repo (`git clone … && ./scripts/bloodshot setup && … render celadon`; `orbital-decay` additionally `curl`s its `.blood` from `files/film/` here; `blood pkg add audio --caps Fs`), a copyable code snippet (`stage.set_cinema_grade(bloodshot.gpu.CinemaGrade.apple_dark())`), or the in-app route `#/item/guide/<slug>` / `#/item/skill/bloodshot` — reading items open on the BloodBank page itself (the full guide text / SKILL.md is rendered there). Package commands carry the authority flags Blood asks for (`--caps Fs`, `--allow-ffi --allow-callback blood_ui_live_relayout_cb`) |
| `requires[]` | optional — listing ids this listing depends on (`"package/noise"`). `blood pkg add` resolves transitive deps itself, and the film one-liner clones Bloodshot with its engine packages (abi, ui, audio, timeline, materials, motion), so `requires` is shown on the product page as “Requires / Also pulled in / Used by” rather than as extra steps |
| `look` | poster palette when there is no image: `apple_dark`, `crimson_halation`, `crimson_cinema`, `editorial_print`, `neon_dark`, `studio_neutral` |
| `image` | optional preview: `/previews/<file>` from this repo, or an absolute URL |

Guide listings (`catalog/guide/<slug>.json`) and the skill (`catalog/skill/bloodshot.json`) carry a Markdown file with the same slug next to them: the guide text (`catalog/guide/<slug>.md`, from Bloodshot's `skills/bloodshot/references/`) or `SKILL.md` (`catalog/skill/bloodshot.md`). The app renders that as readable text on the listing page — guides as a reader-first page, the skill below its normal product page.

## Add or fix a listing (pull request)

1. Add or edit `catalog/<type>/<slug>.json` (path must match `id`).
2. Optional: `catalog/<type>/<slug>.md` for guides; a preview image under `previews/` referenced as `"/previews/<name>"`.
3. Keep `install` usable by someone who is **not** inside a Bloodshot checkout — a full command (max 360 chars), a snippet, an `https://` URL, or `#/item/<type>/<slug>` for something readable on BloodBank. Repo-relative paths like `./scripts/bloodshot render x` are not useful on a public page.
4. Keep `summary` 12–200 chars, `description` ≤ 4000, up to 6 lowercase tags (letters, digits, `-`, `_`, `+`, `.`), valid `look`, `origin` and `status: published`.

Community listings can also be published through the BloodBank site's Publish form; published entries are exported back into this `catalog/` as reviewed files.

## Attribution and licenses

- Listing metadata describes [Bloodshot](https://github.com/anomalyco/bloodshot) (MIT). Package listings (`package/*`) point at `pkg/*` in [anomalyco/blood](https://github.com/anomalyco/blood).
- Guide text is vendored from Bloodshot's `skills/bloodshot/references/*.md` (MIT, © Anomaly / Kit Langton and contributors).
- Preview stills were rendered from the Bloodshot example films (MIT); `film/orbital-decay` is rbalage's own film.
- This repository's content is licensed MIT — see [LICENSE](LICENSE).
