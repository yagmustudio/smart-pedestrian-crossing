// Prepares project photos for the gallery: `npm run images`.
//
//   <input>/*.{jpg,jpeg,png,webp,avif}  (git-ignored originals, e.g. straight off a phone;
//                                        extensions in any letter case, other files are skipped)
//     → public/images/project/<name>.jpg  (upright, long edge ≤ 2400 px, JPEG mozjpeg ≤ 700 KB,
//                                          ALL metadata stripped, including GPS location)
//     → src/content/gallery.meta.json     (width, height and a 16 px blur placeholder for
//                                          every image in public/images/project/)
//
// Options:
//   --in <dir>        input folder, relative to the project root (default: assets-raw/project)
//   --names <file>    JSON map { "source file": "output name" }, e.g. { "4.jpeg": "01-prototype-front" }.
//                     When given, only the listed files are converted, under those names.
//                     Without it, each file keeps its own name in kebab case.
//
//   npm run images -- --in images --names scripts/project-photos.json
//
// Safe to run again: unchanged files are not rewritten. HEIC/HEIF files are rejected.
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { values: args } = parseArgs({
  options: {
    in: { type: "string", default: "assets-raw/project" },
    names: { type: "string" },
  },
});
const RAW_DIR = path.resolve(ROOT, args.in);
const OUT_DIR = path.join(ROOT, "public/images/project");
const META_FILE = path.join(ROOT, "src/content/gallery.meta.json");
const PUBLIC_PREFIX = "/images/project/";

const LONG_EDGE_PX = 2400;
const MAX_BYTES = 700 * 1024;
// Tried in order until the file fits MAX_BYTES. Only compression changes, never colour.
const JPEG_QUALITIES = [82, 78, 74, 70, 66];
const BLUR_PX = 16;
const BLUR_QUALITY = 50;
// Transparent PNG/WebP areas become the site's asphalt instead of JPEG's default black.
const FLATTEN_BACKGROUND = "#202326";

const INPUT_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif"]);
const REJECTED_EXTENSIONS = new Set([".heic", ".heif"]);
const NAME_PATTERN = /^\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** { "4.jpeg": "01-prototype-front" } from --names, or null. */
async function readNameMap() {
  if (!args.names) return null;
  return JSON.parse(await readFile(path.resolve(ROOT, args.names), "utf8"));
}

/**
 * Upright, resized, metadata-free JPEG. Steps the quality down until the file
 * fits MAX_BYTES; returns the last attempt (with its size) if none fits.
 */
async function encode(file) {
  const upright = sharp(file)
    .rotate()
    .resize({
      width: LONG_EDGE_PX,
      height: LONG_EDGE_PX,
      fit: "inside",
      withoutEnlargement: true,
    })
    .flatten({ background: FLATTEN_BACKGROUND });
  let data = null;
  let quality = 0;
  for (quality of JPEG_QUALITIES) {
    data = await upright.clone().jpeg({ quality, mozjpeg: true }).toBuffer();
    if (data.length <= MAX_BYTES) break;
  }
  return { data, quality };
}

/** "01 Front View" → "01-front-view". */
function toKebabCase(name) {
  return name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function readIfExists(file) {
  try {
    return await readFile(file);
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
}

/** Writes only when the bytes differ, so a second run changes nothing. Returns true if written. */
async function writeIfChanged(file, data) {
  const current = await readIfExists(file);
  if (current && Buffer.compare(current, Buffer.from(data)) === 0) return false;
  await writeFile(file, data);
  return true;
}

async function listFiles(dir) {
  try {
    const entries = await readdir(dir, { withFileTypes: true });
    return entries
      .filter((entry) => entry.isFile() && !entry.name.startsWith("."))
      .map((entry) => entry.name)
      .sort();
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
}

/** Converts the originals in the input folder. Returns the number of errors. */
async function convertOriginals() {
  const files = await listFiles(RAW_DIR);
  if (files.length === 0) {
    console.log(
      `No originals in ${path.relative(ROOT, RAW_DIR)}/; only refreshing the meta file.`,
    );
    return 0;
  }

  const nameMap = await readNameMap();
  let errors = 0;
  const outputs = new Map();

  for (const file of files) {
    const ext = path.extname(file).toLowerCase();
    const base = path.basename(file, path.extname(file));

    if (REJECTED_EXTENSIONS.has(ext)) {
      console.error(`✗ ${file}: Export as JPEG first.`);
      errors += 1;
      continue;
    }
    if (!INPUT_EXTENSIONS.has(ext)) {
      console.warn(
        `- ${file}: skipped (not an image; use JPG, PNG, WebP or AVIF).`,
      );
      continue;
    }
    if (nameMap && !(file in nameMap)) {
      console.log(`- ${file}: skipped (not listed in ${args.names}).`);
      continue;
    }

    const name = toKebabCase(nameMap ? nameMap[file] : base);
    if (!name) {
      console.error(
        `✗ ${file}: the file name has no letters or digits to keep.`,
      );
      errors += 1;
      continue;
    }
    const outName = `${name}.jpg`;
    if (outputs.has(outName)) {
      console.error(
        `✗ ${file}: would overwrite ${outName} from ${outputs.get(outName)}. Rename one.`,
      );
      errors += 1;
      continue;
    }
    outputs.set(outName, file);

    try {
      // No withMetadata()/keepMetadata(): sharp drops EXIF (GPS, camera, date), XMP and IPTC,
      // and converts to sRGB without embedding the ICC profile. rotate() applies EXIF orientation first.
      const { data, quality } = await encode(path.join(RAW_DIR, file));
      const kb = Math.round(data.length / 1024);
      if (data.length > MAX_BYTES) {
        console.error(
          `✗ ${file}: ${kb} KB even at quality ${quality}; over the 700 KB budget.`,
        );
        errors += 1;
        continue;
      }
      const written = await writeIfChanged(path.join(OUT_DIR, outName), data);
      const renamed = name === base ? "" : ` (from ${file})`;
      console.log(
        `${written ? "✓" : "="} ${outName}${renamed}, ${kb} KB, q${quality}${written ? "" : ", unchanged"}`,
      );
      if (!NAME_PATTERN.test(name)) {
        console.warn(
          `  ${outName}: add a two-digit order prefix, e.g. 01-${name}.jpg`,
        );
      }
    } catch (error) {
      console.error(`✗ ${file}: ${error.message}`);
      errors += 1;
    }
  }
  return errors;
}

/** Rebuilds the meta file from every image now in public/images/project/. */
async function writeMeta() {
  const files = (await listFiles(OUT_DIR)).filter((file) =>
    INPUT_EXTENSIONS.has(path.extname(file).toLowerCase()),
  );
  const images = {};
  for (const file of files) {
    const image = sharp(path.join(OUT_DIR, file));
    const { width, height, orientation } = await image.metadata();
    // EXIF orientations 5–8 are rotated by 90°: swap to the displayed size.
    const rotated = orientation !== undefined && orientation >= 5;
    const blur = await image
      .clone()
      .rotate()
      .resize(BLUR_PX, BLUR_PX, { fit: "inside" })
      .flatten({ background: FLATTEN_BACKGROUND })
      .jpeg({ quality: BLUR_QUALITY })
      .toBuffer();
    images[`${PUBLIC_PREFIX}${file}`] = {
      width: rotated ? height : width,
      height: rotated ? width : height,
      blurDataURL: `data:image/jpeg;base64,${blur.toString("base64")}`,
    };
  }
  const json = `${JSON.stringify({ images }, null, 2)}\n`;
  const written = await writeIfChanged(META_FILE, json);
  console.log(
    `${written ? "✓" : "="} ${path.relative(ROOT, META_FILE)}: ${files.length} image(s)${written ? "" : ", unchanged"}`,
  );
}

await mkdir(OUT_DIR, { recursive: true });
const errors = await convertOriginals();
await writeMeta();
if (errors > 0) {
  console.error(`\n${errors} file(s) not converted.`);
  process.exitCode = 1;
} else {
  console.log(
    "\nNext: set `src` on the matching entries in src/content/gallery.ts.",
  );
}
