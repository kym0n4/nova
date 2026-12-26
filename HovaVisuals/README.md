# Hova Visuals — LINE TEAM

Hova Visuals is a separate desktop companion and Minecraft client-side mod. It does not run inside NovaLauncher.

## Components
- `HovaVisualsApp/`: standalone Electron desktop companion with its own Windows packaging workflow.
- `fabric-1.20.1/`: Minecraft Java 1.20.1 Fabric mod with an in-game menu and visual/performance controls.
- Forge/NeoForge and other Minecraft versions are separate future targets and are not included in the current installer.

## Current Fabric build (0.2.0)
- Open the in-game menu with **Right Shift**.
- Balanced, Performance and Potato PC graphics presets.
- Restore button for the graphics values captured before applying a preset.
- FPS, ping and XYZ coordinate HUD overlays.
- HUD preferences persist in `.minecraft/config/hova-visuals.json`.
- Windows installer places the mod and its matching Fabric API dependency in the selected Minecraft `mods` folder. Fabric Loader for Minecraft 1.20.1 must already be installed.

## Project status
This is an early functional build, not a feature-complete visual client. Target/armor/potion HUDs, combat particles and hit effects, world visuals, profiles, Forge support, and desktop-to-mod live control are not implemented yet. Do not treat those roadmap items as working features.

## Safety and design
- Original Hova branding, code and visual assets.
- Client-side visual and performance options only.
- No combat automation, reach/aim assistance, packet manipulation, anti-cheat bypass or process injection.
- Never claim loader/version support until CI builds and in-game smoke tests pass.

## Build and installation
- Desktop app: see [HovaVisualsApp/README.md](../HovaVisualsApp/README.md).
- Fabric mod: see [fabric-1.20.1/README.md](fabric-1.20.1/README.md).
- Windows mod installer workflow: [Hova Visuals Mod Installer](https://github.com/kym0n4/nova/actions/workflows/hova-visuals-mod.yml).
