# Hova Visuals — Fabric 1.20.1

Early client-side mod target. Requires JDK 17 and Gradle 8.x.

## Build
```bash
gradle build
```
The mod JAR is generated in `build/libs/`.

## FPS Boost controller
`FpsBoostController` provides reversible Balanced, Performance and Potato presets. It reduces particles/clouds and adjusts entity distance, biome blend and (Potato only) view distance. It snapshots the user's current settings and restores them when disabled.

The controller is an initial implementation and still needs in-game wiring, build verification and smoke testing. No FPS gain is guaranteed.
