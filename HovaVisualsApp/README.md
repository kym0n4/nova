# Hova Visuals — Standalone Desktop App

Hova Visuals is an independent Windows desktop application. It is not embedded in NovaLauncher and does not require NovaLauncher to open.

## Windows installer

The Windows build creates a guided NSIS setup wizard branded **Hova Visuals**. The user can:
- choose the installation folder;
- create a Hova Visuals shortcut on the Windows desktop;
- create a shortcut in the Start menu;
- launch Hova Visuals after setup completes.

The installer is per-user and does not require administrator privileges by default. The setup executable is produced as `Hova-Visuals-Setup-0.1.0.exe` in `dist/`.

To build locally:
1. Install Node.js 20 or newer.
2. Run `npm install` in this folder.
3. Run `npm run dist`.
4. Find the installer in `dist/`.

The browser/Windows download location is controlled by the user's browser settings. The installer cannot silently place the downloaded setup file on the Desktop. Instead, setup creates a Desktop shortcut when installed.

## Development

- Run `npm start` to launch the app during development.

## FPS Boost

The first UI includes Balanced, Performance and Potato PC presets. At this stage preset selection is UI-only: applying Minecraft settings requires the companion Fabric/Forge mod. The mod will change supported client video options and restore the user's previous values when the boost is disabled. No fake FPS promises, registry tweaks, process injection, or anti-cheat interference.

## Architecture

- `HovaVisualsApp/`: independent Electron desktop application.
- `HovaVisuals/fabric-1.20.1/`: Minecraft client mod target.
- Future Forge/NeoForge builds are separate targets.
- NovaLauncher remains a separate project.
