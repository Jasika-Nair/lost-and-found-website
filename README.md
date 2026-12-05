# Campus Lost & Found Management System (MERN)

## Run it
Needs Node.js 18+ and MongoDB (local install, or a free MongoDB Atlas connection string).

```bash
# 1. Backend
cd backend
npm install
cp .env.example .env        # Windows: copy .env.example .env
# edit .env: set JWT_SECRET, ADMIN_PASSWORD (and MONGO_URI if using Atlas)
npm run seed -- --demo      # creates the admin and 8 sample items
npm run dev                 # http://localhost:5000

# 2. Frontend (second terminal)
cd frontend
npm install
npm run dev                 # open http://localhost:5173
```
Admin login: the ADMIN_EMAIL / ADMIN_PASSWORD from `.env`. Students use Register.

## Test
`cd backend && npm test` (MongoDB running). It DROPS the test database
(`lost_found_test`, or MONGO_URI_TEST).

## Deploy (single server)
`npm run build` in frontend, then run the backend with `NODE_ENV=production` over HTTPS.
It serves the built UI itself. Hosting frontend and API on different domains needs extra cookie/CORS changes.
Uploads are saved on local disk unless Cloudinary is set; ownership proofs are always on local disk,
so use a host with persistent storage.

## Structure
- `backend/` config, models, controllers, routes, middleware, utils, scripts, tests
- `frontend/src/` components (common, items, forms, admin), pages, admin, context, services, routes

## Choices where the specification was open or changed
- Login uses a JWT in an HTTP-only cookie with a CSRF header check.
- An item becomes CLAIM_PENDING (hidden from browse) when a claim is **approved**, so one unverified
  claim cannot hide it. It becomes RETURNED only on confirmed handover.
- Browse shows only available items, so there is no public status filter.
- Added: CANCELLED status for found reports, an AuditLog collection, `PATCH .../request-info`,
  claim reply/cancel endpoints, `DELETE /api/admin/items/:id` for entries with no history.
- Admin item routes also include list and get; lost-report update is `PATCH /api/admin/lost-reports/:id`.
- "Forgot password" (optional in the spec) is not built; users are told to contact the admin.
- Report photos are reachable by their random URL even before approval. Claim proofs are admin-only.
- Student ID format is not enforced (institution-specific).
