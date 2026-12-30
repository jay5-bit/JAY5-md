const express = require('express');
const path = require('path');
const fs = require('fs');
const pino = require('pino');
const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');

const app = express();
app.use(express.json());
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'panel.html')));

app.get('/manifest.json', (req, res) => {
  res.json({ name:'JAY5-MD V4', short_name:'JAY5-MD', start_url:'/', display:'standalone', background_color:'#0d0d2b', theme_color:'#0d0d2b', icons:[{src:'/icon.svg',sizes:'512x512',type:'image/svg+xml'}] });
});
app.get('/icon.svg', (req, res) => {
  res.type('image/svg+xml').send('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="110" fill="#0d0d2b"/><text x="256" y="300" font-size="180" text-anchor="middle">🤖</text><text x="256" y="450" font-family="Arial" font-size="70" font-weight="900" fill="white" text-anchor="middle">JAY5</text></svg>');
});
app.get('/sw.js', (req, res) => {
  res.type('application/javascript').send("self.addEventListener('install',e=>self.skipWaiting());self.addEventListener('fetch',e=>{});");
});

const bots = {};

async function startBot(number, wantCode) {
  const sessionPath = path.join(__dirname, 'sessions', number);
  fs.mkdirSync(sessionPath, { recursive: true });
  const { state, saveCreds } = await useMultiFileAuthState(sessionPath);

  const sock = makeWASocket({
    auth: state,
    logger: pino({ level: 'silent' }),
    printQRInTerminal: false,
    browser: ['JAY5-MD', 'Chrome', '1.0.0']
  });

  bots[number] = sock;
  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect } = update;
    console.log('BOT', number, connection || '');

    if (connection === 'open') {
      console.log('LINKED:', number);
      try {
        await sock.sendMessage(number + '@s.whatsapp.net', {
          text: '✅ *JAY5-MD V4 LINKED*\n\nType .menu to test'
        });
      } catch (e) {}
    }

    if (connection === 'close') {
      const code = lastDisconnect?.error?.output?.statusCode;
      console.log('CLOSED:', number, code);
      if (code !== DisconnectReason.loggedOut && sock.authState.creds.registered) {
        setTimeout(() => startBot(number, false), 3000);
      }
    }
  });

  // BOT COMMANDS FOR LINKED NUMBER
  sock.ev.on('messages.upsert', async ({ messages }) => {
    try {
      const msg = messages[0];
      if (!msg.message || msg.key.fromMe) return;
      const from = msg.key.remoteJid;
      const text = msg.message.conversation || msg.message.extendedTextMessage?.text || '';
      const cmd = text.trim().toLowerCase();

      if (cmd === '.menu') {
        await sock.sendMessage(from, { text: '🤖 *JAY5-MD V4 MENU*\n\n.ping\n.alive\n.owner\n.menu' }, { quoted: msg });
      } else if (cmd === '.ping') {
        await sock.sendMessage(from, { text: '🏓 Pong! JAY5-MD is online' }, { quoted: msg });
      } else if (cmd === '.alive') {
        await sock.sendMessage(from, { text: '✅ JAY5-MD V4 is alive' }, { quoted: msg });
      } else if (cmd === '.owner') {
        await sock.sendMessage(from, { text: '👑 Owner: https://t.me/jay5bbot' }, { quoted: msg });
      }
    } catch (e) { console.log('MSG ERROR', e); }
  });

  if (wantCode) {
    await new Promise(r => setTimeout(r, 3000));
    if (!sock.authState.creds.registered) {
      await sock.requestPairingCode(number, 'RYANJAY5');
      return 'RYAN-JAY5';
    }
    return 'ALREADY LINKED';
  }
  return null;
}

app.get('/pair', async (req, res) => {
  let number = (req.query.number || '').replace(/[^0-9]/g, '');
  if (!number) return res.json({ error: 'ENTER NUMBER' });
  try {
    const code = await startBot(number, true);
    return res.json({ code });
  } catch (e) {
    console.log('PAIR ERROR', e);
    return res.json({ error: 'FAILED TRY AGAIN' });
  }
});

// RECONNECT OLD LINKED BOTS AFTER RESTART
try {
  const dir = path.join(__dirname, 'sessions');
  if (fs.existsSync(dir)) {
    for (const number of fs.readdirSync(dir)) {
      if (/^[0-9]+$/.test(number)) startBot(number, false);
    }
  }
} catch (e) {}

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('JAY5-MD PANEL LIVE', PORT));
