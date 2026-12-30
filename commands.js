const axios = require('axios');
const pick = a => a[Math.floor(Math.random() * a.length)];
async function getJson(url) {
  const r = await axios.get(url, { timeout: 30000, headers: { 'User-Agent': 'Mozilla/5.0' } });
  return r.data;
}
async function sendUrl(sock, from, url, type, caption, msg, footer) {
  const r = await axios.get(url, { responseType: 'arraybuffer', timeout: 60000, headers: { 'User-Agent': 'Mozilla/5.0' } });
  const buf = Buffer.from(r.data);
  let content;
  if (type === 'video') content = { video: buf, caption: caption + footer() };
  else if (type === 'audio') content = { audio: buf, mimetype: 'audio/mpeg' };
  else if (type === 'document') content = { document: buf, fileName: 'JAY5-MD', caption: caption + footer() };
  else if (type === 'sticker') content = { sticker: buf };
  else content = { image: buf, caption: caption + footer() };
  return sock.sendMessage(from, content, { quoted: msg });
}
function findUrl(obj) {
  if (!obj) return null;
  if (typeof obj === 'string' && obj.startsWith('http') && /\.(mp4|mp3|jpg|jpeg|png|webp|apk|zip)/i.test(obj)) return obj;
  if (typeof obj === 'object') {
    for (const v of Object.values(obj)) {
      const u = findUrl(v);
      if (u) return u;
    }
  }
  return null;
}
async function downloadApi(sock, from, msg, footer, apiUrl, type, caption) {
  const data = await getJson(apiUrl);
  const url = findUrl(data);
  if (!url) throw new Error('No media found, check link');
  await sendUrl(sock, from, url, type || 'video', caption || 'Downloaded', msg, footer);
}
const MENU = [
  ['SYSTEM', ['menu','ping','alive','runtime','speed','repo','owner','mode','setprefix','statusemoji','autoview','autoreact','autotyping','alwaysonline','antidelete','restart','broadcast','block','unblock','vv']],
  ['DOWNLOAD', ['tt','ig','fb','x','yt','video','song','play','ytmp3','ytmp4','lyrics','apk','mediafire','spotify','pinterest','wallpaper']],
  ['GROUP', ['join','leave','welcome','goodbye','setwelcome','setgoodbye','kick','add','promote','demote','mute','unmute','tagall','hidetag','antilink','groupinfo','grouplink','revoke','open','close','setgname','setgdesc','warn','warnings','resetwarn']],
  ['TOOLS', ['sticker','toimg','tts','trt','weather','calc','getpp','setpp','profile','jid','whois','save','attp','ttp','removebg','enhance','ocr','shorturl','qr','define','currency']],
  ['AI SEARCH', ['ai','gpt','img','google','wiki','news','football']],
  ['FUN', ['joke','quote','fact','meme','truth','dare','hug','kiss','slap','pat','dance','ship','rate']]
];
async function handleCommand(c) {
  const sock = c.sock, msg = c.msg, from = c.from, sender = c.sender;
  const args = c.args, command = c.command, reply = c.reply;
  const set = c.set, saveSettings = c.saveSettings, footer = c.footer;
  const bots = c.bots, startTime = c.startTime, OWNER = c.OWNER;
  const isOwner = c.isOwner, num = c.num, downloadMediaMessage = c.downloadMediaMessage;
  const text = args.join(' ').trim();
  const isGroup = from.endsWith('@g.us');
  const ctx = msg.message && msg.message.extendedTextMessage && msg.message.extendedTextMessage.contextInfo;
  const quoted = ctx && ctx.quotedMessage;
  const mentioned = (ctx && ctx.mentionedJid) || [];
  const target = mentioned[0] || (ctx && ctx.participant) || (args[0] ? args[0].replace(/\D/g, '') + '@s.whatsapp.net' : null);
  function needOwner() { if (!isOwner) { reply('Owner only'); return true; } return false; }
  function needGroup() { if (!isGroup) { reply('Group only'); return true; } return false; }
  async function groupAdmin() {
    if (needGroup()) return null;
    const meta = await sock.groupMetadata(from);
    const me = meta.participants.find(p => p.id.split('@')[0] === num);
    const sp = meta.participants.find(p => p.id === sender);
    if (!me || !me.admin) { reply('Make bot admin first'); return null; }
    if ((!sp || !sp.admin) && !isOwner) { reply('Admin only'); return null; }
    return meta;
  }
  try {
    switch (command) {
      case 'menu': {
        let out = '*JAY5-MD MENU*\nUser: @' + sender.split('@')[0] + '\nMode: ' + set.mode + '\nPrefix: ' + set.prefix + '\nCommands: 101\n';
        let n = 1;
        for (const item of MENU) {
          out += '\n*' + item[0] + '*\n';
          for (const x of item[1]) out += (n++) + '. ' + set.prefix + x + '\n';
        }
        return reply(out, { mentions: [sender] });
      }
      case 'ping': case 'speed': {
        const s = Date.now(); await reply('Pong...');
        return reply('Speed: ' + (Date.now() - s) + 'ms');
      }
      case 'alive': return reply('*JAY5-MD Alive*\nMode: ' + set.mode + '\nBots online: ' + bots.size + '/5');
      case 'runtime': {
        const s = Math.floor((Date.now() - startTime) / 1000);
        return reply('Runtime: ' + Math.floor(s / 3600) + 'h ' + Math.floor(s % 3600 / 60) + 'm ' + (s % 60) + 's');
      }
      case 'repo': return reply('Repo: github.com/jay5-bit/JAY5-md');
      case 'owner': return reply('Owner: Ryan\nNumber: wa.me/' + (OWNER || num));
      case 'mode': {
        if (!args[0]) return reply('Mode now: *' + set.mode + '*\nUse ' + set.prefix + 'mode private/public');
        if (needOwner()) return;
        if (args[0] !== 'private' && args[0] !== 'public') return reply('Use private or public');
        set.mode = args[0]; await saveSettings();
        return reply('Mode changed to *' + set.mode + '*');
      }
      case 'setprefix':
        if (needOwner()) return;
        if (!args[0]) return reply('Example: .setprefix !');
        set.prefix = args[0]; await saveSettings();
        return reply('Prefix now: ' + set.prefix);
      case 'statusemoji':
        if (!args[0]) return reply('Status emoji: ' + set.statusEmoji);
        set.statusEmoji = args[0]; await saveSettings();
        return reply('Status emoji saved');
      case 'autoview': case 'autoreact': case 'autotyping': case 'alwaysonline':
      case 'antidelete': case 'antilink': case 'welcome': case 'goodbye': {
        if (args[0]) { set[command] = args[0] === 'on'; await saveSettings(); }
        return reply(command + ': *' + (set[command] ? 'ON' : 'OFF') + '*\nUse ' + set.prefix + command + ' on/off');
      }
      case 'setwelcome':
        if (!text) return reply('Example: .setwelcome Welcome @user to @group');
        set.setwelcome = text; await saveSettings(); return reply('Welcome saved');
      case 'setgoodbye':
        if (!text) return reply('Example: .setgoodbye Goodbye @user');
        set.setgoodbye = text; await saveSettings(); return reply('Goodbye saved');
      case 'restart':
        if (needOwner()) return;
        await reply('Restarting...');
        return setTimeout(() => process.exit(0), 1000);
      case 'broadcast': {
        if (needOwner()) return;
        if (!text) return reply('Write message');
        for (const jid of bots.keys()) await sock.sendMessage(jid + '@s.whatsapp.net', { text: 'Broadcast: ' + text + footer() }).catch(() => {});
        return reply('Broadcast sent');
      }
      case 'block':
        if (needOwner()) return;
        if (!target) return reply('Tag user');
        await sock.updateBlockStatus(target, 'block'); return reply('Blocked');
      case 'unblock':
        if (needOwner()) return;
        if (!target) return reply('Tag user');
        await sock.updateBlockStatus(target, 'unblock'); return reply('Unblocked');
      case 'vv': case 'save': {
        const m = (quoted && quoted.viewOnceMessageV2 && quoted.viewOnceMessageV2.message) ||
                  (quoted && quoted.viewOnceMessage && quoted.viewOnceMessage.message) || quoted;
        if (!m) return reply('Reply to view-once/media');
        const buf = await downloadMediaMessage({ key: msg.key, message: m }, 'buffer', {});
        if (m.imageMessage) return sock.sendMessage(from, { image: buf, caption: 'Saved' + footer() }, { quoted: msg });
        if (m.videoMessage) return sock.sendMessage(from, { video: buf, caption: 'Saved' + footer() }, { quoted: msg });
        return reply('No media there');
      }
      case 'tt':
        if (!text) return reply('Send TikTok link'); await reply('Downloading...');
        return downloadApi(sock, from, msg, footer, 'https://api.siputzx.my.id/api/d/ttdl?url=' + encodeURIComponent(text), 'video', 'TikTok');
      case 'ig':
        if (!text) return reply('Send Instagram link'); await reply('Downloading...');
        return downloadApi(sock, from, msg, footer, 'https://api.siputzx.my.id/api/d/igdl?url=' + encodeURIComponent(text), 'video', 'Instagram');
      case 'fb':
        if (!text) return reply('Send Facebook link'); await reply('Downloading...');
        return downloadApi(sock, from, msg, footer, 'https://api.siputzx.my.id/api/d/fbdl?url=' + encodeURIComponent(text), 'video', 'Facebook');
      case 'x':
        if (!text) return reply('Send X link'); await reply('Downloading...');
        return downloadApi(sock, from, msg, footer, 'https://api.siputzx.my.id/api/d/twitter?url=' + encodeURIComponent(text), 'video', 'X');
      case 'mediafire':
        if (!text) return reply('Send MediaFire link'); await reply('Downloading...');
        return downloadApi(sock, from, msg, footer, 'https://api.siputzx.my.id/api/d/mediafire?url=' + encodeURIComponent(text), 'document', 'MediaFire');
      case 'spotify':
        if (!text) return reply('Send Spotify link'); await reply('Downloading...');
        return downloadApi(sock, from, msg, footer, 'https://api.siputzx.my.id/api/d/spotify?url=' + encodeURIComponent(text), 'audio', 'Spotify');
      case 'apk': {
        if (!text) return reply('Example: .apk whatsapp');
        const d = await getJson('https://api.siputzx.my.id/api/apk?query=' + encodeURIComponent(text));
        const u = findUrl(d);
        if (!u) return reply('APK not found');
        return sendUrl(sock, from, u, 'document', text, msg, footer);
      }
      case 'yt': case 'video': case 'ytmp4': case 'song': case 'play': case 'ytmp3': {
        if (!text) return reply('Example: .song Alan Walker faded');
        await reply('Searching...');
        let url = text;
        if (!text.includes('youtube.com') && !text.includes('youtu.be')) {
          const s = await getJson('https://api.siputzx.my.id/api/s/youtube?query=' + encodeURIComponent(text));
          url = findUrl(s);
          if (!url) return reply('Song not found');
        }
        const audio = ['song', 'play', 'ytmp3'].includes(command);
        const api = 'https://api.siputzx.my.id/api/d/' + (audio ? 'ytmp3' : 'ytmp4') + '?url=' + encodeURIComponent(url);
        return downloadApi(sock, from, msg, footer, api, audio ? 'audio' : 'video', text);
      }
      case 'lyrics': {
        if (!text) return reply('Example: .lyrics Adele - Hello');
        const parts = text.split('-');
        const d = await getJson('https://api.lyrics.ovh/v1/' + encodeURIComponent((parts[0] || '').trim()) + '/' + encodeURIComponent((parts[1] || text).trim())).catch(() => null);
        return reply(d && d.lyrics ? d.lyrics.slice(0, 3500) : 'Lyrics not found, use .lyrics Artist - Song');
      }
      case 'pinterest':
        if (!text) return reply('Example: .pinterest anime');
        return downloadApi(sock, from, msg, footer, 'https://api.siputzx.my.id/api/s/pinterest?query=' + encodeURIComponent(text), 'image', text);
      case 'wallpaper':
        return sendUrl(sock, from, 'https://picsum.photos/1080/1920?random=' + Date.now(), 'image', 'Wallpaper', msg, footer);
      case 'join': {
        const m = text.match(/chat\.whatsapp\.com\/([\w-]+)/);
        if (!m) return reply('Send group link');
        await sock.groupAcceptInvite(m[1]); return reply('Joined group');
      }
      case 'leave':
        if (needGroup()) return;
        await reply('Leaving...'); return sock.groupLeave(from);
      case 'kick': case 'add': case 'promote': case 'demote': {
        if (!(await groupAdmin())) return;
        if (!target) return reply('Tag user/number');
        const action = { kick: 'remove', add: 'add', promote: 'promote', demote: 'demote' }[command];
        await sock.groupParticipantsUpdate(from, [target], action);
        return reply(command + ' done', { mentions: [target] });
      }
      case 'mute': case 'close':
        if (!(await groupAdmin())) return;
        await sock.groupSettingUpdate(from, 'announcement'); return reply('Group closed');
      case 'unmute': case 'open':
        if (!(await groupAdmin())) return;
        await sock.groupSettingUpdate(from, 'not_announcement'); return reply('Group open');
      case 'tagall': {
        if (needGroup()) return;
        const meta = await sock.groupMetadata(from);
        const ids = meta.participants.map(p => p.id);
        return reply((text || 'Tagall') + '\n' + ids.map(i => '@' + i.split('@')[0]).join('\n'), { mentions: ids });
      }
      case 'hidetag': {
        if (needGroup()) return;
        const meta = await sock.groupMetadata(from);
        return sock.sendMessage(from, { text: (text || 'Hidetag') + footer(), mentions: meta.participants.map(p => p.id) });
      }
      case 'groupinfo': {
        if (needGroup()) return;
        const m = await sock.groupMetadata(from);
        return reply('*' + m.subject + '*\nMembers: ' + m.participants.length + '\nAdmins: ' + m.participants.filter(p => p.admin).length + '\nDesc: ' + (m.desc || '-'));
      }
      case 'grouplink':
        if (!(await groupAdmin())) return;
        return reply('https://chat.whatsapp.com/' + await sock.groupInviteCode(from));
      case 'revoke':
        if (!(await groupAdmin())) return;
        await sock.groupRevokeInvite(from); return reply('Link reset');
      case 'setgname':
        if (!(await groupAdmin())) return;
        if (!text) return reply('Write name');
        await sock.groupUpdateSubject(from, text); return reply('Group name changed');
      case 'setgdesc':
        if (!(await groupAdmin())) return;
        if (!text) return reply('Write description');
        await sock.groupUpdateDescription(from, text); return reply('Description changed');
      case 'warn': {
        if (!(await groupAdmin())) return;
        if (!target) return reply('Tag user');
        if (!set.warns) set.warns = {};
        set.warns[target] = (set.warns[target] || 0) + 1;
        await saveSettings();
        if (set.warns[target] >= 3) {
          await sock.groupParticipantsUpdate(from, [target], 'remove');
          set.warns[target] = 0; await saveSettings();
          return reply('3 warns, kicked', { mentions: [target] });
        }
        return reply('Warn ' + set.warns[target] + '/3', { mentions: [target] });
      }
      case 'warnings':
        if (!target) return reply('Tag user');
        return reply('Warnings: ' + ((set.warns && set.warns[target]) || 0) + '/3', { mentions: [target] });
      case 'resetwarn':
        if (!(await groupAdmin())) return;
        if (!target) return reply('Tag user');
        if (!set.warns) set.warns = {};
        set.warns[target] = 0; await saveSettings(); return reply('Warns reset');
      case 'sticker':
        return reply('Use .attp text for sticker now');
      case 'attp': case 'ttp':
        if (!text) return reply('Example: .attp JAY5');
        return sendUrl(sock, from, 'https://api.siputzx.my.id/api/m/' + command + '?text=' + encodeURIComponent(text), 'sticker', '', msg, footer);
      case 'toimg': {
        if (!quoted || !quoted.stickerMessage) return reply('Reply to sticker');
        const buf = await downloadMediaMessage({ key: msg.key, message: quoted }, 'buffer', {});
        return sock.sendMessage(from, { image: buf, caption: 'Image' + footer() }, { quoted: msg });
      }
      case 'tts':
        if (!text) return reply('Example: .tts hello');
        return sendUrl(sock, from, 'https://translate.google.com/translate_tts?ie=UTF-8&q=' + encodeURIComponent(text.slice(0, 180)) + '&tl=en&client=tw-ob', 'audio', '', msg, footer);
      case 'trt': {
        if (!text) return reply('Example: .trt es hello');
        const lang = args[0].length === 2 ? args[0] : 'en';
        const txt = args[0].length === 2 ? args.slice(1).join(' ') : text;
        const d = await getJson('https://api.mymemory.translated.net/get?q=' + encodeURIComponent(txt) + '&langpair=autodetect|' + lang);
        return reply((d.responseData && d.responseData.translatedText) || 'Failed');
      }
      case 'weather': {
        const city = text || 'Kampala';
        const d = await getJson('https://wttr.in/' + encodeURIComponent(city) + '?format=j1');
        const w = d.current_condition[0];
        return reply(city + '\nTemp: ' + w.temp_C + 'C\n' + w.weatherDesc[0].value + '\nHumidity: ' + w.humidity + '%');
      }
      case 'calc':
        if (!text || !/^[\d+\-*/().\s%]+$/.test(text)) return reply('Example: .calc 5*5');
        return reply(text + ' = ' + Function('return (' + text + ')')());
      case 'getpp': {
        const j = target || sender;
        const url = await sock.profilePictureUrl(j, 'image').catch(() => null);
        if (!url) return reply('No profile pic');
        return sendUrl(sock, from, url, 'image', '@' + j.split('@')[0], msg, footer);
      }
      case 'setpp': {
        if (needOwner()) return;
        const m = quoted || msg.message;
        const buf = await downloadMediaMessage({ key: msg.key, message: m }, 'buffer', {}).catch(() => null);
        if (!buf) return reply('Reply to image');
        await sock.updateProfilePicture(sock.user.id, buf);
        return reply('Profile pic changed');
      }
      case 'profile': case 'whois': {
        const j = target || sender;
        const status = await sock.fetchStatus(j).catch(() => null);
        return reply('@' + j.split('@')[0] + '\nBio: ' + ((status && status.status) || '-') + '\nJID: ' + j, { mentions: [j] });
      }
      case 'jid': return reply('Chat JID: ' + from + '\nYour JID: ' + sender);
      case 'removebg': case 'enhance':
        return reply(command + ' needs image API key');
      case 'ocr': {
        const m = quoted || msg.message;
        const buf = await downloadMediaMessage({ key: msg.key, message: m }, 'buffer', {}).catch(() => null);
        if (!buf) return reply('Reply to image');
        const form = new URLSearchParams({ apikey: 'helloworld', base64Image: 'data:image/jpeg;base64,' + buf.toString('base64') });
        const d = (await axios.post('https://api.ocr.space/parse/image', form)).data;
        return reply((d.ParsedResults && d.ParsedResults[0] && d.ParsedResults[0].ParsedText) || 'No text found');
      }
      case 'shorturl': {
        if (!text) return reply('Send link');
        const d = await axios.get('https://is.gd/create.php?format=simple&url=' + encodeURIComponent(text));
        return reply(String(d.data));
      }
      case 'qr':
        if (!text) return reply('Example: .qr hello');
        return sendUrl(sock, from, 'https://api.qrserver.com/v1/create-qr-code/?size=600x600&data=' + encodeURIComponent(text), 'image', 'QR', msg, footer);
      case 'define': {
        if (!text) return reply('Example: .define love');
        const d = await getJson('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(args[0]));
        return reply('*' + args[0] + '*\n' + d[0].meanings[0].definitions[0].definition);
      }
      case 'currency': {
        const amt = parseFloat(args[0]) || 1;
        const f = (args[1] || 'USD').toUpperCase();
        const t = (args[2] || 'UGX').toUpperCase();
        const d = await getJson('https://open.er-api.com/v6/latest/' + f);
        if (!d.rates[t]) return reply('Example: .currency 10 USD UGX');
        return reply(amt + ' ' + f + ' = ' + (amt * d.rates[t]).toLocaleString() + ' ' + t);
      }
      case 'ai': case 'gpt': {
        if (!text) return reply('Ask something');
        const d = await axios.get('https://text.pollinations.ai/' + encodeURIComponent(text), { timeout: 60000 });
        return reply(String(d.data).slice(0, 3500));
      }
      ca
