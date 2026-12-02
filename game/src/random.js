// Seasonfall Beds: a tiny seeded random source so screenshot poses
// and playtests replay the same garden every time.

export function makeRandom(seed) {
  let state = (seed >>> 0) || 1;
  return {
    next() {
      state = (state * 1664525 + 1013904223) >>> 0;
      return state / 4294967296;
    },
    int(maxExclusive) {
      return Math.floor(this.next() * maxExclusive);
    },
    pick(list) {
      return list[this.int(list.length)];
    },
  };
}

export function seedFromQuery() {
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('seed');
  const value = raw === null ? NaN : Number(raw);
  return Number.isFinite(value) ? value : 20261202;
}
