const axios = require('axios');
const yts = require('yt-search');
const { Sticker, StickerTypes } = require('wa-sticker-formatter');
const pick = a => a[Math.floor(Math.random()*a.length)];
const runtime = ms => { let s=Math.floor(ms/1000),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60); return `${d}d ${h}h ${m}m ${s%60}s`; };
async function getJson(url,opt={}){ const r=await axios.get(url,{timeout:30000,...opt}); return r.data; }
async function cobalt(url,audio=false){
  const r=await axios.post('https://api.cobalt.tools/',{url,downloadMode:audio?'audio':'auto',audioFormat:'mp3',videoQuality:'720'},{headers:{Accept:'application/json','Content-Type':'application/json'},timeout:30000});
  if(!r.data.url) throw new Error(r.data.error?.code||'Download failed');
  return r.data.url;
}
const MENU = p => `╭─「 *JAY5-MD MENU* 」\n│ Prefix: ${p}\n│ Commands: 101\n╰────────────\n\n*⬇️ DOWNLOAD*\n│ ${p}tt\n│ ${p}ig\n│ ${p}fb\n│ ${p}x\n│ ${p}yt\n│ ${p}video\n│ ${p}song\n│ ${p}play\n│ ${p}ytmp3\n│ ${p}ytmp4\n│ ${p}lyrics\n│ ${p}apk\n│ ${p}mediafire\n│ ${p}spotify\n│ ${p}pinterest\n│ ${p}wallpaper\n\n*👑 OWNER*\n│ ${p}mode\n│ ${p}setprefix\n│ ${p}statusemoji\n│ ${p}autoview\n│ ${p}autoreact\n│ ${p}autotyping\n│ ${p}alwaysonline\n│ ${p}antidelete\n│ ${p}restart\n│ ${p}broadcast\n│ ${p}block\n│ ${p}unblock\n│ ${p}vv\n│ ${p}owner\n\n*👥 GROUP*\n│ ${p}join\n│ ${p}leave\n│ ${p}welcome\n│ ${p}goodbye\n│ ${p}setwelcome\n│ ${p}setgoodbye\n│ ${p}kick\n│ ${p}add\n│ ${p}promote\n│ ${p}demote\n│ ${p}mute\n│ ${p}unmute\n│ ${p}open\n│ ${p}close\n│ ${p}tagall\n│ ${p}hidetag\n│ ${p}antilink\n│ ${p}groupinfo\n│ ${p}grouplink\n│ ${p}revoke\n│ ${p}setgname\n│ ${p}setgdesc\n│ ${p}warn\n│ ${p}warnings\n│ ${p}resetwarn\n\n*🛠️ TOOLS*\n│ ${p}menu\n│ ${p}ping\n│ ${p}alive\n│ ${p}runtime\n│ ${p}speed\n│ ${p}repo\n│ ${p}sticker\n│ ${p}toimg\n│ ${p}attp\n│ ${p}ttp\n│ ${p}tts\n│ ${p}trt\n│ ${p}weather\n│ ${p}calc\n│ ${p}getpp\n│ ${p}setpp\n│ ${p}profile\n│ ${p}jid\n│ ${p}whois\n│ ${p}save\n│ ${p}removebg\n│ ${p}enhance\n│ ${p}ocr\n│ ${p}shorturl\n│ ${p}qr\n│ ${p}define\n│ ${p}currency\n\n*😂 FUN*\n│ ${p}joke\n│ ${p}quote\n│ ${p}fact\n│ ${p}meme\n│ ${p}truth\n│ ${p}dare\n│ ${p}hug\n│ ${p}kiss\n│ ${p}slap\n│ ${p}pat\n│ ${p}dance\n│ ${p}ship\n│ ${p}rate\n\n*🤖 AI / SEARCH*\n│ ${p}ai\n│ ${p}img\n│ ${p}google\n│ ${p}wiki\n│ ${p}news\n│ ${p}football`;

async function handleCommand(c){
 const {sock,msg,from,sender,args,command,reply,set,saveSettings,footer,isOwner,num,downloadMediaMessage}=c;
 const q=args.join(' ').trim();
 const isGroup=from.endsWith('@g.us');
 const quoted=msg.message.extendedTextMessage?.contextInfo?.quotedMessage;
 const mentioned=msg.message.extendedTextMessage?.contextInfo?.mentionedJid||[];
 const target=mentioned[0]||msg.message.extendedTextMessage?.contextInfo?.participant||(args[0]?.replace(/\D/g,'').length>=10?args[0].replace(/\D/g,'')+'@s.whatsapp.net':null);
 const needOwner=()=>{ if(!isOwner){reply('❌ Owner only');return true;} return false; };
 const needGroup=()=>{ if(!isGroup){reply('❌ Group only');return true;} return false; };
 async function meta(){ return isGroup?await sock.groupMetadata(from):null; }
 async function adminCheck(){
   if(needGroup())return null;
   const m=await meta();
   const me=sock.user.id.split(':')[0]+'@s.whatsapp.net';
   const isAdmin=m.participants.some(x=>x.id===sender&&x.admin);
   const botAdmin=m.participants.some(x=>x.id===me&&x.admin);
   if(!isAdmin&&!isOwner){reply('❌ Admin only');return null;}
   if(!botAdmin){reply('❌ Make bot admin first');return null;}
   return m;
 }
 async function sendMediaUrl(url,caption=''){
   const isVideo=/\.(mp4|mov|webm)(\?|$)/i.test(url);
   const isAudio=/\.(mp3|m4a|ogg)(\?|$)/i.test(url);
   if(isAudio) return sock.sendMessage(from,{audio:{url},mimetype:'audio/mpeg',fileName:'JAY5-MD.mp3'},{quoted:msg});
   if(isVideo) return sock.sendMessage(from,{video:{url},caption:caption+footer()},{quoted:msg});
   return sock.sendMessage(from,{image:{url},caption:caption+footer()},{quoted:msg});
 }
 try{
 switch(command){
  case 'menu': case 'help': return reply(MENU(set.prefix));
  case 'ping': case 'speed': { const t=Date.now(); await reply('🏓 Pong!'); return reply(`⚡ Speed: ${Date.now()-t}ms`); }
  case 'alive': return reply(`✅ *JAY5-MD Alive*\nMode: ${set.mode}\nPrefix: ${set.prefix}\nRuntime: ${runtime(Date.now()-c.startTime)}`);
  case 'runtime': return reply(`⏱️ Runtime: ${runtime(Date.now()-c.startTime)}`);
  case 'repo': return reply('📦 Repo: github.com/jay5-bit/JAY5-md');
  case 'owner': return reply(`👑 Owner: Ryan\nNumber: wa.me/${c.OWNER||num}`);
  case 'mode': {
    if(!q) return reply(`Mode now: *${set.mode}*\nUse ${set.prefix}mode private\nUse ${set.prefix}mode public`);
    if(needOwner())return;
    if(!['private','public'].includes(q.toLowerCase())) return reply('Use private or public');
    set.mode=q.toLowerCase(); await saveSettings(); return reply(`✅ Mode changed to *${set.mode}*`);
  }
  case 'setprefix': if(needOwner())return; if(!q||q.length>2)return reply(`Use ${set.prefix}setprefix !`); set.prefix=q; await saveSettings(); return reply(`✅ Prefix now *${q}*`);
  case 'statusemoji': if(!q)return reply(`Status emoji: ${set.statusEmoji}\nUse ${set.prefix}statusemoji 🔥`); set.statusEmoji=q.split(' ')[0]; await saveSettings(); return reply(`✅ Status emoji now ${set.statusEmoji}`);
  case 'autoview': case 'autoreact': case 'autotyping': case 'alwaysonline': case 'antidelete': case 'antilink': case 'welcome': case 'goodbye': {
    if(needOwner())return;
    if(!['on','off'].includes(q.toLowerCase())) return reply(`${command}: ${set[command]?'ON':'OFF'}\nUse ${set.prefix}${command} on/off`);
    set[command]=q.toLowerCase()==='on'; await saveSettings(); return reply(`✅ ${command} ${q.toUpperCase()}`);
  }
  case 'setwelcome': if(needOwner())return; if(!q)return reply('Write welcome text. Use @user @group'); set.setwelcome=q; await saveSettings(); return reply('✅ Welcome saved');
  case 'setgoodbye': if(needOwner())return; if(!q)return reply('Write goodbye text. Use @user @group'); set.setgoodbye=q; await saveSettings(); return reply('✅ Goodbye saved');
  case 'restart': if(needOwner())return; await reply('♻️ Restarting...'); return setTimeout(()=>process.exit(0),1000);
  case 'broadcast': if(needOwner())return; if(!q)return reply('Write message'); for(const jid of Object.keys(await sock.groupFetchAllParticipating().catch(()=>({})))) await sock.sendMessage(jid,{text:'📢 *BROADCAST*\n\n'+q+footer()}).catch(()=>{}); return reply('✅ Broadcast sent to groups');
  case 'block': if(needOwner())return; if(!target)return reply('Tag user'); await sock.updateBlockStatus(target,'block'); return reply('🚫 Blocked');
  case 'unblock': if(needOwner())return; if(!target)return reply('Tag user'); await sock.updateBlockStatus(target,'unblock'); return reply('✅ Unblocked');

  case 'join': { if(needOwner())return; const code=q.split('chat.whatsapp.com/')[1]?.split(/[\s?]/)[0]; if(!code)return reply('Send group link'); const id=await sock.groupAcceptInvite(code); return reply('✅ Joined group '+id); }
  case 'leave': if(needGroup())return; await reply('👋 Leaving group'); return sock.groupLeave(from);
  case 'kick': case 'add': case 'promote': case 'demote': {
    if(!await adminCheck())return; if(!target)return reply('Tag user');
    const action={kick:'remove',add:'add',promote:'promote',demote:'demote'}[command];
    await sock.groupParticipantsUpdate(from,[target],action); return reply(`✅ ${command} done`,{mentions:[target]});
  }
  case 'mute': case 'close': if(!await adminCheck())return; await sock.groupSettingUpdate(from,'announcement'); return reply('🔇 Group closed, admins only');
  case 'unmute': case 'open': if(!await adminCheck())return; await sock.groupSettingUpdate(from,'not_announcement'); return reply('🔊 Group open');
  case 'tagall': { if(needGroup())return; const m=await meta(); const ids=m.participants.map(x=>x.id); return sock.sendMessage(from,{text:'📢 '+(q||'Tag All')+'\n'+ids.map(x=>'@'+x.split('@')[0]).join(' ')+footer(),mentions:ids},{quoted:msg}); }
  case 'hidetag': { if(needGroup())return; const m=await meta(); return sock.sendMessage(from,{text:(q||'👀')+footer(),mentions:m.participants.map(x=>x.id)},{quoted:msg}); }
  case 'groupinfo': { if(needGroup())return; const m=await meta(); return reply(`👥 *${m.subject}*\nMembers: ${m.participants.length}\nAdmins: ${m.participants.filter(x=>x.admin).length}\nDesc: ${m.desc||'-'}`); }
  case 'grouplink': if(!await adminCheck())return; return reply('🔗 https://chat.whatsapp.com/'+await sock.groupInviteCode(from));
  case 'revoke': if(!await adminCheck())return; await sock.groupRevokeInvite(from); return reply('✅ Group link reset');
  case 'setgname': if(!await adminCheck())return; if(!q)return reply('Write new name'); await sock.groupUpdateSubject(from,q); return reply('✅ Group name changed');
  case 'setgdesc': if(!await adminCheck())return; if(!q)return reply('Write description'); await sock.groupUpdateDescription(from,q); return reply('✅ Group description changed');
  case 'warn': { if(!await adminCheck())return; if(!target)return reply('Tag user'); set.warns[target]=(set.warns[target]||0)+1; await saveSettings(); if(set.warns[target]>=3){await sock.groupParticipantsUpdate(from,[target],'remove'); set.warns[target]=0; await saveSettings(); return reply('🚫 3 warns, kicked');} return reply(`⚠️ Warn ${set.warns[target]}/3`); }
  case 'warnings': if(!target)return reply('Tag user'); return reply(`⚠️ Warnings: ${set.warns[target]||0}/3`);
  case 'resetwarn': if(!await adminCheck())return; if(!target)return reply('Tag user'); set.warns[target]=0; await saveSettings(); return reply('✅ Warnings reset');

  case 'tt': case 'tiktok': case 'ig': case 'instagram': case 'fb': case 'facebook': case 'x': case 'twitter': case 'yt': case 'youtube': case 'video': case 'mediafire': case 'spotify': {
    if(!q)return reply(`Send link\nExample ${set.prefix}${command} https://...`);
    await reply('⏳ Downloading...');
    const url=await cobalt(q,command==='spotify');
    return sendMediaUrl(url,'✅ Downloaded');
  }
  case 'song': case 'play': case 'ytmp3': case 'ytmp4': {
    if(!q)return reply('Write song name or YouTube link');
    await reply('⏳ Searching...');
    let link=q, title=q;
    if(!/^https?:/.test(q)){ const r=await yts(q); if(!r.videos.length)return reply('❌ Not found'); link=r.videos[0].url; title=r.videos[0].title; }
    const url=await cobalt(link,command!=='ytmp4');
    return sendMediaUrl(url,'🎵 '+title);
  }
  case 'lyrics': { if(!q)return reply('Write song name'); const parts=q.split('-'); const d=await getJson(`https://api.lyrics.ovh/v1/${encodeURIComponent((parts[0]||'').trim())}/${encodeURIComponent((parts[1]||q).trim())}`); return reply('🎤 *'+q+'*\n\n'+(d.lyrics||'Not found').slice(0,3500)); }
  case 'apk': return reply('📱 Search APK here:\nhttps://apkpure.com/search?q='+encodeURIComponent(q||'app'));
  case 'pinterest': case
