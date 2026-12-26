# Hova Visuals — LINE TEAM

Hova Visuals is a standalone desktop product, independent from NovaLauncher.

## Components
- `HovaVisualsApp/`: independent Windows desktop application (Electron), with its own window and installer.
- `fabric-1.20.1/`: Minecraft client-side mod for the in-game GUI and applying visual/performance settings.
- Future Forge/NeoForge and Minecraft-version builds will be separate targets.

## FPS Boost
The desktop app contains Balanced, Performance and Potato PC preset selection. Applying presets requires the companion in-game mod. Planned safe client-side optimizations include minimal particles, disabled clouds, reduced entity distance, lower biome blend and adjustable render distance. The mod must preserve previous user values and restore them when boost is disabled. Actual FPS gains vary by hardware, shaders, mods and world.

## Principles
- Original Hova branding, code and visual assets.
- Client-side visual and performance options only.
- No combat automation, reach/aim assistance, packet manipulation, anti-cheat bypass or process injection.
- Never claim loader/version support until CI builds and in-game smoke tests pass.

## Build
- Desktop app: see [HovaVisualsApp/README.md](../HovaVisualsApp/README.md).
- Fabric mod: see [fabric-1.20.1/README.md](fabric-1.20.1/README.md).
