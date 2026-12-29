# Nova Visuals Overlay

A separate Electron desktop overlay for Minecraft Java Edition. The Fabric mod sends a local toggle request when Right Shift is pressed.

## Development launch

1. Install Node.js 20 or newer.
2. Open a terminal in `NovaVisualsApp`.
3. Run `npm install`.
4. Run `npm start`.
5. Start Minecraft with the Nova Visuals Fabric mod installed.

The overlay listens only on `127.0.0.1:47831`. The mod sends a POST request to its local `/toggle` endpoint. If the desktop app is not running, the mod falls back to its built-in in-game menu.

## Current scope

The standalone window, navigation shell, local bridge, Right Shift toggle and Escape/close behavior are implemented. Several pages are UI foundations; PARTY networking, cosmetics rendering, schematic preview/placement, and full live module editing are not implemented yet.
