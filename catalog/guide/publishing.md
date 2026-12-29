# Put it on the shelf

Everything on BloodBank is a **listing**: one JSON entry in the public library repo, plus whatever files it needs (a preview still, a film source, a guide's text). There are three ways to add yours — the form, the CLI, or an agent prompt — and all of them end up in the same place.

## What you can publish

| Type | What it is | The Get-it line usually |
|---|---|---|
| `film` | a Bloodshot film — source in `.blood`, optional preview clip | clone Bloodshot once, `curl` the source, `render` |
| `package` | a Blood engine package | `blood pkg add <name>` |
| `skill` | a SKILL.md an agent can load | `/item/skill/<slug>` |
| `preset` | a CinemaGrade look | one `stage.set_cinema_grade(...)` call |
| `guide` | a field guide you can read on the page | `/item/guide/<slug>` |

Every listing needs a name, a summary (12–200 characters), an author handle and an install line (2–360 characters). A preview image and a description make it look good; `tags` (up to 6, lowercase) make it findable.

## Option 1 — the form

Open [Publish](/publish), fill in the fields, watch the card preview update, and press **Publish**. You get an **owner token** once — keep it: it lets you edit or delete the listing later from the same browser (it is stored in this browser's `localStorage`).

## Option 2 — the CLI

```sh
curl -fsSL https://raw.githubusercontent.com/rbalage/bloodbank/main/cli/bloodbank.mjs -o ~/.local/bin/bloodbank
chmod +x ~/.local/bin/bloodbank

bloodbank publish . --author your-handle
```

`publish` reads the folder:

- **type** — detected: `package.blood` → package, `SKILL.md` → skill, `*.blood` → film, `*.md` → guide (override with `--type`)
- **name** — `--name`, the package name, or the folder name
- **summary / description** — `--summary` / `--description`, else the first paragraph / body of `README.md`
- **preview** — `--image <file>` or a `poster|preview|screenshot|cover.(jpg|png|webp)` in the folder → uploaded for you
- **install** — `--install "<command>"`, or generated (a film needs `--repo` + `--path` so the `.blood` source is reachable)

`--dry-run` prints the exact payload without uploading anything. After publishing, the CLI prints the live URL and saves the owner token to `~/.bloodbank/owned.json`.

## Option 3 — an agent prompt

Paste this into your coding agent:

```
Publish this project to BloodBank: read https://bloodbank.top/publish.md and follow it.
```

The agent guide at [/publish.md](/publish.md) explains the flags, the fields and what happens after the upload.

## Live or queued?

A publish from the **form** goes live immediately (after the Turnstile check). A **CLI / agent** publish goes live immediately when it carries the owner publish key (`BLOODBANK_KEY` or `~/.bloodbank/key`); without a key it is queued as `pending` and the owner approves it from the moderation queue.

## After you publish

- **Edit or delete** — open the listing's page in the browser you published from (or use the owner token): `PATCH` / `DELETE /api/items/<id>` with `Authorization: Bearer <owner token>`. Hidden listings go back to the moderation queue when edited.
- **Into the library repo** — community listings are exported back into Git: `npm run export:community` writes `catalog/<type>/<slug>.json` (and copies uploaded images to `previews/`), then `npm run library:push -- --push` commits them to [rbalage/bloodbank](https://github.com/rbalage/bloodbank).
- **Pull requests** — `bloodbank export <id> --out catalog/<type>/<slug>.json` then `bloodbank pr catalog/<type>/<slug>.json` validates the file and opens a PR against the library repo.

## House rules

Real, working things only — no spam, no placeholders, licences respected. Every listing has a Report link, and the [policy](/policy) page explains what gets removed.
