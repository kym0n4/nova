# Nova Friends — Forge 1.21.11

Client-side in-game messenger for NovaLauncher.

- Minecraft 1.21.11
- Forge 61.0.8 (the Forge build paired with OptiFine HD U J9)
- Java 21
- Default key: **K**, editable in Options → Controls → Key Binds → Nova Friends

## Build
Use JDK 21 and run `gradle build` (Gradle 9.5+). The JAR is written to `build/libs/`. Put it in the `.minecraft/mods` directory of a Forge 1.21.11 installation.

## Login
Sign in to Nova Friends in NovaLauncher first. After signing in to Nova Friends in NovaLauncher, the launcher writes `.minecraft/config/nova-social.json`; this mod reads that local session and uses the existing Nova Friends Server API. In the launcher's Friends page, use **Download and install mod** to install the latest published JAR into `.minecraft/mods` (and any matching NovaLauncher Forge 1.21.11 instance). The launcher chat and in-game chat use the same account. Do not share that file: it contains an access token.

The mod is a regular Forge client mod and does not link against OptiFine classes. Use only Forge/OptiFine versions explicitly marked compatible by the OptiFine release.
