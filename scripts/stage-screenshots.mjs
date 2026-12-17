// Stages the App Store screenshot upload set in the layout fastlane's `deliver`
// reads:
//   fastlane/screenshots/<locale>/<slot>_<shot>.png
//
//   node scripts/stage-screenshots.mjs [outDir] [--captioned]
//
// /release only writes the shots that changed into listing/<version>/app/<slot>/
// (an unchanged shot keeps the previous version's file), so the current set is
// spread over several version folders. For each slot this takes every shot from
// the newest version folder that has it. The shot names come from the newest
// renders/captions.json, so a retired shot is not picked up from an older folder.
//
// The bare app screens have no captions, so one set serves every locale: it is
// copied into each locale folder. `deliver` tells the device slot from each
// image's pixel size, not from the folder, so the file names carry the slot
// only to keep them unique and in order.
//
// Every image's pixel size is checked against its slot first; nothing is
// written if a shot is missing or the wrong size. The previous staging of a
// locale is deleted before the new one is written (the output is generated and
// git-ignored, and a leftover file would be uploaded).
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";

// Same locales as scripts/listing-to-fastlane.mjs.
const LOCALES = ["en-US", "fr-FR", "fr-CA", "es-MX", "es-ES", "de-DE"];

// The only sizes the listing uses (CLAUDE.md, ## Release). Slot folder -> [width, height].
const SLOTS = {
  "iphone-6.3": [1206, 2622],
  "ipad-13": [2064, 2752],
  "iphone-duo": [2007, 2853],
};

const listingDir = resolve("listing");
// --captioned stages the captioned images instead of the bare app screens (app/<slot>/): the same sizes and shot names, so
// `fastlane listing screenshots:true` then uploads the captioned set. en-US takes listing/<version>/promo/<slot>/; the other locales take
// promo-fr / promo-es / promo-de when `node scripts/store-screenshots.mjs <version> --lang=fr|es|de` has made them (fr-FR and fr-CA share
// the French set, es-MX and es-ES the Spanish one), and the script stops if one is missing.
const captioned = process.argv.includes("--captioned");
const LANG_OF = { "fr-FR": "fr", "fr-CA": "fr", "es-MX": "es", "es-ES": "es", "de-DE": "de" };
const kindOf = (locale) => (!captioned ? "app" : LANG_OF[locale] ? `promo-${LANG_OF[locale]}` : "promo");
const outDir = resolve(process.argv.slice(2).find((a) => !a.startsWith("--")) ?? "fastlane/screenshots");

const versions = readdirSync(listingDir)
  .filter((n) => /^\d+\.\d+\.\d+$/.test(n))
  .sort((a, b) => {
    const [x, y] = [a, b].map((v) => v.split(".").map(Number));
    return y[0] - x[0] || y[1] - x[1] || y[2] - x[2]; // newest first
  });

const captionsVersion = versions.find((v) => existsSync(join(listingDir, v, "renders/captions.json")));
if (!captionsVersion) {
  console.error("error: no listing/<version>/renders/captions.json found, so the shot list is unknown.");
  process.exit(1);
}
const shots = Object.keys(JSON.parse(readFileSync(join(listingDir, captionsVersion, "renders/captions.json"), "utf8")));

function pngSize(path) {
  const b = readFileSync(path);
  if (b.length < 24 || b.readUInt32BE(0) !== 0x89504e47) return null;
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
}

const problems = [];
const chosenBy = {}; // image folder -> [{ slot, shot, path, version }]
for (const kind of new Set(LOCALES.map(kindOf))) {
  chosenBy[kind] = [];
  for (const [slot, [w, h]] of Object.entries(SLOTS)) {
    for (const shot of shots) {
      const version = versions.find((v) => existsSync(join(listingDir, v, kind, slot, `${shot}.png`)));
      if (!version) {
        problems.push(`${slot} / ${shot}: not found in any listing/<version>/${kind}/${slot}/`);
        continue;
      }
      const path = join(listingDir, version, kind, slot, `${shot}.png`);
      const size = pngSize(path);
      if (!size) problems.push(`${path}: not a readable PNG`);
      else if (size[0] !== w || size[1] !== h) problems.push(`${path}: ${size[0]}x${size[1]}, slot ${slot} needs ${w}x${h}`);
      else chosenBy[kind].push({ slot, shot, path, version });
    }
  }
}

if (problems.length) {
  for (const p of problems) console.error(`error: ${p}`);
  console.error("Nothing written.");
  process.exit(1);
}

let total = 0;
for (const locale of LOCALES) {
  const dir = join(outDir, locale);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  for (const c of chosenBy[kindOf(locale)]) { copyFileSync(c.path, join(dir, `${c.slot}_${c.shot}.png`)); total++; }
}

console.log(`Shot list from listing/${captionsVersion}/renders/captions.json (${shots.length} shots).`);
for (const [kind, chosen] of Object.entries(chosenBy)) {
  const locales = LOCALES.filter((l) => kindOf(l) === kind).join(", ");
  for (const slot of Object.keys(SLOTS)) {
    const from = [...new Set(chosen.filter((c) => c.slot === slot).map((c) => c.version))];
    console.log(`  ${kind} / ${slot}: ${shots.length} shots, from ${from.join(", ")} (${locales})`);
  }
}
console.log(`Staged ${total} files for ${LOCALES.length} locales in ${outDir}`);
