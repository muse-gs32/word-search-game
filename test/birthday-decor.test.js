const assert = require('assert');
const BD = require('../printable/js/birthday-decor.js');
let checked = 0;
// Themes: 4, each bilingual + 6 colors + 6 icons, icons unique per theme.
assert.deepStrictEqual(Object.keys(BD.THEMES).sort(), ['jungle','ocean','pastel','rainbow']);
for (const [k,t] of Object.entries(BD.THEMES)) {
  assert(t.zh && t.en && t.colors.length===6 && t.icons.length===6, k);
  assert.strictEqual(new Set(t.icons).size, 6, k+' icons unique');
  t.colors.forEach(c=>assert(/^#[0-9a-f]{6}$/i.test(c), k+' color '+c));
  checked++;
}
// Ordinals incl. teen exceptions.
const ord = {1:'1st',2:'2nd',3:'3rd',4:'4th',11:'11th',12:'12th',13:'13th',21:'21st',22:'22nd',23:'23rd',99:'99th'};
for (const [n,s] of Object.entries(ord)) { assert.strictEqual(BD.ordinal(+n), s); checked++; }
// Age cleaning.
assert.strictEqual(BD.cleanAge('7'),7); assert.strictEqual(BD.cleanAge(0),null);
assert.strictEqual(BD.cleanAge(100),null); assert.strictEqual(BD.cleanAge('x'),null);
assert.strictEqual(BD.cleanAge(''),null); checked+=5;
// Banner flags: spaces are spacers, colors cycle, CJK one flag per char, empty -> star.
let f = BD.bannerFlags('HAPPY BIRTHDAY', BD.THEMES.rainbow.colors);
assert.strictEqual(f.length, 14); assert.strictEqual(f[5].spacer, true); assert.strictEqual(f[5].ch,'');
assert.strictEqual(f[0].ch,'H'); assert.strictEqual(f[6].color, BD.THEMES.rainbow.colors[0]);
f = BD.bannerFlags('小明', null); assert.deepStrictEqual(f.map(x=>x.ch), ['小','明']);
f = BD.bannerFlags('   ', null); assert.deepStrictEqual(f.map(x=>x.ch), ['★']);
checked+=6;
// Banner lines + age line bilingual, empty name fallbacks.
assert.deepStrictEqual(BD.bannerLines('Emma','en'), ['HAPPY BIRTHDAY','EMMA']);
assert.deepStrictEqual(BD.bannerLines('小明','zh'), ['生日快乐','小明']);
assert.deepStrictEqual(BD.bannerLines('','zh'), ['生日快乐','小寿星']);
assert.strictEqual(BD.ageLine('Emma',7,'en'), 'Emma is turning 7!');
assert.strictEqual(BD.ageLine('小明',7,'zh'), '小明 7 岁啦！');
assert.strictEqual(BD.ageLine('Emma','','en'), '');
checked+=6;
// Toppers: 12, every 3rd is age/star, icons cycle.
let top = BD.toppers('ocean', 5);
assert.strictEqual(top.length,12);
assert.deepStrictEqual(top.filter(t=>t.isAge).map(t=>t.label), ['5','5','5','5']);
assert.strictEqual(BD.toppers('nope', null)[2].label, '★');
checked+=3;
// Thank tags: 8, bilingual sub with/without name.
assert.strictEqual(BD.thankTags('Emma','rainbow','en').length, 8);
assert.strictEqual(BD.thankTags('Emma','rainbow','en')[0].sub, "— Emma's birthday party");
assert.strictEqual(BD.thankTags('','rainbow','zh')[0].title, '谢谢你来！');
checked+=3;
// XSS escape.
assert.strictEqual(BD.escapeHtml('<img onerror="x">'), '&lt;img onerror=&quot;x&quot;&gt;');
checked++;
console.log('birthday-decor.test.js OK,', checked, 'groups checked');
