import makeWASocket, { Browsers, DisconnectReason, useMultiFileAuthState, downloadMediaMessage, fetchLatestWaWebVersion } from '@whiskeysockets/baileys';
import http from 'http';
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
 let version; try{ version=(await fetchLatestWaWebVersion()).version; }catch{}
 const sock=makeWASocket({version,auth:state,logger,browser:Browsers.ubuntu('Chrome')});
 sock.ev.on('creds.update',saveCreds);
 let asked=false;
 sock.ev.on('connection.update',async u=>{
  console.log('Connection:',u.connection||'...');
  if(u.qr && !sock.authState.creds.registered && !asked){
    asked=true;
    try{ console.log('YOUR PAIRING CODE:',await sock.requestPairingCode(PHONE)); }
    catch(e){ console.log('Pairing error:',e.message); }
  }
  if(u.connection==='open')console.log('CONNECTED! Bot is live');
  if(u.connection==='close'){
    const c=u.lastDisconnect?.error?.output?.statusCode;
    console.log('Closed:',c);
    if(![401,403,440].includes(c)) setTimeout(start,10000);
  }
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
   if(cmd==='.truth')return reply(pick(truths));
   if(cmd==='.dare')return reply(pick(dares));
   if(cmd==='.dice')return reply('🎲 '+(1+Math.floor(Math.random()*6)));
   if(cmd==='.coin')return reply('🪙 '+pick(['Heads','Tails']));
   if(cmd==='.8ball')return reply('🎱 '+pick(['Yes','No','Maybe','Ask again','Definitely']));
   if(cmd==='.rate')return reply('⭐ '+(Math.floor(Math.random()*101))+'/100 '+(q||''));
   if(cmd==='.aura')return reply('✨ Aura: '+(Math.floor(Math.random()*10000)-2000));
   if(cmd==='.ship'||cmd==='.lovetest'||cmd==='.compatibility')return reply('❤️ Love: '+(Math.floor(Math.random()*101))+'% '+(q||''));
   if(cmd==='.echo')return reply(q||'.echo hello');
   if(cmd==='.reverse')return reply(q.split('').reverse().join('')||'.reverse hello');
   if(cmd==='.count')return reply('Characters: '+q.length);
   if(cmd==='.fancy'||cmd==='.smallcaps')return reply(q.toLowerCase().replace(/[a-z]/g,c=>'ᴀʙᴄᴅᴇғɢʜɪᴊᴋʟᴍɴᴏᴘǫʀsᴛᴜᴠᴡxʏᴢ'['abcdefghijklmnopqrstuvwxyz'.indexOf(c)]));
   if(cmd==='.base64')return reply(Buffer.from(q).toString('base64'));
   if(cmd==='.binary')return reply(q.split('').map(c=>c.charCodeAt(0).toString(2)).join(' '));
   if(cmd==='.calc'){if(!/^[0-9+\-*/(). ]+$/.test(q))return reply('Example .calc 5*5');return reply(q+' = '+eval(q));}
   if(cmd==='.age'){const y=parseInt(q);return reply(y?('Age approx: '+(new Date().getFullYear()-y)):'Example .age 2005');}
   if(cmd==='.pair')return reply('Pairing for others coming in V2.');
   if(cmd==='.block'&&target){await sock.updateBlockStatus(target,'block');return reply('Blocked ✅');}
   if(cmd==='.unblock'&&target){await sock.updateBlockStatus(target,'unblock');return reply('Unblocked ✅');}
   if(cmd==='.join'&&q){await sock.groupAcceptInvite(q.split('/').pop());return reply('Joined ✅');}
   if(cmd==='.leave'&&isGroup){await sock.groupLeave(jid);return;}
   if(cmd==='.delete'&&ctx.stanzaId){await sock.sendMessage(jid,{delete:{remoteJid:jid,id:ctx.stanzaId,participant:ctx.participant,fromMe:false}});return;}
   if(cmd==='.vv'||cmd==='.vv2'){
     const quoted=ctx.quotedMessage; const vo=quoted?.viewOnceMessageV2?.message||quoted?.viewOnceMessage?.message;
     if(!vo)return reply('Reply to a view-once photo/video with .vv');
     const fake={key:{remoteJid:jid,id:ctx.stanzaId,participant:ctx.participant},message:vo};
     const buf=await downloadMediaMessage(fake,'buffer',{});
     if(vo.imageMessage)return sock.sendMessage(jid,{image:buf,caption:'👁️ View once opened'},{quoted:m});
     if(vo.videoMessage)return sock.sendMessage(jid,{video:buf,caption:'👁️ View once opened'},{quoted:m});
     return reply('Unsupported view once type');
   }
   if(isGroup&&(cmd==='.tagall'||cmd==='.everyone'||cmd==='.hidetag'||cmd==='.tag')){
     const meta=await sock.groupMetadata(jid); const ids=meta.participants.map(p=>p.id);
     const txt=cmd==='.hidetag'?(q||'👀'):(q||'📢 Tag all')+'\n'+ids.map(i=>'@'+i.split('@')[0]).join(' ');
     return sock.sendMessage(jid,{text:txt,mentions:ids},{quoted:m});
   }
   if(isGroup&&cmd==='.ginfo'){const meta=await sock.groupMetadata(jid);return reply(`👥 ${meta.subject}\nMembers: ${meta.participants.length}\nID: ${jid}`);}
   if(isGroup&&cmd==='.link'){const code=await sock.groupInviteCode(jid);return reply('https://chat.whatsapp.com/'+code);}
   if(isGroup&&cmd==='.revoke'){await sock.groupRevokeInvite(jid);return reply('Link reset ✅');}
   if(isGroup&&cmd==='.mute'){await sock.groupSettingUpdate(jid,'announcement');return reply('Muted 🔇');}
   if(isGroup&&cmd==='.unmute'){await sock.groupSettingUpdate(jid,'not_announcement');return reply('Unmuted 🔊');}
   if(isGroup&&target&&['.kick','.promote','.demote','.add'].includes(cmd)){
     const action=cmd.slice(1); await sock.groupParticipantsUpdate(jid,[target],action); return reply(action+' done ✅');
   }
   if(cmd==='.poll'){const p=q.split('|');if(p.length<3)return reply('.poll Question?|Yes|No');return sock.sendMessage(jid,{poll:{name:p[0],values:p.slice(1),selectableCount:1}});}
  }catch(e){console.log(cmd,e.message);return reply('Error: '+e.message);}
 });
}
start();
