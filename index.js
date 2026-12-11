import 'dotenv/config';
import makeWASocket, { DisconnectReason, useMultiFileAuthState } from '@whiskeysockets/baileys';
import pino from 'pino';
import qrcode from 'qrcode-terminal';
import { PREFIX, getCommand } from './commands.js';

const logger = pino({ level: process.env.LOG_LEVEL || 'silent' });
const authDir = process.env.AUTH_DIR || './auth';
let retryTimer;
let stopping = false;

function getMessageText(message = {}) {
  const m = message.ephemeralMessage?.message
    || message.viewOnceMessage?.message
    || message.viewOnceMessageV2?.message
    || message;
  return m.conversation
    || m.extendedTextMessage?.text
    || m.imageMessage?.caption
    || m.videoMessage?.caption
    || m.documentMessage?.caption
    || m.buttonsResponseMessage?.selectedButtonId
    || m.listResponseMessage?.singleSelectReply?.selectedRowId
    || '';
}

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState(authDir);
  const sock = makeWASocket({
    auth: state,
    logger,
    printQRInTerminal: false,
    browser: ['ICEBACK V1', 'Chrome', '1.0.0'],
    markOnlineOnConnect: false,
    syncFullHistory: false,
    generateHighQualityLinkPreview: false
  });

  sock.ev.on('creds.update', saveCreds);
  sock.ev.on('connection.update', ({ connection, lastDisconnect, qr }) => {
    if (qr) {
      console.log('\nScan this QR using WhatsApp → Linked devices → Link a device:\n');
      qrcode.generate(qr, { small: true });
    }
    if (connection === 'open') console.log('✅ ICEBACK V1 connected to WhatsApp.');
    if (connection === 'close' && !stopping) {
      const code = lastDisconnect?.error?.output?.statusCode;
      if (code === DisconnectReason.loggedOut) {
        console.error('WhatsApp session logged out. Delete the saved auth folder and pair again.');
        return;
      }
      clearTimeout(retryTimer);
      retryTimer = setTimeout(() => start().catch(err => console.error('Reconnect failed:', err)), 3000);
    }
  });

  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return;
    for (const msg of messages) {
      if (!msg.message || msg.key.fromMe) continue;
      const chat = msg.key.remoteJid;
      if (!chat || chat === 'status@broadcast' || chat.endsWith('@newsletter')) continue;
      const body = getMessageText(msg.message).trim();
      if (!body.startsWith(PREFIX)) continue;

      const [rawName, ...args] = body.slice(PREFIX.length).trim().split(/\s+/);
      if (!rawName) continue;
      const command = getCommand(rawName);
      const reply = text => sock.sendMessage(chat, { text: String(text) }, { quoted: msg });
      if (!command) {
        await reply('Unknown command. Send ' + PREFIX + 'menu to see available commands.');
        continue;
      }
      try {
        await command.run({
          sock, msg, chat, args, text: args.join(' '), reply,
          started: Date.now(), isGroup: chat.endsWith('@g.us')
        });
      } catch (error) {
        console.error('Command "' + rawName + '" failed:', error);
        await reply('That command could not be completed. Check the bot logs and try again.');
      }
    }
  });
}

process.on('unhandledRejection', error => console.error('Unhandled rejection:', error));
process.on('uncaughtException', error => console.error('Uncaught exception:', error));
for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => {
    stopping = true;
    clearTimeout(retryTimer);
    process.exit(0);
  });
}

start().catch(error => {
  console.error('Startup failed:', error);
  process.exit(1);
});
