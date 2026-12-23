const { test } = require('node:test');
const assert = require('node:assert/strict');
const { pure, settings } = require('./helpers.cjs');
const ns = pure();
test('default substring and optional whole-word satisfy every acceptance example', () => {
  const examples = [
    ['john', 'John is here', true, true], ['john', 'mike and john', true, true],
    ['john', 'johnson', true, false], ['john', 'hello', false, false],
    ['iris', 'İris blooms', true, true], ['kıck', 'KICK', true, true],
    ['bad word', 'That bad word was used', true, true]
  ];
  for (const [term, body, substring, whole] of examples) {
    assert.equal(ns.compileMatcher(settings([term]))(body), substring, body);
    assert.equal(ns.compileMatcher(settings([term], { mode: 'whole-word' }))(body), whole, body);
  }
});
test('terms trim, deduplicate canonically and ignore invalid entries without interpreting HTML', () => {
  assert.deepEqual(Array.from(ns.sanitizeTerms([' ', null, 3, ' İris ', 'iris', 'İri\u0073', 'KICK', 'kıck', 'cafe\u0301', 'café'])), ['İris', 'KICK', 'café']);
  assert.equal(ns.compileMatcher(settings([]))('anything'), false);
  assert.equal(ns.compileMatcher(settings(['john'], { enabled: false }))('john'), false);
  assert.equal(ns.compileMatcher(settings(['x', 'y']))('y'), true);
  assert.equal(ns.compileMatcher(settings(['<img src=x onerror=alert(1)>']))('<img src=x onerror=alert(1)>'), true);
});
test('Turkish folding is deliberate, accents preserved and NFC combining forms equal', () => {
  for (const [term, body, expected] of [
    ['iris', 'İRİS', true], ['kıck', 'KICK', true], ['I', 'i', false], ['I', 'ı', true],
    ['KICK', 'kick', false], ['café', 'cafe\u0301', true], ['cafe', 'café', false],
    ['🙂', 'hello 🙂', true], ['İ', 'i', true]
  ]) assert.equal(ns.compileMatcher(settings([term]))(body), expected, `${term}/${body}`);
});
test('Unicode phrase boundaries keep suffixes and identifiers visible but allow punctuation and emoji', () => {
  const match = ns.compileMatcher(settings(['kıck', 'bad word', 'john'], { mode: 'whole-word' }));
  for (const body of ['“KICK!”', '🙂john🙂', 'https://example.invalid/john?x=1', '(bad word)', "john's", 'johnson john']) assert.equal(match(body), true, body);
  for (const body of ['kıcks', '_john', 'john2', '𐐀john', 'john𐐀', 'john\u0301', 'bad words']) assert.equal(match(body), false, body);
});
test('long text, literal regex-looking rules and many terms remain predictable', () => {
  const terms = Array.from({ length: 500 }, (_, i) => `rule-${i}`);
  const match = ns.compileMatcher(settings([...terms, '[a-z]+', '終わり']));
  assert.equal(match('x'.repeat(100000) + '終わり'), true);
  assert.equal(ns.compileMatcher(settings(['[a-z]+']))('hello'), false);
});
