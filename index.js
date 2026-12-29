const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion,
  Browsers
} = require('@whiskeysockets/baileys');
const express = require('express');
const pino = require('pino');
const fs = require('fs');
const path = require('path');
const { handleCommand, CATS } = require('./commands');

const app = express();
const PORT = process.env.PORT || 3000;
const MAX_ONLINE = Number(process.env.MAX_ONLINE || 50);
const OWNER = (process.env.OWNER_NUMBER || '').replace(/\D/g, '');
const sessions = new Map();
const startedAt = Date.now();

fs.mkdirSync(path.join(__dirname, 'sessions'), { recursive: true });

app.use(express.json());
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'panel.html')));
app.get('/manifest.json', (req, res) => res.sendFile(path.join(__dirname, 'manifest.json')));
app.get('/sw.js', (req, res) => res.sendFile(path.join(__dirname, 'sw.js')));
app.get('/icon.jpg', (req, res) => {
  const f = fs.readdirSync(__dirname).find(x => /\.(jpg|jpeg|png)$/i.test(x) || x === 'image');
  if (f) return res.sendFile(path.join(__dirname, f));
  res.redirect('https://image.pollinations.ai/prompt/JAY5-MD%20neon%20green%20logo%20dark');
});
app.get('/commands', (req, res) => res.json(CATS));

app.get('/status', (req, res) => {
  const online = [...sessions.values()].filter(s => s.connected);
  const mins = Math.floor((Date.now() - startedAt) / 60000);
  res.json({
    connected: online.length > 0,
    users: online.length,
    today: online.length,
    month: online.length,
    maxUsers: 500,
    commands: Object.values(CATS).flat().length,
    uptime: mins >= 60 ? Math.floor(mins / 60) + 'h ' + (mins % 60) + 'm' : mins + 'm',
    userList: online.map(s => s.number.slice(0, 4) + '•••' + s.number.slice(-3))
  });
});

app.get('/pair', async (req, res) => {
  const num = (req.query.number || '').replace(/\D/g, '');
  if (num.length < 10) return res.json({ error: 'Enter number with country code' });

  let old = sessions.get(num);
  if (old?.connected) return res.json({ error: 'Already linked' });

  if (!old && sessions.size >= MAX_ONLINE) {
    return res.json({ error: 'Server full. Try again later.' });
  }

  try {
    // Kill old unregistered session so old code cannot conflict
    if (old) {
      try { old.sock.end(); } catch {}
      sessions.delete(num);
      fs.rmSync(path.join(__dirname, 'sessions', num), { recursive: true, force: true });
      await new Promise(r => setTimeout(r, 1500));
    }

    const s = await startBot(num);

    // Wait until websocket is really open
    for (let i = 0; i < 30; i++) {
      if (s.sock.ws?.readyState === 1) break;
      await new Promise(r => setTimeout(r, 500));
    }
    await new Promise(r => setTimeout(r, 2000));

    if (s.sock.authState.creds.registered) {
      return res.json({ error: 'Already registered, bot reconnecting' });
    }

    const code = await s.sock.requestPairingCode(num, 'RYANJAY5');
    console.log('Pair code for', num, code);
    res.json({ code });
  } catch (e) {
    console.error('Pair error:', e);
    res.json({ error: e.message });
  }
});

app.get('/delete', async (req, res) => {
  const num = (req.query.number || '').replace(/\D/g, '');
  const s = sessions.get(num);
  try { s?.sock?.end(); } catch {}
  sessions.delete(num);
  fs.rmSync(path.join(__dirname, 'sessions', num), { recursive: true, force: true });
  res.json({ ok: true });
});

app.listen(PORT, () => console.log('JAY5-MD panel on', PORT));

async function startBot(number) {
  if (sessions.has(number)) return sessions.get(number);

  const folder = path.join(__dirname, 'sessions', number);
  const { state, saveCreds } = await useMultiFileAuthState(folder);
  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    version,
    auth: state,
    logger: pino({ level: 'silent' }),
    printQRInTerminal: false,
    browser: Browsers.ubuntu('Chrome'),
    connectTimeoutMs: 60000,
    keepAliveIntervalMs: 30000,
    markOnlineOnConnect: false
  });

  const session = { number, sock, connected: false };
  sessions.set(number, session);

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', async ({ connection, lastDisconnect }) => {
    if (connection === 'open') {
      session.connected = true;
      console.log('Connected:', number);
      try {
        await sock.sendMessage(number + '@s.whatsapp.net', {
          text: '✅ *JAY5-MD Connected*\n\nType *.menu* to start.\nFree: 4 bots, 500MB downloads\nPremium: 8 bots, 2GB downloads\nTelegram: t.me/Jay5mdbot'
        });
      } catch {}
    }

    if (connection === 'close') {
      session.connected = false;
      const code = lastDisconnect?.error?.output?.statusCode;
      const registered = sock.authState.creds.registered;
      console.log('Closed:', number, code, 'registered:', registered);
      sessions.delete(number);

      // IMPORTANT: do not reconnect unregistered pairing socket.
      // Reconnecting kills RYANJAY5 code.
      if (!registered) {
        fs.rmSync(folder, { recursive: true, force: true });
        return;
      }

      if (code !== DisconnectReason.loggedOut) {
        setTimeout(() => startBot(number).catch(console.error), 5000);
      } else {
        fs.rmSync(folder, { recursive: true, force: true });
      }
    }
  });

  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return;
    for (const msg of messages) {
      try {
        if (!msg.message || msg.key.remoteJid === 'status@broadcast') continue;
        const text =
          msg.message.conversation ||
          msg.message.extendedTextMessage?.text ||
          msg.message.imageMessage?.caption ||
          msg.message.videoMessage?.caption || '';
        if (!text.startsWith('.')) continue;

        await handleCommand(sock, msg, text, {
          owner: OWNER,
          botNumber: number,
          sessions,
          uptime: Date.now() - startedAt
        });
      } catch (e) {
        console.error('Command error:', e.message);
      }
    }
  });

  return session;
}

(async () => {
  const dir = path.join(__dirname, 'sessions');
  const saved = fs.readdirSync(dir).filter(x => /^\d+$/.test(x)).slice(0, MAX_ONLINE);
  for (const num of saved) {
    await startBot(num).catch(console.error);
    await new Promise(r => setTimeout(r, 1000));
  }
  console.log('Restored sessions:', saved.length);
})();
