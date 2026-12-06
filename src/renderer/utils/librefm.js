import axios from 'axios'
import { buildLibreFmScrobbleParams, buildLibreFmSignatureSource } from './librefmPayload.mjs'

const API_ROOT = 'https://libre.fm/2.0/'
const AUTH_ROOT = 'https://libre.fm/api/auth/'
// GNU FM accepts client-defined credentials; these identify this application.
const API_KEY = '9d4c7f2a6e1b8c3d5f0a2e7b9c4d6f1a'
const API_SECRET = '3a8f1c6d9e2b5a7f0c4d8e1b6a9f2c5d'

function responseError (data) {
  return data?.message || data?.error?.message || 'Libre.fm returned an unexpected response.'
}

export async function beginLibreFmAuthorization () {
  try {
    const response = await axios.get(API_ROOT, {
      params: { method: 'auth.gettoken', api_key: API_KEY, format: 'json' },
      timeout: 15000
    })
    const token = response.data?.token
    if (!token) return { success: false, error: responseError(response.data) }
    const url = new URL(AUTH_ROOT)
    url.searchParams.set('api_key', API_KEY)
    url.searchParams.set('token', token)
    window.open(url.toString(), '_blank')
    return { success: true, token }
  } catch (error) {
    return { success: false, error: error.response?.data?.message || error.message }
  }
}

export async function completeLibreFmAuthorization (token) {
  if (!token) return { success: false, error: 'Authorization token is missing.' }
  try {
    const response = await axios.get(API_ROOT, {
      params: { method: 'auth.getsession', api_key: API_KEY, token, format: 'json' },
      timeout: 15000
    })
    const session = response.data?.session
    if (!session?.key) return { success: false, error: responseError(response.data) }
    return { success: true, sessionKey: session.key, username: session.name || '' }
  } catch (error) {
    return { success: false, error: error.response?.data?.message || error.message }
  }
}

export async function submitLibreFmScrobbles (tracks, sessionKey) {
  if (!sessionKey) return { success: false, submitted: 0, error: 'Libre.fm session is missing.' }
  const validTracks = tracks.filter(track => track?.track && track?.artist)
  let submitted = 0
  try {
    for (let offset = 0; offset < validTracks.length; offset += 50) {
      const batch = validTracks.slice(offset, offset + 50)
      const params = buildLibreFmScrobbleParams(batch, sessionKey, API_KEY)
      params.api_sig = await window.ipc.md5(buildLibreFmSignatureSource(params, API_SECRET))
      params.format = 'json'
      const body = new URLSearchParams(params)
      const response = await axios.post(API_ROOT, body, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        timeout: 30000
      })
      if (response.data?.error) throw new Error(response.data.message || 'Libre.fm rejected the scrobbles.')
      submitted += batch.length
    }
    return { success: true, submitted }
  } catch (error) {
    return { success: false, submitted, error: error.response?.data?.message || error.message }
  }
}

export async function checkLibreFmConnection () {
  try {
    await axios.get(API_ROOT, { params: { method: 'server.getInfo', api_key: API_KEY, format: 'json' }, timeout: 10000 })
    return { online: true, error: null }
  } catch (error) {
    // A valid API error response still proves that the server is reachable.
    if (error.response) return { online: true, error: null }
    return { online: false, error: error.message || 'Libre.fm is unavailable.' }
  }
}
