const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } = require('@whiskeysockets/baileys');
const pino = require('pino');
const express = require('express');
const app = express();
app.get('/', (req,res)=>res.send('JAY5-md running'));
app.listen(process.env.PORT || 10000);

const PHONE = '2567XXXXXXXX'; // <-- PUT YOUR 2ND NUMBER HERE, no + no spaces

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('session');
  const { version } = await fetchLatestBaileysVersion();
  const sock = makeWASocket({
    version,
    auth: state,
    logger: pino({ level: 'silent' }),
    browser: ['Ubuntu', 'Chrome', '20.0.04'],
    printQRInTerminal: false
  });

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', async (u) => {
    const { connection, lastDisconnect } = u;
    console.log('Connection:', connection || '...');

    if (connection === 'connecting' && !sock.authState.creds.registered) {
      setTimeout(async () => {
        try {
          const code = await sock.requestPairingCode(PHONE);
          console.log('============================');
          console.log('YOUR PAIRING CODE:', code);
          console.log('============================');
        } catch(e) { console.log('Pairing error:', e.message); }
      }, 4000);
    }

    if (connection === 'open') console.log('✅ CONNECTED! Bot is live');
    if (connection === 'close') {
      const code = lastDisconnect?.error?.output?.statusCode;
      console.log('Closed:', code);
      if (code !== DisconnectReason.loggedOut) setTimeout(start, 5000);
    }
  });

  sock.ev.on('messages.upsert', async ({ messages }) => {
    const m = messages[0];
    if (!m.message || m.key.fromMe) return;
    const text = m.message.conversation || m.message.extendedTextMessage?.text || '';
    if (text.toLowerCase() === '.ping') {
      await sock.sendMessage(m.key.remoteJid, { text: 'Pong! 🏓 JAY5-md is alive' }, { quoted: m });
    }
  });
}
start();
