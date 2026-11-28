// Interactive Petdex Sprite Sheet & Persona Turnaround Previewer
// Renders the 192x208 cell contract from /assets/petdex-camilo/camilo-petdex-sheet.png

const PETDEX_ROWS = [
  { row: 0, label: "ROW 01 · IDLE BREATHE", frames: 4, fps: 5 },
  { row: 1, label: "ROW 02 · LOOK L/R", frames: 6, fps: 4 },
  { row: 2, label: "ROW 03 · WALK / RUN", frames: 8, fps: 10 },
  { row: 3, label: "ROW 04 · WAVE GREET", frames: 6, fps: 7 },
  { row: 4, label: "ROW 05 · JUMP ARC", frames: 6, fps: 8 },
  { row: 5, label: "ROW 06 · SNEAK CROUCH", frames: 6, fps: 7 },
  { row: 6, label: "ROW 07 · 360° TURNAROUND", frames: 6, fps: 4 },
  { row: 7, label: "ROW 08 · CLIMB BACK", frames: 6, fps: 8 },
  { row: 8, label: "ROW 09 · REACT HOP", frames: 6, fps: 8 },
  { row: 9, label: "ROW 10 · WORK FOCUS", frames: 6, fps: 6 },
];

export class PetdexPreviewController {
  constructor({ drawerEl, canvasEl, buttonsWrapEl, soundEngine }) {
    this.drawerEl = drawerEl;
    this.canvasEl = canvasEl;
    this.buttonsWrapEl = buttonsWrapEl;
    this.sound = soundEngine;

    this.activeRowIdx = 2; // Default to Walk/Run cycle
    this.frameIdx = 0;
    this.lastFrameAt = 0;
    this.sheetImg = new Image();
    this.sheetLoaded = false;
    this.isOpen = false;

    this.sheetImg.onload = () => {
      this.sheetLoaded = true;
    };
    this.sheetImg.src = "/assets/petdex-camilo/camilo-petdex-sheet.png";

    this.renderButtons();
    this.startLoop();
  }

  renderButtons() {
    if (!this.buttonsWrapEl) return;
    this.buttonsWrapEl.innerHTML = "";
    PETDEX_ROWS.forEach((item, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `hud-chip-btn ${idx === this.activeRowIdx ? "is-active" : ""}`;
      btn.textContent = item.label;
      btn.addEventListener("mouseenter", () => this.sound.playHoverBlip());
      btn.addEventListener("click", () => {
        this.sound.playKeyDown("p");
        this.setRow(idx);
      });
      this.buttonsWrapEl.appendChild(btn);
    });
  }

  setRow(idx) {
    this.activeRowIdx = idx;
    this.frameIdx = 0;
    const buttons = this.buttonsWrapEl.querySelectorAll(".hud-chip-btn");
    buttons.forEach((b, i) => b.classList.toggle("is-active", i === idx));
  }

  toggle(forceState) {
    this.isOpen = typeof forceState === "boolean" ? forceState : !this.isOpen;
    this.drawerEl.classList.toggle("is-open", this.isOpen);
    this.drawerEl.setAttribute("aria-hidden", String(!this.isOpen));
    return this.isOpen;
  }

  startLoop() {
    const CELL_W = 192;
    const CELL_H = 208;
    const ctx = this.canvasEl.getContext("2d");
    ctx.imageSmoothingEnabled = false;

    const tick = (now) => {
      if (this.sheetLoaded) {
        const spec = PETDEX_ROWS[this.activeRowIdx];
        const frameDuration = 1000 / spec.fps;
        if (now - this.lastFrameAt >= frameDuration) {
          this.frameIdx = (this.frameIdx + 1) % spec.frames;
          this.lastFrameAt = now;
        }

        ctx.clearRect(0, 0, CELL_W, CELL_H);
        // Subtle baseline floor guide at y = 188
        ctx.strokeStyle = "rgba(255, 148, 46, 0.28)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(24, 188.5);
        ctx.lineTo(CELL_W - 24, 188.5);
        ctx.stroke();

        ctx.drawImage(
          this.sheetImg,
          this.frameIdx * CELL_W,
          spec.row * CELL_H,
          CELL_W,
          CELL_H,
          0,
          0,
          CELL_W,
          CELL_H
        );
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}
