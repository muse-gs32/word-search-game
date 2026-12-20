const assert = require('assert');
const FC = require('../printable/js/flashcards.js');
let n = 0;
function eq(a, b, m) { assert.deepStrictEqual(a, b, m); n++; }
// parsing: separators, blank lines, front-only, trimming
eq(FC.parseCards('cat | 猫\ndog = 狗\nbird\t鸟\nfish：鱼\n\n  horse  \n'),
  [{ front: 'cat', back: '猫' }, { front: 'dog', back: '狗' },
   { front: 'bird', back: '鸟' }, { front: 'fish', back: '鱼' },
   { front: 'horse', back: '' }]);
eq(FC.parseCards(''), []);
eq(FC.parseCards('  \n\n'), []);
eq(FC.parseCards('a | b | c'), [{ front: 'a', back: 'b | c' }]);
eq(FC.parseCards('x'.repeat(80) + ' | ' + 'y'.repeat(200))[0].front.length, 60);
eq(FC.parseCards('x | ' + 'y'.repeat(200))[0].back.length, 120);
eq(FC.parseCards(Array(200).fill('a | b').join('\n')).length, FC.MAX_CARDS);
// preset decks: unique fronts, non-empty backs, round-trip through parser
for (const [name, deck] of Object.entries(FC.DECKS)) {
  assert(deck.length >= 12, name); n++;
  eq(new Set(deck.map(p => p[0])).size, deck.length, name + ' unique');
  deck.forEach(p => { assert(p[0] && p[1], name); n++; });
  eq(FC.parseCards(FC.deckText(name)).length, deck.length, name + ' roundtrip');
}
eq(FC.deckText('bogus'), '');
// shuffle keeps the same cards
const cards = FC.parseCards(FC.deckText('animals'));
const sh = FC.shuffle(cards, () => 0.42);
eq(sh.map(c => c.front).sort(), cards.map(c => c.front).sort());
eq(cards[0].front, 'cat'); // original untouched
// sheets: chunking + fallback per-page
eq(FC.sheets(cards, 8).map(s => s.length), [8, 8]);
eq(FC.sheets(cards.slice(0, 13), 6).map(s => s.length), [6, 6, 1]);
eq(FC.sheets(cards.slice(0, 9), 99).map(s => s.length), [8, 1]);
eq(FC.sheets([], 8), []);
// mirror backs: row-wise reversal, short row padded with null on the left
const s8 = cards.slice(0, 8);
eq(FC.mirrorBacks(s8).map(c => c.front),
  ['dog', 'cat', 'fish', 'bird', 'cow', 'horse', 'sheep', 'pig']);
eq(FC.mirrorBacks(cards.slice(0, 5)).map(c => c && c.front),
  ['dog', 'cat', 'fish', 'bird', null, 'horse']);
// every back sits behind its front under long-edge flip (col 0<->1)
for (const per of [4, 6, 8, 12]) {
  for (const sheet of FC.sheets(cards, per)) {
    const backs = FC.mirrorBacks(sheet);
    sheet.forEach((c, i) => {
      const behind = backs[i % 2 === 0 ? i + 1 : i - 1];
      assert(behind === c, per + ' ' + i); n++;
    });
  }
}
// size classes shrink with length; escaping
eq(FC.sizeClass('cat'), 'fc-xl');
eq(FC.sizeClass('Christmas tree'), 'fc-lg');
eq(FC.sizeClass('a'.repeat(20)), 'fc-md');
eq(FC.sizeClass('a'.repeat(40)), 'fc-sm');
eq(FC.escapeHtml('<b>"x"</b>'), '&lt;b&gt;&quot;x&quot;&lt;/b&gt;');
console.log('flashcards.test.js: ' + n + ' checks passed');
