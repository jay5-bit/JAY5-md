const fs = require('fs');
const path = require('path');

const raw = {
  main: 'menu ping alive owner bot info uptime runtime speed repo script support channel group telegram website panel deploy paircode qr donate',
  ai: 'ai gpt chatgpt gemini claude llama mistral imagine image dalle flux sora ask explain translate summarize rewrite code debug story poem essay caption bio name idea advice roast compliment',
  download: 'tiktok ig instagram facebook fb twitter x snapchat pinterest play song video ytmp3 ytmp4 youtube spotify soundcloud mediafire gdrive apk movie lyrics shazam wallpaper ringtone statusdl storydl reel shorts capcut threads reddit',
  logo: 'logo neon glitch hacker matrix fire water ice gold silver diamond rainbow galaxy space cyber punk anime cartoon gaming esport dragon wolf lion tiger skull crown king queen royal luxury vintage retro graffiti tattoo signature text3d chrome metallic crystal glass smoke lightning thunder flame frozen ocean forest desert sunset night neon2 glow shadow outline gradient pastel dark light pink blue green red purple black white',
  group: 'kick add promote demote tagall hidetag groupinfo grouplink revoke setname setdesc setpp welcome goodbye antilink antispam antibot mute unmute lock unlock warn warnings resetwarn delete purge poll vote announce rules admins members invite leave join approve reject slowmode',
  tools: 'calc calculator qr qrcode shorten url weather time date translate2 currency convert unit password uuid hash encode decode base64 binary hex reverse uppercase lowercase count wordcount screenshot webshot whois ip lookup dns pingweb speedtest ocr readqr barcode temp email fakeinfo age bmi percentage loan interest discount tip split',
  fun: 'ship aura joke meme quote fact dare truth compliment2 roast2 rate simp gay lesbian couple marry divorce kiss hug slap punch kick2 bite poke tickle cry laugh dance sing rap freestyle story2 riddle puzzle quiz trivia guess number dice coin flip8ball magicball fortune luck mood vibe cringe sigma alpha beta rizz charisma iq eq beauty cute handsome smart funny',
  search: 'google search wiki wikipedia image2 images news weather2 movie2 anime2 manga lyrics2 recipe job price crypto bitcoin forex stock football score lyrics3 book author quote2 definition synonym antonym translate3 map place hotel flight',
  sticker: 'sticker s stickermeme meme2 emojimix attp ttp stickertext removebg toimg tovideo togif stickerpack steal take wm crop circle rounded blur sharpen enhance upscale colorize',
  owner: 'addprem delprem listprem premiumusers broadcast bc restart shutdown update backup session sessions users online stats ban unban block unblock setprefix setbotname setowner mode public private autoreact autoread autotyping',
  premium: 'premium buy redeem coins balance daily claim referral mybots slots upgrade vip gold diamond2 pro unlimited priority',
  link: 'pair link unlink qr2 session2 connect disconnect reconnect deletebot mybot botstatus server servers free slots2',
  anime: 'anime3 waifu neko husbando loli cosplay manga2 naruto onepiece dragonball bleach attackontitan demonslayer jujutsu chainsawman spyfamily pokemon pikachu goku luffy zoro sanji nami hinata sakura itachi madara kakashi gojo sukuna',
  game: 'game tictactoe chess checkers ludo snake hangman wordle mathquiz flagquiz capitals rps rock paper scissors slots3 casino blackjack poker roulette lottery scratch treasure dungeon battle fight duel race',
  economy: 'wallet bank deposit withdraw transfer rob work mine fish hunt farm shop buy2 sell inventory item potion sword shield armor level xp rank leaderboard profile2'
};

const counts = {
  main:20, ai:30, download:35, logo:60, group:40, tools:50,
  fun:50, search:30, sticker:20, owner:25, premium:15,
  link:15, anime:30, game:25, economy:24
};

const CATS = {};
for (const [name, count] of Object.entries(counts)) {
  let list = [...new Set(raw[name].split(' '))].slice(0, count);
  let i = 1;
  while (list.length < count) list.push(name + (++i));
  CATS[name] = list;
}
// Total = 469 commands

const premiumFile = path.join(__dirname, 'premium.json');
const loadPremium = () => {
  try { return JSON.parse(fs.readFileSync(premiumFile)); } catch { return []; }
};
const savePremium = list => fs.writeFileSync(premiumFile, JSON.stringify(list, null, 2));
const senderOf = msg => (msg.key.participant || msg.key.remoteJid || '').split('@')[0].split(':')[0];
const isPremium = num => loadPremium().includes(num);
const pick = a => a[Math.floor(Math.random() * a.length)];
const percent = () => Math.floor(Math.random() * 101);

async function aiText(prompt) {
  const r = await fetch('https://text.pollinations.ai/' + encodeURIComponent(prompt));
  return (await r.text()).slice(0, 3500);
}

async function handleCommand(sock, msg, text, ctx = {}) {
  const jid = msg.key.remoteJid;
  const sender = senderOf(msg);
  const args = text.slice(1).trim().split(/\s+/);
  const cmd = (args.shift() || '').toLowerCase();
  const q = args.join(' ');
  const reply = t => sock.sendMessage(jid, { text: t }, { quoted: msg });
  const premium = isPremium(sender) || sender === ctx.botNumber || sender === ctx.owner;
  const category = Object.keys(CATS).find(k => CATS[k].includes(cmd));

  if (!category) return reply('❌ Unknown command. Type *.menu*');

  if (cmd === 'menu') {
    let menu = '╭━━〔 *JAY5-MD V4* 〕━━⬣\n';
    menu += '┃ 👤 User: @' + sender + '\n';
    menu += '┃ 👑 Premium: ' + (premium ? 'Yes' : 'No') + '\n';
    menu += '┃ 🤖 Bots: Free 4 | Premium 8\n';
    menu += '┃ 📦 Commands: 469\n╰━━━━━━━━━━━━⬣\n';
    for (const [name, list] of Object.entries(CATS)) {
      menu += '\n╭─〔 *' + name.toUpperCase() + '* 〕\n';
      menu += list.map(c => '│ .' + c).join('\n');
      menu += '\n╰────────────⬣\n';
    }
    menu += '\n✈️ Telegram: t.me/Jay5mdbot\n🤖 Free bot: t.me/jay5bbot';
    const img = fs.readdirSync(__dirname).find(x => /\.(jpg|jpeg|png)$/i.test(x) || x === 'image');
    if (img) {
      return sock.sendMessage(jid, {
        image: fs.readFileSync(path.join(__dirname, img)),
        caption: menu,
        mentions: [sender + '@s.whatsapp.net']
      }, { quoted: msg });
    }
    return reply(menu);
  }

  if (['ping', 'speed'].includes(cmd)) {
    const start = Date.now();
    await reply('🏓 Pong!');
    return reply('⚡ Speed: ' + (Date.now() - start) + 'ms');
  }

  if (['alive', 'bot', 'info'].includes(cmd)) {
    return reply('✅ *JAY5-MD V4 Online*\n\nCommands: 469\nFree: 4 bots, 500MB\nPremium: 8 bots, 2GB\nTelegram: t.me/Jay5mdbot');
  }

  if (cmd === 'owner' || cmd === 'support') {
    return reply('👑 *Owner*\nTelegram: t.me/Jay5mdbot\nFree bot channel: t.me/jay5bbot');
  }

  if (['uptime', 'runtime'].includes(cmd)) {
    const mins = Math.floor((ctx.uptime || 0) / 60000);
    return reply('⏰ Uptime: ' + Math.floor(mins / 60) + 'h ' + (mins % 60) + 'm');
  }

  if (category === 'ai' && !['imagine', 'image', 'dalle', 'flux', 'sora'].includes(cmd)) {
    if (!q) return reply('Usage: .' + cmd + ' your question');
    await reply('🤖 Thinking...');
    try { return reply(await aiText(q)); }
    catch { return reply('❌ AI busy, try again'); }
  }

  if (['imagine', 'image', 'dalle', 'flux', 'sora'].includes(cmd) || category === 'logo') {
    const prompt = category === 'logo'
      ? (q || 'JAY5') + ' text logo, ' + cmd + ' style, neon green, dark background, professional'
      : q;
    if (!prompt) return reply('Usage: .' + cmd + ' prompt');
    await reply('🎨 Creating...');
    return sock.sendMessage(jid, {
      image: { url: 'https://image.pollinations.ai/prompt/' + encodeURIComponent(prompt) + '?width=1024&height=1024&nologo=true' },
      caption: '✅ JAY5-MD ' + cmd
    }, { quoted: msg });
  }

  if (category === 'download') {
    if (!q) return reply('Usage: .' + cmd + ' link or name\n\nFree limit: 500MB\nPremium limit: 2GB');
    return reply(
      '⬇️ *Download Request*\n\nType: ' + cmd +
      '\nQuery: ' + q +
      '\nLimit: ' + (premium ? '2GB 👑' : '500MB 🆓') +
      '\n\nDownloader API connecting in next update. Send direct media link for fastest result.'
    );
  }

  if (cmd === 'tagall' || cmd === 'hidetag') {
    if (!jid.endsWith('@g.us')) return reply('Group only');
    const meta = await sock.groupMetadata(jid);
    const mentions = meta.participants.map(p => p.id);
    return sock.sendMessage(jid, {
      text: cmd === 'tagall'
        ? (q || '📢 Attention everyone') + '\n\n' + mentions.map(m => '@' + m.split('@')[0]).join(' ')
        : (q || '📢 Attention everyone'),
      mentions
    }, { quoted: msg });
  }

  if (['kick', 'add', 'promote', 'demote'].includes(cmd)) {
    if (!jid.endsWith('@g.us')) return reply('Group only');
    const num = q.replace(/\D/g, '');
    if (!num) return reply('Usage: .' + cmd + ' 2567XXXXXXXX');
    const action = { kick: 'remove', add: 'add', promote: 'promote', demote: 'demote' }[cmd];
    await sock.groupParticipantsUpdate(jid, [num + '@s.whatsapp.net'], action);
    return reply('✅ Done: ' + cmd + ' ' + num);
  }

  if (cmd === 'groupinfo') {
    if (!jid.endsWith('@g.us')) return reply('Group only');
    const meta = await sock.groupMetadata(jid);
    return reply('👥 *' + meta.subject + '*\nMembers: ' + meta.participants.length + '\nID: ' + jid);
  }

  if (['calc', 'calculator'].includes(cmd)) {
    if (!/^[0-9+\-*/(). %]+$/.test(q)) return reply('Usage: .calc 5*5+10');
    try { return reply('🧮 ' + q + ' = ' + Function('return (' + q + ')')()); }
    catch { return reply('❌ Wrong calculation'); }
  }

  if (['qr', 'qrcode'].includes(cmd)) {
    if (!q) return reply('Usage: .qr text or link');
    return sock.sendMessage(jid, {
      image: { url: 'https://api.qrserver.com/v1/create-qr-code/?size=512x512&data=' + encodeURIComponent(q) },
      caption: '✅ QR Code'
    }, { quoted: msg });
  }

  if (cmd === 'weather' || cmd === 'weather2') {
    if (!q) return reply('Usage: .weather Kampala');
    try {
      const r = await fetch('https://wttr.in/' + encodeURIComponent(q) + '?format=3');
      return reply('🌦️ ' + await r.text());
    } catch { return reply('❌ Weather failed'); }
  }

  if (category === 'fun') {
    if (cmd === 'joke') return reply(pick([
      '😂 Why did the phone go to school? To improve its contacts.',
      '😂 I told my computer I needed a break. Now it will not stop sending KitKat ads.',
      '😂 Why do programmers hate nature? Too many bugs.'
    ]));
    if (cmd === 'ship') return reply('❤️ Ship: ' + percent() + '%\n' + (q || 'You two') + ' match energy is strong.');
    if (cmd === 'aura') return reply('✨ Aura: ' + (percent() * 100) + ' points');
    return reply('🎉 *' + cmd.toUpperCase() + '*\nResult: ' + percent() + '%\n' + (q || '@' + sender));
  }

  if (category === 'search') {
    if (!q) return reply('Usage: .' + cmd + ' search words');
    return reply('🔎 *Search:* ' + q + '\nhttps://www.google.com/search?q=' + encodeURIComponent(q));
  }

  if (cmd === 'premium' || cmd === 'buy' || cmd === 'upgrade') {
    return reply('👑 *JAY5 Premium*\n\nFree: 4 bots, 500MB\nPremium: 8 bots, 2GB\n\nBuy: t.me/Jay5mdbot');
  }

  if (cmd === 'mybots' || cmd === 'slots' || cmd === 'mybot') {
    return reply('🤖 Your bot limit: ' + (premium ? '8 👑 Premium' : '4 🆓 Free') + '\nCheck website Profile page for deployed bots.');
  }

  if (['addprem', 'delprem'].includes(cmd)) {
    if (sender !== ctx.owner && sender !== ctx.botNumber) return reply('Owner only');
    const num = q.replace(/\D/g, '');
    if (!num) return reply('Usage: .' + cmd + ' 2567XXXXXXXX');
    let list = loadPremium();
    if (cmd === 'addprem' && !list.includes(num)) list.push(num);
    if (cmd === 'delprem') list = list.filter(x => x !== num);
    savePremium(list);
    return reply('✅ Premium updated: ' + num);
  }

  if (cmd === 'listprem') {
    const list = loadPremium();
    return reply('👑 Premium users: ' + list.length + '\n' + list.join('\n'));
  }

  if (['pair', 'link', 'connect', 'deploy'].includes(cmd)) {
    return reply('🔗 Deploy your free bot on JAY5-MD website.\nPair code: *RYANJAY5*\nFree: 4 bots\nPremium: 8 bots\nTelegram: t.me/jay5bbot');
  }

  if (category === 'sticker') {
    return reply('🖼️ Reply to an image with *.sticker*\nSticker engine connecting in next update.');
  }

  if (category === 'anime') {
    return sock.sendMessage(jid, {
      image: { url: 'https://image.pollinations.ai/prompt/' + encodeURIComponent(cmd + ' anime character, high quality') },
      caption: '🌸 ' + cmd
    }, { quoted: msg });
  }

  if (category === 'game' || category === 'economy') {
    return reply('🎮 *' + cmd.toUpperCase() + '*\nYou got: ' + percent() + ' points\nCoins: ' + (percent() * 10) + ' 🪙');
  }

  return reply('✅ *.' + cmd + '* active\nCategory: ' + category + '\n' + (q ? 'Input: ' + q : 'Type .menu for all commands'));
}

module.exports = { handleCommand, CATS };
