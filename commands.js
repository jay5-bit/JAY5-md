const S=s=>s.trim().split(/\s+/);
export const CATS={
main:S(`menu menu2 help ping ping2 alive owner repo id time runtime uptime define wiki tts anime hug kiss slap pat chatbot autoreact block unblock join leave delete vv vv2 tagall everyone hidetag ginfo fetch githubstalk fs1 fs2 un1 un2 status status2 paymsg forward fullpp img dlquota setlimit structure structure2`),
ai:S(`ai bot gpt gpt2 gpt3 gpt35turbo gpt4 gpt4turbo gpt4o gpt4omini gpt4vision gpt4all gpt5 gpt5mini chatgpt chatgpt35 chatgpt4 chatgpt4o chatgpt4turbo chatgptplus chatgptelite o1 o1mini o1preview o3 o3mini o4 o4mini o5 o5mini copilot mscopilot elitecopilot deepseek deepseekv2 deepseekv3 deepseekv4 deepseekr1 deepseekr2 deepseekcoder deepseekcoder2 deepseekmath deepseekllm deepseekvl deepseekchat gemini geminipro geminiultra gemininano gemini15 gemini15pro gemini15flash gemini20 gemini20flash gemini25 gemini25pro gemini25flash gemini3 gemini3pro gemini3flash gemini3ultra bard palm palm2 grok grok1 grok15 grok2 grok2mini grok3 grok3mini grok4 grok4mini grokbeta grokvision claude claude1 claude2 claudeinstant claude3 claude3opus claude3sonnet claude3haiku claude35 claude35sonnet claude35haiku claude37 claude37sonnet claude4 claude4opus claude4sonnet claudeopus claudesonnet claudehaiku qwen qwen15 qwen2 qwen25 qwen3 qwencoder qwenmath qwenvl qwenmax qwenplus qwenturbo llama2 llama3 llama4 mistral mixtral falcon bloom bloomz orca vicuna alpaca phi2 phi3 phi4 wizard codet5 codex starcoder codegen kimi perplexity yi yi34b command commandr jurassic ai21 solar lumin redpajama dolly hugging openassist gptneo gptj flant5 starlin talkai brain elite elitegpt assistant smart proai ultra maxai nova zenith apex vertex pulse quantum`),
download:S(`ig insta instagram igdl igmp3 tiktok tt ttdl ttmp3 facebook fb fbdl fbmp3 pindl megadl apk dl dl2 dlnpm tiktoksearch save tsticker surah gitclone play video drama movie cartoon yts`),
logo:S(`advglow amongus bplogo bpstyle cartoontxt deletetxt clouds flag3d freecreate galaxy galaxywp glitch glow gradient lightfx logomaker luxurygold neon papercut pixelglitch royal sand typography beach underwater watercolor write`),
fun:S(`muth emix compatibility aura roast 8ball compliment lovetest emoji ship dad mom son daughter boyfriend girlfriend twin partner bodyguard boss employee pet servant idol fan ghost angel devil king queen slave master genius fool rich poor bhai bahan wife husband chacha chachi nana nani mama mami bestfriend enemy crush teacher student rival runmureed flirt quote cosplay joke bacha bachi technologia taroun cake pickup sigma rizz simp vibe rate shipname dice coin fact chad npc maincharacter delulu redflag greenflag truth dare wyr horoscope lurk marige shoot sleep clap shrug stare wave poke confused smile`),
dp:[...S(`celebrate yay headbang nosebleed bully cringe kill awoo glomp repeat shayari animegirl animegirl1 animegirl2 animegirl3 animegirl4 animegirl5 dog`),...Array.from({length:22},(_,i)=>'boydp'+(i+1)),...Array.from({length:22},(_,i)=>'girldp'+(i+1))],
audio:S(`bass deep smooth fat tupai blown radio robot chipmunk nightcore earrape reverse slow fast baby demon toaudio toptt tomp3`),
image:S(`blurface removebg removebg2 remini enhance1 enhance4 enhance8 enhance16 colorize convert sts rs getlid cpp praytime caption getimage url`),
premium:S(`premium imagine addprem delprem listprem checkprem`),
link:S(`pair link qr session unlink`)};
export const ALL=[...new Set(Object.values(CATS).flat())];
const pick=a=>a[Math.floor(Math.random()*a.length)];
export async function handleExtra(sock,m,from,sender,cmd,q,isPrem,freeMB=500){
 const name=cmd.slice(1),reply=t=>sock.sendMessage(from,{text:t},{quoted:m});
 if(CATS.ai.includes(name)){if(!q)return reply(`🤖 .${name} your question`),true;
  const r=await fetch('https://text.pollinations.ai/'+encodeURIComponent(`You are ${name.toUpperCase()}, answer short: ${q}`));
  return reply(`🤖 *${name.toUpperCase()}*\n`+(await r.text()).slice(0,1500)),true;}
 if(CATS.logo.includes(name)){const t=q||'JAY5-MD';
  return sock.sendMessage(from,{image:{url:'https://image.pollinations.ai/prompt/'+encodeURIComponent(`${name} logo text "${t}" bold dark background`)},caption:'🎨 '+t},{quoted:m}),true;}
 if(CATS.dp.includes(name))
  return sock.sendMessage(from,{image:{url:'https://image.pollinations.ai/prompt/'+encodeURIComponent(name+' anime profile picture portrait')},caption:'🖼️ '+name},{quoted:m}),true;
 if(CATS.fun.includes(name)){let who=sender;
  if(from.endsWith('@g.us'))who=pick((await sock.groupMetadata(from)).participants).id;
  const pct=Math.floor(Math.random()*101);
  const lines={joke:'😂 Why did phone go school? Improve contacts!',quote:'✨ Stay focused.',fact:'🧠 Honey never spoils.',dice:'🎲 '+(1+Math.floor(Math.random()*6)),coin:'🪙 '+pick(['Heads','Tails']),truth:'🤔 Your biggest dream?',dare:'🔥 Send voice note JAY5-MD!'};
  return sock.sendMessage(from,{text:lines[name]||`🎭 *${name.toUpperCase()}* is @${who.split('@')[0]} (${pct}%)`,mentions:[who]},{quoted:m}),true;}
 if(CATS.download.includes(name)){if(!q)return reply(`📥 .${name} link/name`),true;
  if(/^https?:/.test(q)){try{const h=await fetch(q,{method:'HEAD'}),mb=(+h.headers.get('content-length')||0)/1048576;
   if(mb>(isPrem?2048:freeMB))return reply(`🔒 File ${mb.toFixed(0)} MB\n${isPrem?'Max 2 GB':'Free max '+freeMB+' MB, premium 2 GB'}`),true;}catch{}}
  if(['tiktok','tt','ttdl','ttmp3'].includes(name)){
   const d=await(await fetch('https://www.tikwm.com/api/?url='+encodeURIComponent(q))).json();
   if(d.data?.play)return sock.sendMessage(from,name==='ttmp3'?{audio:{url:d.data.music},mimetype:'audio/mpeg'}:{video:{url:d.data.play},caption:'🎵 TikTok'},{quoted:m}),true;}
  return reply('📥 Registered ✅ Source engine next batch: '+q),true;}
 if(CATS.audio.includes(name))return reply('🎧 Reply voice note .'+name+'\nEffects engine next batch'),true;
 if(CATS.image.includes(name)){
  if(name==='getlid')return reply('🆔 '+sender),true;
  if(name==='rs')return reply(q||'Reply text'),true;
  return reply('🖼️ .'+name+' registered, reply image. Engine next batch'),true;}
 if(name==='forward')return reply('↪️ Reply message .forward'),true;
 if(name==='img')return sock.sendMessage(from,{image:{url:'https://image.pollinations.ai/prompt/'+encodeURIComponent(q||'JAY5-MD')},caption:'🖼️ '+q},{quoted:m}),true;
 return false;
}
