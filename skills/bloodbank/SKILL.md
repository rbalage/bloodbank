---
name: bloodbank
description: Find, install and publish Bloodshot community listings (films, packages, looks, guides) on BloodBank — bloodbank.top.
---

# BloodBank — the Bloodshot community shelf

[BloodBank](https://bloodbank.top) is the community shelf for [Bloodshot](https://github.com/anomalyco/bloodshot): films, packages, skills, looks/presets and field guides, each with a one-line **Get it** command.

Use it when the user wants to:

- **find** a Bloodshot film, package, look or guide ("is there a film for X?", "what looks exist?")
- **install** one (`bloodbank get <type>/<slug>`)
- **publish** their own project to the shelf (`bloodbank publish .`)

## CLI (Node 18+, no dependencies)

```sh
curl -fsSL https://raw.githubusercontent.com/rbalage/bloodbank/main/cli/bloodbank.mjs -o ~/.local/bin/bloodbank
chmod +x ~/.local/bin/bloodbank

bloodbank search "noir"                  # --type film|package|skill|preset|guide --tag T --author H --sort rating|installs|copies|newest
bloodbank info film/celadon              # one listing
bloodbank get film/celadon               # run its Get-it line (installs, reports the install)
bloodbank rate film/celadon 5            # 1–5 stars
bloodbank publish . --author <handle>    # build a listing from the current folder and submit it
bloodbank stats
```

## API (no auth)

```text
GET  https://bloodbank.top/api/items?q=&type=&tag=&author=&sort=&limit=&offset=
GET  https://bloodbank.top/api/items/<type>/<slug>
POST https://bloodbank.top/api/items/<type>/<slug>/rate   {"stars": 1-5, "client": "<8-64 chars>"}
POST https://bloodbank.top/api/items                      CLI publish: header x-bloodbank-client: cli
```

A CLI publish goes live with a publish key (`x-bloodbank-key` / `BLOODBANK_KEY` / `~/.bloodbank/key`), otherwise it is queued as `pending` for review.

## Publishing

Read https://bloodbank.top/publish.md — it explains `bloodbank publish`, the fields, the preview image, and live vs pending.

## Library

The catalog, reading text, previews and film sources live in https://github.com/rbalage/bloodbank (MIT).
