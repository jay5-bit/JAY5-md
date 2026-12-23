const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion, downloadMediaMessage } = require('@whiskeysockets/baileys');
const http = require('http');
http.createServer((req,res)=>res.end('JAY5-md running')).listen(process.env.PORT || 10000);
const PHONE = '256753799497'; // CHANGE THIS
const OWNER = 'JAY5';
const startTime = Date.now();
const logger = { level:'silent', trace:()=>{}, debug:()=>{}, info:()=>{}, warn:()=>{}, error:()=>{}, fatal:()=>{}, child:()=>logger };
const pick = a => a[Math.floor(Math.random()*a.length)];
const jokes=['Why did the phone go to school? To improve its contacts!','I told my WiFi we need space, now it wont connect.','Why do programmers hate nature? Too many bugs.'];
const facts=['Honey never spoils.','Octopus has 3 hearts.','Bananas are berries, strawberries are not.'];
const quotes=['Stay hungry, stay foolish.','Do it now, later becomes never.','Small steps every day.'];
const roasts=['Your aura is loading... still loading.','You bring everyone joy when you leave the chat.','Your phone battery lasts longer than your plans.'];
const compliments=['You have main character energy.','Your vibe is unmatched.','You make this group better.'];
const truths=['What is your biggest secret?','Who was your first crush?','What lie do you tell often?'];
const dares=['Send a voice note singing.','Text your crush hi.','Change your DP for 1 hour.'];

async function start(){
 const {state,saveCreds}=await useMultiFileAuthState('session');
 const {version}=await fetchLatestBaileysVersion();
 const sock=makeWASocket({version,auth:state,logger,browser:['Ubuntu','Chrome','20.0.04'],printQRInTerminal:false});
 sock.ev.on('creds.update',saveCreds);
 let asked=false;
 sock.ev.on('connection.update',async u=>{
  console.log('Connection:',u.connection||'...');
  if(u.connection==='connecting'&&!sock.authState.creds.registered&&!asked){asked=true;setTimeout(async()=>{try{console.log('YOUR PAIRING CODE:',await sock.requestPairingCode(PHONE));}catch(e){console.log('Pairing error:',e.message);}},4000);}
  if(u.connection==='open')console.log('CONNECTED! Bot is live');
  if(u.connection==='close'){const c=u.lastDisconnect?.error?.output?.statusCode;console.log('Closed:',c);if(c!==DisconnectReason.loggedOut)setTimeout(start,5000);}
 });
 sock.ev.on('messages.upsert',async({messages})=>{
  const m=messages[0]; if(!m.message)return;
  const jid=m.key.remoteJid; const isGroup=jid.endsWith('@g.us');
  const ctx=m.message.extendedTextMessage?.contextInfo||{};
  const text=m.message.conversation||m.message.extendedTextMessage?.text||m.message.imageMessage?.caption||'';
  if(!text.startsWith('.'))return;
  const args=text.trim().split(/\s+/); const cmd=args[0].toLowerCase(); const q=args.slice(1).join(' ');
  const reply=t=>sock.sendMessage(jid,{text:t},{quoted:m});
  const target=(ctx.mentionedJid&&ctx.mentionedJid[0])||ctx.participant||(q.replace(/[^0-9]/g,'')?q.replace(/[^0-9]/g,'')+'@s.whatsapp.net':null);
  try{
   if(cmd==='.ping'||cmd==='.ping2')return reply('Pong! 🏓 JAY5-md alive');
   if(cmd==='.alive')return reply('✅ JAY5-md online!');
   if(cmd==='.owner')return reply('👑 Owner: '+OWNER);
   if(cmd==='.repo')return reply('JAY5-md by '+OWNER);
   if(cmd==='.jid'||cmd==='.id')return reply('JID: '+jid);
   if(cmd==='.time')return reply('🕐 '+new Date().toLocaleString('en-GB',{timeZone:'Africa/Kampala'}));
   if(cmd==='.runtime'||cmd==='.uptime'){const s=Math.floor((Date.now()-startTime)/1000);return reply(`⏱️ ${Math.floor(s/3600)}h ${Math.floor(s%3600/60)}m ${s%60}s`);}
   if(cmd==='.menu'||cmd==='.help'||cmd==='.menu2')return reply(`╭─「 *JAY5-md* 」\n│ 👑 ${OWNER}\n├ *MAIN*\n│ .ping .alive .owner .runtime .time .jid\n├ *GROUP*\n│ .tagall .hidetag .kick .promote .demote\n│ .mute .unmute .link .revoke .ginfo .poll .delete\n├ *FUN*\n│ .joke .fact .quote .roast .compliment\n│ .ship .lovetest .8ball .dice .coin .truth .dare .rate .aura\n├ *TOOLS*\n│ .calc .reverse .echo .fancy .base64 .binary .age .count\n├ *OWNER*\n│ .block .unblock .join .leave .vv .pair\n╰────────────`);
   if(cmd==='.joke')return reply(pick(jokes));
   if(cmd==='.fact')return reply(pick(facts));
   if(cmd==='.quote'||cmd==='.quotes')return reply(pick(quotes));
   if(cmd==='.roast')return reply(pick(roasts));
   if(cmd==='.compliment')return reply(pick(compliments));
   if(cmd==='.truth')return reply(pick(truth
