import sharp from "sharp";
import { mkdir } from "fs/promises";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const iconsDir = join(root, "public", "icons");

await mkdir(iconsDir, { recursive: true });

const sizes = [
  { input: join(root, "public", "icon.svg"), output: "icon-192.png", size: 192 },
  { input: join(root, "public", "icon.svg"), output: "icon-512.png", size: 512 },
  {
    input: join(root, "public", "icon-maskable.svg"),
    output: "icon-512-maskable.png",
    size: 512,
  },
  { input: join(root, "public", "icon.svg"), output: "apple-touch-icon.png", size: 180 },
];

for (const { input, output, size } of sizes) {
  await sharp(input).resize(size, size).png().toFile(join(iconsDir, output));
  console.log(`Generated ${output}`);
}
