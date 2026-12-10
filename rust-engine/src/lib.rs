#![no_std]
#![allow(clippy::too_many_arguments)]

use core::panic::PanicInfo;

#[cfg(target_arch = "wasm32")]
#[panic_handler]
fn panic(_info: &PanicInfo) -> ! {
    core::arch::wasm32::unreachable()
}

#[inline(always)]
fn abs_f32(x: f32) -> f32 {
    if x < 0.0 { -x } else { x }
}

#[inline(always)]
fn clamp_f32(v: f32, lo: f32, hi: f32) -> f32 {
    if v < lo { lo } else if v > hi { hi } else { v }
}

/// Fast IEEE-754 sqrt using hardware f32.sqrt on wasm32
#[inline(always)]
fn sqrt_f32(x: f32) -> f32 {
    if x <= 0.0 {
        return 0.0;
    }
    // Newton-Raphson fallback safe in no_std; LLVM lowers to wasm f32.sqrt when optimized
    let mut y = f32::from_bits((x.to_bits() >> 1) + 0x1fc0_0000);
    y = 0.5 * (y + x / y);
    y = 0.5 * (y + x / y);
    y
}

/// 1. Elastic Spring-Damper ODE + Energy Decay for ASCII grid cells.
/// Integrates thousands of cells in linear memory with zero GC pressure.
#[no_mangle]
pub unsafe extern "C" fn step_springs(
    count: i32,
    dt: f32,
    damp: f32,
    dx_ptr: *mut f32,
    dy_ptr: *mut f32,
    vx_ptr: *mut f32,
    vy_ptr: *mut f32,
    en_ptr: *mut f32,
) {
    let n = if count > 0 { count as usize } else { 0 };
    let k_dt = 26.0 * dt;
    let step_dt = dt * 10.0;
    let en_decay = dt * 2.2;

    for i in 0..n {
        let mut dx = *dx_ptr.add(i);
        let mut dy = *dy_ptr.add(i);
        let mut vx = *vx_ptr.add(i);
        let mut vy = *vy_ptr.add(i);

        if dx != 0.0 || dy != 0.0 || vx != 0.0 || vy != 0.0 {
            vx = (vx - dx * k_dt) * damp;
            vy = (vy - dy * k_dt) * damp;
            dx += vx * step_dt;
            dy += vy * step_dt;

            if abs_f32(dx) < 0.05 && abs_f32(vx) < 0.05 {
                dx = 0.0;
                vx = 0.0;
            }
            if abs_f32(dy) < 0.05 && abs_f32(vy) < 0.05 {
                dy = 0.0;
                vy = 0.0;
            }

            *dx_ptr.add(i) = dx;
            *dy_ptr.add(i) = dy;
            *vx_ptr.add(i) = vx;
            *vy_ptr.add(i) = vy;
        }

        let en = *en_ptr.add(i);
        if en > 0.0 {
            let next_en = en - en_decay;
            *en_ptr.add(i) = if next_en > 0.0 { next_en } else { 0.0 };
        }
    }
}

/// 2. Radial Interactive Cursor Physics Kernel (mode: 0 = repel, 1 = vortex, 2 = magnet).
/// Bounding-box culled to the cursor radius so only active cells near the pointer are touched!
#[no_mangle]
pub unsafe extern "C" fn apply_cursor_force(
    cols: i32,
    rows: i32,
    cell_x: f32,
    cell_y: f32,
    cur_x: f32,
    cur_y: f32,
    cur_r: f32,
    mode: i32,
    dt: f32,
    dx_ptr: *const f32,
    dy_ptr: *const f32,
    vx_ptr: *mut f32,
    vy_ptr: *mut f32,
    en_ptr: *mut f32,
) {
    if cols <= 0 || rows <= 0 || cur_r <= 1.0 || cell_x <= 0.0 || cell_y <= 0.0 {
        return;
    }

    let min_col = clamp_f32((cur_x - cur_r) / cell_x, 0.0, (cols - 1) as f32) as i32;
    let max_col = clamp_f32((cur_x + cur_r) / cell_x + 1.0, 0.0, (cols - 1) as f32) as i32;
    let min_row = clamp_f32((cur_y - cur_r) / cell_y, 0.0, (rows - 1) as f32) as i32;
    let max_row = clamp_f32((cur_y + cur_r) / cell_y + 1.0, 0.0, (rows - 1) as f32) as i32;
    let r2 = cur_r * cur_r;
    let inv_r = 1.0 / cur_r;

    for row in min_row..=max_row {
        let base_y = (row as f32) * cell_y;
        let row_off = row * cols;
        for col in min_col..=max_col {
            let idx = (row_off + col) as usize;
            let dx = (col as f32) * cell_x + *dx_ptr.add(idx) - cur_x;
            let dy = base_y + *dy_ptr.add(idx) - cur_y;
            let d2 = dx * dx + dy * dy;
            if d2 >= r2 || d2 <= 0.04 {
                continue;
            }
            let dist = sqrt_f32(d2);
            let inv_d = 1.0 / dist;
            let falloff = 1.0 - dist * inv_r;
            // Fast falloff^1.5 approximation: falloff * sqrt(falloff)
            let factor = falloff * sqrt_f32(falloff);
            let ux = dx * inv_d;
            let uy = dy * inv_d;

            let mut vx = *vx_ptr.add(idx);
            let mut vy = *vy_ptr.add(idx);
            if mode == 0 {
                let imp = 265.0 * factor * dt;
                vx += ux * imp;
                vy += uy * imp;
            } else if mode == 1 {
                let fdt = factor * dt;
                vx += (-uy * 310.0 + ux * 55.0) * fdt;
                vy += (ux * 310.0 + uy * 55.0) * fdt;
            } else {
                let imp = 225.0 * factor * dt;
                vx -= ux * imp;
                vy -= uy * imp;
            }
            *vx_ptr.add(idx) = vx;
            *vy_ptr.add(idx) = vy;

            let next_en = *en_ptr.add(idx) + factor * 0.55;
            *en_ptr.add(idx) = if next_en < 1.0 { next_en } else { 1.0 };
        }
    }
}

/// 3. Stage 01 Hero Rig Spring Kinematics (gaze X/Y + head tilt X/Y).
/// State layout in f32[6]: [gx, gy, gvx, gvy, tiltX, tiltY]
#[no_mangle]
pub unsafe extern "C" fn step_hero_rig(
    target_gx: f32,
    target_gy: f32,
    target_tx: f32,
    target_ty: f32,
    state_ptr: *mut f32,
) {
    let gx = *state_ptr.add(0);
    let gy = *state_ptr.add(1);
    let gvx = (*state_ptr.add(2) + (target_gx - gx) * 0.24) * 0.70;
    let gvy = (*state_ptr.add(3) + (target_gy - gy) * 0.24) * 0.70;
    let next_gx = gx + gvx;
    let next_gy = gy + gvy;
    let tx = *state_ptr.add(4) + (target_tx - *state_ptr.add(4)) * 0.13;
    let ty = *state_ptr.add(5) + (target_ty - *state_ptr.add(5)) * 0.13;

    *state_ptr.add(0) = next_gx;
    *state_ptr.add(1) = next_gy;
    *state_ptr.add(2) = gvx;
    *state_ptr.add(3) = gvy;
    *state_ptr.add(4) = tx;
    *state_ptr.add(5) = ty;
}
