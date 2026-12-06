# Legacy Scrobbler Plus — Changelog

## 1.0.0

- Add simultaneous multi-service scrobbling for ListenBrainz, Last.fm and Libre.fm.
- Keep an independent synchronization ledger for each provider, avoiding duplicate submissions to destinations that have already succeeded.
- Handle provider failures independently and retry failed submissions for the relevant service.
- Preserve pending plays when an enabled provider is disconnected or a submission cannot complete.
- Use ListenBrainz as the default service for new installations.
- Retain the original iPod detection, iTunesDB reader, Play Counts reader and track-matching foundation.
- Add regression tests for provider selection, migration, independent ledgers and configuration persistence.

See the upstream [Legacy Scrobbler changelog](https://github.com/wistoff/legacy-scrobbler) for the history of the original application.
