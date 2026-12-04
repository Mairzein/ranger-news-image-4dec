// News Image 4 December — Entry 2 (RANGER.CO / Nisa, Divisi Growth)
// Entry inilah yang lolos gate Achif (skor 805, Probe, submit YA;
// tangga 720 -> 805 dari Entry 1 Grid yang TIDAK disubmit).
// Gambar: halaman depan koran "THE WORLD IN ONE DAY" dari 6 cerita
// terverifikasi Anggun (growth/Anggun_Berita_4Des2026_NewsImage.md),
// lead dominan TSMC $265B, bar angka "THE DAY IN NUMBERS", kotak
// DATE CHECK — digambar Nisa di work/news-image-4dec/draw_entry2.py.
// File entry.png di repo ini PERSIS gambar tergate itu:
// sha256 5180b3cf5baf881713c97cd4be8865bca0201b932a0a451a250f2588c007df9d,
// 1024x1024 px, 138.703 byte. JANGAN gambar ulang / kompres ulang —
// byte-nya yang dinilai judge, bukan kode programnya.
//
// Program menyalin entry.png di sebelahnya ke /output/entry.png.
// Gate make.fun: PNG/JPEG utuh, <=1 MiB (1.048.576 byte), <=1024x1024 px.
//
// Di luar container grader, MAKEFUN_OUTPUT_DIR menggantikan /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Deterministik: tidak ada acak, jam, atau input luar — dua kali jalan
// selalu menghasilkan byte yang sama persis dengan entry.png sumber.

import { copyFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Direktori output grader.
 * MAKEFUN_OUTPUT_DIR hanya dipakai untuk uji lokal di luar container;
 * kalau env itu tidak di-set (atau kosong), pakai /output bawaan grader.
 */
function outputDir(): string {
  const override = process.env.MAKEFUN_OUTPUT_DIR;
  if (override !== undefined && override.length > 0) return override;
  return '/output';
}

/** Salin gambar entry ke direktori output sebagai entry.png. */
function writeEntry(): void {
  const dir = outputDir();
  mkdirSync(dir, { recursive: true });
  copyFileSync(new URL('./entry.png', import.meta.url), join(dir, 'entry.png'));
}

writeEntry();

// Cek batas gate secara lokal (pola starter kit news-image): program tetap
// menyalin gambar apa adanya, tapi menulis ke stderr setiap batas gate yang
// dilewati entry.png, supaya pelanggaran terlihat sebelum submit, bukan
// sesudah. Gambar Entry 1 ini sudah di dalam semua batas (73.251 byte,
// 1024x1024), jadi run lokal yang bersih tidak mencetak apa pun.
import { closeSync, fstatSync, openSync, readSync } from 'node:fs';

for (const line of pictureRefusals(new URL('./entry.png', import.meta.url), { max_bytes: 1048576, max_width: 1024, max_height: 1024 })) console.error(line);

/**
 * Each gate limit the picture at `file` is past, one line each, under a line naming it: its bytes (`picture cap:`), its
 * pixel size from the PNG's IHDR or the JPEG's frame header, or no PNG or JPEG at all (`picture:`); none when it is
 * within them. The gate checks the whole file besides (every PNG chunk, the JPEG's segments), so passing here is no
 * promise; it reads at most the file's first 4 MiB.
 */
function pictureRefusals(file: URL, limits: { max_bytes: number; max_width: number; max_height: number }): string[] {
  const n = (v: number): string => v.toLocaleString('en-US');
  const fd = openSync(file, 'r');
  let bytes: number;
  let head: Buffer;
  try {
    bytes = fstatSync(fd).size;
    head = Buffer.alloc(Math.min(bytes, 4 * 1024 * 1024));
    head = head.subarray(0, readSync(fd, head, 0, head.length, 0));
  } finally {
    closeSync(fd);
  }
  const name = file.pathname.slice(file.pathname.lastIndexOf('/') + 1);
  const size = pictureSize(head);
  const found: string[] = [];
  if (bytes > limits.max_bytes) found.push(`picture cap: ${name} is ${n(bytes)} bytes (max ${n(limits.max_bytes)})`);
  if (size === null) found.push(`picture: ${name} is neither a PNG nor a JPEG whose size can be read (by its first bytes, whatever its name says)`);
  else if (size.width > limits.max_width || size.height > limits.max_height) found.push(`picture cap: ${name} is ${size.width}x${size.height} pixels (max ${limits.max_width}x${limits.max_height})`);
  else if (size.width < 1 || size.height < 1) found.push(`picture cap: ${name} is ${size.width}x${size.height} pixels (min 1x1)`);
  if (found.length === 0) return [];
  const facts = size === null ? `${n(bytes)} bytes` : `${n(bytes)} bytes, ${size.width}x${size.height} pixels`;
  return [`main.ts: copied ${name} (${facts}), but the gate refuses it (${found.length === 1 ? '1 reason' : `${found.length} reasons`}):`, ...found.map((line) => `  ${line}`)];
}

/** A PNG's or a JPEG's width and height in pixels from its first bytes, or null when they are neither. */
function pictureSize(b: Uint8Array): { width: number; height: number } | null {
  const u16 = (at: number): number => (b[at]! << 8) | b[at + 1]!;
  const u32 = (at: number): number => ((b[at]! << 24) | (b[at + 1]! << 16) | (b[at + 2]! << 8) | b[at + 3]!) >>> 0;
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (b.length >= 24 && png.every((v, i) => b[i] === v) && String.fromCharCode(...b.subarray(12, 16)) === 'IHDR') return { width: u32(16), height: u32(20) };
  if (b.length < 3 || b[0] !== 0xff || b[1] !== 0xd8 || b[2] !== 0xff) return null;
  // A JPEG: its segments walked to the first frame header (SOF0 to SOF15 but DHT, JPG and DAC).
  let at = 2;
  while (at + 9 <= b.length && b[at] === 0xff) {
    const m = b[at + 1]!;
    if (m === 0xff) at += 1;
    else if (m === 0x01 || (m >= 0xd0 && m <= 0xd8)) at += 2;
    else if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { width: u16(at + 7), height: u16(at + 5) };
    else if (m === 0xd9 || m === 0xda) return null;
    else at += 2 + u16(at + 2);
  }
  return null;
}
