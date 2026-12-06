const { app } = require('electron')
const path = require('path')
const fs = require('fs')
const { resolveEnabledServices, mergeConfigValue } = require('./serviceConfig.cjs')

const userDataPath = app.getPath('userData')
const configFilePath = path.join(userDataPath, 'preferences.json')

const defaults = {
  windowBounds: { width: 640, height: 480 },
  autoScan: false,
  activeService: 'listenbrainz',
  enabledServices: ['listenbrainz'],
  hasSeenServiceSetupPrompt: false,
  autoDelete: false,
  autoUpload: false,
  launchAtStartup: false,
  startMinimized: true,
  repeatScrobbles: true,
  darkMode: false,
  syncLedger: {},
  lastSyncAt: 0,
  devicePath: '/Volumes/iPod',
  libreFm: {
    connected: false,
    sessionKey: '',
    username: '',
    pendingToken: ''
  },
  listenBrainz: {
    connected: false,
    token: '',
    username: ''
  },
  lastFm: {
    loggedIn: false,
    apiKey: '',
    userToken: '',
    sessionKey: '',
    username: '',
    profilePicture: '',
    registered: ''
  },
  failedScrobbleQueue: []
}

function readConfigFile () {
  try {
    const config = JSON.parse(fs.readFileSync(configFilePath))
    return {
      ...defaults,
      ...config,
      // Migrate old single-provider preferences without changing their destination.
      enabledServices: resolveEnabledServices(config),
      lastFm: { ...defaults.lastFm, ...(config.lastFm || {}) },
      listenBrainz: { ...defaults.listenBrainz, ...(config.listenBrainz || {}) },
      libreFm: { ...defaults.libreFm, ...(config.libreFm || {}) },
      syncLedger: config.syncLedger || {},
      failedScrobbleQueue: config.failedScrobbleQueue || []
    }
  } catch (error) {
    return defaults
  }
}

function writeConfigFile (config) {
  // console.log('writing config file', config)
  try {
    fs.writeFileSync(configFilePath, JSON.stringify(config))
  } catch (error) {
    console.error('Error writing config file:', error)
  }
}

function getConfig (key) {
  const config = readConfigFile()
  return config[key]
}

function getFullConfig () {
  const config = readConfigFile()
  return config
}

function setConfig (key, value) {
  const config = readConfigFile()

  config[key] = mergeConfigValue(config[key], value)

  writeConfigFile(config)
  return config
}

function setFullConfig (newConfig) {
  writeConfigFile(newConfig)
  return newConfig
}

module.exports = {
  getConfig,
  getFullConfig,
  setConfig,
  setFullConfig,
  defaults
}
