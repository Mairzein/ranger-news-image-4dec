import { copyFileSync, mkdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "entry.png");

let outDir;
if (process.env.MAKEFUN_OUTPUT_DIR) {
  outDir = process.env.MAKEFUN_OUTPUT_DIR;
} else {
  outDir = join(here, "output");
}
mkdirSync(outDir, { recursive: true });

const dest = join(outDir, "entry.png");
copyFileSync(source, dest);

const srcSize = statSync(source).size;
const dstSize = statSync(dest).size;
if (dstSize !== srcSize) {
  throw new Error(`size mismatch: source ${srcSize} bytes, dest ${dstSize} bytes`);
}

console.log(`published ${dest} (${dstSize} bytes)`);
