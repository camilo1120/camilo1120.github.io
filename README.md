# MULTIVERSE ROOM — Camilo Álvarez

[Explore in Spanish](https://camilo1120.github.io/?lang=es) · [Explore in English](https://camilo1120.github.io/?lang=en)

**15 interactive stages** bring together my work in advertising, motion design, VFX, 3D packaging and generative AI. Open a product box in 3D, watch a reel on a retro TV or step into my pixel art studio.

**Stage 13 · Compilo / Amatista**

Amatista is an interactive WebGL 2 portrait built from 380,222 Gaussian splats. A 12-second loop reveals the eyes first, animates two blinks and dissolves the portrait into violet trails. Drag to orbit, press to move the light trails or use the zoom buttons. With the portrait focused, press Space to pause and R to restart the scene. Pausing and reduced motion keep the portrait visible with its eyes open. The optional Nokia LCD mirror processes camera frames locally. It also has a demo mode and saves a PNG postcard.

## Explore the portfolio

Use the numbered navigation on desktop or the stage selector on mobile. The order follows [the portfolio navigation](src/main.js). Module paths below are relative to [`src/modules/`](src/modules/) unless noted.

| Stage | What to explore | Main source |
| --- | --- | --- |
| 01 · Cover | Power up the CRT and move the pointer to guide the eyes. | [`crt-hero.js`](src/modules/crt-hero.js) |
| 02 · Command Hub | Explore my background, tools and creative workflow. | [`persona-hub.js`](src/modules/persona-hub.js) |
| 03 · Creative Services | Browse advertising, design and production services. | [`index.html`](index.html) |
| 04 · AI & Arsenal | Explore AI tools, automations and one-on-one mentoring. | [`index.html`](index.html) |
| 05 · CRT Reels | Switch between widescreen work and vertical reels. | [`crt-tv-stage.js`](src/modules/crt-tv-stage.js) |
| 06 · 3D Packaging | Fold packaging prototypes and preview products in AR on supported devices. | [`packaging-lab-3d.js`](src/modules/packaging-lab-3d.js) · [`packaging-ar.js`](src/modules/packaging-ar.js) |
| 07 · 3D Awards | Visit the Premios Élite gallery and explore Ktronix and Alkosto campaigns. | [`stage09-gallery.js`](src/modules/stage09-gallery.js) |
| 08 · Lo-Fi Room | Explore a 3D room and change its lighting. | [`lofi-room-3d.js`](src/modules/lofi-room-3d.js) |
| 09 · MOON AI | Ask the portfolio assistant about projects and experience. | [`moon-ascii-stage.js`](src/modules/moon-ascii-stage.js) |
| 10 · Boombox | Control the soundtrack from an animated cassette deck. | [`cassette-player.js`](src/modules/cassette-player.js) |
| 11 · Pixel Room | Interact with the characters in a pixel art studio. | [`petdex-stage.js`](src/modules/petdex-stage.js) |
| 12 · Exodus 31 | Read the visual manifesto inspired by Exodus 31:3–5. | [`hermes-stage.js`](src/modules/hermes-stage.js) |
| **13 · Amatista** | **Orbit the portrait, scatter light and try the Nokia LCD mirror.** | [`amatista-stage.js`](src/modules/amatista-stage.js) |
| 14 · Brands & AI | Explore 28 animated dot-matrix logos, filter by category and switch from brand colors to CRT red. | [`levitating-logos-stage.js`](src/modules/levitating-logos-stage.js) |
| 15 · Contact | Find contact links and download my CV in Spanish or English. | [`stage11-camilo-watcher.js`](src/modules/stage11-camilo-watcher.js) |

## About the creator

**Camilo Andrés Álvarez Morera** · [@camilo1120](https://github.com/camilo1120) · Marketing & Advertising, UDES

- **Premios Élite 2024** — Gran Prix Plata for Ktronix with Agencia Vibra Creativa.
- **Premios Élite 2025** — Mención Especial Mundial BTL for Alkosto and Ktronix with Agencia Vibra Creativa.
- **Google AI Professional Certificate**

## Run locally

The site uses Vite, Three.js, WebGL, GSAP and Canvas 2D. The [Amatista renderer](src/modules/amatista-renderer.js) loads the point cloud only when the scene enters the viewport. The original still frame remains available without WebGL 2.

```bash
npm ci
npm run dev
```

The portfolio runs without an API key. On GitHub Pages, MOON uses prerecorded clips and browser speech synthesis where available. For optional live ElevenLabs speech during local development, set `ELEVENLABS_API_KEY` in an untracked `.env.local`. The server endpoint is [`api/moon-tts.js`](api/moon-tts.js).

## Build and verify

```bash
npm run build
npm test
npm run preview
```

Run `npm run harness:cover`, `npm run harness` and `npm run harness:all` in order. See the [testing guide](HARNESS.md) for the 15-stage walkthrough, mobile captures and the earlier Stage 14 scope check.

The source lives on [`main`](https://github.com/camilo1120/camilo1120.github.io/tree/main). GitHub Pages serves the static build from the root of [`gh-pages`](https://github.com/camilo1120/camilo1120.github.io/tree/gh-pages).
