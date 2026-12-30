# Nova Friends Server

Small Node.js REST relay for Nova Friends. It stores Nova accounts, friend requests and direct messages. No Minecraft server is started and no game-world hosting is involved.

## Run locally

```sh
cd NovaFriendsServer
npm start
```

The service listens on `0.0.0.0:47832`. Data is stored in `data/nova-friends.json`; set `NOVA_DATA_DIR` to move it.

## Deploy for internet use

Deploy this folder to a public VPS or container host. Put it behind HTTPS (Caddy, nginx, or a managed TLS proxy), persist `/app/data`, and set `PORT` as required by the host. Set `CORS_ORIGIN` to the exact launcher origin if browser clients are ever used. The desktop launcher uses HTTPS REST calls.

Set the public endpoint in NovaLauncher under Nova Friends settings. Do not expose the service without HTTPS. Back up the data directory.

## Identity and limitations

Nova account names are unique within this service but are not proof of ownership of a Mojang/Microsoft account. Minecraft UUID verification / Microsoft OAuth is not implemented. Passwords are scrypt-hashed and bearer tokens are held in memory; restarting the service invalidates active sessions, so users must sign in again. The launcher encrypts its saved token with Electron safeStorage, but also writes a local copy to `.minecraft/config/nova-social.json` so the Fabric mod can authenticate; protect that file and do not share it. The in-game chat opens with `K`. This initial service is intended for a small private community, not an audited public messaging platform.
