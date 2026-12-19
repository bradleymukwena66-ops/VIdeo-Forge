# VideoForge research sources

These external sources were checked before adding direct video cards to the app.

- [How to make 3D Games in Godot](https://www.youtube.com/watch?v=ke5KpqcoiIU) — Brackeys. Verified as a Godot 3D tutorial covering greyboxing, physics, assets, scene workflows, collision, lighting, and cameras.
- [How to Use SIGNALS Correctly in Godot 4](https://www.youtube.com/watch?v=Q1w02E4H-as) — DevWorm. Verified as a Godot 4 signals tutorial with practical examples for node communication and custom signals.
- [Tilemap Tutorial — Create a 2D RPG in Godot 4](https://www.youtube.com/watch?v=-kfBkdv8Z2E) — Game Development Center. Verified as a Godot 4 TileMapLayer tutorial covering terrain sets, animated tiles, collisions, and depth.

The app links these videos directly rather than embedding them or relying only on a YouTube search page. It also presents similar-game inspiration such as Outer Wilds, The Witness, Return of the Obra Dinn, Into the Breach, Mini Metro, Papers, Please, Factorio, Baba Is You, and Opus Magnum, each with a short design pattern to study.

## Optional live YouTube search

VideoForge now supports an optional server-side YouTube Data API v3 search. When `YOUTUBE_API_KEY` is configured in the protected Webdev environment, each AI generation searches for up to three Godot 4 tutorial videos tailored to the brief. Results are direct `youtube.com/watch?v=...` links and are labeled `LIVE YOUTUBE` in the board. The key never enters the browser bundle. Missing keys, quota errors, or network failures use the verified curated video shelf instead.
