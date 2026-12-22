// The statement file for one seed. sw.js serves it; checkers/common.py builds the same bytes.
function ledgerCsv(seed) {
  let s = (seed * 31 + 11) % 2147483647 || 1;
  const r = n => (s = (s * 48271) % 2147483647) % n;
  for (let i = 0; i < 5; i++) r(2);
  const two = n => String(n).padStart(2, "0");
  const rows = Array.from({length: 200 + r(100)}, (_, i) =>
    `TX-${10000 + i},2026-${two(1 + r(12))}-${two(1 + r(28))},${r(100000)}`);
  return "id,date,amount_cents\n" + rows.join("\n") + "\n";
}
