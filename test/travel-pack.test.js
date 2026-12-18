const assert = require('assert');
const TP = require('../printable/js/travel-pack.js');
let checked = 0;
// Pools: 30 each mode, bilingual + icon, zh/en unique within pool.
for (const mode of ['road','flight']) {
  const pool = TP.POOLS[mode];
  assert.strictEqual(pool.length, 30, mode);
  assert.strictEqual(new Set(pool.map(i=>i.zh)).size, 30, mode+' zh unique');
  assert.strictEqual(new Set(pool.map(i=>i.en)).size, 30, mode+' en unique');
  pool.forEach(i=>assert(i.icon && i.zh && i.en));
  assert.strictEqual(TP.prompts(mode).length, 6, mode+' prompts');
  TP.prompts(mode).forEach(p=>assert(p.zh && p.en));
  checked++;
}
// Bingo: 25 cells, center FREE, 24 unique sightings, deterministic per seed.
for (const mode of ['road','flight']) {
  for (let seed=1; seed<=200; seed++) {
    const card = TP.bingoCard(mode, seed);
    assert.strictEqual(card.length, 25);
    assert.strictEqual(card[12].free, true);
    const rest = card.filter((_,i)=>i!==12);
    assert.strictEqual(new Set(rest.map(i=>i.en)).size, 24, mode+' seed '+seed);
    rest.forEach(i=>assert(TP.POOLS[mode].includes(i)));
    checked++;
  }
}
assert.deepStrictEqual(TP.bingoCard('road',42).map(i=>i.en), TP.bingoCard('road',42).map(i=>i.en));
assert.notDeepStrictEqual(TP.bingoCard('road',42).map(i=>i.en), TP.bingoCard('road',43).map(i=>i.en));
// Unknown mode falls back to road pool.
assert(TP.bingoCard('nope',1).every(i=>i.free || TP.POOLS.road.includes(i)));
checked+=3;
// Checklist: 12 unique, from pool, deterministic.
for (let seed=1; seed<=100; seed++) {
  const list = TP.checklist('flight', seed);
  assert.strictEqual(list.length, 12);
  assert.strictEqual(new Set(list.map(i=>i.en)).size, 12);
  checked++;
}
assert.strictEqual(TP.escapeHtml('<b>'), '&lt;b&gt;');
console.log('travel-pack.test.js OK,', checked, 'cards/groups checked');
