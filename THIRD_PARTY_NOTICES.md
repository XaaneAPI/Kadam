# KadamOne third-party notices

Inventory date: 29 July 2026. This notice covers direct production and development dependencies. Transitive components retain the licences shipped in their packages and lockfiles.

KadamOne itself is licensed under the repository [MIT License](LICENSE).

## Desktop and web application

| Component         | Version | Licence           |
| ----------------- | ------: | ----------------- |
| @tauri-apps/api   |  2.11.1 | Apache-2.0 OR MIT |
| date-fns          |   4.1.0 | MIT               |
| lucide-react      | 0.468.0 | ISC               |
| React / React DOM |  19.0.0 | MIT               |
| react-router-dom  |  7.18.1 | MIT               |
| Zod               |  3.24.1 | MIT               |

## Application server

| Component | Version | Licence |
| --------- | ------: | ------- |
| Fastify   |  5.10.0 | MIT     |
| Zod       |  3.24.1 | MIT     |

## Rust desktop runtime

| Component  | Resolved version | Licence           |
| ---------- | ---------------: | ----------------- |
| Tauri      |           2.11.5 | Apache-2.0 OR MIT |
| chrono     |           0.4.45 | MIT OR Apache-2.0 |
| dirs       |            6.0.0 | MIT OR Apache-2.0 |
| rusqlite   |           0.32.1 | MIT               |
| serde      |          1.0.229 | MIT OR Apache-2.0 |
| serde_json |          1.0.151 | MIT OR Apache-2.0 |
| sha2       |           0.10.9 | MIT OR Apache-2.0 |
| uuid       |           1.24.0 | Apache-2.0 OR MIT |
| zip        |            2.4.2 | MIT               |

## Development tooling

Direct development tools include TypeScript (Apache-2.0), Vite, Vitest, ESLint, Prettier, Testing Library, esbuild, tsx, and their plugins/type definitions (primarily MIT, with the exact metadata preserved in `package-lock.json` and `server/package-lock.json`).

This summary is not a substitute for the complete licence text included with each dependency. Release owners should generate and review a complete software bill of materials before institutional procurement or store publication.
