export function buildListenBrainzListens (tracks) {
  return tracks
    .filter(track => typeof track?.track === 'string' && track.track.trim() &&
      typeof track?.artist === 'string' && track.artist.trim())
    .map(track => {
      const metadata = {
        artist_name: track.artist.trim(),
        track_name: track.track.trim()
      }
      if (typeof track.album === 'string' && track.album.trim()) {
        metadata.release_name = track.album.trim()
      }
      const additionalInfo = {}
      if (Number.isFinite(track.length) && track.length > 0) {
        additionalInfo.duration_ms = Math.round(track.length)
      }
      if (Object.keys(additionalInfo).length) {
        metadata.additional_info = additionalInfo
      }
      const listenedAt = Number.isFinite(track.lastPlayed) && track.lastPlayed > 0
        ? Math.floor(track.lastPlayed)
        : Math.floor(Date.now() / 1000)
      return { listened_at: listenedAt, track_metadata: metadata }
    })
}
