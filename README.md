# SecureXpress Package Tracking

A full-stack Next.js shipping application with an admin dashboard and public package tracking portal. Shipment data persists in `data/shipments.json`; public and admin views poll every 5 seconds for live updates.

## Folder Structure

```text
securexpress/
├── data/
│   └── shipments.json
├── src/
│   ├── app/
│   │   ├── page.tsx                 # Public tracking portal
│   │   ├── admin/
│   │   │   ├── page.tsx             # Session-protected dashboard
│   │   │   ├── Dashboard.tsx        # Dashboard UI
│   │   │   └── login/page.tsx       # Admin login
│   │   ├── api/admin/               # Login and logout endpoints
│   │   ├── api/shipments/
│   │   │   ├── route.ts             # List/register shipments
│   │   │   └── [trackingCode]/
│   │   │       ├── route.ts         # Fetch one shipment
│   │   │       └── checkpoints/route.ts
│   │   ├── layout.tsx
│   │   └── globals.css
│   └── lib/
│       ├── admin-auth.ts            # Signed admin sessions
│       └── store.ts                 # JSON persistence helpers
├── .env.example
├── package.json
└── README.md
```

## Run Locally

Requirements: Node.js 20 or newer.

```powershell
cd c:\Users\DELL\OneDrive\Desktop\securexpress
npm install
Copy-Item .env.example .env.local
npm run dev
```

Open:

- Public tracking: http://localhost:3000
- Admin dashboard: http://localhost:3000/admin

Before signing in, set `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET` in `.env.local`.
The example file leaves these blank intentionally; set a unique, strong password
and a random session secret. Generate a secret in PowerShell with:

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

The dashboard requires a password and uses a signed, HTTP-only session cookie that
expires after eight hours. Shipment listing, registration, and checkpoint-update API
routes also require that session. Restart the dev server after editing `.env.local`.

## Usage

1. Open `/admin` and fill in the registration form.
2. Submit to generate a unique `TRK-XXXXXX-XX` tracking code.
3. Use **Update** in the shipment table to add a city, status, timestamp, and note.
4. Open `/` and search that code. The page refreshes automatically every five seconds.

## API

- `POST /api/admin/login` — authenticate and create the admin session
- `POST /api/admin/logout` — clear the admin session cookie
- `GET /api/shipments` — list shipments (admin session required)
- `POST /api/shipments` — register a shipment (admin session required)
- `GET /api/shipments/:trackingCode` — retrieve a shipment
- `POST /api/shipments/:trackingCode/checkpoints` — add a checkpoint (admin session required)
