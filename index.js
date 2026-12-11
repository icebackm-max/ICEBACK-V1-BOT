import 'dotenv/config';
import makeWASocket, {DisconnectReason,useMultiFileAuthState} from '@whiskeysockets/baileys';
import pino from 'pino';
import qrcode from 'qrcode-terminal';
import {PREFIX,getCommand} from './commands.js';
const logger=pino({level:process.env.LOG_LEVEL||'silent'});
const authDir=process.env.AUTH_DIR||'./auth';
let retry;
async function start(){
 const {state,saveCreds}=await useMultiFileAuthState(authDir);
 const sock=makeWASocket({auth:state,logger,printQRInTerminal:false,browser:['ICEBACK V1','Chrome','1.0.0'],markOnlineOnConnect:false,syncFullHistory:false});
 sock.ev.on('creds.update',saveCreds);
 sock.ev.on('connection.update',({connection,lastDisconnect,qr})=>{
  if(qr) qrcode.generate(qr,{small:true});
  if(connection==='open') console.log('ICEBACK V1 connected.');
  if(connection==='close'){const code=lastDisconnect?.error?.output?.statusCode;if(code!==DisconnectReason.loggedOut){clearTimeout(retry);retry=setTimeout(()=>start().catch(console.error),3000);}else console.error('Logged out. Pair again.');}
 });
 sock.ev.on('messages.upsert',async({messages,type})=>{if(type!=='notify')return;for(const msg of messages){if(!msg.message||msg.key.fromMe)continue;const chat=msg.key.remoteJid;if(!chat||chat==='status@broadcast')continue;const body=msg.message.conversation||msg.message.extendedTextMessage?.text||msg.message.imageMessage?.caption||'';if(!body.startsWith(PREFIX))continue;const [name,...args]=body.slice(PREFIX.length).trim().split(/\\s+/);if(!name)continue;const cmd=getCommand(name);const reply=text=>sock.sendMessage(chat,{text:String(text)},{quoted:msg});if(!cmd){await reply('Unknown command. Send '+PREFIX+'menu.');continue;}try{await cmd.run({sock,msg,chat,args,text:args.join(' '),reply,started:Date.now()});}catch(err){console.error('Command error',err);await reply('Command failed. Please try again.');}}});
}
process.on('unhandledRejection',console.error);
process.on('SIGTERM',()=>{clearTimeout(retry);process.exit(0)});
process.on('SIGINT',()=>{clearTimeout(retry);process.exit(0)});
start().catch(err=>{console.error('Startup failed',err);process.exit(1)});
