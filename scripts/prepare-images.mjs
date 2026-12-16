// Prepares project photos for the gallery: `npm run images`.
//
//   assets-raw/project/*.{jpg,jpeg,png,webp,avif}  (git-ignored originals, e.g. straight off a phone)
//     → public/images/project/<name>.jpg           (upright, long edge ≤ 2400 px, JPEG q82 mozjpeg,
//                                                    ALL metadata stripped, including GPS location)
//     → src/content/gallery.meta.json              (width, height and a 16 px blur placeholder for
//                                                    every image in public/images/project/)
//
// Safe to run again: unchanged files are not rewritten. HEIC/HEIF files are rejected.
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const RAW_DIR = path.join(ROOT, "assets-raw/project");
const OUT_DIR = path.join(ROOT, "public/images/project");
const META_FILE = path.join(ROOT, "src/content/gallery.meta.json");
const PUBLIC_PREFIX = "/images/project/";

const LONG_EDGE_PX = 2400;
const JPEG_QUALITY = 82;
const BLUR_PX = 16;
const BLUR_QUALITY = 50;
// Transparent PNG/WebP areas become the site's asphalt instead of JPEG's default black.
const FLATTEN_BACKGROUND = "#202326";

const INPUT_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif"]);
const REJECTED_EXTENSIONS = new Set([".heic", ".heif"]);
const NAME_PATTERN = /^\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*$/;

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

/** Converts the originals in assets-raw/project/. Returns the number of errors. */
async function convertOriginals() {
  const files = await listFiles(RAW_DIR);
  if (files.length === 0) {
    console.log(
      `No originals in ${path.relative(ROOT, RAW_DIR)}/; only refreshing the meta file.`,
    );
    return 0;
  }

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
      console.warn(`- ${file}: skipped (use JPG, PNG, WebP or AVIF).`);
      continue;
    }

    const name = toKebabCase(base);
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
      const data = await sharp(path.join(RAW_DIR, file))
        .rotate()
        .resize({
          width: LONG_EDGE_PX,
          height: LONG_EDGE_PX,
          fit: "inside",
          withoutEnlargement: true,
        })
        .flatten({ background: FLATTEN_BACKGROUND })
        .jpeg({ quality: JPEG_QUALITY, mozjpeg: true })
        .toBuffer();
      const written = await writeIfChanged(path.join(OUT_DIR, outName), data);
      const renamed = name === base ? "" : ` (renamed from ${file})`;
      console.log(
        `${written ? "✓" : "="} ${outName}${renamed}${written ? "" : " unchanged"}`,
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
