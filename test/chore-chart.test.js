const assert = require('assert');
const CC = require('../printable/js/chore-chart.js');
let checked = 0;
// Presets: 3 age bands x 8 chores, bilingual, ids/zh unique per band.
assert.deepStrictEqual(Object.keys(CC.PRESETS).sort(), ['3-5','6-8','9+']);
for (const [age,list] of Object.entries(CC.PRESETS)) {
  assert.strictEqual(list.length, 8, age);
  assert.strictEqual(new Set(list.map(c=>c.id)).size, 8, age+' ids');
  assert.strictEqual(new Set(list.map(c=>c.zh)).size, 8, age+' zh');
  list.forEach(c=>assert(c.icon && c.zh && c.en));
  checked++;
}
assert.strictEqual(CC.presetFor('nope'), CC.PRESETS['6-8']);
// buildChart: null = all preset; selection order kept, dup/unknown dropped.
assert.strictEqual(CC.buildChart('3-5', null, []).length, 8);
assert.deepStrictEqual(CC.buildChart('6-8',['b-bed','bogus','b-bed','b-pet'],[]).map(c=>c.id), ['b-bed','b-pet']);
assert.strictEqual(CC.buildChart('6-8', [], []).length, 0);
// Custom chores: empty rejected, default icon, disabled dropped on null, cap 10.
assert.strictEqual(CC.makeCustomChore('  '), null);
const c1 = CC.makeCustomChore('浇花', '', 'c-flower');
assert.strictEqual(c1.icon, '⭐');
assert(CC.buildChart('3-5', null, [Object.assign({},c1,{enabled:true})]).some(c=>c.id==='c-flower'));
assert(!CC.buildChart('3-5', null, [Object.assign({},c1,{enabled:false})]).some(c=>c.id==='c-flower'));
const many = Array.from({length:6},(_,i)=>CC.makeCustomChore('任务'+i,'⭐','c-'+i));
assert.strictEqual(CC.buildChart('9+', null, many).length, CC.MAX_CHORES);
checked+=8;
// Copies: mutating result must not touch presets.
const picked = CC.buildChart('6-8', ['b-bed'], []);
picked[0].zh = '改掉';
assert.strictEqual(CC.PRESETS['6-8'][0].zh, '整理床铺');
// Week grid: rows = chores, 7 cells Mon..Sun; maxStars = chores*7.
const grid = CC.weekGrid(CC.buildChart('6-8', null, []));
assert.strictEqual(grid.length, 8);
grid.forEach(r=>assert.deepStrictEqual(r.cells, ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']));
assert.strictEqual(CC.maxStars(grid.map(r=>r.chore)), 56);
assert.strictEqual(CC.DAYS.length, 7);
checked+=5;
assert.strictEqual(CC.escapeHtml('<x>'), '&lt;x&gt;');
console.log('chore-chart.test.js OK,', checked, 'groups checked');
