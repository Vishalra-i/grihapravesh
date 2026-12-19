# Griha Pravesh Web

Next.js (App Router, TypeScript, Tailwind) website with MongoDB for franchise waiting list and customer enquiries.

## Stack

- Next.js 16 (App Router) with TypeScript
- Tailwind CSS v4 with the Griha Pravesh brand tokens (defined in `src/app/globals.css`)
- MongoDB with Mongoose 9
- Zod 4 for server-side validation
- ESLint 10 with flat config (`eslint.config.mjs`)
- next/font for Montserrat (headings) and Manrope (body)

## Project structure

Root config: `eslint.config.mjs`, `postcss.config.mjs`, `next.config.mjs`, `tsconfig.json`.


```
src/
  app/
    api/
      enquiry/route.ts      POST: save customer enquiry
      franchise/route.ts    POST: save franchise application (duplicate check, honeypot)
    franchise/page.tsx      Franchise waiting list page
    layout.tsx              Root layout, fonts, metadata
    page.tsx                Home page
    globals.css             Tailwind v4 import and brand theme tokens
  components/
    EnquiryForm.tsx         Client form for customer enquiries
    FranchiseForm.tsx       Two-step client form for franchise applications
  lib/
    constants.ts            Statuses, investment ranges, categories
    ids.ts                  Application ID generator (GP-FR-YYYYMMDD-XXXX)
    mongodb.ts              Cached Mongoose connection
    validators.ts           Zod schemas
  models/
    CustomerEnquiry.ts
    FranchiseApplication.ts
```

## Requirements

- Node.js 20.9 or newer (22 LTS recommended). Next.js 16 does not run on Node 18.
- npm 10 or newer

## Getting started

1. Install dependencies

   ```bash
   npm install
   ```

2. Create your environment file

   ```bash
   cp .env.example .env.local
   ```

   Then set `MONGODB_URI` to your MongoDB connection string.

3. Run the development server

   ```bash
   npm run dev
   ```

   Open http://localhost:3000.

   Other scripts: `npm run build`, `npm run start`, `npm run lint`.

## MongoDB setup

Option A: MongoDB Atlas (recommended for production)

1. Create a free cluster at https://www.mongodb.com/cloud/atlas
2. Create a database user with a strong password (store it only in `.env.local` and your hosting dashboard).
3. Under Network Access, allow your server IPs. For Vercel, allow `0.0.0.0/0` while you test, then restrict it.
4. Copy the connection string into `MONGODB_URI`.

Option B: Local MongoDB

```
MONGODB_URI=mongodb://127.0.0.1:27017/
```

Collections are created automatically on the first write. Indexes are created by Mongoose when the models load.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | Yes | MongoDB connection string |
| `MONGODB_DB` | No | Database name (defaults to `griha_pravesh`) |
| `NEXT_PUBLIC_SITE_URL` | No | Public site URL for metadata |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | No | WhatsApp number for enquiry buttons |

Never commit `.env` or `.env.local`. They are listed in `.gitignore`.

## Business rules implemented

- Franchise applications from the same phone number are blocked for 30 days (`DUPLICATE_WINDOW_DAYS` in `src/lib/constants.ts`). The API returns HTTP 409.
- Every application gets a unique ID, for example `GP-FR-20261210-4837`.
- Consent is required and stored with a timestamp.
- A hidden honeypot field catches simple bots. Bot submissions get a success response but are not saved.
- The franchise page does not promise approval or returns.

## Admin panel

Open `/admin/login` and sign in with the super admin created by the bootstrap script.

Create the first super admin (run once):

1. Set `ADMIN_EMAIL`, `ADMIN_NAME` and `ADMIN_INITIAL_PASSWORD` in `.env.local` (12+ characters, not a common password).
2. Run `npm run create-admin`.
3. Sign in. You will be asked to choose a new password.
4. Delete `ADMIN_INITIAL_PASSWORD` from `.env.local`.

| Role | Franchise & enquiries | Export CSV | Delete | Users | Activity log |
| --- | --- | --- | --- | --- | --- |
| Super Admin | View, update | Yes | Yes | Yes | Yes |
| Manager | View, update | Yes | No | No | Yes |
| Sales Executive | View, update | No | No | No | No |
| Content Manager | No | No | No | No | No |

Included: dashboard with live charts, franchise and enquiry lists with search, filters and pagination, detail pages with status, assignment, follow-up dates and private notes, CSV export, user management, and an audit log of admin actions.

### Store management

Super Admins create store manager accounts from **Admin → Users**, selecting an existing outlet for each account. A store manager signs in at `/store/login` with their email and temporary password. They are prompted to set a new password on first sign-in. Add or edit outlet records under **Admin → Outlets**; only Super Admins can save outlet changes.

The store workspace at `/store` includes daily, monthly and all-time invoice totals, today's order count, low-stock alerts (5 units or fewer), and items without a sale in the previous 3 months. Managers can create store inventory items, record purchases (which add units to stock), and create invoices with an option to deduct stock automatically. Inventory, invoices and purchases are stored in separate MongoDB collections and every record is scoped to its outlet. Super Admins can review consolidated store totals at **Admin → All stores**; store managers cannot access that view or another store's records.

| Store role | Access |
| --- | --- |
| Store Manager | Inventory, purchases, invoices, and dashboard data for the assigned outlet only |

Invoice creation and purchases use MongoDB transactions so stock and financial records commit together. Use a MongoDB deployment that supports transactions (such as Atlas or a replica set). Invoice totals are gross recorded sales and do not subtract purchase costs, returns, tax or discounts.

Security: passwords use scrypt; sessions store only a SHA-256 hash of an HTTP-only cookie token and expire after 7 days; login locks out after 5 failures for 15 minutes; every page and action checks the session and role on the server; Server Actions are origin-checked by Next.js.

Limits to know: the login rate limiter is in memory, so it works for a single server instance. Use Redis before running several instances. Sessions are database-backed, so they survive restarts.

## Content management

Content Managers and Super Admins manage the catalogue and site text. Super Admins manage outlets.

- **Categories** (`/admin/categories`): add, rename, reorder and hide categories. A category that still has products cannot be deleted.
- **Products** (`/admin/products`): name, material, finish, colour, dimensions, description, featured flag, and a published switch. Drafts are hidden from the website.
- **Outlets** (`/admin/outlets`): the four existing outlets are created by `npm run create-admin`. Addresses, phones, hours and Google Maps links are added here. Until an address is entered, the website shows town and state only.
- **Promotional banners** (`/admin/banners`): short messages shown as a strip above the header on every public page.
- **Featured collections** (`/admin/collections`): tick *Show on the homepage* to feature a collection. Each has an image, description and link.
- **Inspiration gallery** (`/admin/gallery`): interior photographs tagged by room type. Shown on the homepage and the Inspiration page, with an optional link to matching products.
- **Website content** (`/admin/content`): homepage hero, the four "Why Griha Pravesh" points, About page text, franchise intro, contact details, footer text, social links and SEO title and description.

Product images are entered as `https://` links, up to 10 per product. Uploading files from the admin panel is not built yet; upload to your image host first and paste the links.

Products also have a product code (unique, e.g. GP-001), application (flooring, wall, outdoor), and their own search title and description.

Public pages: `/` (homepage), `/products`, `/products/[slug]`, `/collections`, `/inspiration`, `/outlets`, `/franchise`, `/about`. The header and footer, banners, and page text all come from the admin panel.

## Not yet included

- Image uploads (products and outlets currently take image links)
- Privacy policy and terms pages
- Product enquiry list and catalogue download
- The Surface Journal (blog)
- Mobile navigation menu (the header wraps on small screens but has no drawer yet)
- Email notifications to admin@grihapravesh.site
- Password reset by email

## Deployment (Vercel)

1. Push the repository to GitHub.
2. Import it in Vercel.
3. Add the environment variables from `.env.example` under Project Settings, then Environment Variables.
4. Deploy. Vercel runs `npm run build` automatically.
5. Point `grihapravesh.site` to the Vercel project under Domains.

## Testing checklist

- [ ] Home page loads and the enquiry form saves a document to `customerenquiries`
- [ ] `npm run create-admin` creates the super admin, and a second run changes nothing
- [ ] Admin login forces a password change on first sign-in
- [ ] A sales executive cannot export CSV, delete leads or open Users
- [ ] Franchise form step 1 blocks invalid phone and email
- [ ] Franchise form saves and shows an application ID
- [ ] Submitting the same phone again within 30 days returns the duplicate message
- [ ] Records remain after restarting `npm run dev`
- [ ] Mobile layout works at 375px width
