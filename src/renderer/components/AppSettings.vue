<template>
  <div class="sidebar">
    <div class="header">
      <img :src="ArrowRight" alt="Close settings" @click="closeSettings" />
      <h1>Settings</h1>
    </div>
    <div class="content">
      <div v-if="preferences.lastFm.loggedIn" class="user">
        <div class="picture">
          <img :src="preferences.lastFm.profilePicture" alt="" />
        </div>
        <div class="account">
          <p class="username">{{ preferences.lastFm.username }}</p>
          <p class="usermeta">
            scrobbling since {{ formatDate(preferences.lastFm.registered) }}
          </p>
        </div>
      </div>
      <div class="settings-group service-group">
        <h2>Scrobbling services</h2>
        <label class="service-toggle">
          <input type="checkbox" :checked="enabledServices.includes('listenbrainz')" @change="toggleService('listenbrainz', $event)" />
          <span>ListenBrainz</span><small>{{ preferences.listenBrainz?.connected ? `Connected as ${preferences.listenBrainz.username}` : 'Not connected' }}</small>
        </label>
        <label class="service-toggle">
          <input type="checkbox" :checked="enabledServices.includes('lastfm')" @change="toggleService('lastfm', $event)" />
          <span>Last.fm</span><small>{{ preferences.lastFm?.sessionKey ? `Connected as ${preferences.lastFm.username}` : 'Not connected' }}</small>
        </label>
        <label class="service-toggle">
          <input type="checkbox" :checked="enabledServices.includes('librefm')" @change="toggleService('librefm', $event)" />
          <span>Libre.fm</span><small>{{ preferences.libreFm?.connected ? `Connected as ${preferences.libreFm.username}` : 'Not connected' }}</small>
        </label>
      </div>

      <div class="settings-group service-group">
        <h2>ListenBrainz</h2>
        <p class="service-description">Connect your ListenBrainz account by entering your user token. The token is stored locally on this computer and is used to submit your iPod plays.</p>
        <input
          v-model="listenBrainzToken"
          class="service-token"
          type="password"
          autocomplete="off"
          spellcheck="false"
          placeholder="ListenBrainz user token"
          aria-label="ListenBrainz user token"
        />
        <p v-if="listenBrainzStatus" class="service-status" :class="{ error: listenBrainzError }">{{ listenBrainzStatus }}</p>
        <button class="service-action" :disabled="listenBrainzBusy" @click="connectListenBrainz">
          {{ listenBrainzBusy ? 'Checking…' : (preferences.listenBrainz?.connected ? 'Update connection' : 'Connect ListenBrainz') }}
        </button>
        <button v-if="preferences.listenBrainz?.connected" class="service-disconnect" @click="disconnectListenBrainz">Disconnect ListenBrainz</button>
        <p v-if="preferences.listenBrainz?.connected" class="service-account">Connected as {{ preferences.listenBrainz.username }}</p>
      </div>

      <div class="settings-group service-group">
        <h2>Last.fm</h2>
        <p class="service-description">Connect your Last.fm account using the sign-in flow. Your iPod plays will be submitted to Last.fm whenever the service is enabled.</p>
        <p v-if="lastFmStatus" class="service-status" :class="{ error: lastFmError }">{{ lastFmStatus }}</p>
        <button v-if="!preferences.lastFm?.sessionKey" class="service-action" @click="connectLastFmFromSettings">
          Connect Last.fm
        </button>
        <button v-if="preferences.lastFm?.sessionKey" class="service-disconnect" @click="signOut">Disconnect Last.fm</button>
        <p v-if="preferences.lastFm?.sessionKey" class="service-account">Connected as {{ preferences.lastFm.username }}</p>
      </div>

      <div class="settings-group service-group">
        <h2>Libre.fm</h2>
        <p class="service-description">Connect your Libre.fm account to let Legacy Scrobbler Plus submit your iPod plays. Authorize access in your browser, then return here to finish connecting.</p>
        <p v-if="libreFmStatus" class="service-status" :class="{ error: libreFmError }">{{ libreFmStatus }}</p>
        <button class="service-action" :disabled="libreFmBusy" @click="authorizeLibreFm">
          {{ libreFmBusy ? 'Opening…' : 'Connect Libre.fm' }}
        </button>
        <button v-if="preferences.libreFm?.pendingToken" class="service-action" :disabled="libreFmBusy" @click="completeLibreFm">
          {{ libreFmBusy ? 'Checking…' : 'Finish connecting' }}
        </button>
        <button v-if="preferences.libreFm?.connected" class="service-disconnect" @click="disconnectLibreFm">Disconnect Libre.fm</button>
        <p v-if="preferences.libreFm?.connected" class="service-account">Connected as {{ preferences.libreFm.username }}</p>
      </div>

      <div class="settings-group">
        <div class="settings-item">
          <div class="settings-item-label">
            <p>Start with Windows</p>
            <button class="info-button" type="button" aria-label="Start with Windows information" aria-describedby="startup-tooltip">?
              <span id="startup-tooltip" role="tooltip" class="info-tooltip">Starts Legacy Scrobbler Plus automatically when you sign in to Windows.</span>
            </button>
          </div>
          <label class="form-switch">
            <input type="checkbox" v-model="preferences.launchAtStartup" @change="setStartupPreference" />
            <i></i>
          </label>
        </div>
        <div class="settings-item">
          <div class="settings-item-label">
            <p>Start minimized in tray</p>
            <button class="info-button" type="button" aria-label="Start minimized information" aria-describedby="minimized-tooltip">?
              <span id="minimized-tooltip" role="tooltip" class="info-tooltip">When started with Windows, keeps the main window hidden and runs from the system tray.</span>
            </button>
          </div>
          <label class="form-switch">
            <input type="checkbox" v-model="preferences.startMinimized" @change="setPreferences('singleConfig', 'startMinimized', preferences.startMinimized)" />
            <i></i>
          </label>
        </div>
      </div>

      <div class="settings-group">
        <div class="settings-item">
          <div class="settings-item-label">
            <p>Automatic Library Scan</p>
            <button
              class="info-button"
              type="button"
              aria-label="Automatic Library Scan information"
              aria-describedby="auto-scan-tooltip"
            >
              ?
              <span
                id="auto-scan-tooltip"
                role="tooltip"
                class="info-tooltip"
              >
                Periodically checks the iPod for new plays and refreshes the
                list automatically.
              </span>
            </button>
          </div>
          <label class="form-switch">
            <input
              type="checkbox"
              v-model="preferences.autoScan"
              @change="
                setPreferences('singleConfig', 'autoScan', preferences.autoScan)
              "
            />
            <i></i>
          </label>
        </div>

        <div class="settings-item">
          <div class="settings-item-label">
            <p>Automatic Delete</p>
            <button
              class="info-button"
              type="button"
              aria-label="Automatic Delete information"
              aria-describedby="auto-delete-tooltip"
            >
              ?
              <span
                id="auto-delete-tooltip"
                role="tooltip"
                class="info-tooltip"
              >
                Removes the Play Counts file after a successful sync. Leaving
                this off will not duplicate scrobbles in this app because it
                keeps a local ledger. Only enable this if you want to stop
                iTunes or other scrobblers from importing old plays.
              </span>
            </button>
          </div>
          <label class="form-switch">
            <input
              type="checkbox"
              v-model="preferences.autoDelete"
              @change="
                setPreferences(
                  'singleConfig',
                  'autoDelete',
                  preferences.autoDelete
                )
              "
            />
            <i></i>
          </label>
        </div>

        <div class="settings-item">
          <div class="settings-item-label">
            <p>Automatic Upload</p>
            <button
              class="info-button"
              type="button"
              aria-label="Automatic Upload information"
              aria-describedby="auto-upload-tooltip"
            >
              ?
              <span
                id="auto-upload-tooltip"
                role="tooltip"
                class="info-tooltip"
              >
                Starts scrobbling automatically after a scan finds new plays. Enable Automatic Library Scan as well to sync when the iPod is connected without opening the app.
              </span>
            </button>
          </div>
          <label class="form-switch">
            <input
              type="checkbox"
              v-model="preferences.autoUpload"
              @change="
                setPreferences(
                  'singleConfig',
                  'autoUpload',
                  preferences.autoUpload
                )
              "
            />
            <i></i>
          </label>
        </div>

        <div class="settings-item">
          <div class="settings-item-label">
            <p>Scrobble Repeat Plays</p>
            <button
              class="info-button"
              type="button"
              aria-label="Repeat plays limitation"
              aria-describedby="repeat-plays-tooltip"
            >
              ?
              <span
                id="repeat-plays-tooltip"
                role="tooltip"
                class="info-tooltip"
              >
                Uses the iPod play count to submit repeat scrobbles for the
                same track. The count is accurate, but the iPod only stores one
                timestamp, so we estimate the others by spacing them out. Exact
                timing and order may be approximate.
              </span>
            </button>
          </div>
          <label class="form-switch">
            <input
              type="checkbox"
              v-model="preferences.repeatScrobbles"
              @change="
                setPreferences(
                  'singleConfig',
                  'repeatScrobbles',
                  preferences.repeatScrobbles
                )
              "
            />
            <i></i>
          </label>
        </div>
      </div>

      <div class="param-button" @click="openDialog()">
        <p>Device Path</p>
        <p>{{ preferences.devicePath }}</p>
      </div>

      <div class="settings-button" @click="resetPrefs()">
        <p>Reset Configuration</p>
      </div>

      <div class="settings-button" @click="showAboutPopup()">
        <p>About</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import ArrowRight from '../assets/icons/a-right.svg'
import { computed, onMounted, ref } from 'vue'

import { useStates } from '../composables/useStates.js'
const { showAboutPopup, showConnectPopup, showErrorPopup, showServiceSetupPopup } = useStates()

import { usePrefs } from '../composables/usePrefs.js'
const { preferences, setPreferences } = usePrefs()
import { validateListenBrainzToken } from '../utils/listenbrainz.js'
import { connectLastFm } from '../utils/lastfm.js'
import { beginLibreFmAuthorization, completeLibreFmAuthorization } from '../utils/librefm.js'
import { resolveEnabledServices } from '../utils/serviceConfig.mjs'

// Keep the shared preferences as the single source of truth. This computed
// value also updates when the main process finishes loading the config.
const enabledServices = computed(() => resolveEnabledServices(preferences))
const lastFmStatus = ref('')
const lastFmError = ref(false)
const libreFmStatus = ref('')
const libreFmError = ref(false)
const libreFmBusy = ref(false)
const listenBrainzToken = ref('')
const listenBrainzStatus = ref('')
const listenBrainzError = ref(false)
const listenBrainzBusy = ref(false)

const emit = defineEmits(['closeSettings'])

function closeSettings () {
  emit('closeSettings')
}

const setStartupPreference = async () => {
  await setPreferences('singleConfig', 'launchAtStartup', preferences.launchAtStartup)
  await window.ipc.setStartup(preferences.launchAtStartup)
}

const openDialog = async () => {
  const filePath = await window.ipc.openFile()
  setPreferences('singleConfig', 'devicePath', filePath)
  console.log(preferences.devicePath)
}

const formatDate = unixtime => {
  const date = new Date(unixtime * 1000)
  const options = { day: '2-digit', month: 'short', year: 'numeric' }
  return new Intl.DateTimeFormat('en-UK', options).format(date)
}

const resetPrefs = async () => {
  await setPreferences('resetConfig')
  closeSettings()
  showServiceSetupPopup()
}

async function toggleService (provider, event) {
  const next = new Set(enabledServices.value)
  if (event.target.checked) next.add(provider)
  else next.delete(provider)
  await setPreferences('singleConfig', 'enabledServices', [...next])
}

async function connectLastFmFromSettings () {
  lastFmStatus.value = 'Opening Last.fm sign-in…'
  lastFmError.value = false
  try {
    const result = await connectLastFm()
    if (!result.success) {
      lastFmStatus.value = result.error || 'Unable to start Last.fm authorization.'
      lastFmError.value = true
      return
    }
    closeSettings()
    showConnectPopup()
  } catch (error) {
    lastFmStatus.value = error.message || 'Unable to start Last.fm authorization.'
    lastFmError.value = true
  }
}

async function authorizeLibreFm () {
  libreFmBusy.value = true
  libreFmError.value = false
  libreFmStatus.value = 'Requesting authorization…'
  try {
    const result = await beginLibreFmAuthorization()
    if (!result.success) {
      libreFmStatus.value = result.error || 'Unable to start authorization.'
      libreFmError.value = true
      return
    }
    await setPreferences('singleConfig', 'libreFm', {
      pendingToken: result.token
    })
    libreFmStatus.value = 'Approve access in your browser, then click “I authorized”.'
  } catch (error) {
    libreFmStatus.value = error.message || 'Unable to start authorization.'
    libreFmError.value = true
  } finally {
    libreFmBusy.value = false
  }
}

async function completeLibreFm () {
  libreFmBusy.value = true
  libreFmError.value = false
  libreFmStatus.value = 'Checking authorization…'
  try {
    const result = await completeLibreFmAuthorization(preferences.libreFm?.pendingToken)
    if (!result.success) {
      libreFmStatus.value = result.error || 'Authorization has not been approved yet.'
      libreFmError.value = true
      return
    }
    await setPreferences('singleConfig', 'libreFm', {
      connected: true,
      sessionKey: result.sessionKey,
      username: result.username,
      pendingToken: ''
    })
    libreFmStatus.value = `Connected as ${result.username}.`
  } catch (error) {
    libreFmStatus.value = error.message || 'Unable to complete authorization.'
    libreFmError.value = true
  } finally {
    libreFmBusy.value = false
  }
}

async function disconnectLibreFm () {
  await setPreferences('singleConfig', 'libreFm', {
    connected: false, sessionKey: '', username: '', pendingToken: ''
  })
  libreFmStatus.value = 'Disconnected.'
  libreFmError.value = false
}

async function connectListenBrainz () {
  listenBrainzBusy.value = true
  listenBrainzStatus.value = 'Validating token…'
  listenBrainzError.value = false
  try {
    const result = await validateListenBrainzToken(listenBrainzToken.value)
    if (!result.valid) {
      listenBrainzStatus.value = result.error || 'Invalid token.'
      listenBrainzError.value = true
      return
    }
    await setPreferences('singleConfig', 'listenBrainz', {
      connected: true,
      token: listenBrainzToken.value.trim(),
      username: result.username
    })
    listenBrainzToken.value = ''
    listenBrainzStatus.value = `Connected as ${result.username}.`
  } catch (error) {
    listenBrainzStatus.value = error.message || 'Unable to connect.'
    listenBrainzError.value = true
  } finally {
    listenBrainzBusy.value = false
  }
}

async function disconnectListenBrainz () {
  await setPreferences('singleConfig', 'listenBrainz', {
    connected: false,
    token: '',
    username: ''
  })
  listenBrainzToken.value = ''
  listenBrainzStatus.value = 'Disconnected.'
  listenBrainzError.value = false
}

async function signOut () {
  await setPreferences('singleConfig', 'lastFm', {
    loggedIn: false,
    apiKey: '',
    userToken: '',
    sessionKey: '',
    username: '',
    registered: ''
  })
  // Keep Settings open so another service can be configured immediately.
}

onMounted(async () => {})
</script>

<style scoped>
@import '../assets/switch.css';
.sidebar {
  width: 330px;
  height: 100vh;
  background-color: var(--bg-primary);
  box-shadow: -5px -5px 20px var(--shadow-color);
  z-index: 20;
  display: flex;
  flex-direction: column;
}

.header {
  position: relative;
  height: 50px;
  border-bottom: 1.5px solid var(--border-color);
  margin: 0 15px 0 15px;
  display: flex;
  font-family: 'Barlow-Regular', sans-serif;
  font-size: 10px;
  align-items: center;
}

.header img {
  height: 25px;
  cursor: pointer;
  position: absolute;
  opacity: 0.5;
  filter: var(--icon-filter);
}

.header img:hover {
  opacity: 1;
}

.header h1 {
  margin: 0;
  flex: 1;
  text-align: center;
}

.content {
  padding: 15px;
}

.log {
  padding: 15px;
  text-align: center;
  color: red;
  opacity: 0;
  transition: opacity 0.5s;
}

.fade-out {
  opacity: 1;
  animation: fadeOut 4s forwards;
}

@keyframes fadeOut {
  0% {
    opacity: 1;
  }
  90% {
    opacity: 1;
  }
  100% {
    opacity: 0;
  }
}

.user {
  display: flex;
  align-items: center;
  padding: 5px;
  border-radius: 10px;
}

.picture {
  width: 50px;
  height: 50px;
  background-color: rgb(11, 18, 21, 1);
  border-radius: 25px;
}

.picture img {
  width: 100%;
  height: 100%;
  border-radius: 25px;
}

.account {
  padding-left: 15px;
}

.username {
  font-family: 'Barlow-Bold', sans-serif;
  font-size: 20px;
  margin: 0;
}

.usermeta {
  font-size: 12px;
  margin: 0;
  padding-top: 4px;
  opacity: 0.5;
}

.settings-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  min-height: 34px;
  padding: 6px 0;
  background-color: var(--bg-secondary);
  font-family: 'Barlow-Regular', sans-serif;
  font-size: 14px;
  border-bottom: 1px solid var(--border-color);
}

.settings-item-label {
  display: flex;
  align-items: center;
  gap: 10px;
}

.info-button {
  position: relative;
  appearance: none;
  box-sizing: border-box;
  width: 16px;
  height: 16px;
  min-width: 16px;
  min-height: 16px;
  padding: 0;
  margin: 0;
  border-radius: 50%;
  border: 1px solid var(--info-btn-border);
  background: var(--info-btn-bg);
  color: var(--info-btn-text);
  font-size: 11px;
  line-height: 16px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  cursor: help;
  font-family: 'Barlow-Regular', sans-serif;
}

.info-button:hover {
  border-color: var(--border-color-strong);
  background: var(--bg-tertiary);
  color: var(--text-secondary);
}

.info-button:focus-visible {
  outline: 2px solid rgba(1, 125, 199, 0.4);
  outline-offset: 2px;
}

.info-tooltip {
  position: absolute;
  top: 28px;
  left: 50%;
  transform: translate(-50%, 6px);
  min-width: 200px;
  max-width: 260px;
  padding: 8px 10px;
  border-radius: 8px;
  background-color: var(--tooltip-bg);
  color: var(--tooltip-text);
  font-family: 'Barlow-Regular', sans-serif;
  font-size: 12px;
  line-height: 1.3;
  text-align: left;
  opacity: 0;
  visibility: hidden;
  transition: opacity 0.15s ease, transform 0.15s ease;
  pointer-events: none;
  z-index: 10;
  box-shadow: 0 8px 20px rgba(11, 18, 21, 0.25);
}

.info-tooltip::after {
  content: '';
  position: absolute;
  top: -6px;
  left: 50%;
  transform: translateX(-50%);
  border-width: 6px;
  border-style: solid;
  border-color: transparent transparent rgb(11, 18, 21) transparent;
}

.info-button:hover .info-tooltip,
.info-button:focus-visible .info-tooltip {
  opacity: 1;
  visibility: visible;
  transform: translate(-50%, 0);
}

.settings-group .settings-item:last-child {
  border-bottom: none;
}

.settings-group {
  margin: 10px 0 0 0;
  padding: 6px 15px 6px 15px;
  display: flex;
  flex-direction: column;
  background-color: var(--bg-secondary);
  border-radius: 10px;
}

.settings-button {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 27px;
  padding: 4px 15px 4px 15px;
  margin: 10px 0 0 0;
  background-color: var(--bg-secondary);
  border-radius: 10px;
  cursor: pointer;
  font-family: 'Barlow-Regular', sans-serif;
  font-size: 14px;
}

p {
  overflow: hidden;
  text-overflow: ellipsis;
}

.settings-button:hover {
  background-color: var(--bg-tertiary);
}

.param-button {
  display: flex;
  justify-content: space-between;
  align-items: center;
  min-height: 27px;
  padding: 8px 15px 8px 15px;
  margin: 10px 0 0 0;
  background-color: var(--bg-secondary);
  border-radius: 10px;
  cursor: pointer;
}

.param-button p:first-child {
  font-family: 'Barlow-Regular', sans-serif;
  font-size: 14px;
}

.param-button p:last-child {
  font-family: 'Barlow-Regular', sans-serif;
  font-size: 14px;
  color: var(--text-muted);
}

.param-button:hover {
  background-color: var(--bg-tertiary);
}

.service-group {
  font-family: "Barlow-Regular", sans-serif;
  font-size: 14px;
}
.service-group h2 {
  font-family: "Barlow-Bold", sans-serif;
  font-size: 16px;
  line-height: 1.25;
  margin: 0 0 8px;
}
.service-toggle {
  display: grid;
  grid-template-columns: 16px minmax(0, 1fr) minmax(88px, 1fr);
  align-items: center;
  column-gap: 8px;
  min-height: 24px;
  margin: 8px 0;
  cursor: pointer;
  font-family: "Barlow-Regular", sans-serif;
  font-size: 13px;
  line-height: 1.25;
}
.service-toggle input {
  width: 14px;
  height: 14px;
  margin: 0;
  align-self: center;
}
.service-toggle span {
  display: block;
  line-height: 1.25;
}
.service-toggle small {
  display: block;
  margin: 0 0 0 auto;
  max-width: 125px;
  font-family: "Barlow-Regular", sans-serif;
  font-size: 11px;
  line-height: 1.25;
  text-align: right;
  opacity: .7;
  overflow-wrap: anywhere;
}
.service-description, .service-account {
  font-family: "Barlow-Regular", sans-serif;
  font-size: 13px;
  line-height: 1.4;
  color: var(--text-secondary);
  margin: 0 0 9px;
}
.service-token {
  box-sizing: border-box;
  width: 100%;
  padding: 9px 10px;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  background: var(--bg-secondary);
  color: var(--text-primary);
  font-family: "Barlow-Regular", sans-serif;
  font-size: 14px;
  line-height: 1.3;
  margin-bottom: 8px;
}
.service-action, .service-disconnect {
  box-sizing: border-box;
  width: 100%;
  min-height: 32px;
  padding: 7px 11px;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  background: var(--bg-secondary);
  color: var(--text-primary);
  cursor: pointer;
  margin: 3px 0;
  font-family: "Barlow-Regular", sans-serif;
  font-size: 14px;
  line-height: 1.25;
}
.service-action:disabled { opacity: .6; cursor: wait; }
.service-status {
  font-family: "Barlow-Regular", sans-serif;
  font-size: 12px;
  line-height: 1.35;
  margin: 3px 0 8px;
  color: var(--text-primary);
}
.service-status.error { color: #d65b5b; }

</style>
