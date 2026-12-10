---
name: openverse-sfx
description: Search and download openly licensed sound effects (whoosh, click, hit, ambience...) from the Openverse API, which indexes 5M+ audio files and needs no API key. Use when a video, reel or interface needs real recorded sounds, before handing the folder to real-sfx as a library.
---

# Openverse SFX

Openverse (WordPress) is a search engine for openly licensed media. Its audio API is public: no key, no login.

## Search

```
GET https://api.openverse.org/v1/audio/?q=<terms>&license=cc0&page_size=20
```

Useful filters:
- `license=cc0` (no attribution needed) or `license_type=commercial` (any licence that allows commercial use; keep the credit)
- `category=sound_effect` (skips music)
- `extension=wav` / `mp3`, `length=short` (under 30 s)
- `source=freesound` (most sound effects come from Freesound)

Each result has `title`, `url` (direct file), `license`, `license_version`, `attribution`, `foreign_landing_url`, `duration` (ms) and `tags`.

## Workflow

1. List the sound types the video needs (e.g. whoosh, click, impact, riser, notification).
2. For each, search with `license=cc0&category=sound_effect&length=short` and pick up to 5 short candidates.
3. Download each `url` into `sfx/openverse/<type>/` with a short file name.
4. Write `sfx/openverse/CREDITS.md`: one line per file with title, licence and `foreign_landing_url`. Never drop this, even for CC0.
5. To place the sounds on a timeline, point real-sfx at the folder:
   `python .claude/skills/real-sfx/scripts/setup.py add-library openverse sfx/openverse --index`

If nothing fits, make the sound with earshot instead (`earshot make "..." -o file.wav`).

If the request to api.openverse.org is refused by the network (403 from the proxy), say so: the host must be allowed in the environment's network settings.
