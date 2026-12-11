# ICEBACK-V1-BOT

A modular WhatsApp assistant built with Node.js and the Baileys WhatsApp Web library.

## Features
- QR-based WhatsApp Web pairing and persistent authentication.
- Automatic reconnect after temporary disconnects.
- Prefix-based command router and categorized menu.
- General, fun, text, utility and group-management commands.
- Group admin checks before tag-all, kick, promote and demote actions.
- GitHub Actions checks for JavaScript syntax and command-registry tests.
- Render Background Worker blueprint with persistent authentication storage.

## Commands
Run `!menu` in WhatsApp for the live command list. The current build contains a starter set of implemented commands; it is not yet a 450-command bot.

## Local setup
Requires Node.js 20 or newer.

```bash
npm install
npm run check
npm test
npm start
```

Scan the QR printed in the terminal using WhatsApp → Linked devices → Link a device.

## Render deployment
1. Push or merge the repository to GitHub.
2. In Render, choose **New → Blueprint** and select this repository.
3. Deploy the Background Worker defined in `render.yaml`.
4. Open worker logs and scan the QR code with WhatsApp.
5. Keep the persistent disk mounted at `/var/data`; the session is stored in `/var/data/auth`.

Set optional environment variables:
- `PREFIX` — command prefix (default `!`).
- `OWNER_NAME` — text returned by `!owner`.
- `LOG_LEVEL` — Pino log level (default `silent`).
- `AUTH_DIR` — authentication directory (Render sets this to `/var/data/auth`).

## Important
Baileys is an unofficial WhatsApp Web integration. WhatsApp compatibility and account access can change. Do not use the bot for spam, unsolicited bulk messages, harassment or privacy-invasive activity. Group moderation commands require the sender to be a group admin, and the bot itself must have the required group permissions.

Never commit the `auth/` directory, session credentials, or `.env` secrets.
