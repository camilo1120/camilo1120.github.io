// Verificación independiente de Git. Una compilación y una revisión visual completan este control.
import { strict as assert } from "node:assert";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../", import.meta.url));
const read = path => readFileSync(join(root, path));
const text = path => read(path).toString("utf8").replaceAll("\r\n", "\n");
const sha = data => createHash("sha256").update(data).digest("hex");

function only(src, pattern) {
  const matches = src.match(pattern);
  assert.equal(matches?.length, 1, "Se esperaba un único bloque " + String(pattern));
  return matches[0];
}

function inspect(assets) {
  const html = only(text("index.html"), /<section\s+id="stage-01-portada"[\s\S]*?<\/section>/g);
  const css = text("src/styles.css");
  const initial = only(css, /^[\s\S]*?(?=\/\* ={10,}\n   STAGE 02: 3D LOW-POLY)/g);
  const selectors = css.match(/[^{}]*#stage-01-portada[^{}]*\{[^{}]*\}/g);
  assert.ok(selectors?.length, "Falta el CSS adaptable de la portada");
  const logos = only(text("src/modules/levitating-logos-stage.js"), /export const LEVITATING_LOGOS = \[[\s\S]*?\n\];/g);
  const rig = assets.map(path => path + "\0" + sha(path.endsWith(".svg") ? text(path) : read(path)));
  return {
    "HTML de portada": sha(html),
    "CSS inicial": sha(initial),
    "Reglas específicas de portada": sha(selectors.map(s => s.trim()).join("\n")),
    "Controlador de portada": sha(text("src/modules/crt-hero.js")),
    "Recursos de la portada y WASM": sha(rig.join("\n")),
    "Catálogo de marcas y herramientas": sha(logos),
  };
}

const expected = JSON.parse(text("harness/cover.json"));
console.log("Portada y catálogo · " + expected.base);
const current = inspect(expected.assets);
for (const key of new Set([...Object.keys(current), ...Object.keys(expected.groups)])) {
  const ok = current[key] === expected.groups[key];
  console.log((ok ? "PASS " : "FAIL ") + key);
  if (!ok) process.exitCode = 1;
}

