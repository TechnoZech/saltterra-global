// Resizes source photography in .image-src/ into optimised JPEGs under public/images/.
// Usage: node scripts/process-images.cjs
const { readdir, mkdir } = require("node:fs/promises");
const path = require("node:path");
const sharp = require("sharp");

const SRC = ".image-src";
const OUT = "public/images";
const MAX_WIDTH = 2200;

(async () => {
  await mkdir(OUT, { recursive: true });
  const files = (await readdir(SRC)).filter((f) => /\.(jpe?g|png|webp)$/i.test(f));

  for (const file of files) {
    const name = path.parse(file).name;
    const out = path.join(OUT, `${name}.jpg`);
    const info = await sharp(path.join(SRC, file))
      .rotate()
      .resize({ width: MAX_WIDTH, withoutEnlargement: true })
      .jpeg({ quality: 78, mozjpeg: true })
      .toFile(out);
    console.log(`${name}: ${info.width}x${info.height} ${(info.size / 1024).toFixed(0)}KB`);
  }
})();
