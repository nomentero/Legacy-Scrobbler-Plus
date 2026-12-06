import assert from 'node:assert/strict'
import test from 'node:test'
import { buildLibreFmScrobbleParams, buildLibreFmSignatureSource } from '../src/renderer/utils/librefmPayload.mjs'

test('builds the Libre.fm batch parameters from an iPod play', () => {
  const params = buildLibreFmScrobbleParams([{
    artist: 'Artist', track: 'Track', album: 'Album', length: 205000, lastPlayed: 1700000000
  }], 'session-key', 'application-key')
  assert.equal(params.method, 'track.scrobble')
  assert.equal(params['artist[0]'], 'Artist')
  assert.equal(params['track[0]'], 'Track')
  assert.equal(params['album[0]'], 'Album')
  assert.equal(params['timestamp[0]'], '1700000000')
  assert.equal(params['duration[0]'], '205')
})

test('creates a deterministic API signature source in sorted parameter order', () => {
  const source = buildLibreFmSignatureSource({
    track: 'Track', api_key: 'key', method: 'track.scrobble', format: 'json', api_sig: 'ignored'
  }, 'secret')
  assert.equal(source, 'api_keykeymethodtrack.scrobbletrackTracksecret')
})
