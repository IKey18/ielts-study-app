// Generates PWA icons without any image library: draws a serif "I" on the
// app's ink/cream palette and encodes it as PNG by hand (zlib + CRC only).
import { deflateSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';

const INK   = [0x1A, 0x19, 0x16];
const CREAM = [0xF7, 0xF6, 0xF2];

function crc32(buf) {
  let c, crc = 0xFFFFFFFF;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xFF;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xFFFFFFFF) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}

function render(size) {
  const px = Buffer.alloc(size * size * 3);
  const c = size / 2, r = size * 0.40;
  const barW = size * 0.13, barH = size * 0.46, serifW = size * 0.30, serifH = size * 0.09;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = x + 0.5 - c, dy = y + 0.5 - c;
    let col = INK;
    if (dx * dx + dy * dy <= r * r) {
      col = CREAM;
      const inBar   = Math.abs(dx) <= barW / 2 && Math.abs(dy) <= barH / 2;
      const inSerif = Math.abs(dx) <= serifW / 2 && (Math.abs(dy) >= barH / 2 - serifH && Math.abs(dy) <= barH / 2);
      if (inBar || inSerif) col = INK;
    }
    px.set(col, (y * size + x) * 3);
  }
  // Filter byte 0 (None) at the start of every scanline
  const raw = Buffer.alloc((size * 3 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 3 + 1)] = 0;
    px.copy(raw, y * (size * 3 + 1) + 1, y * size * 3, (y + 1) * size * 3);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

for (const size of [192, 512]) {
  writeFileSync(`public/icons/icon-${size}.png`, render(size));
  console.log(`wrote public/icons/icon-${size}.png`);
}
