const http = require('http');
http.createServer((req, res) => res.end('JAY5-MD is online')).listen(process.env.PORT || 10000);
const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const pino = require('pino');

const BOT_NUMBER = process.env.BOT_NUMBER; // your 2nd number, set in panel later

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState('session');

  const sock = makeWASocket({
    auth: state,
    logger: pino({ level: 'silent' }),
    printQRInTerminal: false
  });

  if (!sock.authState.creds.registered) {
    if (!BOT_NUMBER) {
      console.log('Set BOT_NUMBER in your panel first!');
    } else {
      setTimeout(async () => {
        const code = await sock.requestPairingCode(BOT_NUMBER);
        console.log('YOUR PAIRING CODE:', code);
      }, 3000);
    }
  }

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect } = update;
    if (connection === 'open') console.log('JAY5-MD is ONLINE! ✅');
    if (connection === 'close') {
      const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
      if (shouldReconnect) startBot();
    }
  });

  sock.ev.on('messages.upsert', async ({ messages }) => {
    const msg = messages[0];
    if (!msg.message || msg.key.fromMe) return;

    const from = msg.key.remoteJid;
    const text = msg.message.conversation || msg.message.extendedTextMessage?.text || '';
    const command = text.trim().toLowerCase();

    if (command === '.ping') {
      await sock.sendMessage(from, { text: 'Pong! 🏓 JAY5-MD is alive' });
    }

    if (command === '.menu') {
      await sock.sendMessage(from, { text: `🤖 *JAY5-MD MENU*\n\n.ping - check bot\n.menu - this menu\n.owner - bot owner\n.alive - am I online?` });
    }

    if (command === '.owner') {
      await sock.sendMessage(from, { text: 'Owner: Jay5 👑 Young Millionaire' });
    }

    if (command === '.alive') {
      await sock.sendMessage(from, { text: 'Yes bro, I am online 24/7 🙌' });
    }
  });
}

startBot();
