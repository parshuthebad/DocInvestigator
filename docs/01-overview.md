# Overview and scope

DocInvestigator (the Truth Trace prototype) is a browser-based file integrity tool. It calculates a SHA-256 digest for a selected file, lets a user compare that digest with a reference value, and exports a JSON report.

## Problem

Users need a simple way to detect whether a document copy differs from a known reference without uploading private files to a server.

## Implemented solution

- Read selected file bytes locally in the browser.
- Calculate SHA-256 with the Web Crypto API.
- Compare the digest against a user-supplied 64-character hexadecimal hash.
- Keep a short local history in browser storage.
- Export a JSON evidence report.

## Non-goals in this prototype

The current version does not provide identity verification, digital signatures, trusted timestamps, blockchain/Merkle anchoring, IPFS storage, or a public verification API. A hash only checks byte-level integrity against a reference hash.
