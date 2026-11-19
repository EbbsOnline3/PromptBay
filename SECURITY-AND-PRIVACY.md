# Security and privacy review

This review tracks the current code behavior. It is not a penetration test or legal compliance assessment.

## Protections implemented

- The API issues signed, expiring (12-hour) bearer sessions after account or admin authentication. User records and admin APIs require the appropriate server-verified role; record IDs are checked against the signed-in user's ownership.
- Backend account passwords use Node's scrypt password hashing with random salts and constant-time comparison. Existing plaintext database passwords are upgraded to scrypt hashes after a successful login.
- The browser no longer creates fallback accounts or accepts locally stored user/admin objects as authentication. Legacy local password/reset-token keys are removed at app startup.
- Admin credentials are read from `ADMIN_USERNAME` and `ADMIN_PASSWORD` in the backend environment, rather than shipped in frontend code.
- General, authentication, and AI-generation rate limits are enabled. Request logs omit query strings, and AI provider error details are not returned to clients.
- Password and profile changes require a current password. Account deletion is authenticated, checks the password, removes user feedback, and cascades related SQLite rows.
- Email password reset has been disabled rather than pretending to send a reset email. Implement a server-side single-use expiring token plus email delivery before restoring this feature.

## Required setup before running

Set these values in the ignored `backend/.env` file:

| Variable | Requirement |
| --- | --- |
| `SESSION_SECRET` | Random secret, minimum 32 characters. Changing it invalidates existing sessions. |
| `ADMIN_USERNAME` | Private administrator username. |
| `ADMIN_PASSWORD` | Unique, strong administrator password; never reuse the former hardcoded password. |
| `GROQ_API_KEY`, `DEEPSEEK_API_KEY`, `TOGETHER_API_KEY` | Provider keys, backend only. Rotate old keys if exposed. |

For production, use HTTPS, a managed secret store, persistent protected database storage, backups with deletion/retention rules, and appropriate reverse-proxy configuration. The in-memory rate limiter is per process/IP and is not shared across multiple API instances.

## Data flows

| Data | Browser | Backend | External recipient |
| --- | --- | --- | --- |
| Account name/email/password | Session token and current account state in localStorage | SQLite; password hash uses scrypt | None intended |
| Prompts and generator form data | Drafts and some history in localStorage | Prompt records and form data in SQLite | Story/enhancement prompts to Groq, then DeepSeek fallback; image prompts to Together AI |
| Continuity Bible | Local storage and UI flows | Character/location/prop tables; optional character reference image | No direct provider upload in the inspected provider functions |
| Video project clips | Local storage | `video_projects` JSON in SQLite | None found for saved project data itself |
| Feedback | Form data | SQLite; admin endpoints require admin session | None found |
| Request information | API requests | Method/path is printed in server logs; query parameters are excluded | Hosting/log provider depends on deployment |

The API stores SQLite data under `backend/promptbay.db` and uses WAL sidecar files. Deleting an account removes its associated SQLite records, but cannot remove prior database backups or data already processed under external provider policies.

## Remaining considerations

- Bearer sessions are stored in browser localStorage, so a successful cross-site scripting flaw could expose them. Continue preventing XSS and consider secure HttpOnly cookies when the frontend/API deployment topology supports them.
- Sessions are signed and expire after 12 hours but are not individually revocable server-side. A logout removes the browser's token; a copied token remains valid until expiry or `SESSION_SECRET` changes.
- Admin access currently uses one shared configured credential, with no per-admin identity, MFA, or role management.
- Feedback submissions remain public by design; logged-in identity is taken from the validated token rather than caller-supplied user IDs.
- The frontend API URL is hardcoded to localhost and must be made production-configurable before deployment.
- Provider keys were present in local environment files, and a sample file containing a real-looking key was removed. Ignore rules do not erase Git history. Revoke/rotate any key that was committed, pushed, or shared.
- The project checkout's `.git` directory was empty in the prior review, so no tracked-file index or history could be checked. Before committing, inspect the staged file list and confirm real `.env` files, databases, build output, and dependencies are absent.

## Privacy policy publication

The policy draft needs the actual operator identity, contact, hosting location, subprocessors, provider terms/settings, data retention, backup lifecycle, age policy, and request-handling process filled in and verified before publication.
