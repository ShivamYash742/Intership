This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.js`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

---

## Prisma + Clerk Authentication Setup

This project integrates Clerk authentication (Sign in/Sign up, Google) with Prisma and PostgreSQL for role-based access control (RBAC).

### 1) Environment variables (.env)

Add the following to a `.env` file in the project root:

```
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...

# Optional Clerk route config
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/auth/callback
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/auth/callback

# Database (PostgreSQL)
DATABASE_URL=postgresql://USER:PASSWORD@HOST:PORT/DBNAME?schema=public
```

### 2) Install dependencies

```
npm install @clerk/nextjs @prisma/client
npm install -D prisma
```

### 3) Prisma schema location

Schema file: `prisma/schema.prisma`

```
model User {
  id           String   @id @default(cuid())
  clerkUserId  String   @unique
  email        String   @unique
  role         String   @default("user")
  createdAt    DateTime @default(now())
}
```

### 4) Initialize and upload schema (Migrations)

Use migrations to apply the schema to your database:

```
npx prisma generate
npx prisma migrate dev --name init
```

If you already have an existing database and want to generate a schema from it:

```
npx prisma db pull
```

If you want to push local schema to the DB without creating a migration (not recommended for production):

```
npx prisma db push
```

### 5) Day-2 operations (cheat sheet)

- Generate Prisma Client after schema changes:
  - `npx prisma generate`
- Create a new migration:
  - `npx prisma migrate dev --name <change-name>`
- Reset database and re-apply migrations (destructive):
  - `npx prisma migrate reset`
- Inspect/modify data with Prisma Studio:
  - `npx prisma studio`
- Pull schema from existing DB:
  - `npx prisma db pull`
- Push schema to DB (no migration):
  - `npx prisma db push`

### 6) Promote a user to admin

New users are created with `role = "user"` on first sign-in. To promote a user to admin, update the row in your DB (via SQL or Prisma Studio):

```
-- Example SQL
UPDATE "User" SET role = 'admin' WHERE email = 'someone@example.com';
```

Or run `npx prisma studio` and edit the `User` record manually.

### 7) Auth & RBAC flow

- Sign-in/up via Clerk routes: `/sign-in`, `/sign-up`.
- After auth, users are redirected to `/auth/callback` which upserts a `User` record and redirects by role:
  - Admin → `/admin/dashboard`
  - User → `/dashboard`
- Protected layouts enforce access on the server:
  - `/dashboard/**` requires any authenticated user.
  - `/admin/**` requires `role = admin`, else redirects to `/unauthorized`.

### 8) Run locally

```
npm run dev
```

Open http://localhost:3000

### 9) Clerk quick notes

- In the Clerk dashboard, enable Google OAuth (if desired).
- Add your local URL (http://localhost:3000) to allowed redirect URLs.
- Ensure the environment variables above are set in `.env`.

---

## 🎯 Dashboard Features

### User Dashboard (`/dashboard`)

After signing in, regular users are redirected to `/dashboard` where they can:

- **View Profile Information**: See their name, email, user ID, and account status
- **Check Account Stats**: View account status, role, and member since date
- **Quick Actions**: Navigate to Home, Products, and Contact pages
- **Manage Account**: Access Clerk's UserButton for profile settings and sign out

**Access**: Available to all authenticated users

### Admin Dashboard (`/admin/dashboard`)

Admin users have access to a powerful management interface at `/admin/dashboard`:

#### Features:
- **User Statistics Dashboard**
  - Total registered users
  - Number of admins
  - Number of regular users
  - New users today

- **User Management Table**
  - View all registered users with email, role, and join date
  - Search users by email or Clerk ID
  - Promote users to admin role
  - Demote admins to regular user role
  - Real-time role updates

- **Role Management**
  - Click "Make Admin" to promote a user
  - Click "Remove Admin" to demote an admin
  - Changes are instant and reflected immediately

**Access**: Only users with `role: "admin"` in the database

---

## 👥 User Management

### Making Your First Admin

When you first sign up, you'll be a regular user. To become an admin:

**Option 1: Direct Database Update (Recommended for first admin)**

```bash
# Open Prisma Studio
npx prisma studio

# Navigate to the User table
# Find your user record
# Change the 'role' field from 'user' to 'admin'
# Save the changes
```

**Option 2: Using PostgreSQL directly**

```sql
-- Connect to your database and run:
UPDATE "User" SET role = 'admin' WHERE email = 'your-email@example.com';
```

**Option 3: Using the API (if you have another admin)**

An existing admin can promote you through the admin dashboard UI.

### Managing Users as Admin

Once you're an admin:

1. **Access Admin Dashboard**: Navigate to `/admin/dashboard`
2. **View All Users**: See complete list with roles and join dates
3. **Search Users**: Use the search bar to find specific users
4. **Update Roles**: 
   - Click "Make Admin" next to a user to promote them
   - Click "Remove Admin" to demote an admin to regular user
5. **Monitor Activity**: Check new user registrations and total counts

### Role-Based Access Control

- **Public Routes**: `/`, `/about`, `/products`, `/contact`, `/sign-in`, `/sign-up`
- **User Routes**: `/dashboard` (requires authentication)
- **Admin Routes**: `/admin/dashboard` (requires admin role)
- **Unauthorized Access**: Users without proper permissions are redirected to `/unauthorized`

---

## 🔒 Security Notes

- All admin routes are protected by server-side checks
- Role verification happens on both client and server
- Unauthorized access attempts are logged
- Admin API endpoints verify admin status before allowing operations
- User roles are stored securely in PostgreSQL via Prisma

---

## 🐛 Troubleshooting

### Users Not Appearing in Database

1. **Check Prisma Client**: Run `npx prisma generate`
2. **Verify Database Connection**: Visit `/api/test-db` to test connection
3. **Check Auth Callback**: Look for console logs when signing in
4. **Sync Schema**: Run `npx prisma db push` to sync schema

### Can't Access Admin Dashboard

1. **Verify Role**: Check your role in Prisma Studio (`npx prisma studio`)
2. **Update Role**: Manually set `role = 'admin'` for your user
3. **Clear Cache**: Sign out and sign in again
4. **Check Logs**: Look for authorization errors in terminal

### Role Updates Not Working

1. **Refresh Page**: After role update, refresh the admin dashboard
2. **Check API Response**: Open browser DevTools and check Network tab
3. **Verify Permissions**: Ensure you're logged in as an admin
4. **Database Connection**: Verify Prisma connection is working

---

## 📚 API Endpoints

### User Endpoints

- `GET /api/me` - Get current user's role and info
- `GET /api/test-db` - Test database connection (shows all users)

### Admin Endpoints

- `GET /api/admin/users` - Get all users (admin only)
- `PATCH /api/admin/users` - Update user role (admin only)
  ```json
  {
    "userId": "user-database-id",
    "role": "admin" | "user"
  }
  ```

---
