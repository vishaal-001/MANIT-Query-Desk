# MANIT Query Desk

MANIT Query Desk is a role-based academic query and grievance management system for a MANIT Bhopal M.Tech self-learning project.

## Current status

The repository contains the initial backend and frontend implementation. Student registration/login, role-based routing, student queries, faculty query responses, database migrations, and document metadata/API routes are present. Faculty document/message screens and several HOD/admin screens are still placeholders; they should not be treated as complete production features.

## Technology stack

- Backend: Node.js, Express, Sequelize, MySQL, JWT, bcryptjs
- Frontend: React, React Router, Redux Toolkit, Vite
- Runtime: Node.js 22 or newer; MySQL 8 or newer

## Repository structure

```text
backend/       Express API, Sequelize models, migrations, and development seed
frontend/      React/Vite client and required template assets
README.md      Setup, status, and attribution information
.gitignore     Local secrets, generated files, uploads, and personal-file exclusions
```

## Requirements

- Windows PowerShell
- Node.js 22 or newer
- MySQL 8 or newer
- A local MySQL account with permission to create/use the development database

## First-time backend setup

From `V:\MQD\backend`:

```powershell
Copy-Item .env.example .env
notepad .env
npm install
npm run db:create
npm run db:migrate
```

Set real local values in `.env` before running the database commands. Do not commit `.env` or paste its values into chat. Use a fresh random `JWT_SECRET` of at least 32 characters.

Required backend variables are documented in [backend/.env.example](backend/.env.example). The database URL must point to a local MySQL database; no database credentials are included in this repository.

## Optional development accounts

Set the four `DEV_*_PASSWORD` variables in `backend/.env` to local-only passwords, then run:

```powershell
cd V:\MQD\backend
npm run db:seed:dev
```

The seed is disabled when `NODE_ENV=production` and does not overwrite existing accounts.

## Run the application

Open two PowerShell windows.

Backend:

```powershell
cd V:\MQD\backend
npm install
npm start
```

Frontend:

```powershell
cd V:\MQD\frontend
Copy-Item .env.example .env
npm install
npm run dev
```

The backend uses port `1432` by default. The frontend uses `http://localhost:5173` and reads its API base URL from `VITE_API_URL`.

## Validation commands

```powershell
cd V:\MQD\backend
$files = Get-ChildItem -Recurse -File -Filter *.js | Where-Object { $_.FullName -notmatch '\\node_modules\\' }
foreach ($file in $files) { node --check $file.FullName }

cd V:\MQD\frontend
npm run build
```

The frontend lint command is `npm run lint`. Dependency vulnerability checks are run with `npm audit` from each package directory. Database-backed API tests are not currently included and require a configured local MySQL instance.

## Known limitations

- HOD/admin functionality is currently minimal.
- Faculty document and messaging screens are presentational placeholders and require completion before production use.
- Uploaded documents are stored on the backend filesystem and require deployment-specific access control, validation, and persistence planning.
- No automated test suite is currently included.

## Attribution

The frontend contains existing EduWell/TemplateMo-style assets and third-party vendor files under `frontend/src/assets`. Review and preserve their original attribution and license requirements before redistribution. No new license is asserted by this project.
