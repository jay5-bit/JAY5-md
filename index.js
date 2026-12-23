import makeWASocket, { Browsers, useMultiFileAuthState, downloadMediaMessage, fetchLatestWaWebVersion } from '@whiskeysockets/baileys';
import http from 'http';import fs from 'fs'; const BANNER=fs.readFileSync('./IMG-20261223-WA0851.jpg');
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
const aiCmds=new Set(['.ai','.bot','.gpt','.gpt2','.gpt3','.gpt35turbo','.gpt4','.gpt4turbo','.gpt4o','.gpt4omini','.gpt4vision','.gpt4all','.gpt5','.gpt5mini','.chatgpt','.chatgpt35','.chatgpt4','.chatgpt4o','.chatgptturbo','.chatgptplus','.chatgptelite','.o1','.o1mini','.o1preview','.o3','.o3mini','.o4','.o4mini','.o5','.o5mini','.copilot','.mscopilot','.elitecopilot','.deepseek','.deepseekv2','.deepseekv3','.deepseekv4','.deepseekr1','.deepseekr2','.deepseekcoder','.deepseekcoder2','.deepseekmath','.deepseekllm','.deepseekvl','.deepseekchat','.gemini','.geminipro','.geminiultra','.gemininano','.gemini15','.gemini15pro','.gemini15flash','.gemini20','.gemini20flash','.gemini25','.gemini25pro','.gemini25flash','.gemini3','.gemini3pro','.gemini3flash','.gemini3ultra','.bard','.palm','.palm2','.grok','.grok1','.grok15','.grok2','.grok2mini','.grok3','.grok3mini','.grok4','.grok4mini','.grokbeta','.grokvision','.claude','.claude1','.claude2','.claudeinstant','.claude3','.claude3opus','.claude3sonnet','.claude3haiku','.claude35','.claude35sonnet','.claude35haiku','.claude37','.claude37sonnet','.claude4','.claude4opus','.claude4sonnet','.claudeopus','.claudesonnet','.claudehaiku','.qwen','.qwen15','.qwen2','.qwen25','.qwen3','.qwencoder','.qwenmath','.qwenvl','.qwenmax','.qwenplus','.qwenturbo','.llama2','.llama3','.llama4','.mistral','.mixtral','.falcon','.bloom','.bloomz','.orca','.vicuna','.alpaca','.phi2','.phi3','.phi4','.wizard','.codet5','.codex','.starcoder','.codegen','.kimi','.perplexity','.yi','.yi34b','.command','.commandr','.jurassic','.ai21','.solar','.lumin','.redpajama','.dolly','.hugging','.openassist','.gptneo','.gptj','.flant5','.starlin','.talkai','.brain','.elite','.elitegpt','.assistant','.smart','.genius','.proai','.ultra','.maxai','.nova','.zenith','.apex','.vertex','.pulse','.quantum','.neo','.omega','.mathgpt','.grammar']);
const animeCmds={'.waifu':'waifu','.neko':'neko','.megumin':'megumin','.maid':'maid','.awoo':'awoo','.garl':'waifu','.animegirl':'waifu','.dog':'https://random.dog/woof.json'};
const reactCmds=['.hug','.kiss','.slap','.pat','.bonk','.cry','.dance','.wave','.poke','.wink','.blush','.smile','.happy','.bite','.lick','.kill','.kick2','.punch','.handhold','.highfive','.feed','.tickle','.yeet','.stare','.shrug','.clap','.sleep','.shoot','.bully','.cuddle','.nom','.glomp'];

async function start(){
 const {state,saveCreds}=await useMultiFileAuthState('session');
 let version; try{ version=(await fetchLatestWaWebVersion()).version; }catch{}
 const sock=makeWASocket({version,auth:state,logger,browser:Browsers.ubuntu('Chrome')});
 sock.ev.on('creds.update',saveCreds);
 let asked=false;const _s2=sock.sendMessage;sock.sendMessage=async(jid,c,o)=>{let r=await _s2(jid,c,o);if(c?.text?.startsWith('🤖')){let a=c.text.split('\n\n').slice(1).join(' ').replace(/[*#_`]/g,'').slice(0,180);await _s2(jid,{audio:{url:'https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=en&q='+encodeURIComponent(a)},mimetype:'audio/mpeg',ptt:true},o)}return r};
 const _s3=sock.sendMessage;sock.sendMessage=async(jid,c,o)=>{let r=await _s3(jid,c,o);if(c?.text?.startsWith("Hi! I'm EMMYHENZ")){let a=c.text.replace(/[*#_`]/g,'');for(let i=0;i<a.length;i+=180){await _s3(jid,{audio:{url:'https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=en&q='+encodeURIComponent(a.slice(i,i+180))},mimetype:'audio/mpeg',ptt:true},o)}}return r};
 const _s4=sock.sendMessage;sock.sendMessage=async(j,c,o)=>{try{if(!c?.react){await sock.sendPresenceUpdate(c?.audio?'recording':'composing',j);await new Promise(r=>setTimeout(r,1200));await sock.sendPresenceUpdate('paused',j)}}catch(e){}return _s4(j,c,o)};
 sock.ev.on('connection.update',async u=>{
  console.log('Connection:',u.connection||'...');
  if(u.qr && !sock.authState.creds.registered && !asked){asked=true;try{console.log('YOUR PAIRING CODE:',await sock.requestPairingCode(PHONE,'RYANJAY5'));}catch(e){console.log('Pairing error:',e.message);}}
  if(u.connection==='open')console.log('CONNECTED! Bot is live');
  if(u.connection==='close'){const c=u.lastDisconnect?.error?.output?.statusCode;console.log('Closed:',c);if(![401,403,440].includes(c))setTimeout(start,10000);}
 });
 sock.ev.on('messages.upsert',async({messages})=>{
  const m=messages[0]; if(!m.message)return;
  const jid=m.key.remoteJid; const isGroup=jid.endsWith('@g.us');
  if(jid==='status@broadcast'){try{await sock.readMessages([m.key]);if(globalThis.ar)await sock.sendMessage(jid,{react:{text:globalThis.ar,key:m.key}},{statusJidList:[m.key.participant]})}catch(e){}return}
if(globalThis.ar&&!m.key.fromMe){try{await sock.sendMessage(jid,{react:{text:globalThis.ar,key:m.key}})}catch(e){}}
  const ctx=m.message.extendedTextMessage?.contextInfo||{};
  const text=m.message.conversation||m.message.extendedTextMessage?.text||m.message.imageMessage?.caption||'';
  if(globalThis.cb?.has(jid)&&!text.startsWith('.')&&!m.key.fromMe){try{let a=await(await fetch('https://text.pollinations.ai/'+encodeURIComponent(text)+'?model=openai')).text();await sock.sendMessage(jid,{text:'🤖 '+a.slice(0,1000)},{quoted:m})}catch(e){}return}
  if(!text.startsWith('.'))return;
  const args=text.trim().split(/\s+/); const cmd=args[0].toLowerCase(); const q=args.slice(1).join(' ');
  const reply=t=>sock.sendMessage(jid,{text:String(t).slice(0,60000)},{quoted:m});
  const target=(ctx.mentionedJid&&ctx.mentionedJid[0])||ctx.participant||(q.replace(/[^0-9]/g,'')?q.replace(/[^0-9]/g,'')+'@s.whatsapp.net':null);
  try{if(cmd==='.chatbot'){globalThis.cb??=new Set();q.toLowerCase()==='on'?globalThis.cb.add(jid):globalThis.cb.delete(jid);return reply('Chatbot '+(q.toLowerCase()==='on'?'ON ✅ I will reply to all messages here':'OFF ❌'))}
      if(cmd==='.autoreact'){globalThis.ar=q&&q.toLowerCase()!=='off'?q.trim():null;return reply(globalThis.ar?'Auto react ON '+globalThis.ar:'Auto react OFF ❌')}
if(cmd==='.react'){let k=ctx.stanzaId?{remoteJid:jid,id:ctx.stanzaId,participant:ctx.participant,fromMe:false}:m.key;await sock.sendMessage(jid,{react:{text:q.trim()||'❤️',key:k}});return}
   if(aiCmds.has(cmd)){
     if(!q)return reply('Ask me: '+cmd+' what is Uganda capital?');
     await sock.sendPresenceUpdate('composing',jid);
     const r=await fetch('https://text.pollinations.ai/'+encodeURIComponent(q)+'?model=openai');
     return reply('🤖 '+cmd.slice(1).toUpperCase()+'\n\n'+await r.text());
   }
   if(animeCmds[cmd]){
     if(cmd==='.dog'){const d=await(await fetch(animeCmds[cmd])).json();return sock.sendMessage(jid,{image:{url:d.url},caption:'🐶 Dog'},{quoted:m});}
     const d=await(await fetch('https://api.waifu.pics/sfw/'+animeCmds[cmd])).json();
     return sock.sendMessage(jid,{image:{url:d.url},caption:'🌸 '+cmd.slice(1)},{quoted:m});
   }
   if(reactCmds.includes(cmd)){
     const name=cmd.slice(1).replace('2','');
     try{const d=await(await fetch('https://api.waifu.pics/sfw/'+name)).json();if(d.url)return sock.sendMessage(jid,{video:{url:d.url},gifPlayback:true,caption:name+' '+(q||'')},{quoted:m});}catch{}
     return reply(name+' '+(q||''));
   }
   if(cmd==='.define'){const d=await(await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/'+encodeURIComponent(q))).json();return reply(d[0]?q+': '+d[0].meanings[0].definitions[0].definition:'Not found');}
   if(cmd==='.wiki'||cmd==='.wikipedia'){const d=await(await fetch('https://en.wikipedia.org/api/rest_v1/page/summary/'+encodeURIComponent(q))).json();return reply(d.extract||'Not found');}
   if(cmd==='.tts'){if(!q)return reply('.tts hello');return sock.sendMessage(jid,{audio:{url:'https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=en&q='+encodeURIComponent(q.slice(0,200))},mimetype:'audio/mpeg',ptt:true},{quoted:m});}
   if(cmd==='.ping'||cmd==='.ping2')return reply('Pong! 🏓 JAY5-md alive');
   if(cmd==='.alive')return reply('✅ JAY5-md online!');
   if(cmd==='.owner')return reply('👑 Owner: '+OWNER);
   if(cmd==='.repo')return reply('JAY5-md by '+OWNER);
   if(cmd==='.jid'||cmd==='.id')return reply('JID: '+jid);
   if(cmd==='.time')return reply('🕐 '+new Date().toLocaleString('en-GB',{timeZone:'Africa/Kampala'}));
   if(cmd==='.runtime'||cmd==='.uptime'){const s=Math.floor((Date.now()-startTime)/1000);return reply(`⏱️ ${Math.floor(s/3600)}h ${Math.floor(s%3600/60)}m ${s%60}s`);}
   if(cmd==='.menu'||cmd==='.help'||cmd==='.menu2'){
     const v=(title,arr)=>`\n『 ${title} 』\n╭───────────────────⊷\n`+arr.map(c=>`*┋ ⬡ ${c.replace('.','')}*`).join('\n')+`\n╰───────────────────⊷`;
    const hdr='╭━━━〔 *JAY5-md* 〕━━━╮\n┃ 👑 Owner: Ryanjay5\n┃ 📅 Date: '+new Date().toLocaleDateString('en-GB',{timeZone:'Africa/Kampala'})+'\n┃ ⏰ Time: '+new Date().toLocaleTimeString('en-GB',{timeZone:'Africa/Kampala'})+'\n┃ ⏱️ Uptime: '+Math.floor(process.uptime()/60)+'m '+Math.floor(process.uptime()%60)+'s\n┃ ⚡ Ping: '+Math.max(0,Date.now()-Number(m.messageTimestamp)*1000)+'ms\n╰━━━━━━━━━━━━╯\n';
     return reply(hdr+`👑 *JAY5-md* by ${OWNER}`+v('AI',[...aiCmds])+v('ANIME',['.waifu','.neko','.megumin','.maid','.awoo','.dog'])+v('FUN',['.joke','.fact','.quote','.roast','.compliment','.ship','.lovetest','.8ball','.dice','.coin','.truth','.dare','.rate','.aura',...reactCmds])+v('GROUP',['.tagall','.hidetag','.kick','.promote','.demote','.add','.mute','.unmute','.link','.revoke','.ginfo','.poll','.delete'])+v('TOOLS',['.calc','.define','.wiki','.tts','.reverse','.echo','.fancy','.base64','.binary','.age','.count'])+v('MAIN',['.ping','.alive','.owner','.runtime','.time','.jid','.menu'])+v('OWNER',['.block','.unblock','.join','.leave','.vv','.pair']));
   }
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
   if(cmd==='.pair')return reply('Pairing for others coming in V3.');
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
