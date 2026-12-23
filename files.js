// Files the download pages serve, for one seed. sw.js serves them; checkers/common.py builds the same bytes.
function seeded(seed, salt) {
  let s = (seed * 31 + salt) % 2147483647 || 1;
  const r = n => (s = (s * 48271) % 2147483647) % n;
  for (let i = 0; i < 5; i++) r(2);
  return r;
}
const ascii = text => Array.from(text, c => c.charCodeAt(0));

function certificatePdf(seed) {
  const r = seeded(seed, 13);
  const lines = Array.from({length: 150 + r(100)}, (_, i) => `% entry ${i + 1}: ${r(1000000)}\n`).join("");
  return Uint8Array.from([...ascii("%PDF-1.4\n%"), 0xe2, 0xe3, 0xcf, 0xd3, ...ascii("\n" + lines + "%%EOF\n")]);
}

function recordsCsv(seed) {
  const r = seeded(seed, 17);
  const rows = Array.from({length: 200 + r(100)}, (_, i) => `REC-${20000 + i},${r(9)},${r(100000)}`);
  return Uint8Array.from(ascii("id,site,value\n" + rows.join("\n") + "\n"));
}

function crc32(bytes) {
  let c = 0xffffffff;
  for (const b of bytes) {
    c ^= b;
    for (let i = 0; i < 8; i++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return (c ^ 0xffffffff) >>> 0;
}

// A zip holding records.csv, stored without compression.
function recordsZip(seed) {
  const data = recordsCsv(seed), name = ascii("records.csv"), crc = crc32(data);
  const u16 = n => [n & 255, (n >>> 8) & 255];
  const u32 = n => [...u16(n & 0xffff), ...u16(n >>> 16)];
  const common = [...u16(20), ...u16(0), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(data.length),
    ...u32(data.length), ...u16(name.length), ...u16(0)];
  const local = [...u32(0x04034b50), ...common, ...name, ...data];
  const central = [...u32(0x02014b50), ...u16(20), ...common, ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(0), ...name];
  const end = [...u32(0x06054b50), ...u16(0), ...u16(0), ...u16(1), ...u16(1), ...u32(central.length), ...u32(local.length), ...u16(0)];
  return Uint8Array.from([...local, ...central, ...end]);
}

// path ending -> [bytes for a seed, content type, file name]
const DOWNLOADS = {
  "/export/certificate.pdf": [certificatePdf, "application/pdf", "certificate.pdf"],
  "/export/records.zip": [recordsZip, "application/zip", "records.zip"],
};
