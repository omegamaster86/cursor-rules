#!/usr/bin/env node
/**
 * ER図用 JSON を template.html に埋め込み、単体HTMLを出力する。
 *
 *   node scripts/embed-data.mjs --data path/to/er-data.json --out path/to/output.html
 *   node scripts/embed-data.mjs --data assets/sample-data.json --out example.html
 */

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const skillRoot = join(__dirname, "..");

function usage() {
  console.error(`usage: embed-data.mjs --data <er-data.json> [--template template.html] [--out output.html]
  default template: ${join(skillRoot, "template.html")}
  default out: stdout`);
  process.exit(1);
}

const args = process.argv.slice(2);
let dataPath;
let templatePath = join(skillRoot, "template.html");
let outPath;

for (let i = 0; i < args.length; i++) {
  if (args[i] === "--data") dataPath = args[++i];
  else if (args[i] === "--template") templatePath = args[++i];
  else if (args[i] === "--out") outPath = args[++i];
  else if (args[i] === "-h" || args[i] === "--help") usage();
  else {
    console.error("unknown arg:", args[i]);
    usage();
  }
}

if (!dataPath) usage();

const dataAbs = resolve(dataPath);
const templateAbs = resolve(templatePath);
const jsonText = readFileSync(dataAbs, "utf8");
JSON.parse(jsonText); // validate early

const template = readFileSync(templateAbs, "utf8");
if (!template.includes("__ER_JSON__")) {
  console.error("template missing __ER_JSON__ placeholder");
  process.exit(1);
}

const html = template.replace("__ER_JSON__", () => jsonText.trim());

if (outPath) {
  writeFileSync(resolve(outPath), html, "utf8");
  console.error("wrote", resolve(outPath));
} else {
  process.stdout.write(html);
}