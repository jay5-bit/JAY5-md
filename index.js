import express from 'express';import fs from 'fs';import path from 'path';
import {fileURLToPath} from 'url';
import makeWASocket,{useMultiFileAuthState,DisconnectReason,downloadMediaMessage,fetchLatestBaileysVersion} from '@whiskeysockets/baileys';
import pino from 'pino';
const __dirname=path.dirname(fileURLToPath(import.meta.url));
const OWNER=(process.env.OWNER_NUMBER||'').replace(/\D/g,''),PORT=process.env.PORT||3000,START=Date.now();
let sock=null,connected=false,handleExtra=null,CATS=null;
try{const c=await import('./commands.js');handleExtra=c.handleExtra;CATS=c.CATS;console.log('commands.js loaded',c.ALL.length);}
catch(e){console.log('commands.js missing, core only',e.message);}
let premium=new Set(fs.existsSync('premium.json')?JSON.parse(fs.readFileSync('premium.json')):[]);
const savePrem=()=>fs.writeFileSync('premium.json',JSON.stringify([...premium]));
const chatbot=new Set(),autoreact=new Set();let FREE_LIMIT=500;
const menuPic=()=>{const f=fs.readdirSync(__dirname).find(x=>/\.(jpg|jpeg|png)$/i.test(x));
 return f?fs.readFileSync(path.join(__dirname,f)):{url:'https://image.pollinations.ai/prompt/JAY5-MD%20bot%20logo%20neon'};};
const app=express();
app.get('/',(req,res)=>res.sendFile(path.join(__dirname,'panel.html')));
app.get('/status',(req,res)=>res.json({connected,bot:'JAY5-MD V2',commands:469}));
app.get('/pair',async(req,res)=>{const num=(req.query.number||'').replace(/\D/g,'');
 if(!num)return res.json({error:'Enter number with country code'});
 if(connected)return res.json({error:'Already linked'});
 try{res.json({code:await sock.requestPairingCode(num)});}catch(e){res.json({error:e.message});}});
app.listen(PORT,()=>console.log('Panel',PORT));
async function start(){
 const {state,saveCreds}=await useMultiFileAuthState('session');
 const {version}=await fetchLatestBaileysVersion();
 sock=makeWASocket({version,auth:state,logger:pino({level:'silent'}),browser:['JAY5-MD','Chrome','2.0']});
 sock.ev.on('creds.update',saveCreds);
 sock.ev.on('connection.update',({connection,lastDisconnect})=>{
  if(connection==='open'){connected=true;console.log('Linked ✅');}
  if(connection==='close'){connected=false;
   if(lastDisconnect?.error?.output?.statusCode!==DisconnectReason.loggedOut)start();}});
 sock.ev.on('messages.upsert',async({messages})=>{
  const m=messages[0];if(!m.message||m.key.fromMe)return;
  const from=m.key.remoteJid,sender=m.key.participant||from,isGroup=from.endsWith('@g.us');
  const body=m.message.conversation||m.message.extendedTextMessage?.text||m.message.imageMessage?.caption||m.message.videoMessage?.caption||'';
  const reply=t=>sock.sendMessage(from,{text:t},{quoted:m});
  if(autoreact.has(from))sock.sendMessage(from,{react:{text:'❤️',key:m.key}});
  if(chatbot.has(from)&&body&&!body.startsWith('.')){
   try{const r=await fetch('https://text.pollinations.ai/'+encodeURIComponent('Reply short: '+body));await reply(await r.text());}catch{}return;}
  if(!body.startsWith('.'))return;
  const p=body.trim().split(/\s+/),cmd=p[0].toLowerCase(),q=p.slice(1).join(' '),name=cmd.slice(1);
  const isOwner=OWNER&&sender.startsWith(OWNER),isPrem=premium.has(sender)||isOwner;
  const ctx=m.message.extendedTextMessage?.contextInfo,quoted=ctx?.quotedMessage;
  const quotedKey={remoteJid:from,id:ctx?.stanzaId,participant:ctx?.participant};
  const target=ctx?.mentionedJid?.[0]||ctx?.participant||sender;
  try{
   const core=['menu','menu2','help','ping','ping2','alive','owner','repo','id','time','runtime','uptime','premium','addprem','delprem','listprem','checkprem','dlquota','setlimit','chatbot','autoreact','block','unblock','join','leave','delete','vv','vv2','tagall','everyone','hidetag','ginfo','pair','link','qr','session','unlink','structure','structure2','imagine'];
   if(!core.includes(name)&&handleExtra){
    try{if(await handleExtra(sock,m,from,sender,cmd,q,isPrem,FREE_LIMIT))return;}catch(e){console.error(e);}}
   if(['pair','link','qr','session'].includes(name))
    return reply(connected?'✅ WhatsApp linked\nSession active':'🔗 Not linked\nOpen panel, enter number with country code\nWhatsApp > Linked devices > Link with phone number');
   if(name==='unlink'){if(!isOwner)return reply('Owner only');await sock.logout();return reply('Unlinked');}
   if(['menu','menu2','help'].includes(name)){
    const key=q.toLowerCase();
    if(CATS&&CATS[key]){
     await sock.sendMessage(from,{image:menuPic(),caption:`╭─「 *JAY5-MD ${key.toUpperCase()}* 」\n│ Total: ${CATS[key].length}\n╰─ list below 👇`},{quoted:m});
     const lines=CATS[key].map(c=>'│ .'+c);
     for(let i=0;i<lines.length;i+=80)
      await sock.sendMessage(from,{text:`╭─「 *${key.toUpperCase()}* 」\n`+lines.slice(i,i+80).join('\n')+'\n╰─ .menu'});
     return;}
    return sock.sendMessage(from,{image:menuPic(),caption:
`╭─「 *JAY5-MD V2* 」
│ Commands: *469 / 800*
│ Free DL: *500 MB*
│ Premium DL: *2 GB* 👑
├─「 MENU 」
│ .menu main
│ .menu ai
│ .menu download
│ .menu logo
│ .menu fun
│ .menu dp
│ .menu audio
│ .menu image
│ .menu premium
│ .menu link
├─「 QUICK 」
│ .ping
│ .alive
│ .owner
│ .dlquota
╰─ JAY5-MD`},{quoted:m});}
   if(['ping','ping2'].includes(name))return reply('🏓 Pong');
   if(name==='alive')return reply('✅ JAY5-MD V2 alive');
   if(name==='owner')return reply('👑 wa.me/'+OWNER);
   if(name==='repo')return reply('📦 JAY5-MD V2, 469 commands');
   if(name==='id')return reply('🆔 '+sender+'\nChat: '+from);
   if(name==='time')return reply('🕐 '+new Date().toLocaleString('en-GB',{timeZone:'Africa/Kampala'}));
   if(['runtime','uptime'].includes(name)){const s=Math.floor((Date.now()-START)/1000);
    return reply(`⏱️ ${Math.floor(s/3600)}h ${Math.floor(s/60)%60}m ${s%60}s`);}
   if(name==='dlquota')return reply(isPrem?'👑 Premium DL limit: *2 GB*':`🆓 Free DL limit: *${FREE_LIMIT} MB*`);
   if(name==='setlimit'){if(!isOwner)return reply('Owner only');FREE_LIMIT=+q||500;return reply('Free limit '+FREE_LIMIT+' MB');}
   if(name==='premium')return reply('👑 Premium: .imagine + DL up to 2 GB\nwa.me/'+OWNER);
   if(name==='checkprem')return reply(isPrem?'👑 Premium user':'🆓 Free user');
   if(name==='addprem'){if(!isOwner)return reply('Owner only');premium.add(target);savePrem();return reply('👑 Premium added');}
   if(name==='delprem'){if(!isOwner)return reply('Owner only');premium.delete(target);savePrem();return reply('Premium removed');}
   if(name==='listprem')return reply('👑 Premium: '+premium.size);
   if(name==='imagine'){if(!isPrem)return reply('🔒 Premium only');if(!q)return reply('.imagine red car');
    return sock.sendMessage(from,{image:{url:'https://image.pollinations.ai/prompt/'+encodeURIComponent(q)},caption:'🎨 '+q},{quoted:m});}
   if(name==='chatbot'){chatbot.has(from)?chatbot.delete(from):chatbot.add(from);return reply('🤖 Chatbot '+(chatbot.has(from)?'ON':'OFF'));}
   if(name==='autoreact'){autoreact.has(from)?autoreact.delete(from):autoreact.add(from);return reply('❤️ Autoreact '+(autoreact.has(from)?'ON':'OFF'));}
   if(name==='block'){if(!isOwner)return reply('Owner only');await sock.updateBlockStatus(target,'block');return reply('🚫 Blocked');}
   if(name==='unblock'){if(!isOwner)return reply('Owner only');await sock.updateBlockStatus(target,'unblock');return reply('✅ Unblocked');}
   if(name==='join'){if(!isOwner)return reply('Owner only');await sock.groupAcceptInvite(q.split('/').pop());return reply('✅ Joined');}
   if(name==='leave'){if(!isOwner||!isGroup)return reply('Owner/group only');await sock.groupLeave(from);}
   if(name==='delete'){if(!quoted)return reply('Reply message');return sock.sendMessage(from,{delete:quotedKey});}
   if(['vv','vv2'].includes(name)){
    const vo=quoted?.viewOnceMessageV2?.message||quoted?.viewOnceMessage?.message||quoted;
    if(!vo)return reply('Reply view once');
    const buf=await downloadMediaMessage({key:quotedKey,message:vo},'buffer',{});
    if(vo.imageMessage)return sock.sendMessage(from,{image:buf,caption:'👁️ VV'},{quoted:m});
    if(vo.videoMessage)return sock.sendMessage(from,{video:buf,caption:'👁️ VV'},{quoted:m});
    return reply('No media');}
   if(['tagall','everyone','hidetag'].includes(name)){if(!isGroup)return reply('Group only');
    const g=await sock.groupMetadata(from),ids=g.participants.map(x=>x.id);
    return sock.sendMessage(from,{text:name==='hidetag'?(q||'📢'):(q||'📢')+'\n'+ids.map(i=>'@'+i.split('@')[0]).join(' '),mentions:ids},{quoted:m});}
   if(name==='ginfo'){if(!isGroup)return reply('Group only');const g=await sock.groupMetadata(from);
    return reply(`👥 *${g.subject}*\nMembers: ${g.participants.length}`);}
   if(['structure','structure2'].includes(name))return reply('📁\n'+fs.readdirSync(__dirname).join('\n'));
   if(name==='define'){const d=await(await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/'+encodeURIComponent(q))).json();
    return reply(d[0]?`📖 *${q}*\n${d[0].meanings[0].definitions[0].definition}`:'Not found');}
   if(name==='wiki'){const d=await(await fetch('https://en.wikipedia.org/api/rest_v1/page/summary/'+encodeURIComponent(q))).json();
    return reply('📚 '+(d.extract||'Not found'));}
   if(name==='tts')return sock.sendMessage(from,{audio:{url:'https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=en&q='+encodeURIComponent(q)},mimetype:'audio/mpeg',ptt:true},{quoted:m});
   if(['anime','hug','kiss','slap','pat'].includes(name)){
    const d=await(await fetch('https://api.waifu.pics/sfw/'+(name==='anime'?'waifu':name))).json();
    return sock.sendMessage(from,{image:{url:d.url},caption:'💫 '+name},{quoted:m});}
   if(name==='fetch'){const r=await fetch(q);return reply((await r.text()).slice(0,1500));}
   if(name==='githubstalk'){const d=await(await fetch('https://api.github.com/users/'+encodeURIComponent(q))).json();
    return reply(d.login?`🐙 ${d.login}\nRepos ${d.public_repos}\nFollowers ${d.followers}`:'Not found');}
   if(['fullpp','cpp'].includes(name)){try{return sock.sendMessage(from,{image:{url:await sock.profilePictureUrl(target,'image')},caption:'🖼️ DP'},{quoted:m});}catch{return reply('No DP');}}
   if(name==='praytime'){const d=await(await fetch('https://api.aladhan.com/v1/timingsByCity?city=Kampala&country=Uganda&method=2')).json(),t=d.data.timings;
    return reply(`🕌 Fajr ${t.Fajr}\nDhuhr ${t.Dhuhr}\nAsr ${t.Asr}\nMaghrib ${t.Maghrib}\nIsha ${t.Isha}`);}
   if(['fs1','fs2','un1','un2','paymsg'].includes(name))return reply('🛡️ Safe mode disabled');
   if(['status','status2'].includes(name)){if(!isOwner)return reply('Owner only');
    await sock.sendMessage('status@broadcast',{text:q||'JAY5-MD'},{statusJidList:[sender]});return reply('✅ Status');}
  }catch(e){console.error(e);try{await reply('⚠️ Error');}catch{}}
 });
}
start();
