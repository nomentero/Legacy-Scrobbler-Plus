import test from 'node:test'
import assert from 'node:assert/strict'
import { resolveEnabledServices, getProviderTracksLedger, mergeProviderTracksLedger } from '../src/renderer/utils/serviceConfig.mjs'

test('new installations default to ListenBrainz', () => {
  assert.deepEqual(resolveEnabledServices({}), ['listenbrainz'])
})

test('legacy settings preserve the previously selected service', () => {
  assert.deepEqual(resolveEnabledServices({ activeService: 'librefm' }), ['librefm'])
  assert.deepEqual(resolveEnabledServices({ lastFm: { sessionKey: 'legacy-session' } }), ['lastfm'])
})

test('explicit multi-service selection is deduplicated and validated', () => {
  assert.deepEqual(resolveEnabledServices({ enabledServices: ['listenbrainz', 'lastfm', 'listenbrainz', 'unknown'] }), ['listenbrainz', 'lastfm'])
})

test('provider ledgers remain isolated and preserve the legacy Last.fm ledger', () => {
  const original = { tracks: { old: { count: 2 } }, providers: { listenbrainz: { tracks: { lb: { count: 1 } } } } }
  const updated = mergeProviderTracksLedger(original, 'lastfm', { new: { count: 3 } }, 123)
  assert.deepEqual(getProviderTracksLedger(updated, 'lastfm'), { old: { count: 2 }, new: { count: 3 } })
  assert.deepEqual(getProviderTracksLedger(updated, 'listenbrainz'), { lb: { count: 1 } })
  assert.deepEqual(updated.tracks, updated.providers.lastfm.tracks)
})
