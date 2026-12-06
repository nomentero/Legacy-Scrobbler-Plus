# Legacy Scrobbler Plus

**Legacy Scrobbler Plus 1.0** is a multi-service fork of [Legacy Scrobbler](https://github.com/wistoff/legacy-scrobbler). It reads offline listening history from compatible iPod devices and can submit scrobbled plays to **ListenBrainz, Last.fm and Libre.fm**.

## What's included

- Enable ListenBrainz, Last.fm and Libre.fm individually or simultaneously.
- Maintain an independent synchronization history for each service, avoiding duplicate submissions to destinations that have already succeeded.
- Handle provider failures independently and retry failed submissions without blocking successful services.
- Preserve pending listening data when a destination cannot complete synchronization.


not every model has been physically testedm but should work in all original 



## Build from source

Requirements: Node.js 22.13 or newer and npm.

```bash
npm ci
npm test
npm run lint
npm run start
```

To build an installer, run `npm run make`. On Windows, the repository also includes `build-windows-x64.ps1`.

## DISCLAIMER

Fork was vibecoded. It's a personal project for the needs I have, I just release it in case anyone finds it handy. I cannot take responsibilities for anything that, very unlikey, may break. That said, if you need another OS version I can put this silly robot of the end of times to work for it. If you actually find it usefull, you welcome!

## Credits and license

This is an independent modified fork of [wistoff/legacy-scrobbler](https://github.com/wistoff/legacy-scrobbler). The original project is distributed under the GNU General Public License, version 3; this fork retains the original license text and notices. See [LICENSE](LICENSE) and [FORK-NOTICE.md](FORK-NOTICE.md).

Legacy Scrobbler Plus is not affiliated with or endorsed by the original project's maintainer, Apple, Last.fm, ListenBrainz or Libre.fm.
