const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } = require('@whiskeysockets/baileys');
const http = require('http');
http.createServer((req,res)=>res.end('JAY5-md running')).listen(process.env.PORT || 10000);

const PHONE = '2567XXXXXXXX'; // ONLY change this to your 2nd number
const logger = { level:'silent', trace:()=>{}, debug:()=>{}, info:()=>{}, warn:()=>{}, error:()=>{}, fatal:()=>{}, child:()=>logger };

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('session');
  const { version } = await fetchLatestBaileysVersion();
  const sock = makeWASocket({ version, auth: state, logger, browser: ['Ubuntu','Chrome','20.0.04'], printQRInTerminal: false });
  sock.ev.on('creds.update', saveCreds);
  let asked = false;
  sock.ev.on('connection.update', async (u) => {
    console.log('Connection:', u.connection || '...');
    if (u.connection === 'connecting' && !sock.authState.creds.registered && !asked) {
      asked = true;
      setTimeout(async () => {
        try { console.log('YOUR PAIRING CODE:', await sock.requestPairingCode(PHONE)); }
        catch(e){ console.log('Pairing error:', e.message); }
      }, 4000);
    }
    if (u.connection === 'open') console.log('CONNECTED! Bot is live');
    if (u.connection === 'close') {
      const c = u.lastDisconnect?.error?.output?.statusCode;
      console.log('Closed:', c);
      if (c !== DisconnectReason.loggedOut) setTimeout(start, 5000);
    }
  });
  sock.ev.on('messages.upsert', async ({messages}) => {
    const m = messages[0];
    if (!m.message || m.key.fromMe) return;
    const t = m.message.conversation || m.message.extendedTextMessage?.text || '';
    if (t.toLowerCase() === '.ping') await sock.sendMessage(m.key.remoteJid, {text:'Pong! JAY5-md is alive'}, {quoted:m});
  });
}
start();
