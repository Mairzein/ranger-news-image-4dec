// News Image 4 Dec — Entry 2 publisher.
// The grader runs this file with cwd "/" and the repo mounted read-only,
// so every path is resolved from this file's own location, never from cwd.
import { copyFileSync, existsSync, mkdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const sourcePath = join(here, "entry.png");

if (!existsSync(sourcePath)) {
  throw new Error(`entry.png is missing next to main.ts (looked in ${here})`);
}

let outDir = join(here, "output");
const envOutDir = process.env.MAKEFUN_OUTPUT_DIR;
if (envOutDir !== undefined && envOutDir.trim().length > 0) {
  outDir = envOutDir.trim();
}

mkdirSync(outDir, { recursive: true });

const destPath = join(outDir, "entry.png");
copyFileSync(sourcePath, destPath);

const sourceSize: number = statSync(sourcePath).size;
const destSize: number = statSync(destPath).size;
if (destSize !== sourceSize) {
  throw new Error(`copied entry.png size mismatch: source ${sourceSize} bytes, copy ${destSize} bytes`);
}

console.log(`published ${destPath} (${destSize} bytes)`);
