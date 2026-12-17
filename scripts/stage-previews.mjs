// Stages the App Preview videos for `fastlane previews` / `fastlane listing previews:true`:
// fastlane/previews/<locale>/<NN-name>.mp4 for the six listing locales (the same videos in every locale).
// deliver reads that folder (app_previews_path) and tells the device slot from each video's pixel size.
//
// Usage: node scripts/stage-previews.mjs <version> [file.mp4 ...]
//   The files are looked up in listing/<version>/previews/ and uploaded in the order given. With none given:
//   free-v2-886x1920.mp4 then plus-v2-886x1920.mp4 (the 2.0 pair). Each must be 886x1920, H.264, 15-30 s, under 500 MB
//   (App Store Connect's iPhone 6.9" preview rules). The output is generated and git-ignored; a locale folder is deleted
//   before it is written. Hard links are used where possible, so the videos aren't copied six times.
import { copyFileSync, existsSync, linkSync, mkdirSync, rmSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, resolve } from "node:path";

const LOCALES = ["en-US", "fr-FR", "fr-CA", "es-MX", "es-ES", "de-DE"]; // same as scripts/listing-to-fastlane.mjs
const [version, ...given] = process.argv.slice(2);
if (!/^\d+\.\d+\.\d+$/.test(version || "")) {
  console.error("usage: node scripts/stage-previews.mjs <version> [file.mp4 ...]");
  process.exit(2);
}
const names = given.length ? given : ["free-v2-886x1920.mp4", "plus-v2-886x1920.mp4"];
const src = resolve("listing", version, "previews");
const outDir = resolve("fastlane/previews");

const problems = [];
const files = names.map((n, i) => {
  const path = join(src, n);
  if (!existsSync(path)) { problems.push(`${path}: not found`); return null; }
  const probe = execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries",
    "stream=codec_name,width,height:format=duration", "-of", "default=nw=1", path]).toString();
  const get = (k) => (probe.match(new RegExp(`^${k}=(.*)$`, "m")) || [])[1];
  const dur = Number(get("duration"));
  if (get("codec_name") !== "h264") problems.push(`${n}: codec ${get("codec_name")}, needs h264`);
  if (get("width") !== "886" || get("height") !== "1920") problems.push(`${n}: ${get("width")}x${get("height")}, needs 886x1920`);
  if (!(dur >= 15 && dur <= 30)) problems.push(`${n}: ${dur.toFixed(1)} s, needs 15-30 s`);
  if (statSync(path).size > 500 * 1024 * 1024) problems.push(`${n}: over 500 MB`);
  // deliver takes the device slot from a token in the file name, not from the video: IPHONE_67 is the 6.9" slot, which takes 886x1920.
  return { path, name: `${String(i + 1).padStart(2, "0")}-${n.replace(/\.mp4$/i, "")}-IPHONE_67.mp4`, dur };
}).filter(Boolean);

if (problems.length) {
  for (const p of problems) console.error(`error: ${p}`);
  console.error("Nothing written.");
  process.exit(1);
}

for (const locale of LOCALES) {
  const dir = join(outDir, locale);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  for (const f of files) {
    try { linkSync(f.path, join(dir, f.name)); } catch { copyFileSync(f.path, join(dir, f.name)); }
  }
}
for (const f of files) console.log(`  ${f.name}: ${f.dur.toFixed(1)} s`);
console.log(`Staged ${files.length} previews x ${LOCALES.length} locales in ${outDir}`);
