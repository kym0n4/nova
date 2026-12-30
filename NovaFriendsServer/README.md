# Nova Friends Server

Node.js REST relay for Nova Friends. It stores Nova accounts, friend requests and direct messages. It does not start Minecraft servers or host game worlds.

## Run locally

```sh
cd NovaFriendsServer
npm start
```

The service listens on `0.0.0.0:47832`. Data is stored in `data/nova-friends.json`; set `NOVA_DATA_DIR` to move it. For local testing, enter `http://localhost:47832` in NovaLauncher.

## Deploy for internet use

1. Point a domain (for example `friends.example.com`) to your VPS public IP and allow inbound TCP 80/443 (UDP 443 is optional for HTTP/3).
2. Copy `.env.example` to `.env` and set `NOVA_DOMAIN` and `ACME_EMAIL`.
3. Run `docker compose up -d --build` from this folder. Caddy obtains and renews the HTTPS certificate automatically; account and message data are stored in a persistent Docker volume.
4. Enter `https://your-domain` in NovaLauncher → Friends.

Do not expose port 47832 directly to the public internet. Keep the Docker data volume backed up. The desktop launcher requires HTTPS for non-localhost servers.

## Identity, privacy and limitations

Nova account names are unique within this service but are not proof of ownership of a Mojang/Microsoft account. Minecraft UUID verification / Microsoft OAuth is not implemented. Passwords are scrypt-hashed. Messages are stored on this relay server and are not end-to-end encrypted; HTTPS protects them in transit. Bearer tokens are held in memory by the service, so restarting it invalidates active sessions and users must sign in again.

The launcher encrypts its saved token with Electron safeStorage, but also writes a local copy to `.minecraft/config/nova-social.json` so the Fabric mod can authenticate; protect that file and do not share it. The in-game chat opens with `K`.

This first release is intended for a small private community, not an audited public messaging platform.
