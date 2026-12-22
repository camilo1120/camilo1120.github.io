// Huellas de una copia limpia. No exige Git ni descarga archivos.
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const sha = data => createHash("sha256").update(data).digest("hex");
const source = (base, name) => readFileSync(join(base, name), "utf8").replaceAll("\r\n", "\n");
const stage = "src/modules/levitating-logos-stage.js";
const flower = "src/modules/knight-ascii-stage.js";
const isText = /\.(?:css|js|mjs|svg|html|rs|md|toml|py|json)$/i;

function filesUnder(base, dir) {
  return readdirSync(join(base, dir), { withFileTypes: true }).flatMap(entry => {
    const path = dir + "/" + entry.name;
    if (path === "public/assets/moon-voice/cache" || path === "rust-engine/target") return [];
    if (entry.isDirectory()) return filesUnder(base, path);
    return entry.isFile() ? [path] : [];
  });
}

function group(base, names) {
  return sha(names.sort().map(name => {
    const data = isText.test(name) ? source(base, name) : readFileSync(join(base, name));
    return name + "\0" + sha(data);
  }).join("\n"));
}

function only(text, re, label) {
  const all = [...text.matchAll(re)];
  if (all.length !== 1) throw Error("Se esperaba un solo bloque de " + label);
  return all[0][0];
}

function fingerprints(base) {
  const html = source(base, "index.html")
    .replace("STAGE 14: ECOSISTEMA EN GRAVEDAD CERO — MARCAS, IA & DISEÑO LEVITANDO", "STAGE 14: ARCHIVO CRT — MARCAS, IA Y DISEÑO")
    .replace("14 · Marcas, Herramientas IA & Diseño Levitando", "14 · Archivo CRT de marcas, IA y diseño");
  const section = only(html, /<section\s+id="stage-14-levitating-logos"[\s\S]*?<\/section>/g, "HTML del Stage 14");
  const css = source(base, "src/styles.css");
  const rules = only(css, /(?:\/\* ={10,}\n   STAGE 14 \(#stage-14-levitating-logos\)|\/\* STAGE 14 · Archivo CRT \*\/)[\s\S]*?(?=\/\* ={10,}\n   LAYOUT & POLISH FIXES: BIO DOSSIER)/g, "CSS del Stage 14");
  const catalog = only(source(base, stage), /export const LEVITATING_LOGOS = \[[\s\S]*?\n\];/g, "catálogo");
  const scripts = filesUnder(base, "scripts").filter(file =>
    !["scripts/check-scope.mjs", "scripts/portfolio-harness.mjs"].includes(file));
  return {
    "HTML fuera del 14": sha(html.replace(section, "")),
    "CSS fuera del 14": sha(css.replace(rules, "")),
    "Flor ASCII del 13": sha(source(base, flower)),
    "Catálogo de logos": sha(catalog),
    "Otros módulos y navegación": group(base, filesUnder(base, "src").filter(name =>
      ![stage, flower, "src/styles.css"].includes(name))),
    "Recursos públicos": group(base, filesUnder(base, "public")),
    "Motor, API, configuración y scripts existentes": group(base, [
      "vite.config.js", "vercel.json", ...scripts, ...filesUnder(base, "api"), ...filesUnder(base, "rust-engine"),
    ]),
  };
}

const args = process.argv.slice(2);
if (args[0] === "--snapshot" && args.length === 3) {
  // La referencia se revisa por separado. Las pruebas nunca la actualizan.
  console.log(JSON.stringify({ base: args[2], groups: fingerprints(resolve(args[1])) }, null, 2));
} else {
  if (args.length) throw Error("Uso: npm run harness:scope o node scripts/check-scope.mjs --snapshot DIRECTORIO REVISION");
  const expected = JSON.parse(source(root, "harness/stage-14.json"));
  const current = fingerprints(root);
  console.log("Stage 14 · referencia " + expected.base);
  for (const key of new Set([...Object.keys(expected.groups), ...Object.keys(current)])) {
    const ok = expected.groups[key] === current[key];
    console.log((ok ? "PASS " : "FAIL ") + key);
    if (!ok) process.exitCode = 1;
  }
}
