const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const source = fs.readFileSync('extension/popup.js', 'utf8');

async function open(storage) {
  const elements = { '#enabled': { disabled: true }, '#status': {}, '#error': { hidden: true } };
  elements['#enabled'].addEventListener = (_, callback) => { elements.change = callback; };
  vm.runInNewContext(source, {
    document: { querySelector: (selector) => elements[selector] },
    chrome: { storage: { local: storage } }
  });
  await new Promise(setImmediate);
  return elements;
}

test('popup toggles saved state and reopening remembers it', async () => {
  let saved = true;
  const storage = { get: async () => ({ enabled: saved }), set: async ({ enabled }) => { saved = enabled; } };
  const popup = await open(storage);
  assert.equal(popup['#enabled'].checked, true);
  assert.equal(popup['#enabled'].disabled, false);
  popup['#enabled'].checked = false;
  await popup.change();
  assert.equal(saved, false);
  assert.equal(popup['#status'].textContent, 'Off · Feed visible');
  assert.equal((await open(storage))['#enabled'].checked, false);
});

test('failed save restores previous switch state and shows an error', async () => {
  const popup = await open({ get: async () => ({ enabled: true }), set: async () => { throw Error('Full'); } });
  popup['#enabled'].checked = false;
  await popup.change();
  assert.equal(popup['#enabled'].checked, true);
  assert.equal(popup['#enabled'].disabled, false);
  assert.equal(popup['#error'].hidden, false);
});
