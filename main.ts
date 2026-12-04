// RANGER.CO — News Image 4 Dec, Entry 2 entrypoint.
// Behaviour: place the bundled entry.png into the grader output folder.
import fs from 'node:fs';
import path from 'node:path';

const FALLBACK_DIR = '/output';
const MAX_BYTES = 1048576;
const MAX_SIDE = 1024;

function targetDir() {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (typeof fromEnv === 'string' && fromEnv.trim().length > 0) {
    return fromEnv;
  }
  return FALLBACK_DIR;
}

function checkImage(pngPath) {
  const info = fs.statSync(pngPath);
  if (info.size > MAX_BYTES) {
    throw new Error('entry image exceeds the size limit');
  }
  const head = fs.readFileSync(pngPath).subarray(0, 24);
  const width = head.readUInt32BE(16);
  const height = head.readUInt32BE(20);
  if (width > MAX_SIDE || height > MAX_SIDE) {
    throw new Error('entry image exceeds the dimension limit');
  }
}

function placeEntry() {
  const here = new URL('.', import.meta.url);
  const pngPath = new URL('entry.png', here);
  checkImage(pngPath);
  const dest = targetDir();
  fs.mkdirSync(dest, { recursive: true });
  const destFile = path.join(dest, 'entry.png');
  fs.copyFileSync(pngPath, destFile);
}

placeEntry();
