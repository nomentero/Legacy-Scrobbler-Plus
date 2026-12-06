export function buildLibreFmScrobbleParams (tracks, sessionKey, apiKey) {
  const params = {
    api_key: apiKey,
    method: 'track.scrobble',
    sk: sessionKey
  }
  tracks.forEach((track, index) => {
    params[`artist[${index}]`] = track.artist
    params[`track[${index}]`] = track.track
    params[`timestamp[${index}]`] = String(Math.max(1, Math.floor(track.lastPlayed || Date.now() / 1000)))
    if (track.album) params[`album[${index}]`] = track.album
    if (Number.isFinite(track.length) && track.length > 0) {
      params[`duration[${index}]`] = String(Math.floor(track.length / 1000))
    }
  })
  return params
}

export function buildLibreFmSignatureSource (params, apiSecret) {
  return Object.keys(params)
    .filter(key => key !== 'format' && key !== 'callback' && key !== 'api_sig')
    .sort()
    .map(key => `${key}${params[key]}`)
    .join('') + apiSecret
}
