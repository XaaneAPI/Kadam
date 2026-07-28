# Security

## Implemented controls

- Tauri content-security policy and local-first storage.
- Versioned SQLite migrations, WAL mode, foreign keys, atomic journal/export writes, and checksummed backups.
- Parser-based calculator with no `eval`.
- Zod schemas for curriculum, tutor requests, and lesson responses.
- API body limits, daily quota, HTTPS enforcement in production, request-content log redaction, and disabled request logging.
- Incognito cache bypass and metadata-only usage.
- API-key, bearer-token, and email redaction utility.

## Production requirements

Use an external identity provider or audited authentication service; store refresh/API tokens with Windows Credential Manager; terminate TLS at an updated reverse proxy; place inference on a private network; use PostgreSQL/Redis credentials from a secret manager; validate uploads by signature, MIME, and size; sanitise generated Markdown; rate-limit per account/IP; audit administrator changes; run dependency and licence scans; define incident response and deletion procedures.

No external penetration test, code-signing review, or production security approval is claimed.

The 2026-07-28 desktop dependency audit reports the React Router RSC-mode CSRF advisory. This application is a client-only `BrowserRouter` SPA and does not enable React Server Components or server actions, so that vulnerable mode is not reachable here. The package remains current and the exception must be removed when an upstream fixed release is available. The deployable server workspace audits with zero known npm vulnerabilities.

Report vulnerabilities privately to the repository owner. Do not include real student content, credentials, or destructive proof-of-concept payloads.
