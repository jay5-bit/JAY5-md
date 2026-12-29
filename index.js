const express = require('express');
const path = require('path');
const { MongoClient } = require('mongodb');
const pino = require('pino');
const {
  default: makeWASocket,
  DisconnectReason,
  fetchLatestBaileysVersion,
  makeCacheableSignalKeyStore,
  Browsers,
  initAuthCreds,
  BufferJSON,
  proto,
  delay
} = require('@whiskeysockets/baileys');
const handleCommand = require('./commands');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGO = process.env.MONGODB_URI || process.env.MONGO_URI;
const BOT_NAME = '\u{1D541}\u{1D538}\u{1D550}\u{1D7DD}-\u{1D544}\u{1D53B} \u{1D54D}\u{1D7DC}';

let db;
const bots = new Map();
const starting = new Set();

async function connectMongo() {
  if (db) return db;
  const client = new MongoClient(MONGO);
  await client.connect();
  db = client.db('jay5md');
  console.log('MongoDB connected');
  return db;
}

async function getSettings(number) {
  const d = await connectMongo();
  let s = await d.collection('settings').findOne({ number });
  if (!s) {
    s = { number, mode: 'public', autoview: true, autoreact: true, reactEmoji: '❤️', autotyping: true, aivoice: true };
    await d.collection('settings').insertOne(s);
  }
  return s;
}

async function saveSettings(number, update) {
  const d = await connectMongo();
  await d.collection('settings').updateOne({ number }, { $set: update }, { upsert: true });
  return getSettings(number);
}

async function useMongoAuthState(number) {
  const d = await connectMongo();
  const col = d.collection('auth_' + number);
  const read = async (id) => {
    const doc = await col.findOne({ _id: id });
    return doc ? JSON.parse(JSON.stringify(doc.data), BufferJSON.reviver) : null;
  };
  const write = async (id, data) => {
    await col.updateOne({ _id: id }, { $set: { data: JSON.parse(JSON.stringify(data, BufferJSON.replacer)) } }, { upsert: true });
  };
  const remove = async (id) => col.deleteOne({ _id: id });
  const creds = (await read('creds')) || initAuthCreds();
  return {
    state: {
      creds,
      keys: makeCacheableSignalKeyStore({
        get: async (type, ids) => {
          const out = {};
          for (const id of ids) {
            let v = await read(type + '-' + id);
            if (type === 'app-state-sync-key' && v) v = proto.Message.AppStateSyncKeyData.fromObject(v);
            out[id] = v;
          }
          return out;
        },
        set: async (data) => {
          for (const type in data) {
            for (const id in data[type]) {
              const v = data[type][id];
              if (v) await write(type + '-' + id, v);
              else await remove(type + '-' + id);
            }
          }
        }
      }, pino({ level: 'silent' }))
    },
    saveCreds: () => write('creds', creds)
  };
}

function realNumber(msg, sock) {
  const alt = msg.key.participantAlt || msg.key.remoteJidAlt || '';
  if (alt.endsWith('@s.whatsapp.net')) return alt.split('@')[0];
  const jid = msg.key.participant || msg.key.remoteJid || '';
  if (jid.endsWith('@s.whatsapp.net')) return jid.split('@')[0];
  if (msg.key.fromMe) return (sock.user?.id || '').split(':')[0].split('@')[0];
  return '';
}

async function startBot(number, pairNumber) {
  if (bots.has(number) || starting.has(number)) return bots.get(number);
  starting.add(number);
  try {
    const { state, saveCreds } = await useMongoAuthState(number);
    const { version } = await fetchLatestBaileysVersion();
    const sock = makeWASocket({
      version,
      auth: state,
      logger: pino({ level: 'silent' }),
      browser: Browsers.ubuntu('Chrome'),
      printQRInTerminal: false,
      markOnlineOnConnect: true,
      syncFullHistory: false
    });
    bots.set(number, sock);
    sock.ev.on('creds.update', saveCreds);

    let pairCode = null;
    if (!state.creds.registered && pairNumber) {
      await delay(3000);
      pairCode = await sock.requestPairingCode(pairNumber, 'RYANJAY5');
      console.log('Pair code for', pairNumber, pairCode);
    }

    sock.ev.on('connection.update', async (u) => {
      const { connection, lastDisconnect } = u;
      if (connection === 'open') {
        console.log('Connected:', number);
        const d = await connectMongo();
        await d.collection('sessions').updateOne({ number }, { $set: { number } }, { upsert: true });
        try {
          await sock.sendMessage(number + '@s.whatsapp.net', {
            text: '┏━━━❮ 💜🟣 *' + BOT_NAME + '* 🟣💜 ❯━━━┓\n┃\n┃ ✅ Bot connected successfully!\n┃ Type *.menu* to start\n┃\n┃ ✈️ https://t.me/Jay5mdbot\n┃ 🤖 https://t.me/jay5bbot\n┗━━━❮ 💜 *POWERED BY ' + BOT_NAME + '* 💜 ❯━━━┛'
          });
        } catch (e) {}
      }
      if (connection === 'close') {
        bots.delete(number);
        const code = lastDisconnect?.error?.output?.statusCode;
        console.log('Closed:', number, code);
        if (code !== DisconnectReason.loggedOut) {
          await delay(5000);
          startBot(number).catch(e => console.log(e));
        }
      }
    });

    sock.ev.on('messages.upsert', async ({ messages, type }) => {
      if (type !== 'notify') return;
      for (const msg of messages) {
        try {
          if (!msg.message) continue;
          const from = msg.key.remoteJid;
          const settings = await getSettings(number);

          if (from === 'status@broadcast') {
            if (msg.key.fromMe) continue;
            if (settings.autoview) await sock.readMessages([msg.key]).catch(() => {});
            if (settings.autoreact && settings.reactEmoji) {
              const participant = msg.key.participantAlt || msg.key.participant;
              await sock.sendMessage('status@broadcast', {
                react: { text: settings.reactEmoji, key: msg.key }
              }, { statusJidList: [participant] }).catch(e => console.log('STATUS REACT:', e.message));
            }
            continue;
          }

          const body =
            msg.message.conversation ||
            msg.message.extendedTextMessage?.text ||
            msg.message.imageMessage?.caption ||
            msg.message.videoMessage?.caption || '';
          if (!body.startsWith('.')) continue;

          const senderNumber = realNumber(msg, sock);
          const isOwner = msg.key.fromMe || senderNumber === number;
          if (settings.mode === 'private' && !isOwner) continue;

          const parts = body.slice(1).trim().split(/\s+/);
          const command = (parts.shift() || '').toLowerCase();
          const text = parts.join(' ');
          const reply = (t) => sock.sendMessage(from, { text: t }, { quoted: msg });

          if (settings.autotyping) await sock.sendPresenceUpdate('composing', from).catch(() => {});

          await handleCommand({
            sock, msg, from, command, text, args: parts, reply,
            senderNumber, isOwner, botNumber: number,
            settings, saveSettings: (u) => saveSettings(number, u),
            BOT_NAME
          });

          if (settings.autotyping) await sock.sendPresenceUpdate('paused', from).catch(() => {});
        } catch (e) {
          console.log('MSG ERROR:', e);
        }
      }
    });

    return { sock, pairCode };
  } finally {
    starting.delete(number);
  }
}

app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'panel.html')));
app.get('/icon.jpg', (req, res) => res.sendFile(path.join(__dirname, 'icon.jpg')));
app.get('/manifest.json', (req, res) => res.sendFile(path.join(__dirname, 'manifest.json')));
app.get('/sw.js', (req, res) => res.sendFile(path.join(__dirname, 'sw.js')));

app.get('/pair', async (req, res) => {
  try {
    const number = (req.query.number || '').replace(/\D/g, '');
    if (number.length < 10) return res.json({ error: 'Invalid number' });
    if (bots.has(number)) return res.json({ error: 'Already connected' });
    const result = await startBot(number, number);
    let code = result?.pairCode;
    if (!code) { await delay(4000); code = 'RYANJAY5'; }
    res.json({ code });
  } catch (e) {
    console.log('PAIR ERROR:', e);
    res.json({ error: e.message });
  }
});

app.get('/status', async (req, res) => {
  const d = await connectMongo();
  const users = await d.collection('sessions').countDocuments();
  res.json({ users, online: bots.size });
});

app.get('/admin', async (req, res) => {
  if (req.query.key !== (process.env.ADMIN_KEY || 'jay5secret123')) {
    return res.status(403).send('Wrong key');
  }
  const d = await connectMongo();
  const sessions = await d.collection('sessions').find().toArray();
  const online = [...bots.keys()];
  res.send(
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<body style="background:#050505;color:#fff;font-family:Arial;padding:20px;font-size:18px">' +
    '<h2>🤖 ' + BOT_NAME + ' Users</h2>' +
    '<p>Total paired: <b>' + sessions.length + '</b></p>' +
    '<p>Online now: <b>' + online.length + '</b></p>' +
    '<h3>All numbers:</h3>' +
    (sessions.map(s => '<p>' + (online.includes(s.number) ? '🟢' : '🔴') + ' ' + s.number + '</p>').join('') || '<p>No users yet</p>') +
    '</body>'
  );
});

app.get('/commands', (req, res) => res.json(handleCommand.list || {}));

app.get('/delete', async (req, res) => {
  const number = (req.query.number || '').replace(/\D/g, '');
  const d = await connectMongo();
  await d.collection('auth_' + number).drop().catch(() => {});
  await d.collection('sessions').deleteOne({ number });
  await d.collection('settings').deleteOne({ number });
  const sock = bots.get(number);
  if (sock) { try { sock.end(); } catch (e) {} bots.delete(number); }
  res.json({ ok: true });
});

app.listen(PORT, async () => {
  console.log(BOT_NAME + ' running on', PORT);
  await connectMongo();
  const d = await connectMongo();
  const sessions = await d.collection('sessions').find().toArray();
  for (const s of sessions) {
    startBot(s.number).catch(e => console.log('RESTORE:', s.number, e.message));
    await delay(2000);
  }
});
