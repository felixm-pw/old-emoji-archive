// Checks every pack and writes packs.json, the list Hyper reads.
// Run it after any change: node build.mjs   (needs Node 20 or newer, nothing else)
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = import.meta.dirname;
const MAX_BYTES = 256 * 1024;
const MAX_EMOJI = 300;
// Hyper uses these to mark where other emoji came from.
const RESERVED = ["7tv", "signal", "sticker"];
const problems = [];

const format = (bytes) =>
  bytes.subarray(0, 8).equals(Buffer.from("\x89PNG\r\n\x1a\n", "latin1")) ? "png"
  : /^GIF8[79]a/.test(bytes.toString("latin1", 0, 6)) ? "gif"
  : bytes.toString("latin1", 0, 4) === "RIFF" && bytes.toString("latin1", 8, 12) === "WEBP" ? "webp"
  : null;

function readPack(id) {
  const problem = (text) => problems.push(`${id}: ${text}`);
  const dir = join(root, id);
  if (!/^[a-z0-9-]{2,32}$/.test(id)) problem("name the folder with 2 to 32 lowercase letters, digits or hyphens");
  if (RESERVED.includes(id)) problem("this folder name is reserved, choose another");

  let info = {};
  try {
    info = JSON.parse(readFileSync(join(dir, "pack.json"), "utf8"));
  } catch (error) {
    problem(`pack.json is not valid JSON (${error.message})`);
  }
  const { name, prefix = "" } = info;
  if (typeof name !== "string" || !name.trim() || name.length > 40) problem('pack.json needs a "name" of up to 40 characters');
  if (typeof prefix !== "string" || !/^[a-z0-9_]{0,12}$/.test(prefix)) problem('"prefix" can be up to 12 lowercase letters, digits or _');

  if (!existsSync(join(dir, "logo.png"))) problem("logo.png is missing");
  else if (format(readFileSync(join(dir, "logo.png"))) !== "png") problem("logo.png is not really a PNG");

  const emoji = [];
  const seen = new Set();
  const files = existsSync(join(dir, "emoji")) ? readdirSync(join(dir, "emoji")).sort() : [];
  if (!files.length) problem("the emoji folder is missing or empty");
  if (files.length > MAX_EMOJI) problem(`${files.length} emoji is too many, the limit is ${MAX_EMOJI}`);
  for (const file of files) {
    const [, code, type] = file.match(/^([A-Za-z0-9_+-]{1,40})\.(png|gif|webp)$/) ?? [];
    if (!code) {
      problem(`emoji/${file}: use letters, digits, _, + or - and end in .png, .gif or .webp`);
      continue;
    }
    if (seen.has(code.toLowerCase())) problem(`emoji/${file}: another emoji is already called ${code}`);
    seen.add(code.toLowerCase());
    const bytes = readFileSync(join(dir, "emoji", file));
    if (format(bytes) !== type) problem(`emoji/${file}: the file is not really a ${type}`);
    if (bytes.length > MAX_BYTES) problem(`emoji/${file}: ${Math.ceil(bytes.length / 1024)} KB is too big, the limit is 256 KB`);
    emoji.push([file, createHash("sha256").update(bytes).digest("hex")]);
  }
  return { id, name, prefix, emoji };
}

const packs = readdirSync(root, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && existsSync(join(root, entry.name, "pack.json")))
  .map((entry) => readPack(entry.name))
  .sort((a, b) => String(a.name).localeCompare(String(b.name), "en"));

if (problems.length) {
  console.error(`packs.json was not changed. Fix these first:\n${problems.map((p) => "  " + p).join("\n")}`);
  process.exit(1);
}

// One emoji per line, so a change is easy to read in Git.
const list = packs.map(({ emoji, ...pack }) =>
  `${JSON.stringify(pack).slice(0, -1)},"emoji":[\n${emoji.map((e) => "  " + JSON.stringify(e)).join(",\n")}\n]}`);
writeFileSync(join(root, "packs.json"), `{"version":1,"packs":[\n${list.join(",\n")}\n]}\n`);
for (const pack of packs) console.log(`${pack.name}: ${pack.emoji.length} emoji`);
