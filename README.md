# Legacy Scrobbler Plus

**Legacy Scrobbler Plus 1.0** is a multi-service fork of [Legacy Scrobbler](https://github.com/wistoff/legacy-scrobbler). It reads offline listening history from compatible iPod devices and can submit plays to **ListenBrainz, Last.fm and Libre.fm**.

## What's included

- Enable ListenBrainz, Last.fm and Libre.fm individually or simultaneously.
- Maintain an independent synchronization history for each service, avoiding duplicate submissions to destinations that have already succeeded.
- Handle provider failures independently and retry failed submissions without blocking successful services.
- Preserve pending listening data when a destination cannot complete synchronization.
- Use ListenBrainz as the default destination on new installations.

The original iPod detection, iTunesDB reader, Play Counts reader and track-matching foundation have been retained. The multi-service changes are intended to preserve the original application's compatibility with its supported iPod models; not every model has been physically tested by the fork's maintainers.

## Testing

The maintainer confirmed successful synchronization with ListenBrainz, Last.fm and Libre.fm enabled simultaneously. This is a report of the maintainer's test, not a claim that every supported iPod model has been tested.

## Build from source

Requirements: Node.js 22.13 or newer and npm.

```bash
npm ci
npm test
npm run lint
npm run start
```

To build an installer, run `npm run make`. On Windows, the repository also includes `build-windows-x64.ps1`.

## Credits and license

This is an independent modified fork of [wistoff/legacy-scrobbler](https://github.com/wistoff/legacy-scrobbler). The original project is distributed under the GNU General Public License, version 3; this fork retains the original license text and notices. See [LICENSE](LICENSE) and [FORK-NOTICE.md](FORK-NOTICE.md).

Legacy Scrobbler Plus is not affiliated with or endorsed by the original project's maintainer, Apple, Last.fm, ListenBrainz or Libre.fm.
