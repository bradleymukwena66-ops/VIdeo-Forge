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

## Run locally

```bash
corepack enable
corepack prepare pnpm@10.12.4 --activate
pnpm install --frozen-lockfile
pnpm dev
```

The app listens on port 3000. `pnpm build` creates the production client, and the root `Dockerfile` runs the production server for managed deployment.

## Payments and ads

Payment routes are server-side: `POST /api/checkout` creates Stripe Checkout sessions, `GET /api/entitlements` reads stored access, and `POST /api/stripe/webhook` verifies Stripe signatures before persisting payment events and entitlements in the managed MySQL-compatible database. The first release uses a browser-generated customer key instead of login, so cross-device account access should be added before treating this as a full account system.

Stripe remains in test mode until the integration is claimed and production keys/webhook configuration are supplied. Use Stripe's test card `4242 4242 4242 4242` for sandbox verification. Live ads are not active until an approved ad-network publisher account and publisher ID are configured; the free-tier sponsor slot is already present and intentionally non-intrusive.

## Validation

The current build has passed the Vite production build, Node syntax checks for the server and payment modules, `git diff --check`, Preview root/health checks, both Stripe test Checkout Session paths, malformed webhook rejection, responsive desktop/mobile screenshot checks, and isolated database migration/idempotency/entitlement checks.
