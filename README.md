# PromptBay

PromptBay is a React and TypeScript prompt-building application with an Express API. The frontend provides story, image, flyer, logo, and video prompt workflows, a continuity Bible for reusable characters/locations/props, prompt history, video projects, preferences, feedback, and admin pages. The backend uses SQLite and can send generation requests to external AI providers.

## Project layout

- `promptbay/` — Vite, React 19, TypeScript, Tailwind CSS, and React Router frontend.
- `backend/` — Express API in TypeScript, SQLite storage through `better-sqlite3`, and AI provider adapters.
- `backend/src/database/schema.ts` — creates/migrates the local SQLite schema when the API starts.
- `backend/promptbay.db` — created at runtime; it contains user and application data and should remain local/private.

## Requirements

- Node.js 20.19+ or 22.12+ (required by the Vite 8 toolchain).
- npm.
- API credentials for the providers used: Groq for story generation/prompt enhancement; Together AI for image generation; DeepSeek is the story/enhancement fallback.

## Local development

Open two terminals from the repository root.

1. Configure the API:

   ```powershell
   Copy-Item backend/.env.example backend/.env
   ```

   Set provider credentials and `FRONTEND_URL` in `backend/.env`. Never put provider secrets in frontend variables or commit real `.env` files.

2. Set a unique `SESSION_SECRET` (at least 32 random characters), `ADMIN_USERNAME`, and a unique `ADMIN_PASSWORD` in `backend/.env`. Then start the API:

   ```powershell
   cd backend
   npm ci
   npm run dev
   ```

3. Start the frontend in another terminal:

   ```powershell
   cd promptbay
   npm ci
   npm run dev
   ```

   Open the URL printed by Vite (normally `http://localhost:5173`). The frontend API URL is currently hardcoded to `http://localhost:3001/api` in `promptbay/src/services/api.ts`; change that configuration before deploying to another host.

## Environment variables

Backend configuration is loaded from `backend/.env`:

| Variable | Purpose |
| --- | --- |
| `PORT` | API listening port (defaults to 3001). |
| `FRONTEND_URL` | Single allowed CORS origin (defaults to `http://localhost:5173`). |
| `GROQ_API_KEY` | Groq story generation and prompt enhancement. |
| `DEEPSEEK_API_KEY` | Fallback for story generation and enhancement. |
| `TOGETHER_API_KEY` | Together AI image generation. |
| `RATE_LIMIT_WINDOW_MS` | Intended request limit window in milliseconds. |
| `RATE_LIMIT_MAX` | Intended request limit per window. |

The API applies general request limits plus tighter limits to authentication and AI-generation endpoints. Defaults are in-memory per process; multi-instance deployments need a shared rate-limit store and trusted proxy configuration.

## Useful commands

```powershell
# Frontend, from promptbay/
npm run dev
npm run build
npm run lint
npm run preview

# Backend, from backend/
npm run dev
npm run build
npm start
```

## Data and privacy behavior

The frontend stores draft forms, current-user state, preferences, and some account/data records in browser `localStorage`. The API stores account names/emails/password values, prompts and submitted form data, continuity Bible records (including optional reference-image data), video projects, settings, and feedback in a local SQLite database. Story and enhancement prompts may be sent to Groq and, on fallback, DeepSeek. Image prompts are sent to Together AI. Review the provider terms and the in-app privacy policy before entering sensitive content.

The app now uses signed expiring API sessions, server-side role checks for admin APIs, scrypt password hashes, ownership checks for user records, and request rate limits. Email-based password reset is unavailable until a server-side token flow and email provider are configured. Review [SECURITY AND PRIVACY REVIEW](SECURITY-AND-PRIVACY.md) before deployment; production HTTPS, secret management, backups, and operational controls are still required.

## Deployment notes

- Serve the frontend over HTTPS and configure a production API origin instead of the current localhost URL.
- Keep provider keys only in the backend environment/secret manager.
- Use persistent, access-controlled storage for SQLite if you retain the current architecture, and define backup/deletion/retention procedures.
- Add and verify a server-side email reset flow before advertising password recovery.
- Update the privacy-policy contact, operator identity, hosting location, provider terms, and retention details to reflect the actual service before publishing.

## License

No repository-level license has been provided. All rights remain with their respective owners unless a license is added.
