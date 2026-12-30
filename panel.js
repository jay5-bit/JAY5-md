const express = require('express');
const path = require('path');
const fs = require('fs');
const pino = require('pino');
const { default: makeWASocket, useMultiFileAuthState } = require('@whiskeysockets/baileys');

const app = express();
app.use(express.json());

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'panel.html'));
});

app.get('/manifest.json', (req, res) => {
  res.json({
    name: 'JAY5-MD V4',
    short_name: 'JAY5-MD',
    start_url: '/',
    display: 'standalone',
    background_color: '#0d0d2b',
    theme_color: '#0d0d2b',
    icons: [{ src: '/icon.svg', sizes: '512x512', type: 'image/svg+xml' }]
  });
});

app.get('/icon.svg', (req, res) => {
  res.type('image/svg+xml').send('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="110" fill="#0d0d2b"/><text x="256" y="300" font-size="180" text-anchor="middle">🤖</text><text x="256" y="450" font-family="Arial" font-size="70" font-weight="900" fill="white" text-anchor="middle">JAY5</text></svg>');
});

app.get('/sw.js', (req, res) => {
  res.type('application/javascript').send("self.addEventListener('install',e=>self.skipWaiting());self.addEventListener('fetch',e=>{});");
});

app.get('/pair', async (req, res) => {
  let number = (req.query.number || '').replace(/[^0-9]/g, '');
  if (!number) return res.json({ error: 'ENTER NUMBER' });

  try {
    const sessionPath = path.join(__dirname, 'sessions', number);
    fs.mkdirSync(sessionPath, { recursive: true });

    const { state, saveCreds } = await useMultiFileAuthState(sessionPath);

    const sock = makeWASocket({
      auth: state,
      logger: pino({ level: 'silent' }),
      printQRInTerminal: false,
      browser: ['JAY5-MD', 'Chrome', '1.0.0']
    });

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', async (update) => {
      console.log('PAIR', number, update.connection || '');
      if (update.connection === 'open') {
        console.log('LINKED:', number);
        try {
          await sock.sendMessage(number + '@s.whatsapp.net', {
            text: 'JAY5-MD V4 LINKED\nType .menu to test'
          });
        } catch (e) {}
      }
    });

    await new Promise(r => setTimeout(r, 3000));

    if (!sock.authState.creds.registered) {
      await sock.requestPairingCode(number, 'RYANJAY5');
      return res.json({ code: 'RYAN-JAY5' });
    }

    return res.json({ code: 'ALREADY LINKED' });

  } catch (e) {
    console.log('PAIR ERROR', e);
    return res.json({ error: 'FAILED TRY AGAIN' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('JAY5-MD PANEL LIVE', PORT));
require('./panel');
