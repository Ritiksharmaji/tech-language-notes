# Site Auto Matrix: Interview Prep Sheet

> My own project: a multi-tenant website builder and business platform.
> Code: `github.com/Ritiksharmaji/site-auto-matrix` · Full design doc in that repo: `docs/SYSTEM_DESIGN.md`
> Live: admin at `sites.onekampus.com`, client sites at `<slug>.onekampus.com` or the client's own domain.

---

## 1. The 30-second pitch

> "Site Auto Matrix is a **multi-tenant website builder and business platform**. From **one deployment**, an agency can create and manage many client websites. Each site gets its own subdomain like `advera.onekampus.com`, or the client's own domain with automatic HTTPS. It has three roles (Super Admin, Team Member and Client), 29 ready-made blueprints, a section and theme engine, enquiry capture with email/WhatsApp alerts, analytics and invoices. A site can also become a real **React/Next.js codebase**, edited in VS Code or in a browser editor and deployed through GitHub Actions. It's built with **Next.js 15, React 19, Prisma and PostgreSQL**, and it's live on AWS Lightsail behind Caddy."

## 2. The 2-minute story (problem → solution → result)

1. **Problem:** small schools, shops and companies need a website, but building and hosting one site at a time doesn't scale for an agency.
2. **Idea:** treat a website as **configuration, not code**. An industry *module* defines the sections, and each site only stores its choices (sections, theme, content) as JSON.
3. **Architecture:** one Next.js app serves the admin panel, the client portal and **every** client site. The middleware picks which part answers each request by reading the **Host header**.
4. **Security:** three layers (session → role → row scope), so one tenant can never see another's data.
5. **Growth:** added blueprints, then code websites (GitHub repo + Actions + signed webhook), a browser code editor (Code Studio), and "convert builder site to React/Next.js".
6. **Result:** live on a single 1 GB Lightsail server. A new client website exists the moment its database row is created.

## 3. Architecture to draw on the whiteboard

```
Browser ──> DNS (sites.onekampus.com, *.onekampus.com, custom domains)
        ──> Caddy (HTTPS, on-demand TLS for custom domains)
        ──> Next.js 15 (ONE app)
              middleware.ts  →  reads Host header
                ├─ platform host  → /admin, /portal, /studio   (JWT session check)
                ├─ <slug>.domain  → rewrite → /sites/<slug>      (builder site renderer)
                └─ code website   → rewrite → /code-sites/<slug> (static build files)
              server actions (zod-validated)  ·  /api/* (uploads, track, cron, webhooks)
        ──> PostgreSQL (Prisma, 13 models, JSONB for theme/content)
GitHub repo site-<slug> ── Actions build ── HMAC-signed webhook ──> platform installs build
Daily cron ──> /api/cron/billing (Bearer secret) ──> invoices + reminders
```

**Tech stack in one line:** Next.js 15 (App Router, server actions) · React 19 · TypeScript · Tailwind v4 (panel) + CSS variables (sites) · PostgreSQL + Prisma 6 · `jose` JWT + bcrypt · zod · nodemailer · WhatsApp Cloud API · Caddy · Docker · GitHub Actions.

**Data model (13 models):** `User`, `Client`, `Site`, `Enquiry`, `EnquiryNote`, `Notification`, `Asset`, `Activity`, `Invoice`, `PageView`, `SavedBlueprint`, `CodeProject`, `Deploy`.

---

## 4. Questions and answers

### A. Product and architecture

**Q1. What problem does it solve, and who uses it?**
An agency (Super Admin plus Team Members) creates and runs websites for many clients: schools, colleges, companies and shops. Clients log in to a portal to edit only their own content, see their enquiries and view their invoices. Visitors see the public site.

**Q2. Why one deployment for all sites, instead of one per client?**
- **Cost:** one server and one database serve hundreds of sites.
- **No infrastructure work per client:** creating a `Site` row *is* creating the website.
- **One codebase:** a fix or a new feature reaches every site at once.

The trade-off: all tenants share resources, so one very busy site affects the others. The scaling path covers that (Q26).

**Q3. How does multi-tenancy work technically?**
`src/middleware.ts` reads the **Host** header:
- If it's the platform host, the request continues to `/admin`, `/portal` and so on, with a session check.
- If it's `<slug>.onekampus.com`, the slug is the key. If it's a custom domain, the key is the host without `www.`.
- The middleware **rewrites** (not redirects) to `/sites/<key>/…`, so the address bar still shows the client's domain.
- `/api/*` is shared by every host, so sites can call `/api/track` on their own domain.

**Q4. Rewrite vs redirect: why rewrite?**
A redirect changes the URL in the browser, so the visitor would see `/sites/advera`. A rewrite is internal: the visitor keeps seeing `advera.onekampus.com` while Next.js serves the `/sites/[site]` route. It's also one round trip instead of two.

**Q5. What does "a website is configuration, not code" mean?**
- A **module** (`src/modules/school.ts`, `company.ts`, …) is a TypeScript definition: its sections, their fields and default text.
- A **site** stores only `enabledSections` (an ordered list), `theme` (JSONB), `content` (JSONB) and `automation` (JSONB).
- `buildRenderProps()` merges the stored values with the module defaults, and `SiteRenderer` renders one component per section *kind*: `hero`, `about`, `cards`, `faq`, `pricing`, and so on.
- **Adding a new industry is one file plus a registry entry. No migration, no new pages.**

**Q6. How does theming work without rebuilding CSS?**
The theme becomes **CSS variables** (`--primary`, `--bg`, `--radius`, `--heading-font`…) on the site's root element, and the style (`classic` / `modern` / `minimal`) is a class. Changing a colour is a database update, with no CSS build. The admin panel uses Tailwind. Public sites use CSS variables, because each site's theme is only known at runtime.

**Q7. What are blueprints?**
Ready-made complete websites (29 of them): a module, an ordered list of sections, a full theme, demo content and photos. Applying one creates an ordinary `Site` row: the module defaults are overlaid with the blueprint, then passed through the same validation as the builder (`cleanTheme`, `sanitizeContent`). "Save as blueprint" copies a site into `SavedBlueprint` but **clears brand contact details**, so one client's phone or email never leaks into another site. `npm run check:blueprints` validates all of them.

### B. Database

**Q8. Why PostgreSQL and not MongoDB?**
- Users, clients, invoices and enquiries are **relational**. I need foreign keys, joins and constraints (an invoice must belong to a real client).
- Site content and themes **differ per module**, so those columns are **JSONB**.
- So I get document-style flexibility *inside* a relational database, with one database to run and back up.

**Q9. JSONB downsides? How do you keep it safe?**
The database doesn't check the JSON's shape. So every write goes through validation: **zod** for server action input, and `cleanTheme()` / `sanitizeContent()` for theme and content, which drop unknown keys and unsafe links. Defaults merge field by field, so older sites never break when a section gains a new field.

**Q10. Why Prisma?**
Type-safe queries generated from the schema, migrations (`prisma migrate deploy` in production), and a seed script for demo data. It fits a TypeScript codebase well.

### C. Authentication and authorisation

**Q11. How does login work?**
1. bcrypt compares the password with the stored hash.
2. If it matches, a **JWT (HS256, `jose`) holding only `userId` and `role`**, valid for 7 days, goes into the `sp_session` cookie: **httpOnly, SameSite=Lax, Secure** in production.
3. Staff are redirected to `/admin` and clients to `/portal`.

The error message never says whether the email exists.

**Q12. Why a custom JWT instead of NextAuth or sessions in the DB?**
The middleware must check the session on every request. `jose` is small and edge-safe, and verifying a signature needs no database call. The app stays **stateless**, so I can add more app servers without a shared session store.

**Q13. JWTs can't be revoked. How do you deactivate a user instantly?**
The JWT only proves *who* you are. On every page and action, `getCurrentUser()` **reloads the user from the database** and rejects deactivated accounts. Deactivating someone takes effect on their next click, even though their cookie is still valid.

**Q14. Explain the three layers of authorisation.**
| Layer | Where | Stops |
|---|---|---|
| 1. Session gate | `middleware.ts` | Signed-out users reaching `/admin` or `/portal` |
| 2. Role gate | `requireStaff()`, `requireSuperAdmin()`, `requireClient()` | A client opening `/admin`, or a team member opening Billing |
| 3. Row scope | `clientScope()`, `siteScope()`, `enquiryWhere()` | Reading **another tenant's** data by guessing an ID |

Every **server action** repeats layers 2 and 3. Hiding a button is never the only protection.

**Q15. What is IDOR, and how did you prevent it?**
Insecure Direct Object Reference: changing `/sites/123` to `/sites/124` and seeing someone else's data. Every query is filtered by a scope:
- `SUPER_ADMIN` → everything
- `STAFF` → `{ ownerId: user.id }`
- `CLIENT` → `{ id: user.clientId }`

A record outside your scope returns **404, not 403**, so you can't even learn that it exists.

**Q16. How are team member limits stored and enforced?**
In `User.permissions` (JSONB): `maxClients`, `canPublish`, `canDeleteClients` and `allowedModules`. They are enforced **in the server actions** (`createClient`, `setPublished`, `deleteClient`); the UI only reflects them.

### D. Security

**Q17. Biggest security risks in a multi-tenant platform, and your answers?**
1. **Cross-tenant data access:** row scopes on every query and action (Q15).
2. **Customer JavaScript running next to the admin panel:** code websites and `custom.js` are served **only on the client's own host**. `/code-sites/…` returns 404 on the platform host, and internal rewrites carry a secret marker header. The session cookie is **host-only**, so it's never sent to client subdomains.
3. **Malicious uploads:** type detected from **magic bytes**, not the extension. SVG is blocked (it can carry scripts), the limit is 5 MB, and files are served with `X-Content-Type-Options: nosniff`.

**Q18. How do you trust the GitHub webhook?**
It's verified with **HMAC-SHA256** using a shared secret. Even then, the platform **downloads the build from GitHub itself** with its own token. It never trusts a file sent in the request.

**Q19. What do you check when unzipping a build?**
Path checks (no `..`, no absolute paths, to stop zip-slip), limits of 10,000 files / 300 MB, and an `index.html` must exist. The build is written to a temp folder and then swapped in.

**Q20. Other protections?**
- **CSRF:** server actions check the origin, and the cookie is SameSite=Lax.
- **Spam:** a hidden honeypot field, zod limits, and a rate limit of 10 posts per IP per 10 minutes on the public enquiry API.
- **CSV injection:** export cells starting with `= + - @` get a `'` prefix.
- **Unsafe links:** only `http(s)`, `mailto:`, `tel:`, `#` and `/` are allowed.
- **Cron:** a Bearer secret is required.
- **Audit:** an `Activity` table logs logins, edits and publishing.

### E. Features in depth

**Q21. Walk me through an enquiry from a visitor.**
1. The form posts to the `submitEnquiry` server action: honeypot check, zod validation, email or phone required, the site must exist.
2. An `Enquiry` is saved with status NEW, and the visitor sees "Thank you" right away.
3. `after()` from `next/server` runs the alerts **after the response is sent**: an email to the owner, an auto-reply to the visitor, and a WhatsApp alert.
4. Each alert is stored as a `Notification` row: **SENT / FAILED / LOGGED**. If SMTP or WhatsApp isn't configured, the message is LOGGED, so nothing is lost.

**Q22. How do you do analytics without cookies or storing IPs?**
`navigator.sendBeacon` sends to `/api/track`, and bots are dropped. `visitorHash = sha256(IP + user-agent + today's date + secret)`. The IP is **never stored**, and because the date is in the hash, the same visitor can't be followed across days. That gives unique-visitor counts while staying privacy-friendly.

**Q23. How does billing work? What if the cron runs twice?**
A daily cron calls `/api/cron/billing` with a Bearer secret:
- `generateDueInvoices` creates invoices up to 7 days ahead, numbered `INV-YYYY-NNNN`, and moves `nextDueDate` forward.
- `sendDueReminders` sends at most one reminder every 3 days per invoice.

It's **idempotent**: running it twice creates no duplicate invoices or reminders. Cycles are monthly, quarterly or yearly.

**Q24. How do custom domains get HTTPS automatically?**
**Caddy on-demand TLS.** The first visit to a new domain triggers a Let's Encrypt certificate. Caddy first calls the app's `ask` endpoint (`/api/caddy/ask`), which approves only domains that exist in `Site.customDomain`, so nobody can make the server issue certificates for random domains.

**Q25. What are code websites, and how does the pipeline work?**
A site whose source is a **private GitHub repo** (`site-<slug>`, React / Next.js / HTML template) instead of builder JSON:
1. Edit in VS Code, or in the browser with Code Studio, then `git push`.
2. **GitHub Actions** builds it. The build never runs on the server, because a React/Next build needs about 1–1.5 GB of memory and the server has 1 GB.
3. A signed `workflow_run` webhook arrives. The platform downloads the artifact, unzips it to `CODE_SITES_DIR/<siteId>/<deployId>/` and marks it LIVE.
4. **Rollback is instant:** only `liveDeployId` changes. The newest 5 builds are kept.
5. Caching: fingerprinted assets are cached for a year, and HTML is `no-cache`, so a deploy shows up at once.

**Q26. Code Studio: how does a browser editor commit safely when someone else pushed too?**
Monaco (VS Code's editor) runs in the browser. On save, the server re-reads the branch:
- If it **moved**, it compares each changed file's current blob SHA with the SHA the editor started from.
- **All the same** → commit on top of the new head (automatic rebase).
- **Any different** → show a conflict dialog (keep mine / use theirs).
- The ref update is **never forced**.

The React preview is compiled **in the browser** with esbuild-wasm and rendered on the **site's own origin** through `postMessage`, which has an origin check and `frame-ancestors`.

**Q27. How does "convert a builder site to React/Next.js" work?**
1. The server requests the page from itself with the site's own Host header, to get exactly what visitors see.
2. It strips the Next.js runtime scripts and downloads assets into `assets/`.
3. It parses the HTML and prints JSX: `class` → `className`, style strings → objects, one component per section.
4. It commits that to a repo.

The plain export goes live immediately (no downtime), then the GitHub build replaces it. "Switch back" restores the builder module, because the builder content was kept in the database.

### F. Scaling, trade-offs and what's next

**Q28. How would you scale it to thousands of sites?**
| Stage | Change |
|---|---|
| Thousands of sites | Managed Postgres (RDS), uploads on **S3 + CloudFront**, **2+ app servers behind a load balancer**. The app is stateless (JWT), so this is easy. |
| Heavy traffic | Cache public pages (**ISR / CDN**), revalidated on save or publish. Partition `PageView` by month or roll it up daily. |
| Many alerts | Move `after()` alerts to a **queue** (SQS / BullMQ) with retries. |

**Q29. What are the current limits, and what would you build next?**
- Online payments (Razorpay or Stripe): billing tracks invoices and reminders today.
- Multi-page sites (today each site is one page).
- Server-side code for code websites. Today they're static exports, and server mode would need a container per site.
- `submitEnquiry` should also check that the site is **published**.
- More modules: hospital, restaurant, real estate.

**Q30. What would you do differently if you started again?**
(Pick what you truly believe.) For example:
- Put uploads on **S3 from day one** instead of local disk, so the app is stateless from the start.
- Use a **job queue** for alerts and billing instead of `after()` + cron.
- Add **automated tests** for permissions earlier, since the row-scope rules are the most important code.

### G. Behavioural questions about this project

**Q31. What was the hardest problem?**
Pick one you can explain in detail:
- **Serving Next.js static exports through middleware rewrites.** Every path, `/_next/…` included, has to go to the right build. Trailing slashes needed special handling (`skipTrailingSlashRedirect`), and the middleware needed a cached "is this a code site?" lookup shared through `globalThis`.
- **Isolating customer JavaScript** from the admin origin: separate origins, a host-only cookie, a secret rewrite marker, and stripping scripts from admin previews.
- **A hydration error in the Next.js conversion.** An explicit `<head>` clashed with the tags Next.js adds, so the head tags are rendered in `<body>` and React 19 moves them up.

**Q32. How did you make sure new features didn't break existing sites?**
- New theme keys are optional, with defaults equal to the old look.
- A screenshot script (`scripts/screenshots.ts`) regenerates every page, and the demo sites were compared **pixel for pixel** after changes.
- `npm run check:blueprints` validates every blueprint.

**Q33. Did you build it alone? Did you use AI?**
Answer honestly. What matters is that **you can explain every decision**: why JSONB, why the three security layers, why builds run on GitHub Actions, why rewrite and not redirect. Practise opening the code and walking through:
- `src/middleware.ts` (host routing)
- `src/lib/permissions.ts` (scopes)
- `prisma/schema.prisma` (data model)
- `src/modules/*` + `SiteRenderer` (module engine)

---

## 5. Quick-fire one-liners

| Term | One line |
|---|---|
| Multi-tenant | Many customers share one app and one database, with strict data separation |
| Host-based routing | The middleware picks the site from the request's hostname |
| Rewrite | Serve a different internal route without changing the URL |
| JSONB | Binary JSON column in Postgres, which can be indexed and queried |
| IDOR | Reading someone else's record by guessing its ID |
| Row scope | A `WHERE` filter added to every query based on who is asking |
| HMAC | A hash with a shared secret that proves who sent a message |
| On-demand TLS | Issue the HTTPS certificate on the first request to a new domain |
| Idempotent | Running it twice gives the same result as running it once |
| `after()` | Next.js API to run work after the response has been sent |
| Stateless app | No session in server memory, so you can add servers freely |

## 6. Numbers to remember

- **1** deployment serves the admin panel, the portal and every client site
- **3** roles, **3** security layers
- **5** industry modules (School, University, Company, Shop, Tech)
- **29** built-in blueprints, **13** database models
- Last **5** builds kept for instant rollback
- **5 MB** upload limit, **10** enquiry posts per IP per **10** minutes
- Server: **1 GB** Lightsail, which is why builds run on GitHub Actions

## 7. Practice checklist

- [ ] Say the 30-second pitch without notes
- [ ] Draw the architecture in under 2 minutes
- [ ] Explain the three security layers with the `clientScope` example
- [ ] Walk through an enquiry end to end
- [ ] Explain the code-website pipeline and rollback
- [ ] Give the scaling answer in 4 steps
- [ ] Tell one "hardest problem" story (problem → what you tried → fix → result)
- [ ] Open `middleware.ts` and `permissions.ts` and explain them line by line
