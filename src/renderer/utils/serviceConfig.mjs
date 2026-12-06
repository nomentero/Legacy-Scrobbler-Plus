const VALID_SERVICES = ['listenbrainz', 'lastfm', 'librefm']

export function resolveEnabledServices (config = {}) {
  const configured = Array.isArray(config.enabledServices)
    ? config.enabledServices
    : [config.activeService || (config.lastFm?.sessionKey ? 'lastfm' : 'listenbrainz')]
  return [...new Set(configured.filter(service => VALID_SERVICES.includes(service)))]
}

export function getProviderTracksLedger (deviceLedger = {}, provider = 'lastfm') {
  if (deviceLedger.providers?.[provider]?.tracks) return deviceLedger.providers[provider].tracks
  return provider === 'lastfm' ? (deviceLedger.tracks || {}) : {}
}

export function mergeProviderTracksLedger (deviceLedger = {}, provider = 'lastfm', updates = {}, updatedAt = Math.floor(Date.now() / 1000)) {
  const tracks = { ...getProviderTracksLedger(deviceLedger, provider), ...updates }
  return {
    ...deviceLedger,
    providers: {
      ...(deviceLedger.providers || {}),
      [provider]: { tracks, updatedAt }
    },
    ...(provider === 'lastfm' ? { tracks } : {}),
    updatedAt
  }
}
