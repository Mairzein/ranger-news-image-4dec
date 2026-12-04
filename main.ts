// News Image 4 December — Entry 2 (RANGER.CO / Nisa, Divisi Growth)
// Program entry: menyalin entry.png di sebelah file ini ke direktori
// output grader sebagai entry.png. Di luar container grader, direktori
// output bisa diganti lewat env MAKEFUN_OUTPUT_DIR (bila di-set dan
// non-kosong); selain itu dipakai /output bawaan grader.
// Gambar entry.png TIDAK digambar ulang oleh program ini — byte-nya
// disalin persis (sha256 5180b3cf...f9d, gambar gate Achif 805).

import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Direktori output grader.
 * MAKEFUN_OUTPUT_DIR hanya dipakai untuk uji lokal di luar container;
 * kalau env itu tidak di-set (atau kosong), pakai /output bawaan grader.
 */
function outputDir(): string {
  const override = process.env.MAKEFUN_OUTPUT_DIR;
  const hasOverride = override !== undefined && override.length > 0;
  const chosen = hasOverride ? override : '/output';
  return chosen;
}

/**
 * Lempar Error bila entry.png melanggar batas gate make.fun:
 * ukuran file > 1.048.576 byte (1 MiB, dicek via statSync), atau
 * lebar/tinggi PNG dari header IHDR > 1024x1024 px. File bukan PNG
 * juga ditolak, karena dimensinya tidak bisa dibuktikan dari IHDR.
 */
function assertGate(): void {
  const entryUrl = new URL('./entry.png', import.meta.url);
  const size = statSync(entryUrl).size;
  if (size > 1048576) {
    throw new Error(`gate: entry.png is ${size} bytes (max 1048576)`);
  }
  const data = readFileSync(entryUrl);
  const pngSignature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  const isPng =
    data.length >= 24 &&
    pngSignature.every((v, i) => data[i] === v) &&
    data.toString('ascii', 12, 16) === 'IHDR';
  if (!isPng) {
    throw new Error('gate: entry.png is not a PNG with an IHDR header');
  }
  const width = data.readUInt32BE(16);
  const height = data.readUInt32BE(20);
  if (width > 1024 || height > 1024) {
    throw new Error(`gate: entry.png is ${width}x${height} pixels (max 1024x1024)`);
  }
}

/** Salin gambar entry ke direktori output sebagai entry.png. */
function writeEntry(): void {
  const dir = outputDir();
  mkdirSync(dir, { recursive: true });
  assertGate();
  copyFileSync(new URL('./entry.png', import.meta.url), join(dir, 'entry.png'));
}

writeEntry();
