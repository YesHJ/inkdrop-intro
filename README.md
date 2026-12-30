<div align="center">

# Inkdrop Intro

**An agent skill that turns your profile into a 30-second film.**

One blue drop writes your greeting, draws a signature line, fans out color, rolls as a glass bead, splits into four icons, presses through five surfaces, lands on a pixel button, and signs off with your name.

[![X: @Ivar_Quist](https://img.shields.io/badge/X-%40Ivar__Quist-000000?style=for-the-badge&logo=x&logoColor=white)](https://x.com/Ivar_Quist)
[![Live demo](https://img.shields.io/badge/Watch-live%20demo-2563eb?style=for-the-badge)](https://yeshj.github.io/inkdrop-intro/)

[Live demo](https://yeshj.github.io/inkdrop-intro/) · [Skill instructions](SKILL.md) · [X: @Ivar_Quist](https://x.com/Ivar_Quist)

</div>

![Inkdrop Intro — nine frames from the demo](media/overview.png)

## What this is

`inkdrop-intro` is a self-contained Agent Skill that turns one profile brief into a 30-second ink-drop film. A single ink drop carries you through the whole thing: it sets your greeting, pulls a signature line, opens a fan of translucent color, shrinks the color into a glass bead that rolls along the line, splits into one monogram and three icons, tests five materials from soft to solid, presses a pixel button, and finally reveals a handwritten signature with your name and role.

It renders three things from the same source: a standalone offline HTML player (no build step, no network), 1440×1080 PNG stills, and a silent 4:3 H.264 MP4. Everything is deterministic Canvas 2D — no video, WebGL or external assets are needed. The built-in sample person, **Mira Lin**, is fictional; the default artwork and signature are placeholders you are expected to replace.

Built by **IvarQuist** — new experiments land on X first:
**[@Ivar_Quist](https://x.com/Ivar_Quist) · https://x.com/Ivar_Quist**

> The skill instructions (`SKILL.md`) and direction notes are written in Chinese. The HTML, Canvas code and CLI are language-neutral; `brief.json` can be filled in any language you want the film to be in.

## The film, scene by scene

The film runs 30.9 s at 30 fps (60 fps in the Ivar example). Times are approximate, matching the reference timeline in [references/direction.md](references/direction.md).

| Time | Scene | What the drop does |
| --- | --- | --- |
| 0–3.8 s | Greeting | Swells into a glossy ink bead that lands as the full stop after "Hi, I'm". The name stays hidden. |
| 3.8–6.5 s | Signature line | The full stop pulls a thin thread; the camera follows the nib while the greeting slides away. |
| 6.5–9.2 s | Color fan | Nine translucent blades swing out from one pivot with a highlight sweeping across, then fold. |
| 9.2–12.6 s | Glass bead | The color is collected into the bead, rolls along the line, and turns warm as it leaves. |
| 12.6–16.2 s | Icons | The drop splits in four, outlines a camera, nib, color-fan deck and envelope, then makes them dimensional. Each has a small action of its own. |
| 16.2–20.6 s | Surfaces | The bead touches five surfaces from soft to solid — each sinks or rebounds differently — and the mint tone fills the frame. |
| 20.6–24.9 s | Pixel button | Pulls back from a swatch to a dot-matrix button; the label letters fly off, the pill shrinks to a circle, and the bead pops again. |
| 24.9–30.9 s | Sign-off | The bead becomes the nib again, finishes the handwritten line, and holds on the signature, name and role for the last ~2.3 s. |

## Try the demo

**Live (default sample):** https://yeshj.github.io/inkdrop-intro/

**Live (Ivar Quist launch film):** https://yeshj.github.io/inkdrop-intro/examples/ivar-quist/

**Offline:** open [`demo/index.html`](demo/index.html) or [`examples/ivar-quist/index.html`](examples/ivar-quist/index.html) in any modern browser. Each is one standalone file — no build step, no network requests, no dependencies.

- Click the frame or press **Space** to play / pause; drag the timeline to scrub.
- `window.seek(seconds)` jumps to any point; `?render` turns on export mode and hides the player controls.
- With `prefers-reduced-motion` set, the film starts paused.
- Prefer watching: [`media/intro.mp4`](media/intro.mp4) (default Mira Lin sample, 30.9 s, silent, 1440×1080) or [`media/ivar-quist.mp4`](media/ivar-quist.mp4) (the customized @Ivar_Quist film, 60 fps).

## Use the skill

```sh
# Claude Code (personal skills)
git clone https://github.com/YesHJ/inkdrop-intro.git ~/.claude/skills/inkdrop-intro
```

For any other agent that reads Agent Skills, copy this folder (keep the name `inkdrop-intro`) into that agent's skills directory. The skill itself needs no packages; rendering stills or video needs Playwright.

Then ask, for example:

> Use the inkdrop-intro skill to turn my profile into a 30-second intro film. Greeting "Hi, I'm", name "Alex Chen", role "photographer", button "See my work", surfaces "Q U I S T". Ask me for anything important that's missing, then render the offline player and three stills.

What the skill does with that: pulls the display name, role, language and artwork from your materials; fills the rest from [`assets/brief.json`](assets/brief.json); asks only for things it must not invent (e.g. the name used at sign-off); keeps the built-in placeholders and says so when you have no real artwork; watches the scene hand-offs (fan → bead, cushion → pixels, plane → nib); and reports which parts were actually rendered.

## Make it yours

Copy `assets/brief.json`, change the fields below, and pass it with `--config`. Unknown fields fall back to the sample.

| Field | What it controls |
| --- | --- |
| `greeting`, `name`, `role` | Opening phrase, display name, role. The greeting is shared by the opening and the sign-off. In the sign-off, the role is appended after a middle dot when non-empty. Keep the greeting short enough for one line. |
| `signature` | One continuous SVG center-line `d` string: starts toward the upper right, with a high point early. If omitted, the sample flourish is used — it is decorative and does not become your real signature when the name changes. |
| `artwork` | Four entries, each a local PNG / JPEG / WebP path relative to the JSON, or `null`. Images are center-cropped square. Empty slots fall back to the built-in camera, nib, color-fan deck and envelope. |
| `surface`, `action` | Five short labels from soft to solid, plus one verb phrase for the button. Labels follow each contact point; the button can read "Send a note", "Say hi on X", etc. |
| `ink`, `accent`, `mint` | Deep ink color, warm highlight, dot-matrix highlight — `#rrggbb` each. Keep the ink readable on white. The fan palette is defined separately in `assets/optics.js`. |
| `duration` | Total seconds, default 30.9. Timing scales proportionally, with up to 2.35 s of stillness at the end. For much shorter cuts, delete scenes and reconnect the motion instead of speeding everything up. |

The Ivar Quist launch film is a customized copy of the skill (keycap surfaces, an IQ monogram, a longer signature sample). Its project is in [`examples/ivar-quist/`](examples/ivar-quist/) and renders exactly as shipped; the rendered standalone player is [`examples/ivar-quist/index.html`](examples/ivar-quist/index.html) (live at https://yeshj.github.io/inkdrop-intro/examples/ivar-quist/), and a downloadable copy of the project is [`examples/ivar-quist/Ivar_Quist-project.zip`](examples/ivar-quist/Ivar_Quist-project.zip). See that folder's README for what changed.

## Export stills and video

```sh
# default fictional sample → ../demo/index.html
python3 scripts/render.py --out ../demo

# your brief: offline player, PNG stills, and a 1440×1080 30 fps silent MP4
python3 scripts/render.py --config ../project/brief.json --out ../project/final \
  --video --width 1440 --fps 30 --stills 2.2 7.65 14.5 29.7

# the customized Ivar Quist example
cd examples/ivar-quist
python3 scripts/render.py --out ../../out-ivar --video --width 1440 --fps 60 --stills 7.65 19.55 29.7
```

- `index.html` only needs Python 3.9+ standard library. Open it in a modern browser.
- `--stills` exports PNGs at real seconds after the duration mapping; recalculate the times if you change `duration`.
- `--video` writes `intro.mp4`, 4:3 H.264 with no audio and no player chrome. Use `--replace` only when you intend to overwrite a previous output in the same folder.
- Stills and video need Python Playwright with a matching Chromium; video also needs FFmpeg with libx264 on `PATH`. If CJK text renders with missing glyphs, check the CJK fonts on the render machine.
- `duration` changes pacing; deleting, reordering or re-framing scenes means editing a copy of the player code (see [references/direction.md](references/direction.md)).

## What's in the repo

```text
.
├── SKILL.md                  the skill: deliverables, brief fields, export commands
├── index.html                redirect to the live demo (GitHub Pages)
├── demo/index.html           standalone offline player for the default sample
├── assets/                   brief.json, Canvas modules, player shell
├── references/direction.md   shot-by-shot direction, composition, 3D notes
├── scripts/render.py         exporter: HTML, stills, silent MP4
├── examples/ivar-quist/      customized copy of the skill, standalone player index.html, project zip
├── agents/openai.yaml        interface metadata for Codex-style skill pickers
└── media/                    overview, eight 1440×1080 stills, intro.mp4, ivar-quist.mp4, ivar-quist-preview.png
```

## Share it on X

**X: [@Ivar_Quist](https://x.com/Ivar_Quist)** — https://x.com/Ivar_Quist

Ready-to-post English copy. Every post below fits inside 280 characters (links count as 23).

### Launch post

_Attach `media/ivar-quist.mp4` or `media/overview.png`._

```text
Gave an agent one profile brief. It made a 30-second ink-drop film of me: writes "Hi, I’m", fans out color, rolls over Q-U-I-S-T keys, presses "Say hi on X", signs off with my name.

One drop, eight scenes, one offline HTML.

30s demo 👇
https://github.com/YesHJ/inkdrop-intro
```

### Reply 1 — the drop's route

_Attach `media/03-color-fan.png`, `06-surfaces.png`, `08-signoff.png`._

```text
1/ The drop lands as the full stop after "Hi, I’m".
2/ The full stop pulls a signature line.
3/ Nine color blades fan out and fold into a glass bead.
4/ The bead rolls over Q-U-I-S-T keys, presses the button, and signs off on the "i".

https://github.com/YesHJ/inkdrop-intro
```

### Reply 2 — the brief

_Attach `media/ivar-quist-preview.png`._

```text
Give the skill a brief: greeting, name, role, button label, five surfaces, three hex colors, a signature path, four artwork slots.

Out comes an offline HTML, PNG stills, and a silent MP4.

https://github.com/YesHJ/inkdrop-intro
```

### Single-post alternative

```text
A 30-second ink-drop intro, made from one profile brief: the drop writes my greeting, fans out color, rolls over Q-U-I-S-T keys, presses a button, signs my name.

One Canvas file, an offline HTML, a silent MP4. The skill is in the repo.

https://github.com/YesHJ/inkdrop-intro
```

## Credits & license

- Ink-drop film, Canvas modules, icons, signature path and exporter: original work by [IvarQuist](https://x.com/Ivar_Quist).
- The shot timeline is the maker's visual analysis of [Sergi Zal's reference video](https://x.com/sergizal/status/2137828153498243480/video/1). No source from that post is redistributed here.
- The default sample person "Mira Lin" is fictional. "Ivar_Quist" in the example is the real handle, but the signature drawn there is a decorative monogram, not a legal signature.
- No license file has been added yet. If you want to use this in a commercial project, reach out to [@Ivar_Quist on X](https://x.com/Ivar_Quist).
