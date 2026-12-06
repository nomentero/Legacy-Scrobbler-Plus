import { buildListenBrainzListens } from './listenbrainzPayload.mjs'

const MAX_LISTENS_PER_REQUEST = 1000

export function isListenBrainzAccepted (response) {
  return response?.status === 'ok'
}

function validToken (token) {
  return typeof token === 'string' && token.trim().length > 0
}

export async function validateListenBrainzToken (token) {
  if (!validToken(token)) {
    return { valid: false, username: '', error: 'Enter your ListenBrainz user token.' }
  }
  try {
    const data = await window.ipc.listenBrainzRequest('validate-token', 'GET', token.trim())
    return {
      valid: data?.valid === true,
      username: data?.user_name || '',
      error: data?.valid === true ? null : 'ListenBrainz rejected this token.'
    }
  } catch (error) {
    return {
      valid: false,
      username: '',
      error: error.message || 'Unable to validate ListenBrainz token.'
    }
  }
}

export async function submitListenBrainzScrobbles (tracks, token) {
  if (!validToken(token)) {
    return { success: false, submitted: 0, error: 'ListenBrainz token is missing.' }
  }
  const listens = buildListenBrainzListens(tracks)
  if (!listens.length) return { success: true, submitted: 0 }

  let submitted = 0
  try {
    for (let offset = 0; offset < listens.length; offset += MAX_LISTENS_PER_REQUEST) {
      const payload = listens.slice(offset, offset + MAX_LISTENS_PER_REQUEST)
      const response = await window.ipc.listenBrainzRequest('submit-listens', 'POST', token.trim(), {
        listen_type: 'import',
        payload
      })
      if (!isListenBrainzAccepted(response)) {
        throw new Error(response?.message || 'ListenBrainz did not confirm acceptance of the submitted listens.')
      }
      submitted += payload.length
      if (offset + MAX_LISTENS_PER_REQUEST < listens.length) {
        await new Promise(resolve => setTimeout(resolve, 1100))
      }
    }
    return { success: true, submitted }
  } catch (error) {
    return {
      success: false,
      submitted,
      error: error.message || 'ListenBrainz submission failed.'
    }
  }
}
