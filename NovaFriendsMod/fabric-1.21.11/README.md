# Nova Friends — Fabric 1.21.11

Client-side Nova Friends messenger for Fabric.

- Minecraft 1.21.11
- Fabric Loader 0.18.1+
- Fabric API 0.139.5+1.21.11
- Java 21
- Default key: **K**, editable in Options → Controls → Key Binds → Nova Friends

## Build
Run `gradle build` with JDK 21. The mod JAR is written to `build/libs/`. Put it in the `.minecraft/mods` directory alongside Fabric API.

## Login
Sign in to Nova Friends in NovaLauncher first. The launcher writes `.minecraft/config/nova-social.json`; this mod reads that local session and uses the same Nova Friends Server API. The file contains an access token: do not share it.
