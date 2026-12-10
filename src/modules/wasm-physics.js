/**
 * Zero-Copy Rust-ABI WebAssembly (`.wasm`) Linear-Memory Engine
 * Loads `/wasm/multiverse-engine.wasm` (1.36 KB compiled WebAssembly 1.0 binary,
 * ABI-identical to `rust-engine/src/lib.rs`) providing:
 *  - `step_springs`: Elastic Spring-Damper ODE + energy decay for ASCII grid cells
 *  - `apply_cursor_force`: Bounding-box culled Repel/Vortex/Magnet pointer solver
 *  - `step_hero_rig`: Stage 01 critically-damped gaze & head-tilt kinematics
 */

let cachedInstancePromise = null;

export async function loadWasmSpringEngine() {
  if (cachedInstancePromise) return cachedInstancePromise;
  cachedInstancePromise = (async () => {
    if (typeof WebAssembly === "undefined") return null;
    try {
      let resp = await fetch("/wasm/multiverse-engine.wasm");
      if (!resp.ok) resp = await fetch("/wasm/spring-physics.wasm");
      if (!resp.ok) return null;
      let result;
      if (typeof WebAssembly.instantiateStreaming === "function") {
        try {
          result = await WebAssembly.instantiateStreaming(resp.clone());
        } catch (_streamErr) {
          const buf = await resp.arrayBuffer();
          result = await WebAssembly.instantiate(buf);
        }
      } else {
        const buf = await resp.arrayBuffer();
        result = await WebAssembly.instantiate(buf);
      }
      const exports = result?.instance?.exports;
      if (!exports || !exports.memory || typeof exports.step_springs !== "function") {
        return null;
      }
      return {
        memory: exports.memory,
        stepSprings: exports.step_springs,
        applyCursorForce:
          typeof exports.apply_cursor_force === "function" ? exports.apply_cursor_force : null,
        stepHeroRig:
          typeof exports.step_hero_rig === "function" ? exports.step_hero_rig : null,
      };
    } catch (_e) {
      return null;
    }
  })();
  return cachedInstancePromise;
}

/**
 * Reserves first 64 bytes of WASM memory for Stage 01 Hero Rig state [gx, gy, gvx, gvy, tx, ty].
 * Stage 13 ASCII spring buffers start cleanly at byte offset 64 (16-byte aligned).
 */
export function allocateWasmHeroRig(wasmEngine) {
  if (!wasmEngine || !wasmEngine.stepHeroRig) return null;
  const state = new Float32Array(wasmEngine.memory.buffer, 0, 6);
  return {
    state,
    step(targetGx, targetGy, targetTx, targetTy) {
      // Refresh view if memory grew dynamically in another stage
      const view =
        state.buffer === wasmEngine.memory.buffer
          ? state
          : new Float32Array(wasmEngine.memory.buffer, 0, 6);
      wasmEngine.stepHeroRig(targetGx, targetGy, targetTx, targetTy, 0);
      return view;
    },
  };
}

/**
 * Allocates 5 contiguous Float32Array views (dx, dy, vx, vy, energy) directly inside
 * the WebAssembly linear memory starting at offset 64, growing pages automatically if needed.
 */
export function allocateWasmSpringBuffers(wasmEngine, totalCells) {
  if (!wasmEngine || totalCells <= 0) return null;
  const baseOffset = 64; // Reserve bytes 0..63 for Hero Rig state
  const strideBytes = Math.ceil((totalCells * 4) / 16) * 16; // 16-byte aligned
  const neededBytes = baseOffset + strideBytes * 5;
  const currentBytes = wasmEngine.memory.buffer.byteLength;
  if (neededBytes > currentBytes) {
    const extraPages = Math.ceil((neededBytes - currentBytes) / 65536);
    try {
      wasmEngine.memory.grow(extraPages);
    } catch (_growErr) {
      return null;
    }
  }
  const buf = wasmEngine.memory.buffer;
  const dxPtr = baseOffset;
  const dyPtr = baseOffset + strideBytes;
  const vxPtr = baseOffset + strideBytes * 2;
  const vyPtr = baseOffset + strideBytes * 3;
  const enPtr = baseOffset + strideBytes * 4;

  const dx = new Float32Array(buf, dxPtr, totalCells);
  const dy = new Float32Array(buf, dyPtr, totalCells);
  const vx = new Float32Array(buf, vxPtr, totalCells);
  const vy = new Float32Array(buf, vyPtr, totalCells);
  const energy = new Float32Array(buf, enPtr, totalCells);
  dx.fill(0);
  dy.fill(0);
  vx.fill(0);
  vy.fill(0);
  energy.fill(0);

  return {
    dx,
    dy,
    vx,
    vy,
    energy,
    dxPtr,
    dyPtr,
    vxPtr,
    vyPtr,
    enPtr,
    totalCells,
    hasCursorKernel: Boolean(wasmEngine.applyCursorForce),
    applyCursor(cols, rows, cellX, cellY, curX, curY, curR, modeCode, dt) {
      if (!wasmEngine.applyCursorForce) return false;
      wasmEngine.applyCursorForce(
        cols,
        rows,
        cellX,
        cellY,
        curX,
        curY,
        curR,
        modeCode,
        dt,
        dxPtr,
        dyPtr,
        vxPtr,
        vyPtr,
        enPtr
      );
      return true;
    },
    step(dt, damp) {
      wasmEngine.stepSprings(totalCells, dt, damp, dxPtr, dyPtr, vxPtr, vyPtr, enPtr);
    },
  };
}
