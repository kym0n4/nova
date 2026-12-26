# NovaLauncher 0.5.0 — LINE TEAM

Windows x64 desktop launcher package and assisted NSIS installer configuration.

Official installer branding:
- LINE TEAM
- «ТВОЙ МИР НАЧИНАЕТСЯ ЗДЕСЬ.»

## Build the Windows installer

On Windows 10/11 x64:
1. Install Node.js 20 or newer, including npm: https://nodejs.org/
2. Extract this project to a normal local folder (for example `C:\NovaLauncher`).
3. Double-click `BUILD-WINDOWS.bat`.
4. The generated installer will be `release\NovaLauncher-Setup-0.5.0.exe`.

The final installer is intended for end users and does not require Node.js.
Node.js/npm are needed only on the build computer. The first build downloads Electron
and electron-builder dependencies, so an internet connection is required.

## Installer behavior configured

- Assisted wizard with a welcome page.
- Russian installer language.
- Changeable installation directory.
- Installation progress page.
- Desktop shortcut.
- Start Menu shortcut under LINE TEAM.
- Launch NovaLauncher after installation.
- Uninstaller; user data is not automatically deleted on uninstall.
- Dark-green LINE TEAM installer artwork, header and app icon.

## Launcher functionality in this source

The original NovaLauncher UI is preserved; only the displayed version label is updated.
The source currently includes:
- Launcher sections for Home, Versions, Mods, Resource Packs, Server, Java and Settings.
- Local nickname and interface accent color persistence.
- Release version list from the official Minecraft version manifest.
- Local import of `.jar` mods and `.zip` resource packs.
- Modrinth catalog search and file download.
- Java detection and link to the official Eclipse Adoptium download page.
- Vanilla and Paper server file setup, explicit EULA acceptance and local server launch.

## Known feature limits

This source does not yet install or launch the Minecraft Java client itself.
Microsoft account authentication, automatic Java installation, and automatic Forge,
Fabric, NeoForge or OptiFine installation are not implemented. Do not treat the
version list as proof that a game client has been installed.

The `native/` Go folder is present in the source archive but is not wired into the
Electron `package.json` build pipeline at this time.

## Files

- `src/` — Electron launcher application.
- `native/` — separate Go-based prototype/assets from the source archive.
- `build/installer.nsh` — custom NSIS page text.
- `build/installerSidebar.bmp`, `build/installerHeader.bmp` — installer artwork.
- `build/icon.ico` — application and installer icon.
- `BUILD-WINDOWS.bat` — Windows build helper.

## Important

This archive is a project/build package, not the compiled EXE installer.
The EXE is created by running the build on Windows with the required npm
dependencies available.
