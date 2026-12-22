// Seeded data for the test pages. checkers/common.py has the same functions in Python.
const SEED = Number(new URLSearchParams(location.search).get("seed") || 1);
const ID = new URLSearchParams(location.search).get("id");
function rng(salt) {
  let s = (SEED * 31 + salt) % 2147483647 || 1;
  const r = n => (s = (s * 48271) % 2147483647) % n;
  for (let i = 0; i < 5; i++) r(2);
  return r;
}
function fnv(text) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h.toString(16).padStart(8, "0");
}
