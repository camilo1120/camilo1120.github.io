# MULTIVERSE ROOM — Interactive 3D & AI Portfolio (Camilo Álvarez)

Interactive 13-stage creative technology, 3D art direction, marketing, and generative AI portfolio built with **Vite**, **Three.js / WebGL**, **GSAP**, **Canvas 2D ASCII & Physics Engines**, and **ElevenLabs Server-Proxied Voice AI**.

- **Author:** Camilo Andrés Álvarez Morera (`@camilo1120`)
- **Disciplines:** Marketing & Advertising (UDES) · 3D Art Direction (Blender 95%, D5 Render 100%) · Packaging 3D · Motion VFX · Creative Web & AI
- **Awards (with Agencia Vibra Creativa):**
  - 🏆 **Gran Prix Plata — Premios Élite 2024** (Client: **Ktronix**)
  - 🌍 **Special World BTL Mention — Premios Élite 2025** (Clients: **Alkosto & Ktronix**)
  - 🎓 **Google AI Professional Certificate** (7 Courses)

---

## Architecture Highlights (13 Interactive Stages)

| Stage | Module | Core Tech |
| :--- | :--- | :--- |
| **01 · Cover Hero** | `src/modules/crt-hero.js` | Interactive SVG eye rig with directional Pac-Man morph, 2.1s CRT power-on beam, responsive `ES / EN` bilingual switch |
| **02 · Persona Command Hub** | `src/modules/persona-hub.js` | Persona-inspired interactive 12-tool stack explorer |
| **03 · Creative Services** | `index.html` + `src/modules/i18n.js` | Bento layout, P-E-R commercial metrics, verified social proof |
| **04 · Retro CRT TV** | `src/modules/crt-tv-stage.js` | 4-channel commercial video/VFX archive with **Master HD** bypass toggle |
| **05 · 3D Packaging Lab** | `src/modules/packaging-lab-3d.js` | Real-time Three.js hierarchical hinged dieline folding (6 packages + oversized 3D tee) |
| **06 · 3D Awards Showroom** | `src/modules/stage09-gallery.js` | Three.js interactive awards & backlit posters gallery + Gran Prix Plata Case Board (Ktronix / Alkosto) |
| **07 · Lo-Fi Room 3D** | `src/modules/lofi-room-3d.js` | Cutaway 3D room diorama with lazy-loaded `.glb` props & dynamic lighting modes |
| **08 · MOON Voice AI** | `src/modules/moon-ascii-stage.js` | Live cursor-tracking ASCII eyes, ElevenLabs TTS via server-side `/api/moon-tts` proxy, strict stage-scoped voice isolation & 26% ambient audio ducking |
| **09 · Pixel-Art Boombox** | `src/modules/cassette-player.js` | 16-bit animated cassette deck, 3.8s fade-in soundtrack & live EQ |
| **10 · Pixel-Art Studio Room** | `src/modules/petdex-stage.js` | 2.5D physics engine with 36-sprite master sheet of Camilo, Noir Webling & Kirby |
| **11 · Exodus 31:3-5 Manifesto** | `src/modules/hermes-stage.js` | GPU-compositor Motion Graphics typography + cobalt halftone knight HUD |
| **12 · 100% Living ASCII Scene** | `src/modules/knight-ascii-stage.js` | Full-scene unified ASCII engine: rotating 3D neon-blue flower, 3D cratered moon glow, 3 mountain ranges, retro box-drawing windows, 40-ray ASCII fireworks & cursor spring physics |
| **13 · Contact Stickers** | `src/modules/stage11-camilo-watcher.js` | Peel-corner holographic contact stickers + animated whistling character rig |

---

## Performance, Bilingual UX & Security

- **Automatic Language Detection (`ES / EN`)**: Detects browser locale via `navigator.languages` on first visit, supports `?lang=en` / `?lang=es` share links, and persists manual toggles in `localStorage`.
- **Zero Background GPU Drain**: Every WebGL and Canvas 2D stage pauses automatically via `IntersectionObserver` + `document.visibilityState` when scrolled off-screen; off-screen 3D `.glb` props and images load lazily.
- **Zero Client-Side Secret Exposure**: ElevenLabs credentials are never bundled into frontend code (`src/` or `dist/`). Configure `.env.local` locally or Vercel Environment Variables in production (`api/moon-tts.js`).

---

## Local Development

```bash
npm install
cp .env.example .env.local   # Add your ELEVENLABS_API_KEY
npm run dev
```

## Production Build & Deploy (Vercel)

```bash
npm run build
```

Set `ELEVENLABS_API_KEY` (and optionally `ELEVENLABS_VOICE_ID=qWWAqFomnJ99VwQLREfT`) in your Vercel Project Environment Variables so `/api/moon-tts` runs securely server-side.
