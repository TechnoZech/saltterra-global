# SaltTerra Global

Corporate website and admin dashboard for **SaltTerra Global** — a salt trading and export company based in Gandhidham, Kutch, Gujarat, India.

## Stack

- Next.js (App Router) · TypeScript · Tailwind CSS · Framer Motion
- MongoDB · Mongoose
- React Hook Form · Zod
- Local file storage (dev) with Cloudinary adapter for production

## Setup

1. Copy environment variables:

```bash
cp .env.example .env.local
```

2. Set at least:

- `MONGODB_URI`
- `AUTH_SECRET` (32+ random characters)
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` (password min 12 characters)

3. Install and seed:

```bash
npm install
npm run seed
npm run dev
```

- Public site: [http://localhost:3000](http://localhost:3000)
- Admin: [http://localhost:3000/admin/login](http://localhost:3000/admin/login)

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Run production build |
| `npm run seed` | Idempotent DB seed (products, settings, unpublished certificate placeholders, admin) |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | ESLint |

## Important notes

- Technical specifications, certificate numbers, and unpublished export capability fields are empty by design until you add verified data in Admin.
- File uploads use `STORAGE_PROVIDER=local` in development (`LOCAL_UPLOAD_DIR`). Switch to `cloudinary` for production/serverless.
- Never commit `.env.local` or real secrets.
