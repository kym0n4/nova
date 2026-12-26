# Hova Visuals — Fabric 1.20.1

Windows installer builds are published by the **Hova Visuals Mod Installer** GitHub Actions workflow.

## Requirements

- Minecraft Java Edition 1.20.1
- Fabric Loader for Minecraft 1.20.1
- Java 17 or newer for the game/runtime

The Windows installer places the Hova Visuals mod and its matching Fabric API dependency into the selected Minecraft `mods` folder. Install Fabric Loader for 1.20.1 first using the official Fabric installer. Choose the correct game directory if you use a custom launcher or game folder.

## Download the Windows installer

1. Open the repository's **Actions** tab.
2. Select **Hova Visuals Mod Installer**.
3. Open the latest successful run.
4. Download the `Hova-Visuals-Mod-Windows-Installer` artifact.
5. Run `Hova-Visuals-Installer.exe` and select your Minecraft directory if it is not the default.

GitHub Actions artifacts are build downloads, not permanent releases; they may expire.

## Build locally

From this directory, run:

```bash
gradle build
```

The mod JAR is generated in `build/libs/`.

## Current scope

This is an early client-side Fabric 1.20.1 build. The FPS settings controller is implemented as an initial reversible settings component, but it is not yet connected to an in-game menu. No FPS gain is guaranteed. Forge and other Minecraft versions are not included in this installer.
