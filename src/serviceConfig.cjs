const VALID_SERVICES = ['listenbrainz', 'lastfm', 'librefm']

function resolveEnabledServices (config = {}) {
  const configured = Array.isArray(config.enabledServices)
    ? config.enabledServices
    : [config.activeService || (config.lastFm?.sessionKey ? 'lastfm' : 'listenbrainz')]
  return [...new Set(configured.filter(service => VALID_SERVICES.includes(service)))]
}

function mergeConfigValue (currentValue, nextValue) {
  if (nextValue && typeof nextValue === 'object' && !Array.isArray(nextValue)) {
    return { ...(currentValue || {}), ...nextValue }
  }
  return nextValue
}

function getProviderTracksLedger (deviceLedger = {}, provider = 'lastfm') {
  if (deviceLedger.providers?.[provider]?.tracks) return deviceLedger.providers[provider].tracks
  return provider === 'lastfm' ? (deviceLedger.tracks || {}) : {}
}

function mergeProviderTracksLedger (deviceLedger = {}, provider = 'lastfm', updates = {}, updatedAt = Math.floor(Date.now() / 1000)) {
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

module.exports = { resolveEnabledServices, mergeConfigValue, getProviderTracksLedger, mergeProviderTracksLedger }
