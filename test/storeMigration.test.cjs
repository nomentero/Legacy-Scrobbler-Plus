const test = require('node:test')
const assert = require('node:assert/strict')
const { resolveEnabledServices } = require('../src/serviceConfig.cjs')

test('store migration keeps an existing single-service preference', () => {
  assert.deepEqual(resolveEnabledServices({ activeService: 'listenbrainz' }), ['listenbrainz'])
  assert.deepEqual(resolveEnabledServices({ activeService: 'lastfm' }), ['lastfm'])
})

test('store migration uses ListenBrainz as the new-install default', () => {
  assert.deepEqual(resolveEnabledServices({}), ['listenbrainz'])
})

test('config arrays replace prior values instead of becoming numeric-key objects', () => {
  const { mergeConfigValue } = require('../src/serviceConfig.cjs')
  assert.deepEqual(mergeConfigValue(['lastfm'], ['listenbrainz', 'librefm']), ['listenbrainz', 'librefm'])
  assert.deepEqual(mergeConfigValue({ existing: true }, { added: true }), { existing: true, added: true })
})
