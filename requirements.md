# VideoForge requirements

## Core user goal
A solo developer can enter a topic and creative preferences, generate several tailored game ideas, compare them, select one, and receive a practical Godot prototype plan with recommended assets and Godot YouTube research references.

## Required inputs
- Topic or rough premise.
- Target audience.
- Target platform.
- Tone.
- Game genre and scope.
- The genre/scope selector must include usable 3D Godot prototype options as well as 2D options.

## Generated idea shelf
Each generated idea must include:
- Title.
- Hook.
- Short summary.
- Suggested angle.
- A compact build signal such as scope, player fit, or implementation risk.

The interface must present multiple ideas as comparable cards and provide a clear selection action.

## Selected production board
For the selected idea, show:
- Concept summary.
- Gameplay loop and Godot implementation outline.
- Asset checklist covering Godot scenes, sprites, tilesets, UI, audio, particles, shaders, and scripts.
- For 3D concepts, the asset checklist must include 3D art and Godot 3D implementation features such as Camera3D, CharacterBody3D, CollisionShape3D, and WorldEnvironment.
- Godot YouTube research references and relevant search queries.
- At least three clickable direct Godot tutorial videos with title, channel, and why each is useful; search-result links may remain as backup only.
- At least three similar existing games with a short note explaining which design pattern is worth studying.
- When configured, an optional server-side YouTube Data API search should return up to three live Godot tutorial matches for the selected brief and label them as live sources.
- A practical next step for the Godot build.

## AI behavior
Use the managed Manus LLM through a server-side endpoint. Request structured JSON, validate it, and gracefully fall back to local deterministic examples if the service is unavailable or returns malformed output. Never expose the server credential in client code.

## YouTube behavior
Provide Godot-specific research links and queries rather than generic game-development results. Include a short usage note that research videos are references and any external assets must be licensed before reuse.

## Runtime and UX
- Responsive for everyday laptop use, including an 8 GB RAM HP 14.
- No login required for the first release.
- Generated sessions persist locally in the browser.
- The app should be usable even without a successful AI call. All fallback concepts must remain Godot-specific.
- AI requests must have a bounded timeout so the deterministic fallback appears promptly when the managed service is slow or unavailable.
- Keep UI fast and avoid heavy media downloads.
- Do not embed or download video media; use lightweight external YouTube links that open in a new tab.
- The YouTube API key must stay server-side; if it is missing, invalid, out of quota, or unavailable, keep the curated direct-video shelf working without blocking idea generation.

## Monetization
- Offer a one-time Prototype Launch Pack for $4.99 USD.
- Offer a Forge Pro subscription for $7.99 USD per month.
- Use Stripe Checkout in test mode first, with server-side session creation and a signature-verified webhook.
- Persist payment events and entitlements in the managed database so access does not depend only on browser storage.
- Keep a free tier available; free users may see a clearly labeled, non-intrusive sponsor/ad slot while paid Forge Pro users are ad-free.
- Do not claim that live ads are active until an approved ad-network publisher account and ID are configured.

## Owner customization
- Provide a visible Customize control for the owner without requiring a login in the first release.
- Allow the owner to choose a safe interface font, accent color, background color, panel color, text color, corner style, and content density.
- Save customization settings separately in browser `localStorage` under `videoforge-ui-settings` so visual preferences never overwrite generated sessions.
- Provide reset-to-default and explicit Save and apply behavior with a visible confirmation notice.
- Let the owner choose the free-tier sponsor placeholder location: monetization panel, after the creative brief, below the idea shelf, production board, footer, or hidden.
- The placement editor controls only the free-tier placeholder; Forge Pro must remain ad-free at every placement.
- Show an in-product ad setup guide explaining publisher approval, publisher/ad-unit IDs, consent, clear labeling, test mode, and the need to replace the placeholder with an approved network component before claiming live ads.

## Site feedback
- Provide a site-wide review area with a 1–5 star rating and written feedback form.
- Reviews should not require email, password, or a new account in the first release.
- Persist one review per browser customer key when the managed database is available, allowing the same visitor to update their review.
- Validate and length-limit review content server-side, and show only the reviewer's display name, rating, text, and date publicly.
