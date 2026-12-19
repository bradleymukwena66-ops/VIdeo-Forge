# VideoForge architecture

## Product architecture
VideoForge is a lightweight React/Vite web app with a small Node HTTP server. The browser owns presentation, local history, selection state, guest customer identity, and the production-board interaction. The server owns generation, Stripe Checkout session creation, entitlement lookup, and the `/api/stripe/webhook` handler so Manus and Stripe credentials never reach the browser. AI output is requested as structured JSON and validated/coerced into the UI's predictable shape; a deterministic local fallback keeps the product usable during transient service failures.

Generated sessions remain in `localStorage` for the no-login studio experience. Stripe payment events and entitlements persist in the managed MySQL-compatible database, with idempotent event IDs and plan/customer references. The current guest checkout associates a browser-generated customer key with the Stripe checkout email; accounts can be added later for cross-device access. The Prototype Launch Pack is a $4.99 one-time purchase and Forge Pro is a $7.99 monthly subscription. Free users retain the core studio with a clearly labeled sponsor slot; the actual ad network is intentionally not activated until a publisher account is supplied. YouTube recommendations use the optional server-side API with a curated direct-link fallback. The route manifest exposes `/`.

The owner-facing Customize panel stores visual settings separately under `videoforge-ui-settings`: font choice, accent/background/panel/text colors, corner radius, density, and free-tier ad placement. The active values are applied through CSS custom properties on the app shell, while the draft values are only committed after Save and apply. Ad placement is a presentation rule for one shared `AdSlot` component, so the free-tier placeholder can move between the monetization panel, creative brief, idea shelf, production board, or footer without duplicating network code. The Forge Pro entitlement gates the component off regardless of the saved placement.

The site-wide review area uses `/api/reviews` with a small server-side validation boundary. A guest browser's existing customer key is used as the review key, so a visitor can create or update one review without a login or email collection. Reviews persist in `vf_site_reviews` when the managed MySQL-compatible database is available; the local development fallback is in-memory only. Public responses expose display name, rating, text, and date, never the browser key.

## Design direction

Three possible styles were considered:
- **Signal Desk** — editorial dark studio with cobalt signal accents and dense utility panels. Probability: 0.06.
- **Warm Developer Notebook** — paper-like workspace with coral tabs and tactile cards. Probability: 0.05.
- **Midnight Control Room** — black-blue production console with electric chartreuse highlights and precise rails. Probability: 0.04.

Chosen direction: **Signal Desk**.

### Design Movement
A contemporary broadcast control room translated into a calm editorial workspace: high-contrast dark chrome, bright signal color, compact metadata, and cards that feel like production instruments rather than generic dashboards.

### Core Principles
1. **Make the next decision obvious.** Every idea card has one clear selection action and one visible reason to care.
2. **Show production reality.** Hooks, beats, assets, and research references sit next to each other instead of hiding in separate screens.
3. **Dense but breathable.** Use compact labels and structured rows, but preserve generous negative space around major decisions.
4. **Respect developer momentum.** Keep generation fast, provide a fallback, and make the selected idea immediately actionable.

### Color Philosophy
The base is an ink-black navy to reduce eye strain while giving bright content room to read. Electric chartreuse is the ownable signal color: optimistic, practical, and visible against darkness. Cool cobalt and soft lilac distinguish information and research from primary actions. Warm off-white text keeps the UI editorial rather than synthetic.

### Layout Paradigm
A left-to-right production rail: the narrow navigation rail establishes context, the wide middle column is the idea workbench, and the right column is a persistent “selected Godot signal” board. On narrow screens, the rail collapses and the board moves below the idea shelf.

### Signature Elements
- A chartreuse “signal dot” appears beside active/generated states.
- Numbered implementation beats use oversized monospace numerals.
- YouTube research appears as stacked “reference cards” with purpose tags and query chips.

### Interaction Philosophy
Every click should either narrow the decision or add production detail. Selection updates the right-hand board without a route change. The generate action is a contained burst of signal color, while loading and fallback states are explicit rather than silent.

### Animation
Use short 160–220ms fades and 8px upward reveals for cards. Stagger idea cards by 45ms. Avoid looping motion except a subtle pulsing signal dot during generation. Respect `prefers-reduced-motion` by removing transforms and delays.

### Typography System
Use `Inter` for UI copy and `IBM Plex Mono` for labels, beats, metrics, and query chips, loaded from Google Fonts with system fallbacks. Headlines are bold, tight, and sentence case. Labels are uppercase with 0.12em tracking. Body copy is 14–15px with 1.5 line height.

### Brand Essence
VideoForge is a fast creative planning desk for solo Godot developers and small game teams who want a strong game concept plus a practical feature, asset, and research plan in one pass.

Personality: **decisive, resourceful, focused**.

### Brand Voice
Headlines sound like a confident producer, not a marketing robot. CTAs use direct verbs.

Example lines:
- “Turn a loose thought into a buildable Godot plan.”
- “Pick the signal. We’ll map the work.”

### Wordmark & Logo
The wordmark uses a custom “VF” monogram where the V is cut by a small diagonal signal line. In the UI, the mark is rendered as a compact square with a chartreuse signal slash and the letters VF in mono.

### Signature Brand Color
Signal chartreuse `#c8f35a`.
