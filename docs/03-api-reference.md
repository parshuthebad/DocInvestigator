# API reference

There is no HTTP API in the current DocInvestigator prototype. The app runs entirely in the browser.

## Browser capabilities used

- `File.arrayBuffer()` reads the selected file bytes.
- `crypto.subtle.digest("SHA-256", bytes)` calculates the fingerprint.
- `localStorage` stores a short history on the current device.
- `Blob` and object URLs generate a downloadable JSON report.

## Future API (not implemented)

A future hosted version could provide authenticated endpoints for signing and timestamping hashes, but this repository currently does not expose routes such as `POST /api/v1/verify`. Do not treat the proposed architecture as a deployed service.
