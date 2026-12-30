const axios=require('axios');
const pick=a=>a[Math.floor(Math.random()*a.length)];
const J=async u=>(await axios.get(u,{timeout:30000,headers:{'User-Agent':'Mozilla/5.0'}})).data;
async function send(sock,from,url,type,cap,msg,footer){
 const r=await axios.get(url,{responseType:'arraybuffer',timeout:60000,headers:{'User-Agent':'Mozilla/5.0'}});
 const b=Buffer.from(r.data);let c;
 if(type=='video')c={video:b,caption:cap+footer()};
 else if(type=='audio')c={audio:b,mimetype:'audio/mpeg'};
 else if(type=='doc')c={document:b,fileName:'JAY5-MD',caption:cap+footer()};
 else if(type=='sticker')c={sticker:b};
 else c={image:b,caption:cap+footer()};
 return sock.sendMessage(from,c,{quoted:msg});
}
function find(o){
 if(!o)return null;
 if(typeof o=='string'&&o.startsWith('http')&&/\.(mp4|mp3|jpg|jpeg|png|webp|apk|zip)/i.test(o))return o;
 if(typeof o=='object')for(const v of Object.values(o)){const u=find(v);if(u)return u;}
 return null;
}
async function dl(c,api,type,cap){
 const u=find(await J(api));
 if(!u)throw new Error('No media found');
 return send(c.sock,c.from,u,type,cap,c.msg,c.footer);
}
const MENU=[
['SYSTEM','menu ping alive runtime speed repo owner mode setprefix statusemoji autoview autoreact autotyping alwaysonline antidelete restart broadcast block unblock vv'],
['DOWNLOAD','tt ig fb x yt video song play ytmp3 ytmp4 lyrics apk mediafire spotify pinterest wallpaper'],
['GROUP','join leave welcome goodbye setwelcome setgoodbye kick add promote demote mute unmute tagall hidetag antilink groupinfo grouplink revoke open close setgname setgdesc warn warnings resetwarn'],
['TOOLS','sticker toimg tts trt weather calc getpp setpp profile jid whois save attp ttp removebg enhance ocr shorturl qr define currency'],
['AI SEARCH','ai gpt img google wiki news football'],
['FUN','joke quote fact meme truth dare hug kiss slap pat dance ship rate']];
const DL={tt:'ttdl',ig:'igdl',fb:'fbdl',x:'twitter',mediafire:'mediafire',spotify:'spotify'};
async function handleCommand(c){
 const{sock,msg,from,sender,args,command:cmd,reply,set,saveSettings,footer,bots,startTime,OWNER,isOwner,num,downloadMediaMessage}=c;
 const text=args.join(' ').trim(),isGroup=from.endsWith('@g.us');
 const ctx=msg.message&&msg.message.extendedTextMessage&&msg.message.extendedTextMessage.contextInfo;
 const quoted=ctx&&ctx.quotedMessage,mentioned=(ctx&&ctx.mentionedJid)||[];
 const target=mentioned[0]||(ctx&&ctx.participant)||(args[0]?args[0].replace(/\D/g,'')+'@s.whatsapp.net':null);
 const ownerOnly=()=>isOwner?false:(reply('Owner only'),true);
 const groupOnly=()=>isGroup?false:(reply('Group only'),true);
 async function admin(){
  if(groupOnly())return null;
  const m=await sock.groupMetadata(from);
  const me=m.participants.find(p=>p.id.split('@')[0]==num);
  const sp=m.participants.find(p=>p.id==sender);
  if(!me||!me.admin){reply('Make bot admin first');return null;}
  if((!sp||!sp.admin)&&!isOwner){reply('Admin only');return null;}
  return m;
 }
 try{
  if(cmd=='menu'){
   let o='*JAY5-MD MENU*\nUser: @'+sender.split('@')[0]+'\nMode: '+set.mode+'\nPrefix: '+set.prefix+'\nCommands: 101\n',n=1;
   for(const x of MENU){o+='\n*'+x[0]+'*\n';for(const y of x[1].split(' '))o+=(n++)+'. '+set.prefix+y+'\n';}
   return reply(o,{mentions:[sender]});
  }
  if(cmd=='ping'||cmd=='speed'){const s=Date.now();await reply('Pong...');return reply('Speed: '+(Date.now()-s)+'ms');}
  if(cmd=='alive')return reply('*JAY5-MD Alive*\nMode: '+set.mode+'\nBots: '+bots.size+'/5');
  if(cmd=='runtime'){const s=Math.floor((Date.now()-startTime)/1000);return reply('Runtime: '+Math.floor(s/3600)+'h '+Math.floor(s%3600/60)+'m '+s%60+'s');}
  if(cmd=='repo')return reply('Repo: github.com/jay5-bit/JAY5-md');
  if(cmd=='owner')return reply('Owner: Ryan\nwa.me/'+(OWNER||num));
  if(cmd=='mode'){
   if(!args[0])return reply('Mode: *'+set.mode+'*\n.mode private/public');
   if(ownerOnly())return;
   if(!['private','public'].includes(args[0]))return reply('Use private/public');
   set.mode=args[0];await saveSettings();return reply('Mode: *'+set.mode+'*');
  }
  if(cmd=='setprefix'){if(ownerOnly())return;if(!args[0])return reply('.setprefix !');set.prefix=args[0];await saveSettings();return reply('Prefix: '+set.prefix);}
  if(cmd=='statusemoji'){if(args[0]){set.statusEmoji=args[0];await saveSettings();}return reply('Status emoji saved');}
  if(['autoview','autoreact','autotyping','alwaysonline','antidelete','antilink','welcome','goodbye'].includes(cmd)){
   if(args[0]){set[cmd]=args[0]=='on';await saveSettings();}
   return reply(cmd+': *'+(set[cmd]?'ON':'OFF')+'*\n.'+cmd+' on/off');
  }
  if(cmd=='setwelcome'||cmd=='setgoodbye'){
   if(!text)return reply('Example: .'+cmd+' Welcome @user');
   set[cmd]=text;await saveSettings();return reply('Saved');
  }
  if(cmd=='restart'){if(ownerOnly())return;await reply('Restarting...');return setTimeout(()=>process.exit(0),1000);}
  if(cmd=='broadcast'){
   if(ownerOnly())return;if(!text)return reply('Write message');
   for(const j of bots.keys())await sock.sendMessage(j+'@s.whatsapp.net',{text:text+footer()}).catch(()=>{});
   return reply('Broadcast sent');
  }
  if(cmd=='block'||cmd=='unblock'){
   if(ownerOnly())return;if(!target)return reply('Tag user');
   await sock.updateBlockStatus(target,cmd);return reply(cmd+' done');
  }
  if(cmd=='vv'||cmd=='save'){
   const m=(quoted&&quoted.viewOnceMessageV2&&quoted.viewOnceMessageV2.message)||(quoted&&quoted.viewOnceMessage&&quoted.viewOnceMessage.message)||quoted;
   if(!m)return reply('Reply to view-once');
   const b=await downloadMediaMessage({key:msg.key,message:m},'buffer',{});
   if(m.imageMessage)return sock.sendMessage(from,{image:b,caption:'Saved'+footer()},{quoted:msg});
   if(m.videoMessage)return sock.sendMessage(from,{video:b,caption:'Saved'+footer()},{quoted:msg});
   return reply('No media');
  }
  if(DL[cmd]){
   if(!text)return reply('Send link');await reply('Downloading...');
   const type=cmd=='spotify'?'audio':cmd=='mediafire'?'doc':'video';
   return dl(c,'https://api.siputzx.my.id/api/d/'+DL[cmd]+'?url='+encodeURIComponent(text),type,cmd);
  }
  if(['yt','video','ytmp4','song','play','ytmp3'].includes(cmd)){
   if(!text)return reply('Example: .song faded');await reply('Searching...');
   let url=text;
   if(!text.includes('youtu')){url=find(await J('https://api.siputzx.my.id/api/s/youtube?query='+encodeURIComponent(text)));if(!url)return reply('Not found');}
   const audio=['song','play','ytmp3'].includes(cmd);
   return dl(c,'https://api.siputzx.my.id/api/d/'+(audio?'ytmp3':'ytmp4')+'?url='+encodeURIComponent(url),audio?'audio':'video',text);
  }
  if(cmd=='apk'){
   if(!text)return reply('.apk whatsapp');
   const u=find(await J('https://api.siputzx.my.id/api/apk?query='+encodeURIComponent(text)));
   return u?send(sock,from,u,'doc',text,msg,footer):reply('APK not found');
  }
  if(cmd=='lyrics'){
   const p=text.split('-');
   const d=await J('https://api.lyrics.ovh/v1/'+encodeURIComponent((p[0]||'').trim())+'/'+encodeURIComponent((p[1]||text).trim())).catch(()=>null);
   return reply(d&&d.lyrics?d.lyrics.slice(0,3500):'Use .lyrics Artist - Song');
  }
  if(cmd=='pinterest')return dl(c,'https://api.siputzx.my.id/api/s/pinterest?query='+encodeURIComponent(text),'image',text);
  if(cmd=='wallpaper')return send(sock,from,'https://picsum.photos/1080/1920?r='+Date.now(),'image','Wallpaper',msg,footer);
  if(cmd=='join'){
   const m=text.match(/chat\.whatsapp\.com\/([\w-]+)/);
   if(!m)return reply('Send group link');
   await sock.groupAcceptInvite(m[1]);return reply('Joined');
  }
  if(cmd=='leave'){if(groupOnly())return;await reply('Leaving...');return sock.groupLeave(from);}
  if(['kick','add','promote','demote'].includes(cmd)){
   if(!await admin())return;if(!target)return reply('Tag user');
   await sock.groupParticipantsUpdate(from,[target],cmd=='kick'?'remove':cmd);
   return reply(cmd+' done',{mentions:[target]});
  }
  if(cmd=='mute'||cmd=='close'){if(!await admin())return;await sock.groupSettingUpdate(from,'announcement');return reply('Group closed');}
  if(cmd=='unmute'||cmd=='open'){if(!await admin())return;await sock.groupSettingUpdate(from,'not_announcement');return reply('Group open');}
  if(cmd=='tagall'||cmd=='hidetag'){
   if(groupOnly())return;
   const m=await sock.groupMetadata(from),ids=m.participants.map(p=>p.id);
   if(cmd=='hidetag')return sock.sendMessage(from,{text:(text||'Hidetag')+footer(),mentions:ids});
   return reply((text||'Tagall')+'\n'+ids.map(i=>'@'+i.split('@')[0]).join('\n'),{mentions:ids});
  }
  if(cmd=='groupinfo'){
   if(groupOnly())return;const m=await sock.groupMetadata(from);
   return reply('*'+m.subject+'*\nMembers: '+m.participants.length+'\nAdmins: '+m.participants.filter(p=>p.admin).length);
  }
  if(cmd=='grouplink'){if(!await admin())return;return reply('https://chat.whatsapp.com/'+await sock.groupInviteCode(from));}
  if(cmd=='revoke'){if(!await admin())return;await sock.groupRevokeInvite(from);return reply('Link reset');}
  if(cmd=='setgname'){if(!await admin())return;await sock.groupUpdateSubject(from,text);return reply('Name changed');}
  if(cmd=='setgdesc'){if(!await admin())return;await sock.groupUpdateDescription(from,text);return reply('Desc changed');}
  if(cmd=='warn'||cmd=='warnings'||cmd=='resetwarn'){
   if(!target)return reply('Tag user');if(!set.warns)set.warns={};
   if(cmd=='warnings')return reply('Warnings: '+(set.warns[target]||0)+'/3',{mentions:[target]});
   if(!await admin())return;
   if(cmd=='resetwarn'){set.warns[target]=0;await saveSettings();return reply('Warns reset');}
   set.warns[target]=(set.warns[target]||0)+1;await saveSettings();
   if(set.warns[target]>=3){await sock.groupParticipantsUpdate(from,[target],'remove');set.warns[target]=0;await saveSettings();return reply('3 warns, kicked');}
   return reply('Warn '+set.warns[target]+'/3',{mentions:[target]});
  }
  if(cmd=='sticker')return reply('Use .attp text');
  if(cmd=='attp'||cmd=='ttp'){
   if(!text)return reply('.attp JAY5');
   return send(sock,from,'https://api.siputzx.my.id/api/m/'+cmd+'?text='+encodeURIComponent(text),'sticker','',msg,footer);
  }
  if(cmd=='toimg'){
   if(!quoted||!quoted.stickerMessage)return reply('Reply to sticker');
   const b=await downloadMediaMessage({key:msg.key,message:quoted},'buffer',{});
   return sock.sendMessage(from,{image:b,caption:'Image'+footer()},{quoted:msg});
  }
  if(cmd=='tts')return send(sock,from,'https://translate.google.com/translate_tts?ie=UTF-8&q='+encodeURIComponent(text.slice(0,180))+'&tl=en&client=tw-ob','audio','',msg,footer);
  if(cmd=='trt'){
   const lang=args[0]&&args[0].length==2?args[0]:'en';
   const txt=lang==args[0]?args.slice(1).join(' '):text;
   const d=await J('https://api.mymemory.translated.net/get?q='+encodeURIComponent(txt)+'&langpair=autodetect|'+lang);
   return reply((d.responseData&&d.responseData.translatedText)||'Failed');
  }
  if(cmd=='weather'){
   const city=text||'Kampala',d=await J('https://wttr.in/'+encodeURIComponent(city)+'?format=j1'),w=d.current_condition[0];
   return reply(city+'\nTemp: '+w.temp_C+'C\n'+w.weatherDesc[0].value+'\nHumidity: '+w.humidity+'%');
  }
  if(cmd=='calc'){
   if(!/^[\d+\-*/().\s%]+$/.test(text))return reply('.calc 5*5');
   return reply(text+' = '+Function('return ('+text+')')());
  }
  if(cmd=='getpp'){
   const j=target||sender,u=await sock.profilePictureUrl(j,'image').catch(()=>null);
   return u?send(sock,from,u,'image','@'+j.split('@')[0],msg,footer):reply('No profile pic');
  }
  if(cmd=='setpp'){
   if(ownerOnly())return;
   const b=await downloadMediaMessage({key:msg.key,message:quoted||msg.message},'buffer',{}).catch(()=>null);
   if(!b)return reply('Reply to image');
   await sock.updateProfilePicture(sock.user.id,b);return reply('PP changed');
  }
  if(cmd=='profile'||cmd=='whois'){
   const j=target||sender,s=await sock.fetchStatus(j).catch(()=>null);
   return reply('@'+j.split('@')[0]+'\nBio: '+((s&&s.status)||'-')+'\nJID: '+j,{mentions:[j]});
  }
  if(cmd=='jid')return reply('Chat: '+from+'\nYou: '+sender);
  if(cmd=='removebg'||cmd=='enhance')return reply(cmd+' needs image API key');
  if(cmd=='ocr'){
   const b=await downloadMediaMessage({key:msg.key,message:quoted||msg.message},'buffer',{}).catch(()=>null);
   if(!b)return reply('Reply to image');
   const f=new URLSearchParams({apikey:'helloworld',base64Image:'data:image/jpeg;base64,'+b.toString('base64')});
   const d=(await axios.post('https://api.ocr.space/parse/image',f)).data;
   return reply((d.ParsedResults&&d.ParsedResults[0]&&d.ParsedResults[0].ParsedText)||'No text');
  }
  if(cmd=='shorturl'){
   const d=await axios.get('https://is.gd/create.php?format=simple&url='+encodeURIComponent(text));
   return reply(String(d.data));
  }
  if(cmd=='qr')return send(sock,from,'https://api.qrserver.com/v1/create-qr-code/?size=600x600&data='+encodeURIComponent(text),'image','QR',msg,footer);
  if(cmd=='define'){
   const d=await J('https://api.dictionaryapi.dev/api/v2/entries/en/'+encodeURIComponent(args[0]));
   return reply('*'+args[0]+'*\n'+d[0].meanings[0].definitions[0].definition);
  }
  if(cmd=='currency'){
   const amt=parseFloat(args[0])||1,f=(args[1]||'USD').toUpperCase(),t=(args[2]||'UGX').toUpperCase();
   const d=await J('https://open.er-api.com/v6/latest/'+f);
   return d.rates[t]?reply(amt+' '+f+' = '+(amt*d.rates[t]).toLocaleString()+' '+t):reply('.currency 10 USD UGX');
  }
  if(cmd=='ai'||cmd=='gpt'){
   if(!text)return reply('Ask something');
   const d=await axios.get('https://text.pollinations.ai/'+encodeURIComponent(text),{timeout:60000});
   return reply(String(d.data).slice(0,3500));
  }
  if(cmd=='img')return send(sock,from,'https://image.pollinations.ai/prompt/'+encodeURIComponent(text)+'?width=1024&height=1024&nologo=true','image',text,msg,footer);
  if(cmd=='google')return reply(text+'\nhttps://www.google.com/search?q='+encodeURIComponent(text));
  if(cmd=='wiki'){
   const d=await J('https://en.wikipedia.org/api/rest_v1/page/summary/'+encodeURIComponent(text));
   return reply('*'+d.title+'*\n'+d.extract);
  }
  if(cmd=='news'){
   const d=await axios.get('https://feeds.bbci.co.uk/news/world/rss.xml');
   const t=[...String(d.data).matchAll(/<title><!\[CDATA\[(.*?)\]\]><\/title>/g)].slice(1,6).map((m,i)=>(i+1)+'. '+m[1]);
   return reply('*World News*\n'+t.join('\n'));
  }
  if(cmd=='football')return reply('https://www.livescore.com/football/');
  if(cmd=='joke'){const d=await J('https://official-joke-api.appspot.com/random_joke');return reply(d.setup+'\n'+d.punchline);}
  if(cmd=='quote'){const d=await J('https://zenquotes.io/api/random');return reply('"'+d[0].q+'"\n- '+d[0].a);}
  if(cmd=='fact'){const d=await J('https://uselessfacts.jsph.pl/api/v2/facts/random');return reply(d.text);}
  if(cmd=='meme'){const d=await J('https://meme-api.com/gimme');return send(sock,from,d.url,'image',d.title,msg,footer);}
  if(cmd=='truth')return reply(pick(['Biggest secret?','Who do you crush on?','Last lie you told?','What do you fear?']));
  if(cmd=='dare')return reply(pick(['Sing in voice note','Text your crush hi','Send last photo','Change PP 1 hour']));
  if(['hug','kiss','slap','pat','dance'].includes(cmd)){
   const d=await J('https://api.waifu.pics/sfw/'+cmd);
   return send(sock,from,d.url,'image',cmd,msg,footer);
  }
  if(cmd=='ship'){
   const a=mentioned[0]||sender,b=mentioned[1]||target||sender;
   return reply('@'+a.split('@')[0]+' + @'+b.split('@')[0]+' = '+Math.floor(Math.random()*101)+'% love',{mentions:[a,b]});
  }
  if(cmd=='rate')return reply((text||'You')+' rated '+Math.floor(Math.random()*11)+'/10');
  return reply('Unknown command\nUse '+set.prefix+'menu');
 }catch(e){
  console.log(cmd,e.message);
  return reply('Error: '+e.message).catch(()=>{});
 }
}
module.exports={handleCommand};
