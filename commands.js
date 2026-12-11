import crypto from 'node:crypto';

export const PREFIX = process.env.PREFIX || '!';
const commands = new Map();
const definitions = [];
const add = (names, category, description, usage, run) => {
  const aliases = names.split(/\s+/);
  const command = { name: aliases[0], aliases, category, description, usage, run };
  definitions.push(command);
  for (const alias of aliases) commands.set(alias.toLowerCase(), command);
};

const pick = items => items[crypto.randomInt(items.length)];
const mentionList = msg => {
  const context = msg.message?.extendedTextMessage?.contextInfo;
  return context?.mentionedJid || [];
};
const groupOnly = (isGroup, reply) => {
  if (!isGroup) { reply('This command only works in groups.'); return false; }
  return true;
};
async function getGroup(sock, chat) {
  return sock.groupMetadata(chat);
}
async function isAdmin(sock, chat, sender) {
  const metadata = await getGroup(sock, chat);
  return metadata.participants.some(p => p.id === sender && (p.admin === 'admin' || p.admin === 'superadmin'));
}
async function requireAdmin({ sock, msg, chat, isGroup, reply }) {
  if (!groupOnly(isGroup, reply)) return false;
  const sender = msg.key.participant || msg.key.remoteJid;
  if (!(await isAdmin(sock, chat, sender))) {
    await reply('Only group admins can use this command.');
    return false;
  }
  return true;
}

add('menu help commands', 'GENERAL', 'Show the command menu', '!menu', async ({ reply }) => reply(menuText()));
add('ping', 'GENERAL', 'Check bot response', '!ping', async ({ reply, started }) => reply('🏓 Pong! ' + (Date.now() - started) + ' ms'));
add('alive', 'GENERAL', 'Check whether the bot is online', '!alive', async ({ reply }) => reply('✅ ICEBACK V1 is online and ready.'));
add('about info', 'GENERAL', 'About this bot', '!about', async ({ reply }) => reply('🤖 ICEBACK V1\nA modular WhatsApp assistant built with Baileys.'));
add('time', 'GENERAL', 'Show current time', '!time', async ({ reply }) => reply('🕒 ' + new Date().toLocaleTimeString()));
add('date', 'GENERAL', 'Show current date', '!date', async ({ reply }) => reply('📅 ' + new Date().toLocaleDateString()));
add('uptime runtime', 'GENERAL', 'Show process uptime', '!uptime', async ({ reply }) => {
  const s = Math.floor(process.uptime());
  reply('⏱️ ' + [Math.floor(s / 86400) + 'd', Math.floor(s % 86400 / 3600) + 'h', Math.floor(s % 3600 / 60) + 'm', s % 60 + 's'].join(' '));
});
add('owner', 'GENERAL', 'Show configured bot owner', '!owner', async ({ reply }) => reply(process.env.OWNER_NAME || 'Bot owner has not configured OWNER_NAME.'));
add('joke', 'FUN', 'Get a random joke', '!joke', async ({ reply }) => reply(pick([
  'Why do programmers prefer dark mode? Because light attracts bugs.',
  'There are 10 kinds of people: those who understand binary and those who do not.',
  'A SQL query walks into a bar and asks: can I join you?',
  'Why did the developer go broke? Because they used up all their cache.'
])));
add('quote', 'FUN', 'Get a motivational quote', '!quote', async ({ reply }) => reply(pick([
  'Great things are done by a series of small things brought together. — Van Gogh',
  'It always seems impossible until it is done. — Nelson Mandela',
  'The secret of getting ahead is getting started. — Mark Twain',
  'Success is the sum of small efforts repeated day in and day out. — Robert Collier'
])));
add('flip coin', 'FUN', 'Flip a coin', '!flip', async ({ reply }) => reply(crypto.randomInt(2) ? '🪙 Heads' : '🪙 Tails'));
add('dice roll', 'FUN', 'Roll a six-sided die', '!dice', async ({ reply }) => reply('🎲 You rolled: ' + crypto.randomInt(1, 7)));
add('8ball', 'FUN', 'Ask the magic 8-ball', '!8ball Will I win?', async ({ reply, text }) => reply(text ? pick(['It is certain.','Ask again later.','Signs point to yes.','Very doubtful.','Without a doubt.','Better not tell you now.']) : 'Ask a question. Example: !8ball Will I win?'));
add('choose', 'FUN', 'Choose between options separated by |', '!choose tea | coffee', async ({ reply, text }) => {
  const options = text.split('|').map(s => s.trim()).filter(Boolean);
  reply(options.length >= 2 ? '🎯 I choose: ' + pick(options) : 'Give at least two options separated by |.');
});
add('upper', 'TEXT', 'Convert text to uppercase', '!upper hello', async ({ reply, text }) => reply(text ? text.toUpperCase() : 'Usage: !upper hello'));
add('lower', 'TEXT', 'Convert text to lowercase', '!lower HELLO', async ({ reply, text }) => reply(text ? text.toLowerCase() : 'Usage: !lower HELLO'));
add('reverse', 'TEXT', 'Reverse text', '!reverse hello', async ({ reply, text }) => reply(text ? [...text].reverse().join('') : 'Usage: !reverse hello'));
add('wordcount', 'TEXT', 'Count words', '!wordcount some text', async ({ reply, text }) => reply('Words: ' + (text.trim() ? text.trim().split(/\s+/).length : 0)));
add('charcount', 'TEXT', 'Count characters', '!charcount some text', async ({ reply, text }) => reply('Characters: ' + [...text].length));
add('uuid', 'TOOLS', 'Generate a UUID', '!uuid', async ({ reply }) => reply(crypto.randomUUID()));
add('random', 'TOOLS', 'Generate a random integer', '!random 1 100', async ({ reply, args }) => {
  const min = Number(args[0] ?? 1), max = Number(args[1] ?? 100);
  if (!Number.isSafeInteger(min) || !Number.isSafeInteger(max) || max < min || max - min > 1000000000) return reply('Usage: !random 1 100 (whole numbers; range up to one billion).');
  reply(String(crypto.randomInt(min, max + 1)));
});
add('base64', 'TOOLS', 'Encode text as Base64', '!base64 hello', async ({ reply, text }) => reply(text ? Buffer.from(text).toString('base64') : 'Usage: !base64 hello'));
add('unbase64', 'TOOLS', 'Decode Base64 text', '!unbase64 aGVsbG8=', async ({ reply, text }) => {
  if (!text || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(text)) return reply('Invalid Base64 input.');
  reply(Buffer.from(text, 'base64').toString('utf8'));
});
add('c2f', 'TOOLS', 'Convert Celsius to Fahrenheit', '!c2f 25', async ({ reply, args }) => {
  const n = Number(args[0]); reply(args[0] !== undefined && Number.isFinite(n) ? n + '°C = ' + (n * 9 / 5 + 32).toFixed(2) + '°F' : 'Usage: !c2f 25');
});
add('f2c', 'TOOLS', 'Convert Fahrenheit to Celsius', '!f2c 77', async ({ reply, args }) => {
  const n = Number(args[0]); reply(args[0] !== undefined && Number.isFinite(n) ? n + '°F = ' + ((n - 32) * 5 / 9).toFixed(2) + '°C' : 'Usage: !f2c 77');
});
add('groupinfo', 'GROUP', 'Show group information', '!groupinfo', async ({ sock, chat, isGroup, reply }) => {
  if (!groupOnly(isGroup, reply)) return;
  const g = await getGroup(sock, chat);
  reply('👥 ' + g.subject + '\nMembers: ' + g.participants.length + '\nDescription: ' + (g.desc || 'No description'));
});
add('admins', 'GROUP', 'List group admins', '!admins', async ({ sock, chat, isGroup, reply }) => {
  if (!groupOnly(isGroup, reply)) return;
  const g = await getGroup(sock, chat);
  const admins = g.participants.filter(p => p.admin).map(p => '• @' + p.id.split('@')[0]);
  await sock.sendMessage(chat, { text: '👑 Group admins\n' + (admins.join('\n') || 'No admins found.'), mentions: g.participants.filter(p => p.admin).map(p => p.id) });
});
add('tagall', 'GROUP', 'Mention all group members (admin only)', '!tagall announcement', async ctx => {
  if (!(await requireAdmin(ctx))) return;
  const g = await getGroup(ctx.sock, ctx.chat);
  const mentions = g.participants.map(p => p.id);
  const heading = ctx.text ? ctx.text + '\n\n' : '📢 Attention everyone\n\n';
  await ctx.sock.sendMessage(ctx.chat, { text: heading + mentions.map(id => '• @' + id.split('@')[0]).join('\n'), mentions });
});
add('kick', 'GROUP', 'Remove a mentioned member (admin only)', '!kick @member', async ctx => {
  if (!(await requireAdmin(ctx))) return;
  const targets = mentionList(ctx.msg);
  if (!targets.length) return ctx.reply('Mention the member you want to remove.');
  await ctx.sock.groupParticipantsUpdate(ctx.chat, targets, 'remove');
  await ctx.reply('✅ Removal request sent.');
});
add('promote', 'GROUP', 'Promote a mentioned member (admin only)', '!promote @member', async ctx => {
  if (!(await requireAdmin(ctx))) return;
  const targets = mentionList(ctx.msg);
  if (!targets.length) return ctx.reply('Mention a member to promote.');
  await ctx.sock.groupParticipantsUpdate(ctx.chat, targets, 'promote');
  await ctx.reply('✅ Promotion request sent.');
});
add('demote', 'GROUP', 'Demote a mentioned admin (admin only)', '!demote @admin', async ctx => {
  if (!(await requireAdmin(ctx))) return;
  const targets = mentionList(ctx.msg);
  if (!targets.length) return ctx.reply('Mention an admin to demote.');
  await ctx.sock.groupParticipantsUpdate(ctx.chat, targets, 'demote');
  await ctx.reply('✅ Demotion request sent.');
});

export function getCommand(name) { return commands.get(String(name).toLowerCase()); }
export function getCommandList() { return definitions; }
export function menuText() {
  const groups = new Map();
  for (const command of definitions) {
    if (!groups.has(command.category)) groups.set(command.category, []);
    groups.get(command.category).push(command);
  }
  const lines = ['╭━━〔 🤖 ICEBACK V1 〕━━╮', '│ Smart WhatsApp Assistant', '│ Prefix: ' + PREFIX, '╰━━━━━━━━━━━━━━━━━━╯', ''];
  for (const [category, items] of groups) {
    lines.push('┏━━〔 ' + category + ' 〕');
    for (const item of items) lines.push('┃ ' + PREFIX + item.name + ' — ' + item.description);
    lines.push('┗━━━━━━━━━━━━━━━━');
    lines.push('');
  }
  lines.push('Total commands: ' + definitions.length, 'Powered by ICEBACK TECH');
  return lines.join('\n');
}
