const yts = require('yt-search');

const BOT = '\u{1D541}\u{1D538}\u{1D550}\u{1D7DD}-\u{1D544}\u{1D53B} \u{1D54D}\u{1D7DC}';

const list = {
  main: ['menu','mymenu','ping','owner','alive','runtime'],
  download: ['play','song','ytmp3','video','ytmp4','tiktok'],
  ai: ['ai','gpt','voice','tts'],
  settings: ['mode','autoview','autoreact','autotyping','setreact','settings'],
  fun: ['joke','quote','fact','coin','dice']
};

function menuText() {
  return `┏━━━❮ 💜🟣 *${BOT}* 🟣💜 ❯━━━┓
┃ 👋 Welcome!
┃ Prefix: *.*
┃ Mode: Public / Private
┗━━━❮ 💜 *MAIN* 💜 ❯━━━┛

╭─❮ *MAIN* ❯
│ .menu
│ .mymenu
│ .ping
│ .owner
│ .alive
│ .runtime
╰──────────

╭─❮ *DOWNLOAD* ❯
│ .play <song name>
│ .song <song name>
│ .video <video name>
│ .ytmp3 <youtube link>
│ .ytmp4 <youtube link>
╰──────────

╭─❮ *AI* ❯
│ .ai <question>
│ .voice <text>
╰──────────

╭─❮ *SETTINGS* ❯
│ .mode public
│ .mode private
│ .autoview on/off
│ .autoreact on/off
│ .autotyping on/off
│ .setreact ❤️
│ .settings
╰──────────

╭─❮ *FUN* ❯
│ .joke
│ .quote
│ .fact
│ .coin
│ .dice
╰──────────

✈️ Owner: https://t.me/Jay5mdbot
🤖 Channel: https://t.me/jay5bbot

> *POWERED BY ${BOT}*`;
}

async function getDownloadUrl(videoUrl, type) {
  const endpoints = type === 'audio'
    ? [
        'https://ytdl-neww.vercel.app/api/v2/ytmp3?quality=128&url=' + encodeURIComponent(videoUrl),
        'https://ytdl-neww.vercel.app/api/v3/ytmp3?format=mp3&url=' + encodeURIComponent(videoUrl)
      ]
    : [
        'https://ytdl-neww.vercel.app/api/v2/ytmp4?quality=360&url=' + encodeURIComponent(videoUrl),
        'https://ytdl-neww.vercel.app/api/v3/ytmp4?quality=360&url=' + encodeURIComponent(videoUrl),
        'https://ytdl-neww.vercel.app/api/v3/download?format=mp4&url=' + encodeURIComponent(videoUrl)
      ];

  let lastError = 'Download API failed';
  for (const endpoint of endpoints) {
    try {
      const res = await fetch(endpoint);
      const data = await res.json().catch(() => null);
      const url =
        data?.downloadUrl ||
        data?.url ||
        data?.data?.downloadUrl ||
        data?.data?.url ||
        data?.result?.downloadUrl ||
        data?.result?.url;
      if (url) return url;
      lastError = data?.error || data?.message || lastError;
    } catch (e) {
      lastError = e.message;
    }
  }
  throw new Error(lastError);
}

async function downloadSong(ctx, query) {
  const { sock, from, msg, reply } = ctx;
  if (!query) return reply('🎵 Example: *.play Camelot*');

  await reply('🔎 Searching: *' + query + '*');
  const search = await yts(query);
  const video = search.videos[0];
  if (!video) return reply('❌ Song not found');

  await reply(`🎵 *${video.title}*\n⏱️ ${video.timestamp}\n⬇️ Downloading audio...`);
  const url = await getDownloadUrl(video.url, 'audio');

  await sock.sendMessage(from, {
    audio: { url },
    mimetype: 'audio/mpeg',
    fileName: video.title + '.mp3',
    ptt: false
  }, { quoted: msg });
}

async function downloadVideo(ctx, query) {
  const { sock, from, msg, reply } = ctx;
  if (!query) return reply('🎬 Example: *.video Camelot*');

  await reply('🔎 Searching: *' + query + '*');
  const search = await yts(query);
  const video = search.videos[0];
  if (!video) return reply('❌ Video not found');

  await reply(`🎬 *${video.title}*\n⏱️ ${video.timestamp}\n⬇️ Downloading video...`);
  const url = await getDownloadUrl(video.url, 'video');

  await sock.sendMessage(from, {
    video: { url },
    mimetype: 'video/mp4',
    fileName: video.title + '.mp4',
    caption: '🎬 *' + video.title + '*\n\n> *POWERED BY ' + BOT + '*'
  }, { quoted: msg });
}

async function handleCommand(ctx) {
  const { sock, from, msg, command, text, reply, settings, saveSettings, isOwner } = ctx;
  const start = Date.now();

  try {
    switch (command) {
      case 'menu':
      case 'mymenu':
      case 'help':
        return reply(menuText());

      case 'ping':
        return reply('⚡ Speed: ' + (Date.now() - start) + 'ms\n🤖 *' + BOT + '* is online');

      case 'alive':
        return reply('✅ *' + BOT + '* is alive and working 🔥');

      case 'runtime': {
        const s = Math.floor(process.uptime());
        return reply('⏱️ Runtime: ' + Math.floor(s / 3600) + 'h ' + Math.floor((s % 3600) / 60) + 'm ' + (s % 60) + 's');
      }

      case 'owner':
        return reply('👑 *Owner*\nTelegram: https://t.me/Jay5mdbot\nFree bot channel: https://t.me/jay5bbot');

      case 'play':
      case 'song':
        return await downloadSong(ctx, text);

      case 'ytmp3':
        if (!text.includes('youtu')) return reply('🎵 Example: *.ytmp3 https://youtu.be/xxxx*');
        return await downloadSong(ctx, text);

      case 'video':
        return await downloadVideo(ctx, text);

      case 'ytmp4':
        if (!text.includes('youtu')) return reply('🎬 Example: *.ytmp4 https://youtu.be/xxxx*');
        return await downloadVideo(ctx, text);

      case 'ai':
      case 'gpt': {
        if (!text) return reply('🤖 Example: *.ai hello*');
        await reply('🤖 Thinking...');
        const res = await fetch('https://text.pollinations.ai/' + encodeURIComponent(text));
        const answer = await res.text();
        return reply('🤖 *AI*\n\n' + (answer || 'No answer, try again'));
      }

      case 'voice':
      case 'tts': {
        if (!text) return reply('🔊 Example: *.voice hello I am JAY5*');
        const url = 'https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=en&q=' + encodeURIComponent(text.slice(0, 200));
        return await sock.sendMessage(from, {
          audio: { url },
          mimetype: 'audio/mpeg',
          ptt: true
        }, { quoted: msg });
      }

      case 'mode': {
        if (!isOwner) return reply('❌ Owner only');
        const mode = text.toLowerCase();
        if (!['public', 'private'].includes(mode)) {
          return reply('⚙️ Current mode: *' + settings.mode + '*\nUse *.mode public* or *.mode private*');
        }
        await saveSettings({ mode });
        return reply('✅ Mode changed to *' + mode + '*');
      }

      case 'autoview':
      case 'autoreact':
      case 'autotyping': {
        if (!isOwner) return reply('❌ Owner only');
        const value = text.toLowerCase();
        if (!['on', 'off'].includes(value)) {
          return reply('⚙️ Use *.' + command + ' on* or *.' + command + ' off*\nCurrent: *' + (settings[command] ? 'on' : 'off') + '*');
        }
        await saveSettings({ [command]: value === 'on' });
        return reply('✅ ' + command + ' *' + value + '*');
      }

      case 'setreact': {
        if (!isOwner) return reply('❌ Owner only');
        if (!text) return reply('❤️ Example: *.setreact 🔥*');
        await saveSettings({ reactEmoji: text.trim(), autoreact: true });
        return reply('✅ Status react emoji set to ' + text.trim());
      }

      case 'settings':
        return reply(
          '⚙️ *Bot Settings*\n\n' +
          'Mode: *' + settings.mode + '*\n' +
          'Auto view status: *' + (settings.autoview ? 'on' : 'off') + '*\n' +
          'Auto react status: *' + (settings.autoreact ? 'on' : 'off') + '* ' + (settings.reactEmoji || '') + '\n' +
          'Auto typing: *' + (settings.autotyping ? 'on' : 'off') + '*'
        );

      case 'joke': {
        const jokes = [
          'Why did the phone go to school? To improve its contacts 😂',
          'I told my bot a joke, now it keeps replying .menu 😂',
          'Why are programmers dark mode? Light attracts bugs 😂'
        ];
        return reply('😂 ' + jokes[Math.floor(Math.random() * jokes.length)]);
      }

      case 'quote':
        return reply('💡 "Success is built one small step at a time."');

      case 'fact':
        return reply('🧠 Honey never spoils. Archaeologists found 3000 year old honey still edible.');

      case 'coin':
        return reply('🪙 Coin: *' + (Math.random() < 0.5 ? 'Heads' : 'Tails') + '*');

      case 'dice':
        return reply('🎲 Dice: *' + (Math.floor(Math.random() * 6) + 1) + '*');

      default:
        return reply('❌ Unknown command. Type *.menu*');
    }
  } catch (e) {
    console.log('COMMAND ERROR:', command, e);
    return reply('❌ Failed: ' + e.message + '\nTry again mn');
  }
}

handleCommand.list = list;
module.exports = handleCommand;
