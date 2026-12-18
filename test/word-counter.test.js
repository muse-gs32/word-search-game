const assert = require('assert');
const WC = require('../tools/word-counter.js');
let checked = 0;
// English basics.
let a = WC.analyze('Hello world. Hello there!');
assert.strictEqual(a.latinWords, 4); assert.strictEqual(a.words, 4);
assert.strictEqual(a.sentences, 2); assert.strictEqual(a.paragraphs, 1);
assert.strictEqual(a.characters, 25); assert.strictEqual(a.charactersNoSpaces, 22);
checked+=5;
// Apostrophes stay one word; numbers count as words.
assert.strictEqual(WC.analyze("don't stop 123").latinWords, 3);
// Chinese: one count per CJK char, punctuation excluded.
a = WC.analyze('你好世界。今天天气不错！');
assert.strictEqual(a.cjkCharacters, 10); assert.strictEqual(a.words, 10);
assert.strictEqual(a.sentences, 2);
checked+=3;
// Mixed text adds both.
a = WC.analyze('Hello 你好 world 世界');
assert.strictEqual(a.latinWords, 2); assert.strictEqual(a.cjkCharacters, 4);
assert.strictEqual(a.words, 6);
checked+=3;
// Paragraphs split on blank lines; empty text all zero.
assert.strictEqual(WC.analyze('One.\n\nTwo.\n\n\nThree.').paragraphs, 3);
a = WC.analyze('');
assert.deepStrictEqual([a.characters,a.words,a.sentences,a.paragraphs], [0,0,0,0]);
assert.strictEqual(WC.analyze(null).words, 0);
checked+=3;
// Reading time: 200 EN words = 1 min, 400 CJK = 1 min (estimates).
assert(Math.abs(WC.analyze(Array(200).fill('word').join(' ')).readingMinutes - 1) < 1e-9);
assert(Math.abs(WC.analyze('字'.repeat(400)).readingMinutes - 1) < 1e-9);
checked+=2;
// Keywords: stopwords/short/numbers removed, sorted by count then name.
const kw = WC.keywords('The cat and the dog. Cat cat! A big dog runs 123.', 10);
assert.deepStrictEqual(kw.map(k=>k.word), ['cat','dog','big','runs']);
assert.strictEqual(kw[0].count, 3);
assert(Math.abs(kw[0].percent - 300/7) < 1e-9);
assert.strictEqual(WC.keywords('the and of').length, 0);
checked+=4;
console.log('word-counter.test.js OK,', checked, 'groups checked');
