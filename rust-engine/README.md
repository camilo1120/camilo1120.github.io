# Multiverse Rust -> WebAssembly Engine

Zero-allocation (`#![no_std]`) Rust physics & animation kernels for **Camilo Álvarez — Multiverse Room**:

- `step_springs`: Elastic spring-damper ODE + energy decay over linear `WebAssembly.Memory` for Stage 13 ASCII glyphs.
- `apply_cursor_force`: Bounding-box culled radial Repel / Vortex / Magnet impulse solver in WASM (zero JS `Math.hypot` per cell).
- `step_hero_rig`: Critically-damped gaze & head-tilt spring integrator for Stage 01.

## Build with Rust (`wasm32-unknown-unknown`)

```bash
rustup target add wasm32-unknown-unknown
cargo build --target wasm32-unknown-unknown --release
cp target/wasm32-unknown-unknown/release/multiverse_wasm_engine.wasm ../public/wasm/multiverse-engine.wasm
```

An ABI-identical spec-compliant WebAssembly 1.0 binary is also pre-compiled at `public/wasm/multiverse-engine.wasm` (via `scripts/build-wasm-engine.py`) so the site runs with native WASM acceleration immediately even on machines without `rustc` installed.
