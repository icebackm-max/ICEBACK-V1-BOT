import crypto from 'node:crypto';
export const PREFIX = process.env.PREFIX || '!';
const commands = new Map();
const add = (names, description, run) => names.split(/\\s+/).forEach(name => commands.set(name, {name, description, run}));
add('menu help commands', 'Show command menu', async ({reply}) => reply(menuText()));
add('ping', 'Check response time', async ({reply, started}) => reply('Pong! ' + (Date.now()-started) + 'ms'));
add('alive', 'Check bot status', async ({reply}) => reply('ICEBACK V1 is online.'));
add('about info', 'About this bot', async ({reply}) => reply('ICEBACK V1 WhatsApp Assistant'));
add('time', 'Show current time', async ({reply}) => reply(new Date().toLocaleString()));
add('date', 'Show current date', async ({reply}) => reply(new Date().toLocaleDateString()));
add('joke', 'Get a random joke', async ({reply}) => reply(['Why do programmers prefer dark mode? Because light attracts bugs.','There are 10 kinds of people: those who understand binary and those who do not.','A SQL query walks into a bar and asks: can I join you?'][crypto.randomInt(3)]));
add('coin flip', 'Flip a coin', async ({reply}) => reply(crypto.randomInt(2) ? 'Heads' : 'Tails'));
add('roll dice', 'Roll a six-sided die', async ({reply}) => reply('🎲 ' + crypto.randomInt(1,7)));
add('upper', 'Convert text to uppercase', async ({reply,text}) => reply(text ? text.toUpperCase() : 'Usage: !upper hello'));
add('lower', 'Convert text to lowercase', async ({reply,text}) => reply(text ? text.toLowerCase() : 'Usage: !lower HELLO'));
add('reverse', 'Reverse text', async ({reply,text}) => reply(text ? [...text].reverse().join('') : 'Usage: !reverse hello'));
add('wordcount', 'Count words', async ({reply,text}) => reply('Words: ' + (text.trim() ? text.trim().split(/\\s+/).length : 0)));
add('charcount', 'Count characters', async ({reply,text}) => reply('Characters: ' + [...text].length));
add('uuid', 'Generate UUID', async ({reply}) => reply(crypto.randomUUID()));
add('random', 'Random integer: min max', async ({reply,args}) => { const min=Number(args[0]||1), max=Number(args[1]||100); if(!Number.isSafeInteger(min)||!Number.isSafeInteger(max)||max<min||max-min>1000000000) return reply('Usage: !random 1 100'); reply(String(crypto.randomInt(min,max+1))); });
add('base64', 'Encode text as Base64', async ({reply,text}) => reply(text ? Buffer.from(text).toString('base64') : 'Usage: !base64 hello'));
add('unbase64', 'Decode Base64 text', async ({reply,text}) => { try { if(!text || !/^[A-Za-z0-9+/]*={0,2}$/.test(text)) throw Error(); reply(Buffer.from(text,'base64').toString('utf8')); } catch { reply('Invalid Base64 input.'); } });
add('c2f', 'Celsius to Fahrenheit', async ({reply,args}) => { const n=Number(args[0]); reply(Number.isFinite(n) ? n+'°C = '+(n*9/5+32).toFixed(2)+'°F' : 'Usage: !c2f 25'); });
add('f2c', 'Fahrenheit to Celsius', async ({reply,args}) => { const n=Number(args[0]); reply(Number.isFinite(n) ? n+'°F = '+((n-32)*5/9).toFixed(2)+'°C' : 'Usage: !f2c 77'); });
export function getCommand(name) { return commands.get(name.toLowerCase()); }
export function menuText() { return '╭━━〔 🤖 ICEBACK V1 〕━━╮\\nSmart WhatsApp Assistant\\n\\n' + [...new Map([...commands.values()].map(c=>[c.name,c])).values()].map(c=>'• '+PREFIX+c.name.split(' ')[0]+' — '+c.description).join('\\n') + '\\n\\nPowered by ICEBACK TECH'; }
