# [Shop Name] — Cricut Craft Shop

A small online shop for handmade Cricut products (tumblers, shirts, decals, signs, gifts). Customers can browse items, search, create an account, add items to a cart, and place orders.

> **Status:** Planning. This README is the blueprint. Claude Code should build **only the Phase 0 scaffold** described below. Everything else is built by hand, one GitHub issue at a time.

---

## Table of Contents

1. [How to Use This README](#1-how-to-use-this-readme)
2. [Guiding Principle: Boring Is Best](#2-guiding-principle-boring-is-best)
3. [Do We Need a Backend or Database?](#3-do-we-need-a-backend-or-database)
4. [Tech Stack](#4-tech-stack)
5. [Folder Structure](#5-folder-structure)
6. [How the Pieces Talk to Each Other](#6-how-the-pieces-talk-to-each-other)
7. [Data Model (Planned)](#7-data-model-planned)
8. [Product Images](#8-product-images)
9. [Pages and Navigation](#9-pages-and-navigation)
10. [API Endpoints (Planned)](#10-api-endpoints-planned)
11. [Authentication (Decided: Cookie Sessions)](#11-authentication-decided-cookie-sessions)
12. [Checkout Options (Decided: Order Request)](#12-checkout-options-decided-order-request)
13. [Phase 0: Scaffold Instructions for Claude Code](#13-phase-0-scaffold-instructions-for-claude-code)
14. [Roadmap for GitHub Projects](#14-roadmap-for-github-projects)
15. [Feature Brainstorm](#15-feature-brainstorm)
16. [Brainstorming Session Script](#16-brainstorming-session-script)
17. ["Advanced" Things Explained](#17-advanced-things-explained)
18. [Open Questions](#18-open-questions)

---

## 1. How to Use This README

**For me (the developer):**
1. Create an empty GitHub repo and clone it.
2. Put this README in the repo root.
3. Ask Claude Code: *"Read README.md and build the Phase 0 scaffold in section 13, including the 'Explain the scaffold' step. Do not build anything beyond Phase 0."*
4. Read `docs/SCAFFOLD-GUIDE.md` to learn how the pieces fit together.
5. Run it, check the acceptance criteria, commit, push.
6. Create a GitHub Project (board view) and turn each checkbox in [section 14](#14-roadmap-for-github-projects) into an issue.
7. Build the features myself, one issue at a time.

**For Claude Code:**
- Build only what section 13 asks for. Leave everything else as placeholder pages or `// TODO` comments that point to the roadmap.
- Follow the rules in section 2. If you think something outside those rules is truly needed, **stop and ask**, and explain what it is and why.
- Don't use TypeScript, and don't add libraries that aren't on the approved list.

---

## 2. Guiding Principle: Boring Is Best

The code should be easy to read for someone still learning. When in doubt, choose the plain, obvious option.

**Rules**

- **JavaScript only** (`.js` / `.jsx`). No TypeScript.
- **React basics only:** function components, `useState`, `useEffect`, `useContext`. No Redux, Zustand, React Query, or form libraries.
- **Plain `fetch`** for API calls, wrapped in one small helper file (`web/src/api.js`).
- **Plain controlled inputs** for forms.
- **Express routes talk straight to Prisma.** No service layers, repositories, controllers-vs-services split, or dependency injection.
- **One way to do each thing.** Use the same patterns everywhere.
- **Small files with clear names.** One component per file. One route file per resource.
- **Comments explain *why*, not *what*.**
- **No premature abstractions.** Copy-paste twice before making a helper.
- **Consistent errors:** API errors always return JSON shaped like `{ "error": "Human-readable message" }` with a sensible HTTP status code.
- **Ask before adding a dependency.** If a new package is needed, explain what it does, why plain code won't do, and what the simpler alternative would be.

**Approved dependencies**

| Where | Packages | Why |
|---|---|---|
| root | `concurrently` (dev) | Runs the web and API dev servers with one command |
| web | `react`, `react-dom`, `react-router`, `vite`, `@vitejs/plugin-react`, `tailwindcss`, `@tailwindcss/vite` | UI, routing, build tool, styling |
| api | `express`, `prisma`, `@prisma/client`, plus the SQLite driver adapter the current Prisma version requires, `dotenv` (only if Prisma's setup needs it) | Server, database |
| api (later phases) | `bcryptjs`, `express-session`, `multer` | Password hashing, login sessions, image uploads (explained in section 17) |
| api (added later) | `sharp`, `heic-convert` (#81); `yazl` (#61, approved 17DEC2026) | Photo processing (iPhone HEIC to WebP); writing the backup zip |

---

## 3. Do We Need a Backend or Database?

**Short answer: yes, a small one. But it doesn't need any *external* database or service.**

**Why a frontend-only app won't work:**
- **Login and user profiles** have to be checked somewhere the user can't tamper with. In a frontend-only app, "login" is just a flag in the browser that anyone can fake, and passwords would have nowhere safe to live.
- **Accounts must work across devices.** If a customer signs up on a phone and later logs in on a laptop, the account has to be stored somewhere other than one browser.
- **Orders have to reach her.** When a customer checks out, the order needs to be saved where she can see it.

**Why this stays simple:**
- **SQLite is just a file** (`api/prisma/dev.db`). There's no database server to install, no cloud database account, and nothing to pay for. It lives next to the code.
- **The Express API is one small Node app.** In production it can also serve the built React site, so the whole shop is **one app, one server, one deploy**.

**What *can* stay in the browser (no backend needed):**
- The **cart**, kept in React state and saved to `localStorage`, until checkout.
- **Search**, done by filtering the product list in the browser. A small shop will have tens or hundreds of products, not thousands.

**If you ever want zero backend:** the only real option is to drop login, profiles, and online orders, and make a static catalog site with a "contact me to order" form that uses an outside form service. That doesn't match the features listed here, so it isn't the plan.

---

## 4. Tech Stack

| Layer | Choice | Notes |
|---|---|---|
| Runtime | Node.js (current LTS, pinned in `.nvmrc`) | |
| Monorepo | npm workspaces | Two workspaces: `web` and `api` |
| Frontend | React + Vite | JavaScript template |
| Routing | React Router, **library mode** (`BrowserRouter` + `Routes`) | Don't use React Router's "framework mode" |
| Styling | Tailwind CSS via the official Vite plugin | Utility classes only; no extra config unless needed |
| Backend | Express (current major version) | ES modules (`"type": "module"`) |
| Database | SQLite through Prisma ORM | Single file, no server |
| Dev server restarts (API) | `node --watch` | Built into Node, so no `nodemon` |
| DB viewer | Prisma Studio (`npm run db:studio`) | Free GUI to see and edit data, handy for her |
| Hosting | **Railway**, Hobby plan, decided in #58, live since #60 | About $5/month. One volume (persistent disk) holds the SQLite file and `uploads/`. See section 14, Phase 7 and "The live site" |

> **Note for Claude Code:** Prisma's setup steps changed in recent major versions (config file, where the generated client lives, SQLite driver adapters). Follow the **official Prisma SQLite quickstart for whatever version gets installed**, not older tutorials.

---

## 5. Folder Structure

```
cricut-shop/
├── package.json              # npm workspaces root + scripts that run everything
├── .gitignore
├── .nvmrc                    # Node version
├── README.md
├── docs/
│   ├── SCAFFOLD-GUIDE.md     # plain-English walkthrough of the scaffold (written by Claude Code)
│   └── ADMIN-GUIDE.md        # step-by-step guide for the shop owner: photos, products, orders, backups
│
├── api/                      # Express + Prisma + SQLite
│   ├── package.json
│   ├── .env.example          # copy to .env (DATABASE_URL, PORT, SESSION_SECRET)
│   ├── prisma/
│   │   ├── schema.prisma     # database tables
│   │   ├── seed.js           # sample products for development
│   │   └── migrations/       # created by Prisma, committed to git
│   ├── uploads/              # (later) admin-uploaded images, gitignored
│   └── src/
│       ├── server.js         # starts the server (app.listen)
│       ├── app.js            # creates the Express app, mounts routes
│       ├── db.js             # one shared Prisma client
│       ├── routes/
│       │   ├── health.js     # GET /api/health
│       │   ├── products.js   # product routes
│       │   ├── auth.js       # (later) register/login/logout/me
│       │   ├── users.js      # (later) profile
│       │   ├── orders.js     # (later) checkout + order history
│       │   └── admin.js      # (later) her admin tools
│       └── middleware/
│           ├── requireLogin.js   # (later)
│           └── requireAdmin.js   # (later)
│
└── web/                      # React + Vite + Tailwind
    ├── package.json
    ├── index.html
    ├── vite.config.js        # React + Tailwind plugins, /api proxy
    ├── public/
    │   └── images/
    │       └── products/     # product photos (MVP)
    └── src/
        ├── main.jsx          # entry point
        ├── App.jsx           # all routes in one place
        ├── index.css         # Tailwind import + a few base styles
        ├── api.js            # tiny fetch helper (JSON in/out, cookies included)
        ├── context/
        │   ├── AuthContext.jsx   # current user (stub in Phase 0)
        │   └── CartContext.jsx   # cart items (stub in Phase 0)
        ├── components/
        │   ├── Layout.jsx        # NavBar + <Outlet /> + Footer
        │   ├── NavBar.jsx
        │   ├── SearchBar.jsx
        │   ├── ProductCard.jsx
        │   └── Footer.jsx
        └── pages/
            ├── HomePage.jsx
            ├── ProductPage.jsx
            ├── SearchPage.jsx
            ├── LoginPage.jsx
            ├── RegisterPage.jsx
            ├── ProfilePage.jsx
            ├── CartPage.jsx
            ├── CheckoutPage.jsx
            ├── OrderConfirmationPage.jsx
            ├── AboutPage.jsx
            └── NotFoundPage.jsx
```

---

## 6. How the Pieces Talk to Each Other

```
Development:
  Browser ──► Vite dev server (localhost:5173)
                 │  any request starting with /api is proxied ─►  Express (localhost:3001) ──► SQLite file

Production:
  Browser ──► Express (one server)
                 ├── /api/*   → API routes ──► SQLite file
                 └── /*       → built React files from web/dist
```

- The **Vite proxy** makes the browser think the web app and the API are the same site. That means **no CORS setup** and cookies just work.
- In production, Express serves `web/dist`. **One app to deploy.**

**Root scripts (planned):**

| Command | What it does |
|---|---|
| `npm install` | Installs everything for both workspaces |
| `npm run dev` | Starts API + web together (via `concurrently`) |
| `npm run build` | Builds the React app into `web/dist` |
| `npm start` | Runs the API in production mode (also serves `web/dist`) |
| `npm run db:migrate` | Applies database changes (Prisma migrate) |
| `npm run db:seed` | Loads sample products |
| `npm run db:studio` | Opens Prisma Studio to view and edit data |

---

## 7. Data Model (Planned)

Keep it to **four tables** for the MVP. Use plain strings instead of enums for statuses and roles; it's easy to understand and easy to change.

**User**
| Field | Type | Notes |
|---|---|---|
| id | Int | auto-increment |
| email | String | unique |
| passwordHash | String | never store the real password (section 17) |
| firstName, lastName | String | |
| phone | String? | optional |
| street, city, state, zip | String? | optional, used to pre-fill checkout |
| role | String | `"customer"` or `"admin"`, default `"customer"` |
| createdAt, updatedAt | DateTime | |

**Product**
| Field | Type | Notes |
|---|---|---|
| id | Int | |
| name | String | |
| description | String | |
| priceCents | Int | **store money as whole cents**, e.g. $24.99 = `2499` (section 17) |
| imageUrl | String | e.g. `/images/products/teacher-tumbler.jpg` |
| category | String | e.g. `"Tumblers"`, `"Shirts"`, `"Decals"` |
| isActive | Boolean | hide items without deleting them |
| allowsPersonalization | Boolean | shows a "personalization notes" box |
| createdAt, updatedAt | DateTime | |

**Order**
| Field | Type | Notes |
|---|---|---|
| id | Int | |
| userId | Int | belongs to a User |
| status | String | `"Received"`, `"In Progress"`, `"Ready"`, `"Shipped"`, `"Picked Up"`, `"Cancelled"` |
| totalCents | Int | |
| deliveryMethod | String | `"ship"` or `"pickup"` |
| shipName, shipStreet, shipCity, shipState, shipZip | String? | a copy taken at order time |
| customerNotes | String? | |
| createdAt, updatedAt | DateTime | |

**OrderItem**
| Field | Type | Notes |
|---|---|---|
| id | Int | |
| orderId | Int | belongs to an Order |
| productId | Int | belongs to a Product |
| productName | String | copy of the name at order time |
| priceCents | Int | copy of the price at order time |
| quantity | Int | |
| personalization | String? | e.g. "Name: Emma, Font: script, Color: pink" |

> **Why copy name, price, and address into orders?** If she changes a product's price next month, old orders should still show what the customer actually paid. That's normal practice for order records, not over-engineering.

**Phase 2 adds a fifth table:** `Session`, which stores login sessions so a server restart doesn't log everyone out (issue #23, see [section 11](#11-authentication-decided-cookie-sessions)).

**Later (only if needed):** `ProductImage` (multiple photos per product), `Favorite` (wishlist), `Review`.

---

## 8. Product Images

**The photo library (decided, #81–#86):**
- Photos are imported into one shared library, the `Photo` table. The same library feeds the examples Gallery (#85) and the product pictures (#86).
- **Import:** `npm run photos:import -- "<folder>"` takes iPhone HEICs as they are (or JPEG, PNG, WebP), so nobody has to resize or convert anything by hand.
- Each photo becomes three files in `api/uploads/photos/<fileKey>/`:
  - `master.jpg`: up to 3000px, kept so other sizes can be made later.
  - `large.webp`: 1600px, for the enlarged view and the product page.
  - `thumb.webp`: 480px, for grids and cards.

  They're stood upright, converted to sRGB, and have **all metadata removed, including the GPS location** iPhones record.
- Express serves `api/uploads/` at `/uploads` with year-long browser caching. A replaced photo gets a new fileKey, so a cached file never goes stale. Vite proxies `/uploads` in development.
- `api/uploads/` is **not in git**. On the server it must live on the **persistent disk** and be **backed up** along with the SQLite file. A database row without its folder is a broken picture.
- **Every image gets `alt` text.** Imported photos start with a placeholder, and #87 adds editing it.
- **Product pictures:** a product's `photoId` points at a library photo (#86). The older `imageUrl` (files in `web/public/images/products/`, used by the seed's placeholder SVGs) stays as the fallback for products without one.

**Admin page:** the photo library page (`/admin/photos`, #50 and #87) runs the same `processPhoto()` on uploaded files, so she can add, label, reorder, hide, replace and delete photos from her phone without the command line.

---

## 9. Pages and Navigation

**NavBar** (visible on every page, through `Layout.jsx`):

| Item | Behavior |
|---|---|
| Logo / shop name | → `/` |
| Home | → `/` |
| About | → `/about` |
| Search box | on submit → `/search?q=...` |
| Cart | → `/cart`, shows item count badge |
| Checkout | → `/checkout` (sends to login if signed out) |
| Profile | → `/profile`, only when logged in |
| Login | → `/login`, only when logged **out** |
| Logout | a **button**, not a page. Calls the API, clears user, goes home. Only when logged in |

On small screens the nav collapses into a simple "Menu" toggle button (a `useState` boolean, nothing fancier).

**Routes** (all defined in `App.jsx`):

| Path | Page | Login required? |
|---|---|---|
| `/` | HomePage: featured + all products grid | No |
| `/products/:id` | ProductPage: photo, description, price, add to cart | No |
| `/search?q=` | SearchPage: filtered product grid | No |
| `/login` | LoginPage | No |
| `/register` | RegisterPage | No |
| `/profile` | ProfilePage: view and edit info, order history | **Yes** |
| `/cart` | CartPage | No |
| `/checkout` | CheckoutPage | **Yes** |
| `/orders/:id` | OrderConfirmationPage | **Yes** |
| `/about` | AboutPage: her story, process, contact | No |
| `/faq` | FaqPage: FAQ & policies (ordering, payment, delivery, returns, privacy). Linked from the footer (#54) | No |
| `*` | NotFoundPage | No |
| `/admin/*` | (later) her product and order tools | **Admin only** |

---

## 10. API Endpoints (Planned)

All routes start with `/api`. All responses are JSON.

| Method | Path | Purpose | Phase |
|---|---|---|---|
| GET | `/api/health` | `{ ok: true }`, proves the API runs | **0** |
| GET | `/api/products` | All active products | **0** |
| GET | `/api/products/:id` | One product | **0** |
| POST | `/api/auth/register` | Create account | 2 |
| POST | `/api/auth/login` | Log in | 2 |
| POST | `/api/auth/logout` | Log out | 2 |
| GET | `/api/auth/me` | Who is logged in (or `null`) | 2 |
| GET | `/api/users/me` | My profile | 3 |
| PUT | `/api/users/me` | Update my profile | 3 |
| PUT | `/api/users/me/password` | Change my password | 3 |
| POST | `/api/orders` | Place an order from cart contents | 5 |
| GET | `/api/orders` | My orders | 5 |
| GET | `/api/orders/:id` | One of my orders | 5 |
| GET | `/api/admin/products` | All products, hidden ones too | 6 |
| GET | `/api/admin/products/:id` | One product, for the edit form | 6 |
| POST | `/api/admin/products` | Add a product | 6 |
| PUT | `/api/admin/products/:id` | Edit a product | 6 |
| PUT | `/api/admin/products/:id/active` | Hide or show a product | 6 |
| GET | `/api/admin/photos` | The whole photo library, hidden ones too | 6 |
| POST | `/api/admin/photos` | Upload photos to the library | 6 |
| PUT | `/api/admin/photos/:id` | Edit a photo's title, alt text, category and order | 6 |
| PUT | `/api/admin/photos/:id/active` | Hide or show a photo | 6 |
| POST | `/api/admin/photos/:id/replace` | Replace a photo's picture (same id) | 6 |
| DELETE | `/api/admin/photos/:id` | Delete a photo (refused while a product uses it) | 6 |
| GET | `/api/admin/orders?status=` | All orders, newest first (optionally one status) | 6 |
| GET | `/api/admin/orders/:id` | One order, with the customer's contact details | 6 |
| PUT | `/api/admin/orders/:id/status` | Change order status | 6 |

> **Important rule for orders:** the server **looks up prices from the database** when an order is placed. It never trusts prices sent from the browser, because anyone can edit those.

---

## 11. Authentication (Decided: Cookie Sessions)

> **Decision (04DEC2026, issue #12):** we use **Option A, cookie sessions** (`express-session` + `bcryptjs`). It's the most boring choice. Logout is trivial, it fits our one-server setup, and it doesn't need an outside service.

Phase 0 only included **stubs** (an empty `AuthContext`, placeholder Login/Register pages). Phase 2 builds the real thing as described below.

| Option | How it works | Verdict |
|---|---|---|
| **A. Cookie sessions** (`express-session` + `bcryptjs`) | Server remembers who's logged in; browser holds a session cookie it can't read from JavaScript | ✅ **Chosen.** The most boring option, logout is trivial, and it fits the single-server setup |
| B. JWT (JSON Web Tokens) | Server gives the browser a signed token | Not chosen. Logout and "kick this user out" are harder, and one small server doesn't need it |
| C. Hosted login (Auth0, Clerk, Firebase Auth, etc.) | An outside company handles login | Not chosen. Adds an external service and account, which goes against the "no external" goal |

### How it will work

**Passwords**
- Passwords are hashed with `bcryptjs` (cost factor 10) before saving (section 17). The real password is never stored.
- Emails are trimmed and lower-cased before saving or looking them up, so `Amy@Example.com ` and `amy@example.com` are the same account.
- Every failed login gets the same message, **"Email or password is incorrect."**, so nobody can use the login form to check whether an email has an account.

**What the session holds**
- The session stores only `userId`. `GET /api/auth/me` uses it to look up the user and returns their info **without** `passwordHash`.

**`express-session` settings** (set up once in `api/src/app.js`)

| Setting | Value | Why |
|---|---|---|
| `secret` | `process.env.SESSION_SECRET` | Signs the cookie so it can't be forged. Already in `.env.example` |
| `resave` | `false` | Don't re-save sessions that didn't change |
| `saveUninitialized` | `false` | Don't create a session (or cookie) until someone logs in |
| `rolling` | `true` | Each request resets the 7-day clock, so active customers stay logged in |
| `cookie.httpOnly` | `true` | JavaScript in the page can't read the cookie, which blocks a common kind of theft |
| `cookie.sameSite` | `"lax"` | Other websites can't send our cookie along with their requests (see CSRF below) |
| `cookie.secure` | `true` in production only | Cookie is only sent over HTTPS. Off in development because `localhost` uses plain HTTP |
| `cookie.maxAge` | 7 days | Logged-in customers stay logged in for a week after their last visit |

**Login and logout**
- **Login:** check the password, then call `req.session.regenerate()` before saving `userId`. This gives the user a brand-new session ID, which blocks *session fixation* (a trick where an attacker plants a session ID they already know before the victim logs in).
- **Logout:** call `req.session.destroy()` and clear the cookie. The session is gone on the server, so the old cookie is useless.

**Where sessions are stored**
- Development starts with `express-session`'s default in-memory store. It forgets everyone when the server restarts, which is fine while building.
- Issue #23 adds a `Session` table in `schema.prisma` (`sid` as the id, `data` as a JSON string, `expiresAt`) and a small `api/src/sessionStore.js` that extends `session.Store` with `get`, `set`, `destroy`, and `touch` using Prisma. Expired rows get deleted. This means **no extra session-store package**, and sessions show up in Prisma Studio.

**CSRF (cross-site request forgery)**
- CSRF is when another website tricks your browser into sending a request to our site with your login cookie. `sameSite: "lax"` stops the cookie from going along on cross-site POSTs. On top of that, our API only accepts JSON, and another site can't send JSON to us without a CORS "preflight" check, which we never allow. Together these are enough, so **no CSRF token library is needed**.

**Production notes** (for Phase 7)
- ✅ Set `SESSION_SECRET` to a long random string in production. **Done in #59:** the API refuses to start in production with `change-me` or anything under 32 characters, and `.env.example` shows how to make one. On Railway it goes in the Variables page, never in git.
- ✅ The host puts a proxy or HTTPS layer in front of the app (Railway does), so `app.set("trust proxy", 1)` is needed. Without it, Express thinks the connection is plain HTTP and won't send `secure` cookies, so login silently fails. **Done in #59**, production only.

**Not yet**
- "Forgot password" needs email sending, so it's a later feature. Until then, she can reset a password by hand in Prisma Studio.

### Phase 2 build order

Each issue and the files it touches:

| Issue | What | Files |
|---|---|---|
| #13–#16 | Register, login, logout, and `me` endpoints | new `api/src/routes/auth.js`; `api/src/app.js` (add `express-session`, mount `/api/auth`) |
| #17 | Load current user on start; `login`, `logout`, `register` | `web/src/context/AuthContext.jsx` |
| #18, #19 | Register and login pages | `web/src/pages/RegisterPage.jsx`, `web/src/pages/LoginPage.jsx` |
| #20 | Nav shows Login vs. Profile/Logout | `web/src/components/NavBar.jsx` |
| #21 | Redirect to login, then come back | new `web/src/components/RequireLogin.jsx`; `web/src/App.jsx` (wrap protected routes) |
| #22 | Block API routes for logged-out users | new `api/src/middleware/requireLogin.js` |
| #23 | Keep sessions across restarts | `api/prisma/schema.prisma` (`Session` model) + migration; new `api/src/sessionStore.js`; `api/src/app.js` |

---

## 12. Checkout Options (Decided: Order Request)

> **Decision (13DEC2026, issue #36):** we launch with **Option A, order requests**. There's no online payment and no payment code. Here's how it works:
> - The customer places an order, logged in, choosing **Ship** or **Local pickup**. It's saved with status `Received`.
> - She confirms the details (often a short conversation for custom work), then sends an invoice through PayPal, Venmo or Square, or takes cash at pickup.
> - **Shipping is added on her invoice.** The site shows only the item subtotal, with the note "Shipping (if any) is added to your invoice." Local pickup is free. `Order.totalCents` is the item subtotal.
> - **The server sets the prices.** `POST /api/orders` (#39) looks up every price in the database and never trusts a price sent by the browser. It copies names, prices and the address into the order, so later edits don't rewrite history.
> - **Statuses:** `Received` → `In Progress` → `Ready` → `Shipped` or `Picked Up` (or `Cancelled`). She changes them in Phase 6 (#52).
>
> Option B (Stripe Checkout) stays a possible later step. If it's added, the order flow stays the same and payment becomes one more step after the order is saved.

| Option | How it works | Verdict |
|---|---|---|
| **A. Order request (no online payment)** | Customer places the order; it's saved with status `Received`; she confirms details and sends an invoice (PayPal, Venmo, Square, cash at pickup) | ✅ **Recommended for launch.** Zero payment code, and it fits custom work where details often need a conversation |
| B. Stripe Checkout (hosted payment page) | App sends cart to Stripe, customer pays on Stripe's page, Stripe tells the app it was paid | ⚠️ A good *next* step. Adds an outside account and a "webhook" (section 17). **Never** build your own card form |
| C. Shopify, Etsy, or similar | Not a custom app at all | ❌ Out of scope for this project |

Either way, the cart lives in the browser (`localStorage`) until checkout, then becomes an `Order` in the database.

> Sales tax and business rules depend on her state. Worth a quick check with an accountant before taking payments. (I'm not a tax advisor.)

---

## 13. Phase 0: Scaffold Instructions for Claude Code

**Goal:** a running skeleton that proves web → API → database works end to end. **No auth, cart, checkout, or profile logic.**

### Build these

**Root**
- [ ] `package.json` with `"private": true`, `"workspaces": ["web", "api"]`, and the scripts from section 6
- [ ] `.gitignore`: `node_modules`, `.env`, `*.db`, `*.db-journal`, `web/dist`, `api/uploads`, OS junk files
- [ ] `.nvmrc` with the current Node LTS major version

**API (`api/`)**
- [ ] Express app split into `app.js` (setup + routes) and `server.js` (listen on `PORT`, default `3001`)
- [ ] `express.json()` middleware
- [ ] `GET /api/health` → `{ ok: true }`
- [ ] Prisma with SQLite, using the **current** official setup; `db.js` exports one shared client
- [ ] `schema.prisma` with all four models from section 7 (creating the tables now saves migrations later)
- [ ] First migration created and committed
- [ ] `seed.js` with 4–6 sample products (simple placeholder images in `web/public/images/products/`)
- [ ] `GET /api/products` (active only) and `GET /api/products/:id` (404 JSON if missing)
- [ ] A final error handler returning `{ error: "..." }` with status 500
- [ ] An unknown `/api/*` route returns `{ error: "Not found" }` with 404
- [ ] In production (`NODE_ENV=production`), serve `../web/dist` and send `index.html` for non-API routes
- [ ] `.env.example` with `DATABASE_URL`, `PORT`, `SESSION_SECRET` (unused for now)
- [ ] `dev` script uses `node --watch`

**Web (`web/`)**
- [ ] Vite React (JavaScript) app
- [ ] Tailwind via `@tailwindcss/vite`; `index.css` imports Tailwind
- [ ] `vite.config.js` proxies `/api` → `http://localhost:3001`
- [ ] `api.js`: small helpers `apiGet(path)` and `apiSend(path, method, body)` that use `fetch`, send and receive JSON, include cookies (`credentials: "include"`), and throw an `Error` with the server's `error` message when a request fails
- [ ] React Router (library mode) with **every route from section 9** wired to a page
- [ ] `Layout.jsx` with `NavBar`, an `<Outlet />`, and a simple `Footer`
- [ ] `NavBar.jsx` with all items from section 9. Login/Profile/Logout visibility reads from `AuthContext`, which returns `user: null` for now. Cart badge reads from `CartContext`, which returns an empty cart for now
- [ ] `SearchBar.jsx` navigates to `/search?q=...` on submit
- [ ] `HomePage` fetches `/api/products` and shows a grid of `ProductCard`s, with simple loading and error messages
- [ ] `ProductPage` fetches one product and shows it (the "Add to cart" button can be disabled with a TODO)
- [ ] `SearchPage` fetches products and filters by name/description/category in the browser (case-insensitive)
- [ ] Every other page: a heading plus a one-line `TODO` naming the roadmap phase that builds it
- [ ] A price helper: `formatPrice(cents)` → `"$24.99"`
- [ ] Clean, plain Tailwind styling: readable, mobile-friendly, nothing fancy

### Explain the scaffold

After the scaffold works, explain what was built so I can understand it and change it myself. Write for someone still learning: plain words, short sentences, and define any term the first time it appears.

**1. A short header comment at the top of every file you create** (2–4 lines) that says:
- what the file is for
- what uses it, or what it uses (e.g., "Imported by App.jsx", "Uses db.js to talk to the database")

**2. A walkthrough file at `docs/SCAFFOLD-GUIDE.md`** with these sections:

- [ ] **The big picture:** a short description and a simple text diagram of how the browser, Vite, Express, Prisma, and the SQLite file connect, in development and in production
- [ ] **Root files:** what the root `package.json`, npm workspaces, `.gitignore`, and `.nvmrc` do, and what each root script runs
- [ ] **The API, file by file:** `server.js`, `app.js`, `db.js`, each route file, the error handlers, and `.env` / `.env.example`. For each one: what it does, and when I'd edit it
- [ ] **The database:** what `schema.prisma` is, what each model and field means, what a migration is, what `seed.js` does, and how to open Prisma Studio
- [ ] **The web app, file by file:** `main.jsx`, `App.jsx`, `index.css`, `vite.config.js` (including the proxy), `api.js`, both contexts, each component, and each page. For each one: what it does, and when I'd edit it
- [ ] **Follow one request end to end:** trace what happens, step by step and naming each file it passes through, from opening the home page to the products appearing on screen
- [ ] **How routing works:** how a URL becomes a page, and how `Layout` keeps the nav bar on every page
- [ ] **How styling works:** how Tailwind classes work, with one example taken from the scaffold
- [ ] **Where future features go:** for each roadmap phase in section 14, which files I'll create or change
- [ ] **Common tasks, step by step:** add a new page, add a new API route, add a field to a database table (edit schema → migrate → use it), add a product, and add a product image
- [ ] **Troubleshooting:** the likely first-run problems (port already in use, missing `.env`, migration not run, images not showing) and how to fix each one
- [ ] **Glossary:** short definitions of every technical term used (e.g., workspace, proxy, route, middleware, ORM, migration, seed, component, props, state, context, hook)

**3. A short summary in chat** once you're done: the main parts in a few bullets, and a pointer to `docs/SCAFFOLD-GUIDE.md` for the details.

Keep the explanations about *this* project's actual code, not general tutorials. When you explain a choice, say why it's the boring-is-best option.

### Do **not** build
- Login, register, logout, sessions, or password logic
- Cart add/remove logic or checkout
- Profile editing
- Admin pages or image uploads
- Tests, Docker, CI, TypeScript, or extra libraries

### Acceptance criteria
- [ ] Fresh clone → `npm install` → `cp api/.env.example api/.env` → `npm run db:migrate` → `npm run db:seed` → `npm run dev` works with no errors
- [ ] `http://localhost:5173` shows the seeded products with images
- [ ] Clicking a product opens its page
- [ ] Searching filters products
- [ ] Every nav link reaches a page, and the nav stays on every page
- [ ] An unknown URL shows the 404 page
- [ ] `http://localhost:5173/api/health` returns `{ "ok": true }` (through the proxy)
- [ ] Claude Code updates this README's "Getting Started" section (below) with the exact working commands
- [ ] Every created file has a header comment
- [ ] `docs/SCAFFOLD-GUIDE.md` exists, covers every section listed under "Explain the scaffold," and matches the actual code

### Getting Started

You need **Node.js 24** (see `.nvmrc`; with nvm, run `nvm use`). Run these from the project root:

```bash
npm install                        # installs web + api packages, and generates the Prisma client
cp api/.env.example api/.env       # local settings (database file, port)
npm run db:migrate                 # creates api/prisma/dev.db with all the tables
npm run db:seed                    # adds the 5 sample products
npm run dev                        # starts the API (port 3001) and the web app (port 5173)
```

Then open **http://localhost:5173**. Check the API with http://localhost:5173/api/health, which should show `{"ok":true}`.

**Other commands**

| Command | What it does |
|---|---|
| `npm run db:studio` | Opens Prisma Studio in the browser so you can view and edit data |
| `npm run build` | Builds the React app into `web/dist` |
| `npm start` | Production mode: one Express server on port 3001 serves the API **and** `web/dist` (run `npm run build` first) |

**Notes**
- When you change `api/prisma/schema.prisma`, run `npm run db:migrate`. Prisma will ask you to name the change (for example, `add-is-featured`).
- `npm run db:seed` deletes all products and order items, then re-adds the samples. Don't run it on a real shop's database.
- Prisma is pinned to version 7.10.1. Its npm `latest` tag currently points to an 8.0 release candidate, so `npm install prisma` without a version would install a pre-release.
- `npm audit` shows 3 "high" warnings. All three come from one library inside the Prisma command-line tool, which only runs on your machine and is never part of the live site. Don't run `npm audit fix --force`, because it would downgrade Prisma.

Details on how everything fits together: [`docs/SCAFFOLD-GUIDE.md`](docs/SCAFFOLD-GUIDE.md).

---

## 14. Roadmap for GitHub Projects

**Suggested setup**
- **Board columns:** `Backlog` → `Ready` → `In Progress` → `Done`
- **Milestones:** one per phase below
- **Labels:** `frontend`, `backend`, `database`, `design`, `admin`, `bug`, `idea`, `question`
- **Rule of thumb:** an issue should take one sitting (1–3 hours). If it's bigger, split it.
- Each checkbox below is meant to become **one issue**.

### Phase 0: Scaffold *(Claude Code)*
- [ ] Generate the scaffold from section 13
- [ ] Read `docs/SCAFFOLD-GUIDE.md` and note anything confusing as a `question` issue
- [ ] Verify acceptance criteria, commit, push
- [ ] Create the GitHub Project, milestones, and labels

### Phase 1: Product Catalog
- [ ] Replace placeholder images with real product photos (resized)
- [ ] Write real product names, descriptions, prices in the seed file
- [ ] Category filter buttons on the home page
- [ ] Product page polish: bigger photo, description, "made to order" note
- [ ] "Featured" section on the home page (add `isFeatured` to Product)
- [ ] Empty search results message
- [ ] Loading and error states look consistent everywhere

**Photo library (added during Phase 1, 11–13DEC2026).** Her ~200 iPhone photos became one shared library that feeds both a gallery of past work and the product pictures:
- [x] Image processing helper: HEIC/JPEG to WebP sizes, GPS stripped (#81)
- [x] `Photo` model + optional `Product.photoId` (#82)
- [x] Bulk import script + serve `/uploads` (#83)
- [x] Lightbox component, click a photo to view it larger (#84)
- [x] Examples gallery page, photo IDs visible to admins (#85)
- [x] Products display their library photo (#86)
- [ ] Content handoff sheet: product details + photo picks from the shop owner (#88, waiting on her)
- [ ] Admin photo library: add, label, reorder, hide, replace, delete (#87, needs Phase 6's admin pieces)

### Phase 2: Accounts (Login / Logout)
- [ ] Decide auth approach (section 11) and note the decision in this README
- [ ] Register endpoint (hash password, reject duplicate email)
- [ ] Login endpoint
- [ ] Logout endpoint
- [ ] `GET /api/auth/me` endpoint
- [ ] `AuthContext`: load current user on app start, expose `login`, `logout`, `register`
- [ ] Register page with basic validation messages
- [ ] Login page
- [ ] Nav shows Login vs. Profile/Logout correctly
- [ ] `RequireLogin` wrapper component that redirects to `/login` and comes back afterward
- [ ] `requireLogin` middleware on the API
- [ ] Store sessions in SQLite so restarts don't log everyone out

### Phase 3: User Profile
- [ ] Profile page shows current info
- [ ] Edit form for name, phone, address
- [ ] Change email (check it's not taken)
- [ ] Change password (requires current password)
- [ ] Success and error messages

### Phase 4: Cart
- [ ] `CartContext`: add, remove, change quantity, clear
- [ ] Save cart to `localStorage` and load it on start
- [ ] "Add to cart" on product page, with quantity
- [ ] Personalization notes box for products that allow it
- [ ] Cart page with line items, quantities, subtotal
- [ ] Cart count badge in nav
- [ ] Handle products that were hidden or removed since being added

### Phase 5: Checkout & Orders
- [ ] Decide checkout approach (section 12)
- [ ] Checkout page: delivery method (ship / local pickup), address pre-filled from profile, notes
- [ ] Order review step
- [ ] `POST /api/orders` (server looks up real prices and computes the total)
- [ ] Clear cart after a successful order
- [ ] Order confirmation page
- [ ] Order history list on the profile page
- [ ] Order detail view with status

### Phase 6: Admin (For Her)
- [ ] Give one user the `admin` role (via Prisma Studio)
- [ ] `requireAdmin` middleware
- [ ] Admin link in nav (admins only)
- [ ] Admin product list
- [ ] Add/edit product form
- [ ] Hide/show product toggle
- [ ] Image upload with `multer` (runs uploads through `processPhoto()` from #81)
- [ ] Admin photo library (#87, listed under Phase 1's photo library)
- [ ] Admin order list (newest first, filter by status)
- [ ] Change order status

### Phase 7: Polish & Launch

> **Hosting decision (16DEC2026, #58): Railway, Hobby plan.**
> - **Cost:** $5/month, which includes $5 of usage. Estimated usage is about $2: an idle server uses about 120 MB of RAM, plus a 1 GB volume. The budget ceiling is $10/month. An email alert at about $6 gets set up in #60.
> - **Why Railway:** memory is billed by the minute, not capped at a plan size. In testing, processing one uploaded photo peaked near **570 MB**, more for iPhone HEIC files. That would crash a fixed 512 MB plan, and Render's next size up is $25. Railway also has a web dashboard, auto-deploys from GitHub, and HTTPS included.
> - **Persistent disk:** one Railway volume holds the SQLite file and `api/uploads/`. Hobby volumes go up to 5 GB, and about 0.5 GB is expected for her ~200 photos.
> - **Backups (corrected 17DEC2026, #60):** Railway's scheduled volume backups turned out to be **Pro-only** ($20+/month). On Hobby, the volume's Backups tab can only view, restore or delete backups that already exist. Railway's docs listed the schedules without saying so. **Decision (option A):** stay on Hobby, and #61 builds an admin-only **"Download backup"** button (the database plus all photos in one file), saved **monthly** somewhere off Railway. Railway's own backups are deleted with the volume or the account.
> - **Maintenance:** **weekly** at most: check the site loads and glance at Railway's usage page. **Monthly:** download a backup (#61, see "Backups" below), about 2 minutes.
> - **Also considered:**
>   - **Render:** $7.25, but its 512 MB plan is too small for photo uploads, and it keeps only 7 days of snapshots.
>   - **Fly.io:** cheapest, but setup and restores happen on the command line.
>   - **A plain VPS:** you'd handle OS updates and HTTPS yourself.

- [ ] About page content (her story, photos, contact)
- [ ] FAQ and policies page (custom-order returns, processing time, privacy)
- [ ] Mobile nav menu
- [ ] Favicon, page titles, basic meta description
- [ ] Accessibility pass: alt text, labels on every input, keyboard-usable nav
- [ ] Choose hosting (must allow a **persistent disk** for SQLite and uploads)
- [ ] Production `.env` with a strong `SESSION_SECRET`
- [ ] Deploy
- [ ] Simple backup plan: copy the `.db` file and `uploads/` on a schedule
- [ ] Custom domain

### The live site (#60, deployed 17DEC2026)

**Address:** https://api-production-45a5c235.up.railway.app (a free Railway address until the custom domain, #62). Railway project **genuine-illumination**, environment **production**, one service named **api**.

**For the shop owner:** how to use the admin pages day to day (photos, products, orders, backups) is in [`docs/ADMIN-GUIDE.md`](docs/ADMIN-GUIDE.md).

**How deploys work:** merging a pull request into `main` makes Railway rebuild and restart the site automatically. A deploy runs `npm run build` (the website), then `npm start` (database migrations, then the server). The site is unavailable for about a minute while it restarts, because a service with a volume can't run two copies at once. If the new version fails its health check (`/api/health`), Railway keeps the old one running.

**How it's set up** (in case it ever needs rebuilding):

| Where in Railway | Setting |
|---|---|
| Canvas | **One** service, `api`. Railway's import split the repo into `web` and `api` services; `web` was deleted, because the API serves the website too. |
| api → Settings → Source | **Root Directory:** empty (the whole repo, not `/api`) |
| api → Settings → Build | **Custom Build Command:** `npm run build`. **Watch Paths:** empty, so any change redeploys. |
| api → Settings → Deploy | **Custom Start Command:** `npm start`. **Healthcheck Path:** `/api/health` |
| api → Settings → Networking | Generated domain, port **8080** |
| api → Variables | `NODE_ENV=production`, `DATABASE_URL=file:/data/shop.db`, `UPLOADS_DIR=/data/uploads`, `SESSION_SECRET` (64 random characters, only in Railway), `MALLOC_ARENA_MAX=2`, `PORT=8080` |
| api-volume | Mount path **`/data`**, **5 GB** (the Hobby maximum; it can grow but never shrink) |
| Workspace → Usage → Usage limits | Compute **email alert $6**. No hard limit, so the shop is never shut off automatically. |
| Plan | **Hobby**, $5/month |

**Running a command on the live server** (e.g. making an admin):
1. Railway's command-line tool, without installing it globally: `alias railway="npx @railway/cli"` (once per terminal window).
2. One time only: `railway login --browserless`, then `railway link` (pick genuine-illumination → production → api). `railway ssh` needs an SSH key; make one with `ssh-keygen -t ed25519` (press Enter three times).
3. `railway ssh` opens a shell on the server, in `/app`. **npm isn't on that shell's PATH**, so put it there for the command:
   `PATH=/mise/installs/node/24.23.0/bin:$PATH npm run make-admin -- her@example.com`
   If Node is updated later and that folder changes, find the new one with `ls /mise/installs/node`.
4. `exit` to leave.

**Checked at launch:** pages and the API over HTTPS (http redirects to https); login with the `Secure` cookie; `make-admin`; a HEIC photo upload (under 10 seconds); and a redeploy, after which the photo and the login session were both still there.

### Backups (#61)

Railway's automatic backups are Pro-only, so the shop backs itself up with a button.

**Monthly routine (about 2 minutes):**
1. Log in as the admin, go to **Admin**, and click **Download backup**. You get one file, e.g. `shop-backup-2026-12-17.zip`, with the whole database (`shop.db`), every photo (`uploads/`), and `BACKUP-INFO.txt` (the date and how many accounts, products, orders and photos it holds).
2. Move it **off this computer** into a cloud drive folder (Google Drive, OneDrive, …). Keep the **last 3 months** and delete older ones.
3. Set a repeating calendar reminder, e.g. "Download shop backup", on the 1st of each month.

**Keep backups private:** they contain customers' names, emails and addresses. Passwords are only stored hashed.

**How it works:** `GET /api/admin/backup` (admins only: logged out gives 401, a customer gets 403). SQLite's `VACUUM INTO` makes a consistent copy of the database even while the site is in use. The zip is streamed straight to the browser, so a large backup never fills the server's memory.

**Restoring a backup.** This replaces everything on the live site with the backup's contents. Anything newer than the backup is set aside, not deleted.

1. **Unzip it** on your computer: right-click → **Extract All**, e.g. into `Downloads\shop-backup-2026-12-17\`. In WSL that folder is `/mnt/c/Users/simon/Downloads/shop-backup-2026-12-17/`.
2. **Make an upload folder on the server:** `railway ssh -- mkdir -p /data/restore` (set up `railway` first as in "Running a command on the live server" above).
3. **Upload the two items**, from inside the unzipped folder:
   `scp -r shop.db uploads api-production-45a5c235.up.railway.app@ssh.railway.com:/data/restore/`
   (The user name is the service's Railway address. Railway's SSH accepts `scp` with the same key.)
4. **Swap them in.** Run `railway ssh`, then:
   ```
   cd /data
   mv shop.db shop.db.before-restore
   mv uploads uploads.before-restore
   mv restore/shop.db shop.db
   mv restore/uploads uploads
   exit
   ```
5. **Redeploy:** Railway → api → Deployments → the top deployment's **⋯** → **Redeploy**. On start, `db:deploy` brings the restored database up to date if the code has newer migrations.
6. **Check the site:** log in, and check products, orders and photos. Once it's right, delete the old copies:
   `railway ssh -- rm -rf /data/shop.db.before-restore /data/uploads.before-restore /data/restore`

The same file moves were rehearsed in #61 (backup → wipe → restore on a copy: every account, product, order and photo came back, and logins worked). The `scp` upload in step 3 follows Railway's SSH docs and hasn't been run against the live site yet.

---

## 15. Feature Brainstorm

Ideas to pick from later. Each is tagged by effort: 🟢 easy, 🟡 medium, 🔴 needs something "advanced" (see section 17). Move the ones you like into the `Backlog` column with the `idea` label.

### Cricut-specific
- 🟢 **Personalization notes** on products (name, font, color) as one text box
- 🟡 **Structured personalization**: dropdowns for font and vinyl color, a text field for name
- 🟢 **Color swatch chart** image on product pages (vinyl and shirt colors available)
- 🟢 **"Made to order" processing time** shown on each product (e.g., "Ships in 5–7 days")
- 🟡 **Custom request form**: customer describes an idea; saved as a request she can quote
- 🔴 **Reference image upload** on custom requests (needs file uploads)
- 🟢 **Gallery page** of past custom work for inspiration
- 🟢 **Shop by occasion**: birthdays, weddings, teachers, holidays, team/spirit wear
- 🟡 **Bulk / event orders**: quantity-based pricing note or "request a quote" for 10+
- 🟢 **Care instructions** per product type (hand-wash tumblers, wash shirts inside out)
- 🟢 **Material info** (permanent vs. removable vinyl, HTV, sublimation)

### Shopping experience
- 🟢 Sort products (price, newest)
- 🟢 "Sold out" / "Unavailable" badge instead of hiding
- 🟡 Favorites / wishlist (needs a `Favorite` table)
- 🟢 "You might also like": other products in the same category
- 🟢 Gift note field at checkout
- 🟢 Local pickup option with pickup instructions
- 🟡 Coupon / discount codes
- 🟡 Multiple photos per product (needs `ProductImage` table)
- 🟢 Testimonials section on the home page (real customer quotes, added by her)
- 🟡 Customer reviews on products (logged-in customers who ordered it)

### Customer account
- 🟢 Order status tracker: Received → In Progress → Ready → Shipped/Picked Up
- 🟢 Re-order button on past orders
- 🔴 Email confirmations and status update emails (needs an email service)
- 🔴 Forgot password by email (needs an email service)
- 🟡 Delete my account

### For her (admin / business tools)
- 🟢 Dashboard: count of new orders, orders in progress
- 🟡 **Pricing calculator**: blank cost + vinyl cost + minutes of work × hourly rate → suggested price
- 🟡 Simple inventory of blanks (tumblers, shirts by size) with low-stock warnings
- 🟢 Printable packing slip for an order
- 🟡 Sales summary by month
- 🟢 Internal notes on an order (customer can't see them)
- 🟡 Export orders to CSV for bookkeeping

### Site basics
- 🟢 Contact page or section with social links (Facebook, Instagram, TikTok)
- 🟢 Announcement banner ("Holiday orders close Dec 15!")
- 🟢 Seasonal featured collection
- 🟢 Friendly 404 page
- 🟢 Policies page (returns on personalized items, privacy)

> **A business note, not a coding one:** many popular designs (sports teams, cartoon characters, brand logos) are trademarked or copyrighted. Keeping the catalog to original designs, or properly licensed ones, avoids trouble. (Not legal advice.)

---

## 16. Brainstorming Session Script

Use this with Claude (or any Claude Code session) to brainstorm **without writing code**. Paste:

> "Read README.md. Run a brainstorming session with me using section 16. Ask **one question at a time**, wait for my answer, and keep a running list. Don't write any code. At the end, give me a list of new GitHub issues (title + one-sentence description + label + phase) that I can copy into my project. Keep suggestions boring-is-best; if you suggest anything advanced, explain what it is and why it's needed."

**Questions to work through (ideally with her):**

*The business*
1. What does she sell most today? What does she *want* to sell more of?
2. Is most of her work ready-made items, custom orders, or both?
3. How do customers currently find and order from her (Facebook, word of mouth, Etsy, markets)?
4. What part of taking orders is most annoying today? (This is usually the best feature to build first.)

*Customers*
5. Who are her typical customers (teachers, moms, teams, brides, businesses)?
6. Do customers usually know exactly what they want, or need help deciding?
7. Local pickup, shipping, or both? Any delivery area limits?

*Orders & money*
8. Does she want to collect payment online at launch, or confirm details first and invoice?
9. How long does a typical order take? Does she need a cutoff before holidays?
10. Are there minimums or bulk pricing?

*Her time*
11. How many orders per week can she realistically handle?
12. Does she want to manage products herself, or will you add them for her at first?
13. What would she check on her phone each day?

*The site*
14. Name, colors, and style she likes? Any existing logo?
15. What should the About page say about her?
16. Which three features would make her say "this is worth it" on launch day?

---

## 17. "Advanced" Things Explained

These aren't fancy for the sake of it. Each one is the **simplest safe way** to handle a real need.

| Thing | What it is | Why it's needed |
|---|---|---|
| **Password hashing** (`bcryptjs`) | Turns a password into a scrambled string that can't be reversed | If the database file ever leaks, real passwords aren't exposed. Never store plain passwords. `bcryptjs` is chosen over `bcrypt` because it's pure JavaScript with no native build step to break |
| **Sessions + cookies** (`express-session`) | Server keeps a "who is logged in" record; browser holds a cookie that points to it | This is how login keeps working across page loads. `httpOnly` cookies can't be read by JavaScript, which blocks a common kind of theft |
| **Vite proxy** | Dev server forwards `/api` calls to Express | Avoids CORS errors and cookie headaches during development, with one config line |
| **Environment variables** (`.env`) | Settings kept outside the code | Secrets (like `SESSION_SECRET`) must never be committed to GitHub. Commit `.env.example`, never `.env` |
| **Prisma migrations** | Versioned files that describe each database change | Lets you change tables safely and keeps dev and production databases in sync |
| **Money in cents** | Store `$24.99` as `2499` | JavaScript decimals can round oddly (`0.1 + 0.2 ≠ 0.3`). Whole numbers avoid that entirely |
| **Server-side price lookup** | Checkout recalculates totals from the database | The browser can be edited by anyone; prices must come from the server |
| **File uploads** (`multer`) | Lets Express accept image files from a form | Needed only when she uploads product photos herself (Phase 6) |
| **Webhooks** (Stripe, if used) | Stripe calls your server to say "this order was paid" | The only reliable way to know a payment went through. Only needed if you choose online payment |
| **Email service** | Outside service that sends emails (confirmations, password resets) | Sending email reliably from your own server is hard. Only add it when a feature truly needs it |
| **Persistent disk hosting** | A server whose files survive restarts and redeploys | SQLite and uploaded images are files. Some hosts wipe files on each deploy, so check before choosing |
| **Backups** | Copies of the `.db` file and `uploads/` | Her orders and customer accounts live in one file. Lose it and they're gone |

---

## 18. Open Questions

Answer these as they come up and move the answers into the relevant section.

- [ ] Shop name, logo, and color scheme?
- [x] Order requests or online payments at launch? **Order requests, decided in #36** (section 12)
- [x] Shipping, local pickup, or both? **Both.** The customer picks at checkout, and shipping cost goes on her invoice (section 12)
- [x] Will she add products herself from day one, or is the seed file / Prisma Studio fine at first? **Herself, through the admin pages (#47, #87), after launch.** `seed.js` is development sample data only, and must never run on the live site (#5, #6)
- [ ] Roughly how many products at launch?
- [ ] Are most items personalized? (Affects how much Phase 4 personalization work matters)
- [ ] Guest checkout, or require an account? *(Plan assumes account required; it's simpler to build)*
- [x] Hosting budget and preference? (Must support a persistent disk) **Railway, about $5/month (budget up to $10), with low maintenance and monthly backups. Decided in #58** (section 14, Phase 7)
- [ ] Does she already sell somewhere (Etsy, Facebook Marketplace) that the site should link to?
