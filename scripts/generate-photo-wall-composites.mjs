import fs from "fs/promises";
import path from "path";
import sharp from "sharp";

const rootDir = process.cwd();
const inputDir = path.resolve(rootDir, "src/media/photo-wall");
const outputDir = path.resolve(rootDir, "tmp/photo-wall-composites");

const variants = [
  {
    name: "desktop",
    width: 2200,
    columns: 9,
    rowHeight: 78,
    gap: 8,
    border: 7,
    quality: 86,
    opacity: 0.5,
    gridRotation: -2,
    scale: 1.06,
  },
  {
    name: "tablet",
    width: 1500,
    columns: 6,
    rowHeight: 66,
    gap: 7,
    border: 6,
    quality: 86,
    opacity: 0.48,
    gridRotation: -2.5,
    scale: 1.06,
  },
  {
    name: "mobile",
    width: 980,
    columns: 5,
    rowHeight: 54,
    gap: 6,
    border: 5,
    quality: 84,
    opacity: 0.44,
    gridRotation: -3,
    scale: 1.05,
  },
];

const tileShapes = [
  { columns: 1, rows: 2 },
  { columns: 2, rows: 2 },
  { columns: 1, rows: 1 },
  { columns: 2, rows: 1 },
  { columns: 1, rows: 2 },
  { columns: 1, rows: 1 },
];

const seedFromString = (value) => {
  let seed = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    seed ^= value.charCodeAt(index);
    seed = Math.imul(seed, 16777619);
  }
  return seed >>> 0;
};

const seededRandom = (seed) => {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let result = state;
    result = Math.imul(result ^ (result >>> 15), result | 1);
    result ^= result + Math.imul(result ^ (result >>> 7), result | 61);
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
  };
};

const shuffleArray = (items, random) => {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
};

const getCategory = (fileName) => {
  if (fileName.includes("photo-wall-final-")) {
    return "final";
  }

  if (fileName.includes("photo-wall-heliu-")) {
    return "heliu";
  }

  if (fileName.includes("photo-wall-mathis-")) {
    return "mathis";
  }

  if (fileName.includes("photo-wall-slalom-")) {
    return "slalom";
  }

  return "merci-lille";
};

const getInterleavedFiles = (files, random) => {
  const bucketsByCategory = files.reduce((buckets, fileName) => {
    const category = getCategory(fileName);
    buckets[category] ||= [];
    buckets[category].push(fileName);
    return buckets;
  }, {});

  const buckets = shuffleArray(Object.entries(bucketsByCategory), random).map(
    ([category, categoryFiles]) => ({
      category,
      files: shuffleArray(categoryFiles, random),
      cursor: 0,
      weight: categoryFiles.length,
      score: random() * files.length,
    })
  );

  const totalWeight = buckets.reduce((total, bucket) => total + bucket.weight, 0);
  const interleaved = [];

  while (interleaved.length < files.length) {
    let selectedBucket = null;

    for (const bucket of buckets) {
      if (bucket.cursor >= bucket.files.length) {
        continue;
      }

      bucket.score += bucket.weight;

      if (!selectedBucket || bucket.score > selectedBucket.score) {
        selectedBucket = bucket;
      }
    }

    if (!selectedBucket) {
      break;
    }

    selectedBucket.score -= totalWeight;
    interleaved.push(selectedBucket.files[selectedBucket.cursor]);
    selectedBucket.cursor += 1;
  }

  return interleaved;
};

const readImageFiles = async () => {
  const entries = await fs.readdir(inputDir, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile() && /\.(jpe?g|png|webp|avif)$/i.test(entry.name))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b));
};

const findSlot = (grid, columns, shape) => {
  for (let row = 0; ; row += 1) {
    for (let column = 0; column <= columns - shape.columns; column += 1) {
      let fits = true;

      for (let rowOffset = 0; rowOffset < shape.rows; rowOffset += 1) {
        for (let columnOffset = 0; columnOffset < shape.columns; columnOffset += 1) {
          const key = `${row + rowOffset}:${column + columnOffset}`;
          if (grid.has(key)) {
            fits = false;
            break;
          }
        }

        if (!fits) {
          break;
        }
      }

      if (fits) {
        for (let rowOffset = 0; rowOffset < shape.rows; rowOffset += 1) {
          for (let columnOffset = 0; columnOffset < shape.columns; columnOffset += 1) {
            grid.add(`${row + rowOffset}:${column + columnOffset}`);
          }
        }

        return { row, column };
      }
    }
  }
};

const getTilePlan = (files, variant, random) => {
  const grid = new Set();
  const cellWidth = variant.width / variant.columns;
  let maxRow = 0;

  const tiles = files.map((fileName, index) => {
    const shape = tileShapes[index % tileShapes.length];
    const slot = findSlot(grid, variant.columns, shape);
    const baseWidth = Math.round(shape.columns * cellWidth - variant.gap);
    const baseHeight = Math.round(shape.rows * variant.rowHeight - variant.gap);
    const rotation = ((index * 37) % 26) - 13;
    const scale = 0.9 + ((index * 11) % 18) / 100;
    const xJitter = ((index * 29) % 34) - 17;
    const yJitter = ((index * 43) % 30) - 15;

    maxRow = Math.max(maxRow, slot.row + shape.rows);

    return {
      fileName,
      x: Math.round(slot.column * cellWidth + xJitter),
      y: Math.round(slot.row * variant.rowHeight + yJitter),
      width: Math.max(32, Math.round(baseWidth * scale)),
      height: Math.max(32, Math.round(baseHeight * scale)),
      rotation,
    };
  });

  return {
    tiles,
    width: variant.width,
    height: Math.ceil(maxRow * variant.rowHeight + variant.rowHeight * 2),
  };
};

const toDataUri = (buffer, mimeType) => `data:${mimeType};base64,${buffer.toString("base64")}`;

const createTileImageDataUri = async (fileName, width, height) => {
  const image = await sharp(path.join(inputDir, fileName))
    .rotate()
    .resize(width, height, { fit: "cover", position: "center" })
    .jpeg({ quality: 88, mozjpeg: true })
    .toBuffer();

  return toDataUri(image, "image/jpeg");
};

const createTileMarkup = async (tile, variant, safeMargin) => {
  const border = variant.border;
  const frameWidth = tile.width;
  const frameHeight = tile.height;
  const imageWidth = Math.max(1, frameWidth - border * 2);
  const imageHeight = Math.max(1, frameHeight - border * 2);
  const imageDataUri = await createTileImageDataUri(tile.fileName, imageWidth, imageHeight);
  const x = Math.round(tile.x + safeMargin);
  const y = Math.round(tile.y + safeMargin * 0.35);
  const cx = Math.round(frameWidth / 2);
  const cy = Math.round(frameHeight / 2);

  return `<g transform="translate(${x} ${y}) rotate(${tile.rotation} ${cx} ${cy})" opacity="${variant.opacity}">
    <rect x="0" y="0" width="${frameWidth}" height="${frameHeight}" rx="3" fill="rgba(255,255,255,0.72)" filter="url(#tileShadow)"/>
    <image href="${imageDataUri}" x="${border}" y="${border}" width="${imageWidth}" height="${imageHeight}" preserveAspectRatio="none"/>
    <rect x="0.5" y="0.5" width="${frameWidth - 1}" height="${frameHeight - 1}" rx="3" fill="none" stroke="rgba(0,0,0,0.18)" stroke-width="1"/>
  </g>`;
};

const createCompositeSvg = (variant, plan, safeMargin, baseWidth, baseHeight, tileMarkup) => {
  const shadowBlur = Math.max(10, variant.border * 3.4);
  const shadowOffset = Math.max(7, variant.border * 1.8);
  const centerX = baseWidth / 2;
  const centerY = baseHeight / 2;

  return `<svg width="${baseWidth}" height="${baseHeight}" viewBox="0 0 ${baseWidth} ${baseHeight}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <filter id="tileShadow" x="-30%" y="-30%" width="160%" height="170%">
      <feDropShadow dx="0" dy="${shadowOffset}" stdDeviation="${shadowBlur}" flood-color="#000000" flood-opacity="0.58"/>
    </filter>
  </defs>
  <rect width="100%" height="100%" fill="#050506"/>
  <g transform="translate(${centerX} ${centerY}) rotate(${variant.gridRotation}) scale(${variant.scale}) translate(${-centerX} ${-centerY})">
${tileMarkup.join("\n")}
  </g>
</svg>`;
};

const buildVariant = async (variant, files) => {
  const random = seededRandom(seedFromString(`merci-lille-${variant.name}`));
  const interleavedFiles = getInterleavedFiles(files, random);
  const plan = getTilePlan(interleavedFiles, variant, random);
  const safeMargin = Math.round(variant.width * 0.1);
  const baseWidth = Math.round(plan.width + safeMargin * 2);
  const baseHeight = Math.round(plan.height + safeMargin * 0.9);
  const tileMarkup = [];

  for (let index = 0; index < plan.tiles.length; index += 1) {
    const tile = plan.tiles[index];
    tileMarkup.push(await createTileMarkup(tile, variant, safeMargin));

    if ((index + 1) % 50 === 0 || index + 1 === plan.tiles.length) {
      console.log(`${variant.name}: ${index + 1}/${plan.tiles.length}`);
    }
  }

  const rawPath = path.join(outputDir, `photo-wall-composite-${variant.name}.jpg`);
  const finalPath = path.join(outputDir, `photo-wall-composite-${variant.name}-preview.jpg`);
  const svg = createCompositeSvg(variant, plan, safeMargin, baseWidth, baseHeight, tileMarkup);

  const rendered = await sharp(Buffer.from(svg))
    .resize({
      width: variant.width,
      height: Math.round(plan.height * variant.scale),
      fit: "cover",
      position: "center",
    })
    .jpeg({ quality: variant.quality, mozjpeg: true })
    .toBuffer({ resolveWithObject: true });

  await sharp(rendered.data).toFile(rawPath);

  await sharp(rendered.data)
    .resize({ width: Math.min(1100, variant.width), fit: "inside" })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(finalPath);

  return {
    variant: variant.name,
    fileName: path.basename(rawPath),
    previewFileName: path.basename(finalPath),
    width: rendered.info.width,
    height: rendered.info.height,
    sourceImages: files.length,
  };
};

const writePreview = async (results) => {
  const cards = results
    .map(
      (result) => `<section>
  <h2>${result.variant} - ${result.width}x${result.height} - ${result.sourceImages} images</h2>
  <img src="./${result.previewFileName}" alt="${result.variant} preview" />
</section>`
    )
    .join("\n");

  await fs.writeFile(
    path.join(outputDir, "photo-wall-composites-review.html"),
    `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Photo wall composites review</title>
  <style>
    body { margin: 0; background: #050506; color: white; font-family: Arial, sans-serif; }
    section { padding: 24px; border-bottom: 1px solid rgba(255,255,255,.2); }
    h2 { margin: 0 0 16px; font-size: 18px; }
    img { display: block; max-width: 100%; height: auto; border: 1px solid rgba(255,255,255,.25); }
  </style>
</head>
<body>
${cards}
</body>
</html>
`,
    "utf8"
  );
};

const main = async () => {
  await fs.mkdir(outputDir, { recursive: true });
  const files = await readImageFiles();

  if (files.length === 0) {
    throw new Error(`No images found in ${inputDir}`);
  }

  const results = [];
  for (const variant of variants) {
    results.push(await buildVariant(variant, files));
  }

  await fs.writeFile(
    path.join(outputDir, "photo-wall-composites.json"),
    `${JSON.stringify({ generatedAt: new Date().toISOString(), results }, null, 2)}\n`,
    "utf8"
  );
  await writePreview(results);

  console.log(`output ${outputDir}`);
  console.log(`images ${files.length}`);
};

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
