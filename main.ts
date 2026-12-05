// NI4 Entry 3 — publishes the newspaper front page (entry.png) to the
// platform output directory. Node 22, stdlib only.
import { copyFileSync, existsSync, mkdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const artwork = join(scriptDir, "entry.png");
if (!existsSync(artwork)) {
  throw new Error(`artwork missing: ${artwork}`);
}
const sourceSize = statSync(artwork).size;
if (sourceSize <= 0) {
  throw new Error(`artwork empty: ${artwork}`);
}
let publishDir = join(scriptDir, "output");
if (process.env.MAKEFUN_OUTPUT_DIR && process.env.MAKEFUN_OUTPUT_DIR.length > 0) {
  publishDir = process.env.MAKEFUN_OUTPUT_DIR;
}
mkdirSync(publishDir, { recursive: true });
const target = join(publishDir, "entry.png");
copyFileSync(artwork, target);
const publishedSize = statSync(target).size;
if (publishedSize !== sourceSize) {
  throw new Error(
    `published size mismatch: ${publishedSize} != ${sourceSize}`,
  );
}
console.log(`published ${target} (${publishedSize} bytes)`);
