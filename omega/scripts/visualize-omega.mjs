import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const project = path.resolve(process.argv[2] || ".");
const outPath = path.join(project, "skills-commands-map.html");

function walk(dir, acc = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === "node_modules" || ent.name.startsWith(".")) continue;
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, acc);
    else acc.push(p);
  }
  return acc;
}

function parseFrontmatter(text) {
  if (!text.startsWith("---\n")) return { fm: {}, body: text };
  const end = text.indexOf("\n---", 3);
  if (end < 0) return { fm: {}, body: text };
  const yaml = text.slice(4, end);
  const body = text.slice(end + 4);
  const fm = {};
  const lines = yaml.split("\n");
  let i = 0;
  while (i < lines.length) {
    const m = lines[i].match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!m) {
      i += 1;
      continue;
    }
    const key = m[1];
    let val = m[2].trim();
    if (val === ">-" || val === ">" || val === "|" || val === "|-") {
      const acc = [];
      i += 1;
      while (i < lines.length && (/^\s/.test(lines[i]) || lines[i] === "")) {
        if (lines[i] === "") {
          const next = lines.slice(i + 1).find((l) => l !== "");
          if (!next || !/^\s/.test(next)) break;
        }
        acc.push(lines[i].trim());
        i += 1;
      }
      fm[key] = acc.join(" ").replace(/\s+/g, " ").trim();
      continue;
    }
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    fm[key] = val;
    i += 1;
  }
  return { fm, body };
}

function plain(s) {
  return String(s || "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\*\*/g, "")
    .replace(/`/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function firstSentence(s) {
  const text = plain(s);
  if (!text) return "";
  const idx = text.search(/[。．]/);
  if (idx >= 0 && idx < 220) return text.slice(0, idx + 1);
  if (text.length <= 160) return text;
  return text.slice(0, 160).replace(/\s+\S*$/, "") + "…";
}

function readable(s) {
  return String(s || "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\*\*/g, "")
    .replace(/```[^\n]*\n([\s\S]*?)```/g, (_, code) => code.trim())
    .replace(/`([^`]+)`/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function promptExample(body, name) {
  const slash = new RegExp("/" + name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b");
  for (const line of body.split("\n")) {
    const t = line.trim();
    if (!t || t.startsWith("#") || t.startsWith("|") || t.startsWith("-") || t.length > 180) continue;
    if (slash.test(t)) return plain(t);
  }
  return "";
}

function skillUsage(name, explicit, body) {
  const how = explicit
    ? `チャットに /${name} と書いて呼び出します。`
    : "チャットの依頼が説明に合うと、エージェントがこのファイルを読んでから動きます。";
  const example = promptExample(body, name);
  return example ? `${how}\n\n例: ${example}` : how;
}

function commandUsage(name, body) {
  const text = readable(body);
  if (!text) return `チャットに /${name} と書いて実行します。`;
  return text.length > 3500 ? text.slice(0, 3500).replace(/\s+\S*$/, "") + "…" : text;
}

const PLAYBOOK_USAGE =
  "/omega-mode にやりたいことを書くと、内容が合うプレイブックが選ばれます。この名前を / のあとに付けても起動しません。";

function playbookBlurbs(text) {
  const map = new Map();
  const parts = String(text || "").split(/^## Playbooks\s*$/m);
  if (parts.length < 2) return map;
  const section = parts[1].split(/^## /m)[0];
  for (const line of section.split("\n")) {
    const m = line.match(/^- \*\*([^*]+)\.\*\*\s*(.*)$/);
    if (!m) continue;
    const file = m[2].match(/playbooks\/([a-z0-9-]+)\.md/);
    const key = file
      ? file[1]
      : m[1].trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    let blurb = plain(m[2])
      .replace(/ファイル:\s*playbooks\/[a-z0-9-]+\.md。?/g, "")
      .replace(/（図は[^）]*）/g, "")
      .replace(/\s+/g, " ")
      .trim();
    if (blurb && !/[。．…]$/.test(blurb)) blurb += "。";
    if (key && blurb) map.set(key, blurb);
  }
  return map;
}

function firstParagraph(body) {
  const lines = body.split("\n");
  const acc = [];
  let started = false;
  for (const line of lines) {
    const t = line.trim();
    if (!started) {
      if (!t || t.startsWith("#")) continue;
      started = true;
    }
    if (!t) break;
    if (t.startsWith("#")) break;
    acc.push(t);
  }
  return plain(acc.join(" "));
}

const skillFiles = walk(path.join(root, "skills")).filter((p) => p.endsWith(`${path.sep}SKILL.md`));
const commandFiles = fs
  .readdirSync(path.join(root, "commands"))
  .filter((n) => n.endsWith(".md"))
  .map((n) => path.join(root, "commands", n));

const skills = skillFiles.map((file) => {
  const text = fs.readFileSync(file, "utf8");
  const { fm, body } = parseFrontmatter(text);
  const rel = path.relative(path.join(root, "skills"), path.dirname(file)).split(path.sep).join("/");
  const name = fm.name || path.basename(path.dirname(file));
  const explicit = String(fm["disable-model-invocation"] || "").trim() === "true";
  return {
    kind: "skill",
    name,
    rel,
    fileRel: path.relative(root, file).split(path.sep).join("/"),
    description: firstSentence(fm.summary || fm.description || firstParagraph(body)),
    invocation: explicit ? "explicit" : "auto",
    usage: skillUsage(name, explicit, body),
    text,
  };
});

const nameCount = new Map();
for (const s of skills) nameCount.set(s.name, (nameCount.get(s.name) || 0) + 1);
const dupes = [...nameCount.entries()].filter(([, n]) => n > 1);
if (dupes.length) {
  console.error("duplicate skill names", dupes);
  process.exit(1);
}

const commands = commandFiles.map((file) => {
  const text = fs.readFileSync(file, "utf8");
  const { fm, body } = parseFrontmatter(text);
  const name = fm.name || path.basename(file, ".md");
  return {
    kind: "command",
    name,
    rel: path.basename(file, ".md"),
    fileRel: path.relative(root, file).split(path.sep).join("/"),
    description: firstSentence(fm.summary || fm.description || firstParagraph(body)),
    invocation: "user",
    usage: commandUsage(name, body),
    text,
  };
});

const playbookFiles = walk(path.join(root, "skills")).filter(
  (p) => p.split(path.sep).includes("playbooks") && p.endsWith(".md"),
);
const forgeSkill = skills.find((s) => s.name === "forge-mode");
const blurbs = playbookBlurbs(forgeSkill ? forgeSkill.text : "");
const playbooks = playbookFiles.map((file) => {
  const text = fs.readFileSync(file, "utf8");
  const relFromSkills = path.relative(path.join(root, "skills"), file).split(path.sep).join("/");
  const name = path.basename(file, ".md");
  const ownerRel = relFromSkills.split("/playbooks/")[0];
  return {
    kind: "playbook",
    name,
    rel: relFromSkills.replace(/\.md$/, ""),
    ownerRel,
    fileRel: path.relative(root, file).split(path.sep).join("/"),
    description: blurbs.get(name) || firstSentence(firstParagraph(text)),
    invocation: "playbook",
    usage: PLAYBOOK_USAGE,
    text,
  };
});

const playbookNameCount = new Map();
for (const p of playbooks) playbookNameCount.set(p.name, (playbookNameCount.get(p.name) || 0) + 1);
const playbookDupes = [...playbookNameCount.entries()].filter(([, n]) => n > 1);
if (playbookDupes.length) {
  console.error("duplicate playbook names", playbookDupes);
  process.exit(1);
}

const nodes = [...skills, ...commands, ...playbooks].map((n) => ({
  ...n,
  id: `${n.kind}:${n.name}`,
}));

const bySkillRel = new Map(nodes.filter((n) => n.kind === "skill").map((n) => [n.rel, n]));
const byName = new Map(nodes.map((n) => [`${n.kind}:${n.name}`, n]));
const playbookByFile = new Map(nodes.filter((n) => n.kind === "playbook").map((n) => [n.fileRel, n]));
const skillByName = new Map(nodes.filter((n) => n.kind === "skill").map((n) => [n.name, n]));
const commandByName = new Map(nodes.filter((n) => n.kind === "command").map((n) => [n.name, n]));
const knownNames = new Set([...skillByName.keys(), ...commandByName.keys()]);

const FORGE = new Set([
  "forge-mode",
  "forge-help",
  "setup-forge",
  "architect",
  "how",
  "why",
  "reflect",
  "swarm",
  "multi-agent-candidates",
  "plan-interview",
  "grilling",
  "grill-me",
]);
const REVIEW = new Set([
  "agent-review",
  "code-security",
  "code-simplifier",
  "no-comments",
  "no-prose",
  "blast-radius",
  "unslop",
  "sharpen",
  "correct",
  "diagnosing-bugs",
  "tdd",
]);
const VERIFY = new Set([
  "verify-change",
  "create-verification-skill",
  "maintain-verification-skill",
  "create-formal-verification-skill",
  "maintain-formal-verification-skill",
  "benchmark-checklist",
  "statechart",
]);
const WRITING = new Set([
  "yomiyasu",
  "technical-writing",
  "study-log",
  "session-log",
  "decision-log",
  "daily-chat-digest",
  "in-your-own-words",
  "teach",
  "share-page",
  "ketchup",
  "ketchup-video",
  "engineer-retrospective",
  "recall",
  "domain-modeling",
  "reframe",
  "bro",
  "figure-it-out",
  "automate-me",
  "typescript-patterns",
]);

function domainOf(node) {
  if (node.kind === "command") return "commands";
  if (node.kind === "playbook") return "playbooks";
  if (node.name.startsWith("principle-")) return "principles";
  if (node.rel === "product-design" || node.rel.startsWith("product-design/")) return "design";
  if (FORGE.has(node.name)) return "forge";
  if (REVIEW.has(node.name)) return "review";
  if (VERIFY.has(node.name)) return "verify";
  if (WRITING.has(node.name)) return "writing";
  return "other";
}

const domains = [
  { id: "commands", label: "コマンド" },
  { id: "forge", label: "Forge" },
  { id: "playbooks", label: "プレイブック" },
  { id: "principles", label: "原則" },
  { id: "design", label: "プロダクト設計" },
  { id: "review", label: "レビュー" },
  { id: "verify", label: "検証" },
  { id: "writing", label: "記録と言語" },
  { id: "other", label: "その他" },
];

const edgeMap = new Map();
function addEdge(from, to, kind) {
  if (!from || !to || from === to) return;
  if (!byName.has(from) || !byName.has(to)) return;
  const key = `${from}\0${to}`;
  if (!edgeMap.has(key)) edgeMap.set(key, { from, to, kinds: new Set() });
  edgeMap.get(key).kinds.add(kind);
}

function resolveNodeBySkillRel(rel) {
  return bySkillRel.get(rel) || null;
}

for (const node of nodes) {
  const text = node.text;
  const skillRe = /(?:\.cursor\/)?skills\/([A-Za-z0-9_.<>/-]+)\/SKILL\.md/g;
  let m;
  while ((m = skillRe.exec(text))) {
    const capture = m[1];
    if (capture.includes("<")) continue;
    const absolute = m[0].includes(".cursor/");
    const resolved = absolute
      ? `skills/${capture}/SKILL.md`
      : path.normalize(path.join(path.dirname(node.fileRel), `skills/${capture}/SKILL.md`)).split(path.sep).join("/");
    const skillRel = resolved.replace(/^skills\//, "").replace(/\/SKILL\.md$/, "");
    const target = resolveNodeBySkillRel(skillRel);
    if (target) addEdge(node.id, target.id, "reads");
  }

  const cmdRe = /(?:\.cursor\/)?commands\/([a-z0-9-]+)\.md/g;
  while ((m = cmdRe.exec(text))) {
    const target = commandByName.get(m[1]);
    if (target) addEdge(node.id, target.id, "reads");
  }

  const playbookRe = /playbooks\/([a-z0-9-]+)\.md/g;
  while ((m = playbookRe.exec(text))) {
    const fileRel = node.fileRel.includes("/playbooks/")
      ? node.fileRel.replace(/\/playbooks\/[^/]+\.md$/, `/playbooks/${m[1]}.md`)
      : `${path.posix.dirname(node.fileRel)}/playbooks/${m[1]}.md`;
    const target = playbookByFile.get(fileRel);
    if (target) addEdge(node.id, target.id, "reads");
  }

  const slashRe = /(?<![A-Za-z0-9_/])\/([a-z][a-z0-9]*(?:-[a-z0-9]+)*)\b(?!\/)/g;
  while ((m = slashRe.exec(text))) {
    const token = m[1];
    if (!knownNames.has(token) || token === node.name) continue;
    const target = commandByName.get(token) || skillByName.get(token);
    if (!target) continue;
    const key = `${node.id}\0${target.id}`;
    if (edgeMap.has(key)) continue;
    addEdge(node.id, target.id, "slash");
  }

  if (/principle-<[^>\s]+>/.test(text) && /全文読む|leaf/.test(text)) {
    for (const skill of nodes) {
      if (skill.kind === "skill" && skill.name.startsWith("principle-")) {
        addEdge(node.id, skill.id, "principle");
      }
    }
  }
}

for (const skill of nodes.filter((n) => n.kind === "skill")) {
  const parentRel = skill.rel.includes("/skills/") ? skill.rel.split("/skills/")[0] : null;
  if (!parentRel) continue;
  const parent = bySkillRel.get(parentRel);
  if (parent) addEdge(parent.id, skill.id, "contains");
}

for (const playbook of nodes.filter((n) => n.kind === "playbook")) {
  const parent = bySkillRel.get(playbook.ownerRel);
  if (parent) addEdge(parent.id, playbook.id, "contains");
}

for (const cmd of nodes.filter((n) => n.kind === "command")) {
  const skill = skillByName.get(cmd.name);
  if (skill) addEdge(cmd.id, skill.id, "same-name");
}

const relations = [...edgeMap.values()].map((e) => ({
  from: e.from,
  to: e.to,
  kinds: [...e.kinds],
}));

const kindCounts = {};
for (const r of relations) for (const k of r.kinds) kindCounts[k] = (kindCounts[k] || 0) + 1;
const domainCounts = {};
for (const n of nodes) {
  const d = domainOf(n);
  domainCounts[d] = (domainCounts[d] || 0) + 1;
}
console.log(JSON.stringify({ nodes: nodes.length, edges: relations.length, kindCounts, domainCounts }, null, 2));

const data = {
  meta: {
    title: "skills と commands",
    description:
      ".cursor/skills、.cursor/commands、forge-mode の playbooks を種類ごとの列に並べた図。ホバー（クリックで固定）すると、そのノードと直接つながる相手だけが残る。スキルの「自動」は description が依頼に合うとエージェントが SKILL.md を読む。「/ で起動」は disable-model-invocation: true のスキルと .cursor/commands のコマンドで、どちらも /名前 で呼び出す。「Forge 内」は /omega-mode が依頼に合わせて選ぶプレイブック。線はファイル内のパス参照、/名前、コマンドと対応スキル（/omega-mode → forge-mode）、フォルダの包含、principle-<title> の原則参照だけ。",
    generatedAt: new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Tokyo" }),
    source: "cursor-rules/omega",
  },
  domains,
  nodes: nodes.map((n) => ({
    id: n.id,
    name: n.name,
    kind: n.kind,
    domainId: domainOf(n),
    description: n.description,
    usage: n.usage || "",
    invocation: n.invocation,
    file: n.fileRel,
  })),
  relations,
};

const json = JSON.stringify(data).replace(/</g, "\\u003c");

const templatePath = path.join(root, "scripts", "visualize-omega.template.html");
const template = fs.readFileSync(templatePath, "utf8");
if (!template.includes("__MAP_JSON__")) {
  console.error("template missing __MAP_JSON__");
  process.exit(1);
}
const html = template.replace("__MAP_JSON__", json);
fs.writeFileSync(outPath, html.endsWith("\n") ? html : html + "\n");
console.log("wrote", outPath);

