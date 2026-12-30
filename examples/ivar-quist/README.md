# Ivar Quist example

This folder is a copy of the `inkdrop-intro` skill, customized for the [@Ivar_Quist](https://x.com/Ivar_Quist) launch film shipped as [`../../media/ivar-quist.mp4`](../../media/ivar-quist.mp4). It shows the "duplicate the skill and edit the copy" workflow described in [`references/direction.md`](../../references/direction.md).

- **Play it live:** https://yeshj.github.io/inkdrop-intro/examples/ivar-quist/
- **Standalone file:** [`index.html`](index.html) — the rendered player, one self-contained page (no build step, no network requests)
- **Project download:** [`Ivar_Quist-project.zip`](Ivar_Quist-project.zip) — this folder's sources (assets, scripts, brief)

## What changed from the base skill

- `assets/brief.json` — greeting `Hi, I’m`, name `Ivar_Quist`, an empty `role`, button `Say hi on X`, surfaces `Q U I S T`, a custom ink / accent / mint palette, and a custom signature path.
- `assets/surface.js` — the five soft-to-solid cushions become five keycaps, one per letter. Each contact drives key travel, the bead's bounce, a reflection, and the letter landing.
- `assets/icons.js` — the first artwork tile draws an "IQ" monogram inside a rounded-square app icon (with a soft sheen) instead of the camera outline. The nib, color-fan deck and envelope stay.
- `assets/ink.js` — a longer signature sample (1680 instead of 1000 points), heavier pen pressure, a later release point (61.8% of the path), and a sign-off that prints `@Ivar_Quist` and drops the orange dot onto the "i" instead of stacking name and role.
- `assets/player.js` — renders five sub-frames per frame at a smaller step, so the 60 fps export stays smooth.

## Render it

Run from this folder:

```sh
python3 scripts/render.py --out ../../out-ivar --video --width 1440 --fps 60 --stills 7.65 19.55 29.7
```

Requires Playwright with a matching Chromium; `--video` also needs FFmpeg with libx264 on `PATH`. Use `--replace` to overwrite a previous output in the same directory.

The film in `media/` was rendered at 60 fps; the default 30 fps also works and is smaller.
