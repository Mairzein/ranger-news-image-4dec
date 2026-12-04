// News Image 4 December — Entry 2 (RANGER.CO / Nisa, Divisi Growth)
// Program menyalin gambar entry (halaman depan koran 4 Dec 2026,
// gate Achif 805) ke direktori output grader.
// MAKEFUN_OUTPUT_DIR hanya untuk uji lokal di luar container;
// bila tidak di-set atau kosong, pakai /output bawaan grader.
import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

function outputDir(): string {
  const override = process.env.MAKEFUN_OUTPUT_DIR;
  const hasOverride = override !== undefined && override.length > 0;
  const chosen = hasOverride ? override : '/output';
  return chosen;
}

function assertGate(): void {
  const src = new URL('./entry.png', import.meta.url);
  const size = statSync(src).size;
  if (size > 1048576) throw new Error(`entry.png ${size} byte melebihi batas 1048576`);
  const buf = readFileSync(src);
  const w = buf.readUInt32BE(16);
  const h = buf.readUInt32BE(20);
  if (w > 1024 || h > 1024) throw new Error(`dimensi ${w}x${h} melebihi 1024x1024`);
}

function writeEntry(): void {
  const dir = outputDir();
  mkdirSync(dir, { recursive: true });
  assertGate();
  copyFileSync(
    new URL('./entry.png', import.meta.url),
    join(dir, 'entry.png'));
}

writeEntry();
