const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const source = fs.readFileSync('extension/content.js', 'utf8');

async function load(saved = true, fail = false) {
  const state = { hidden: false, path: '/feed/foryou/' };
  const context = {
    location: { get pathname() { return state.path; } },
    document: { querySelectorAll: () => [], documentElement: { toggleAttribute: (_, value) => { state.hidden = value; } } },
    window: { addEventListener: (_, callback) => { state.back = callback; } },
    MutationObserver: class { constructor(callback) { state.navigate = callback; } observe() {} },
    chrome: { storage: {
      local: { get: async () => { if (fail) throw Error('Unavailable'); return { enabled: saved }; } },
      onChanged: { addListener: (callback) => { state.change = callback; } }
    } }
  };
  vm.runInNewContext(source, context);
  await new Promise(setImmediate);
  return state;
}

test('all feed routes hide; details, profiles, jobs and messaging stay accessible during navigation', async () => {
  const state = await load();
  for (const path of ['/feed', '/feed/', '/feed/foryou/', '/feed/following/', '/feed/network/']) {
    state.path = path; state.navigate(); assert.equal(state.hidden, true, path);
  }
  for (const path of ['/feed/update/urn:li:activity:123/', '/in/someone/', '/jobs/', '/messaging/', '/mynetwork/']) {
    state.path = path; state.navigate(); assert.equal(state.hidden, false, path);
  }
  state.path = '/feed/'; state.back(); assert.equal(state.hidden, true);
});

test('saved off state, immediate storage updates, reset and unrelated storage events', async () => {
  const state = await load(false);
  assert.equal(state.hidden, false);
  state.change({ enabled: { newValue: true } }, 'local'); assert.equal(state.hidden, true);
  state.change({ enabled: { newValue: false } }, 'sync'); assert.equal(state.hidden, true);
  state.change({ other: { newValue: false } }, 'local'); assert.equal(state.hidden, true);
  state.change({ enabled: { newValue: false } }, 'local'); assert.equal(state.hidden, false);
  state.change({ enabled: {} }, 'local'); assert.equal(state.hidden, true);
});

test('first use defaults on; storage failure leaves content accessible', async () => {
  assert.equal((await load(undefined)).hidden, true);
  assert.equal((await load(true, true)).hidden, false);
});
