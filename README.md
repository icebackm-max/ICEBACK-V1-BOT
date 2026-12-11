# ICEBACK-V1-BOT

Node.js WhatsApp assistant using Baileys.

## Included
- QR-based WhatsApp Web pairing and persistent session folder.
- Automatic reconnect except after logout.
- Prefix command router with menu, status, date/time, fun, text, encoding, random and temperature-conversion utilities.
- Render Background Worker blueprint with persistent authentication disk.

## Local setup
Requires Node.js 20+.

```bash
npm install
npm run check
npm start
```
Scan the QR in the terminal using WhatsApp → Linked devices → Link a device.

## Render
Create a Blueprint from this repository. Keep the persistent disk mounted at `/var/data`, deploy, and scan the QR shown in worker logs. Do not commit auth files or secrets.

## Note
This is the initial working foundation, not 450 completed commands. Baileys is an unofficial WhatsApp Web integration; compatibility and account access can change. Avoid unsolicited bulk messaging and follow WhatsApp policies.
