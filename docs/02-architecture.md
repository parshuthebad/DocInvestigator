# Architecture and verification workflow

The current application is a static React/Vite frontend. There is no backend service.

1. **File selection:** the browser receives a local File object.
2. **Size guard:** files above the app's configured 100 MB limit are rejected.
3. **Hashing:** the app reads the file bytes and calls Web Crypto SHA-256.
4. **Comparison:** the user pastes a reference digest; the app compares normalized hexadecimal strings.
5. **History:** recent file metadata and fingerprints are saved in browser local storage.
6. **Report:** a JSON file is generated locally for download.

## Trust boundaries

- File contents are not sent to an application server.
- Local storage is specific to the browser profile and is not a trusted evidence store.
- The report is not signed. It can be edited and does not prove who generated it or when.
- HTTPS or localhost is required for the browser Web Crypto API.
