# DocInvestigator — Truth Trace

A privacy-first document integrity workbench. Select a file to calculate its SHA-256 fingerprint, compare that fingerprint with a trusted reference, and export a JSON evidence report.

## What it does

- Calculates SHA-256 fingerprints with the browser Web Crypto API.
- Supports any file type accepted by the browser's file picker.
- Compares the selected file's digest with a pasted 64-character SHA-256 value.
- Clearly reports a match or mismatch.
- Exports a JSON report containing file metadata, algorithm, digest, and generation time.
- Keeps a short history in browser local storage.
- Processes file bytes locally; the application does not upload the selected document.

## Important security distinction

A SHA-256 match is strong evidence that two files contain identical bytes. A hash by itself does **not** prove who created a document, when it was created, where it came from, or whether it was trustworthy before hashing. The downloadable report is not digitally signed and is not a trusted timestamp.

## Run locally

Requirements: Node.js 18+ and npm.

```bash
git clone https://github.com/parshuthebad/DocInvestigator.git
cd DocInvestigator
npm install
npm run dev
```

Open the local URL printed by Vite (normally http://localhost:5173).

For a production build:

```bash
npm run build
npm run preview
```

The Web Crypto API requires a secure context. It works on localhost and HTTPS deployments.

## How to use

1. Choose a file or drop it into the upload area.
2. Wait for the SHA-256 fingerprint to be calculated.
3. Copy the fingerprint or download the JSON report.
4. To compare a copy, select that file and paste the original fingerprint into the comparison field.
5. A match means the selected file is byte-for-byte identical to the reference file; a mismatch means the bytes differ.

## Technology

- React 18
- Vite 5
- Lucide React icons
- Web Crypto API (SHA-256)
- Browser local storage

## Privacy

The app computes the digest in your browser and does not send document contents to an application server. Recent filenames, metadata, and hashes are stored in local storage on the current browser. Avoid using shared devices for sensitive files, and clear the app's local history when finished.

## Current scope and roadmap

This repository currently implements local file fingerprinting, comparison, and report export. Server-side identity, digital signatures, trusted timestamps, Merkle anchoring, IPFS storage, and public verification APIs are not implemented. Do not treat the current prototype as a blockchain-backed provenance service.

## License

MIT. See [LICENSE](LICENSE).
