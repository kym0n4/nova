# Hova Visuals — Fabric 1.20.1

Hova Visuals is a client-side Minecraft visual and graphics utility mod. This build targets **Minecraft Java 1.20.1 + Fabric Loader** and Java 17.

## Included in version 0.2.0

- In-game settings screen opened with **Right Shift**.
- Reversible graphics presets: Balanced, Performance and Potato PC.
- Restore button returns graphics options to the values captured before applying a preset.
- Optional FPS, ping and XYZ coordinate HUD overlays.
- Windows installer places Hova Visuals and the matching Fabric API dependency in the selected Minecraft `mods` directory.
- All included features are client-side; there is no combat automation, reach/aim assistance, packet manipulation or anti-cheat bypass.

## Install

1. Install **Fabric Loader for Minecraft 1.20.1** using the official Fabric installer.
2. Close Minecraft and the launcher.
3. Download `Hova-Visuals-Installer.exe` from the latest successful **Hova Visuals Mod Installer** workflow artifact or GitHub Release.
4. Run the installer and select the Minecraft game directory. The default is `%APPDATA%\.minecraft`.
5. Start the Fabric 1.20.1 profile. Press **Right Shift** in-game to open Hova Visuals.

The installer includes Fabric API. It does not install Minecraft or Fabric Loader. If you use a custom launcher or separate game directory, select that directory in the installer.

## Build locally

Requires JDK 17 and Gradle 8.7:

```bash
gradle clean build
```

The mod JAR is written to `build/libs/hova-visuals-0.2.0.jar`.

## Notes

This is the first functional feature build, not a claim of feature parity with other visual clients. HUD toggles are session-only. Performance presets adjust selected vanilla graphics options; actual FPS improvement depends on hardware, world and other mods. Forge and Minecraft versions other than 1.20.1 are not included.
