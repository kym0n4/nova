# Hova Visuals — LINE TEAM

Hova Visuals is a separate Minecraft client-side visual mod. NovaLauncher remains the installer/launcher; this project is the in-game mod.

## Product principles
- Original Hova branding and original implementation/assets. Do not copy Pulse Visuals source, assets, names, or proprietary code.
- Client-side visual features only. No combat automation, reach/aim assistance, packet manipulation, anti-cheat bypass, or other unfair-play features.
- Configurable, performance-conscious, and safe defaults. Features must be disabled by default where they can affect performance.

## Initial compatibility plan
Minecraft mod-loader compatibility is version-specific:
- Minecraft 1.20.1: Fabric and Forge.
- Minecraft 1.21.x: Fabric and NeoForge where supported by the selected Minecraft release.
- Keep loader-specific integrations separate from shared feature logic.

Forge is not the right assumption for every 1.21.x release; NeoForge is the actively maintained Forge-family target for modern versions. Exact patch versions will be pinned per release after dependency/build verification.

## UI direction
- Match Nova's dark graphite surfaces and signature Hova green accent.
- Left navigation: Overview, Combat Visuals, HUD, World, Profiles, Settings.
- Consistent cards, toggles, sliders, color pickers, keybind editor, searchable settings.
- In-game click-GUI and draggable HUD editor. Persist profiles locally.

## Feature roadmap
### Phase 1 — foundation
- Mod bootstrap and loader/version adapters.
- Configuration model, JSON persistence, keybind registration.
- Click-GUI shell, category navigation, searchable settings.
- HUD layout editor with drag, scale, and reset.

### Phase 2 — visual modules
- HUD: FPS, ping, coordinates, armor, potion status, target information (where available from client state).
- Crosshair customization.
- Particles and cosmetic hit feedback.
- World visuals: visual-only trails and configurable cosmetic effects.
- Per-feature color, opacity, scale, and enable controls.

### Phase 3 — polish
- Multiple named profiles, import/export, reset-to-default.
- Performance settings and compatibility checks.
- Localization (Russian and English), accessibility and UI scaling.

## Release requirements
- Build and test each Minecraft/loader target independently.
- Never claim a target is supported until its CI build and in-game smoke test pass.
- Package each loader/version as a separate mod artifact; NovaLauncher can offer the matching artifact.
- Keep third-party dependencies and their licenses documented.

## Next implementation milestone
Create the shared configuration/UI core, then add the first tested target (Minecraft 1.20.1 Fabric). Port the loader adapter to Forge 1.20.1 after the shared core passes tests. Add newer Fabric/NeoForge targets as separate CI matrix entries.
