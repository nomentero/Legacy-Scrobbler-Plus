import { reactive } from 'vue'
import packageJson from '../../../package.json'

const DEVICE_STATES = {
  NOT_CONNECTED: 'not-connected',
  NO_PLAYS: 'no-plays',
  READY: 'ready'
}

const POPUP_STATES = {
  SERVICE_SETUP: {
    title: 'Set Up Your Scrobbling Services',
    message:
      'Choose and connect the services you want to use in Settings. You can configure Last.fm, ListenBrainz and Libre.fm, and enable any combination of them.',
    button: 'OK'
  },
  ABOUT: {
    title: 'About Legacy Scrobbler Plus',
    message: `
    <b>Version: ${packageJson.version}</b><br/><br/>
    Legacy Scrobbler Plus is a multi-service fork of <a href="https://github.com/wistoff/legacy-scrobbler">Legacy Scrobbler</a>, originally created by Kjell Wistoff.<br/><br/>
    <b>New in Plus:</b> simultaneous synchronization with ListenBrainz, Last.fm and Libre.fm, independent service histories and provider-specific retries.<br/><br/>
    Distributed under the GNU GPL version 3. See the LICENSE file for the full terms.<br/><br/>
    Barlow typeface: SIL Open Font License. Iconoir icons: MIT License.<br/><br/>
    Legacy Scrobbler Plus is an independent fork and is not affiliated with or endorsed by the original author, Apple or the music services.<br/><br/>
    <a href="https://github.com/nomentero/Legacy-Scrobbler-Plus">Legacy Scrobbler Plus on GitHub</a>
`,
    button: 'Close'
  },
  CONNECT: {
    title: 'Connect to lastFm',
    message:
      'Confirm that you successfully connected to Last.fm. If you have granted access to your profile using your Browser, you can now login to Last.fm.',
    button: 'Login'
  }
}

export const globalPopup = reactive({
  state: false,
  content: POPUP_STATES.SERVICE_SETUP
})

export const errorPopup = reactive({
  state: false,
  msg: ''
})

export const globalDeviceState = reactive({
  value: DEVICE_STATES.NOT_CONNECTED
})

export const useStates = () => {
  const setDeviceState = newState => {
    globalDeviceState.value = newState
  }

  const showServiceSetupPopup = () => {
    globalPopup.state = true
    globalPopup.content = POPUP_STATES.SERVICE_SETUP
  }

  const showErrorPopup = msg => {
    errorPopup.state = true
    errorPopup.msg = msg
  }

  const showAboutPopup = () => {
    globalPopup.state = true
    globalPopup.content = POPUP_STATES.ABOUT
  }

  const showConnectPopup = () => {
    globalPopup.state = true
    globalPopup.content = POPUP_STATES.CONNECT
  }

  return {
    deviceState: globalDeviceState,
    popup: globalPopup,
    errorPopup,
    showConnectPopup,
    setDeviceState,
    showErrorPopup,
    showServiceSetupPopup,
    showAboutPopup
  }
}
