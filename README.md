# VideoForge

VideoForge is a lightweight Godot game idea studio for turning a rough premise into a buildable prototype plan.

## What it does

- Generates three distinct Godot game directions from a brief.
- Shows hooks, summaries, core loops, scope, and player fit.
- Builds a selected-game board with Godot scenes, 2D art, Godot features, audio, UI, and polish tasks.
- Provides Godot 4 YouTube research links and search queries.
- Saves the current session locally in the browser and supports copying a complete build plan.
- Uses the managed AI service when available and a deterministic Godot fallback when it is not.
- Offers a $4.99 one-time Prototype Launch Pack and a $7.99/month Forge Pro subscription through Stripe Checkout.
- Keeps a free tier available with a labeled, non-intrusive sponsor slot; Forge Pro is ad-free.
- Includes an owner Customize panel for fonts, colors, corner style, density, and the free-tier sponsor location.
- Includes a site-wide review section with 1–5 star ratings and written feedback, persisted through the managed database when available.

## Run locally

```bash
corepack enable
corepack prepare pnpm@10.12.4 --activate
pnpm install --frozen-lockfile
pnpm dev
```

The app listens on port 3000. `pnpm build` creates the production client, and the root `Dockerfile` runs the production server for managed deployment.

## Payments and ads

Payment routes are server-side: `POST /api/checkout` creates Stripe Checkout sessions, `GET /api/entitlements` reads stored access, and `POST /api/stripe/webhook` verifies Stripe signatures before persisting payment events and entitlements in the managed MySQL-compatible database. The sandbox now uses reusable Stripe catalog Prices for both offers: Prototype Launch Pack (`$4.99` one-time) and Forge Pro (`$7.99` monthly). Live mode intentionally falls back to inline `price_data` until live-mode catalog Prices are created and configured. The first release uses a browser-generated customer key instead of login, so cross-device account access should be added before treating this as a full account system.

Stripe remains in test mode until the integration is claimed and production keys/webhook configuration are supplied. Use Stripe's test card `4242 4242 4242 4242` for sandbox verification. Live ads are not active until an approved ad-network publisher account and publisher ID are configured; the free-tier sponsor slot is already present and intentionally non-intrusive.

### How to connect a real ad network

The current app deliberately shows a placement preview rather than pretending that ads are live. To connect a network safely:

1. Choose a network, such as Google AdSense, and review its current publisher eligibility, site-approval, content, and traffic policies.
2. Create and verify the publisher account, add the production domain, and wait for approval.
3. Create an ad unit and record the publisher ID and ad-unit/slot ID. Treat those IDs as deployment configuration, not as user-editable content.
4. Replace the shared `AdSlot` placeholder with the network's approved script or component at the selected location. Keep any required server configuration and consent handling outside browser `localStorage`.
5. Clearly label the ad, avoid layouts that encourage accidental clicks, respect applicable privacy/consent requirements, and test with the network's test mode before production.
6. Verify that Forge Pro remains ad-free and check the layout at desktop and mobile widths before publishing.

Until those steps are complete, keep the in-product placement set to a preview or Off / hidden. The Customize panel saves the placement in `videoforge-ui-settings`; it does not activate a network or store a publisher secret.

## Site reviews

The public review section uses `GET /api/reviews` to load site feedback and `POST /api/reviews` to create or update one review per browser customer key. Visitors provide only a display name, rating, and short review; no email or password is requested. The server limits names and review length and persists records in `vf_site_reviews` when `DATABASE_URL` is configured. The no-database local fallback is intentionally in-memory and should not be treated as production storage.

## Validation

The current build has passed the Vite production build, Node syntax checks for the server and payment modules, `git diff --check`, Preview root/health checks, both Stripe test Checkout Session paths, malformed webhook rejection, responsive desktop/mobile screenshot checks, and isolated database migration/idempotency/entitlement checks.
