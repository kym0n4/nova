# Hova Visuals — Standalone Desktop App

Hova Visuals is an independent Windows desktop application. It is not embedded in NovaLauncher and does not require NovaLauncher to open.

## Development
- Install Node.js 20+
- Run `npm install`
- Run `npm start`

## Windows installer
Run `npm run dist` to create an NSIS installer in `dist/`.

## FPS Boost
The first UI includes Balanced, Performance and Potato PC presets. At this stage preset selection is UI-only: applying Minecraft settings requires the companion Fabric/Forge mod. The mod will change supported client video options and restore the user's previous values when the boost is disabled. No fake FPS promises, registry tweaks, process injection, or anti-cheat interference.

## Architecture
- `HovaVisualsApp/`: independent Electron desktop application.
- `HovaVisuals/fabric-1.20.1/`: Minecraft client mod target.
- Future Forge/NeoForge builds are separate targets.
- NovaLauncher remains a separate project.
