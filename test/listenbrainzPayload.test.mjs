import assert from 'node:assert/strict'
import test from 'node:test'
import { buildListenBrainzListens } from '../src/renderer/utils/listenbrainzPayload.mjs'
import { isListenBrainzAccepted } from '../src/renderer/utils/listenbrainz.js'

test('maps an iPod play to ListenBrainz import metadata', () => {
  const listens = buildListenBrainzListens([
    {
      track: 'Track name',
      artist: 'Artist name',
      album: 'Album name',
      length: 213000,
      lastPlayed: 1700000000
    }
  ])
  assert.deepEqual(listens, [{
    listened_at: 1700000000,
    track_metadata: {
      artist_name: 'Artist name',
      track_name: 'Track name',
      release_name: 'Album name',
      additional_info: { duration_ms: 213000 }
    }
  }])
})

test('skips entries without artist or title and handles missing optional metadata', () => {
  const listens = buildListenBrainzListens([
    { track: 'No artist' },
    { artist: 'No title' },
    {
      track: 'Valid',
      artist: 'Artist',
      lastPlayed: 1700000001
    }
  ])
  assert.equal(listens.length, 1)
  assert.deepEqual(listens[0].track_metadata, {
    artist_name: 'Artist',
    track_name: 'Valid'
  })
  assert.equal(listens[0].listened_at, 1700000001)
})

test('requires ListenBrainz to explicitly confirm an accepted import', () => {
  assert.equal(isListenBrainzAccepted({ status: 'ok' }), true)
  assert.equal(isListenBrainzAccepted({ status: 'error' }), false)
  assert.equal(isListenBrainzAccepted({}), false)
  assert.equal(isListenBrainzAccepted(null), false)
})
