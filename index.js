const express = require('express');
const fs = require('fs');
const path = require('path');
const pino = require('pino');
const { MongoClient } = require('mongodb');
const baileys = require('@whiskeysockets/baileys');
const makeWASocket = baileys.default;
const { useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion, downloadMediaMessage } = baileys;

let handleCommand;
try {
  handleCommand = require('./commands').handleCommand;
  console.log('✅ commands.js loaded');
} catch (e) {
  console.log('❌ COMMANDS ERROR:', e.message);
  handleCommand = async ({ command, reply }) => {
    if (command === 'menu') return reply('🤖 *JAY5-MD MENU*\n.menu\n.ping\n.alive\n\n⚠️ commands.js error, check Render logs');
    if (command === 'ping') return reply('🏓 Pong');
    if (command === 'alive') return reply('✅ JAY5-MD Alive');
    return reply('❌ commands.js not loaded');
  };
}

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
const PORT = process.env.PORT || 3000;
const MAX_SLOTS = 5;
const BOT_NAME = 'JAY5-MD';
const OWNER = (process.env.OWNER_NUMBER || '').replace(/\D/g, '');
const bots = new Map();
const connecting = new Set();
const msgStore = new Map();
const startTime = Date.now();
let db = null;
let settings = {};
const DATA = path.join(__dirname, 'data');
fs.mkdirSync(path.join(DATA, 'sessions'), { recursive: true });

function getSet(num) {
  if (!settings[num]) settings[num] = { mode:'public', prefix:'.', statusEmoji:'❤️', autoview:true, autoreact:true, autotyping:false, alwaysonline:false, antidelete:false, antilink:false, welcome:true, goodbye:true, setwelcome:'Welcome @user to @group 🎉', setgoodbye:'Goodbye @user 👋', warns:{} };
  return settings[num];
}
async function saveSettings() {
  try { if (db) await db.collection('settings').updateOne({ _id:'all' }, { $set:{ data:settings } }, { upsert:true }); }
  catch(e){ console.log('saveSettings', e.message); }
}
function footer() { return '\n\n> *' + BOT_NAME + '* | Powered by Ryan\n> ' + (process.env.PANEL_URL || ''); }

app.get('/', (req,res) => res.sendFile(path.join(__dirname,'panel.html')));
app.get('/ping', (req,res) => res.send('JAY5-MD alive'));
app.get('/api/stats', (req,res) => {
  const paired = bots.size;
  res.json({ max:MAX_SLOTS, paired, available:Math.max(0,MAX_SLOTS-paired), full:paired>=MAX_SLOTS });
});
app.get('/status', (req,res) => {
  const paired = bots.size;
  res.json({ users:paired, online:paired, max:MAX_SLOTS, available:Math.max(0,MAX_SLOTS-paired) });
});
app.get('/pair', async (req,res) => {
  const num = (req.query.number || '').replace(/\D/g,'');
  if (!num || num.length < 10) return res.json({ error:'Enter valid number with country code' });
  if (!bots.has(num) && bots.size >= MAX_SLOTS) return res.json({ error:'Server Full. Available slots 0/5' });
  await startBot(num, res);
});
app.get('/delete', async (req,res) => {
  const num = (req.query.number || '').replace(/\D/g,'');
  const sock = bots.get(num);
  if (sock) { try{ await sock.logout(); }catch(e){} bots.delete(num); }
  if (db) await db.collection('sessions').deleteOne({ num }).catch(()=>{});
  fs.rmSync(path.join(DATA,'sessions',num), { recursive:true, force:true });
  res.json({ ok:true, deleted:num });
});

async function connectMongo() {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!uri) return console.log('⚠️ No MONGO_URI');
  const client = await MongoClient.connect(uri);
  db = client.db('jay5md');
  const doc = await db.collection('settings').findOne({ _id:'all' });
  if (doc) settings = doc.data || {};
  console.log('✅ Mongo connected');
}
async function backupSession(num) {
  if (!db) return;
  const dir = path.join(DATA,'sessions',num);
  if (!fs.existsSync(dir)) return;
  const files = {};
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir,f);
    if (fs.statSync(p).isFile()) files[f] = fs.readFileSync(p,'utf8');
  }
  await db.collection('sessions').updateOne({ num }, { $set:{ num, files } }, { upsert:true });
}
async function restoreSession(num) {
  if (!db) return;
  const doc = await db.collection('sessions').findOne({ num });
  if (!doc) return;
  const dir = path.join(DATA,'sessions',num);
  fs.mkdirSync(dir,{recursive:true});
  for (const entry of Object.entries(doc.files || {})) fs.writeFileSync(path.join(dir,entry[0]), entry[1]);
}

async function startBot(num, res) {
  num = num.replace(/\D/g,'');
  if (bots.has(num)) { if(res) res.json({error:'Already paired'}); return; }
  if (bots.size >= MAX_SLOTS) { if(res) res.json({error:'Server Full. Slots 0/5'}); return; }
  if (connecting.has(num)) { if(res) res.json({error:'Connecting, wait'}); return; }
  connecting.add(num);
  try {
    await restoreSession(num);
    const auth = await useMultiFileAuthState(path.join(DATA,'sessions',num));
    const state = auth.state, saveCreds = auth.saveCreds;
    const version = (await fetchLatestBaileysVersion()).version;
    const sock = makeWASocket({ version, auth:state, logger:pino({level:'silent'}), printQRInTerminal:false, browser:[BOT_NAME,'Chrome','1.0.0'] });
    bots.set(num,sock);
    const set = getSet(num);

    sock.ev.on('creds.update', async () => { await saveCreds(); backupSession(num).catch(()=>{}); });
    sock.ev.on('connection.update', async (u) => {
      if (u.connection === 'open') {
        connecting.delete(num);
        console.log('✅ Connected', num);
        await backupSession(num).catch(()=>{});
        if (set.alwaysonline) sock.sendPresenceUpdate('available').catch(()=>{});
        sock.sendMessage(num+'@s.whatsapp.net', { text:'✅ *'+BOT_NAME+' Connected*\nMode: '+set.mode+'\nPrefix: '+set.prefix+footer() }).catch(()=>{});
      }
      if (u.connection === 'close') {
        bots.delete(num); connecting.delete(num);
        const code = u.lastDisconnect && u.lastDisconnect.error && u.lastDisconnect.error.output && u.lastDisconnect.error.output.statusCode;
        if (code !== DisconnectReason.loggedOut) setTimeout(() => startBot(num).catch(()=>{}), 5000);
        else if (db) db.collection('sessions').deleteOne({num}).catch(()=>{});
      }
    });
    sock.ev.on('group-participants.update', async (ev) => {
      try {
        const meta = await sock.groupMetadata(ev.id);
        for (const user of ev.participants) {
          const jid = typeof user === 'string' ? user : user.id;
          if (ev.action === 'add' && set.welcome)
            await sock.sendMessage(ev.id, { text:set.setwelcome.replace('@user','@'+jid.split('@')[0]).replace('@group',meta.subject)+footer(), mentions:[jid] });
          if ((ev.action === 'remove' || ev.action === 'leave') && set.goodbye)
            await sock.sendMessage(ev.id, { text:set.setgoodbye.replace('@user','@'+jid.split('@')[0]).replace('@group',meta.subject)+footer(), mentions:[jid] });
        }
      } catch(e) {}
    });
    sock.ev.on('messages.upsert', async (data) => {
      if (data.type !== 'notify') return;
      for (const msg of data.messages) {
        try {
          if (!msg.message) continue;
          const from = msg.key.remoteJid;
          const sender = msg.key.participant || from;
          msgStore.set(msg.key.id, msg);
          if (msgStore.size > 500) msgStore.delete(msgStore.keys().next().value);
          if (from === 'status@broadcast') {
            if (set.autoview) await sock.readMessages([msg.key]).catch(()=>{});
            if (set.autoreact) await sock.sendMessage('status@broadcast', { react:{ text:set.statusEmoji || '❤️', key:msg.key } }, { statusJidList:[sender] }).catch(()=>{});
            continue;
          }
          const text = msg.message.conversation ||
            (msg.message.extendedTextMessage && msg.message.extendedTextMessage.text) ||
            (msg.message.imageMessage && msg.message.imageMessage.caption) ||
            (msg.message.videoMessage && msg.message.videoMessage.caption) || '';
          if (set.antilink && from.endsWith('@g.us') && /(chat\.whatsapp\.com|https?:\/\/)/i.test(text) && !msg.key.fromMe) {
            await sock.sendMessage(from, { delete:msg.key }).catch(()=>{});
            continue;
          }
          if (!text.startsWith(set.prefix)) continue;
          const isOwner = msg.key.fromMe || sender.split('@')[0] === OWNER || sender.split('@')[0] === num;
          if (set.mode === 'private' && !isOwner) continue;
          const parts = text.slice(set.prefix.length).trim().split(/\s+/);
          const command = (parts.shift() || '').toLowerCase();
          const args = parts;
          const reply = (t,opt) => sock.sendMessage(from, Object.assign({ text:t+footer() }, opt || {}), { quoted:msg });
          if (set.autotyping) await sock.sendPresenceUpdate('composing', from).catch(()=>{});
          await handleCommand({ sock,msg,from,sender,text,args,command,reply,set,saveSettings,footer,bots,startTime,OWNER,isOwner,num,msgStore,downloadMediaMessage });
        } catch(e) { console.log('msg error', e.message); }
      }
    });

    if (!state.creds.registered && res) {
      await new Promise(r => setTimeout(r,2000));
      const code = await sock.requestPairingCode(num);
      return res.json({ code, number:num });
    }
  } catch(e) {
    connecting.delete(num); bots.delete(num);
    console.log('startBot error', e.message);
    if (res && !res.headersSent) res.json({ error:e.message });
  }
}

process.on('uncaughtException', e => console.log('AntiCrash', e.message));
process.on('unhandledRejection', e => console.log('AntiCrash', e && e.message ? e.message : e));

app.listen(PORT, async () => {
  console.log(BOT_NAME + ' running on ' + PORT);
  await connectMongo().catch(e => console.log('Mongo error', e.message));
  if (db) {
    const saved = await db.collection('sessions').find({}, { projection:{num:1} }).limit(MAX_SLOTS).toArray().catch(()=>[]);
    for (const s of saved) {
      console.log('Restoring', s.num);
      startBot(s.num).catch(()=>{});
      await new Promise(r => setTimeout(r,3000));
    }
  }
  if (process.env.PANEL_URL) setInterval(() => fetch(process.env.PANEL_URL + '/ping').catch(()=>{}), 10*60*1000);
});
