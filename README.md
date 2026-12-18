# VideoForge

VideoForge is a lightweight Godot game idea studio for turning a rough premise into a buildable prototype plan.

## What it does

- Generates three distinct Godot game directions from a brief.
- Shows hooks, summaries, core loops, scope, and player fit.
- Builds a selected-game board with Godot scenes, 2D art, Godot features, audio, UI, and polish tasks.
- Provides Godot 4 YouTube research links and search queries.
- Saves the current session locally in the browser and supports copying a complete build plan.
- Uses the managed AI service when available and a deterministic Godot fallback when it is not.

## Run locally

```bash
corepack enable
corepack prepare pnpm@10.12.4 --activate
pnpm install --frozen-lockfile
pnpm dev
```

The app listens on port 3000. `pnpm build` creates the production client, and the root `Dockerfile` runs the production server for managed deployment.

## Validation

The current build has passed the Vite production build, Node syntax check, route manifest check, preview health check, and a live generation request that returned three structured Godot concepts with five Godot-specific asset groups and three research references.
