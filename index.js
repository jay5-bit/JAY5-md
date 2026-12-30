const express = require('express');
const fs = require('fs');
const path = require('path');
const pino = require('pino');
const { MongoClient } = require('mongodb');
const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion, downloadMediaMessage } = require('@whiskeysockets/baileys');
const { handleCommand } = require('./commands');

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const PORT = process.env.PORT || 3000;
const MAX_SLOTS = 5;
const BOT_NAME = 'JAY5-MD';
const OWNER = (process.env.OWNER_NUMBER || '').replace(/\D/g, '');
const bots = new Map();
const connecting = new Set();
const startTime = Date.now();
let db = null;
let settings = {};

const DATA = path.join(__dirname, 'data');
fs.mkdirSync(path.join(DATA, 'sessions'), { recursive: true });

function getSet(num) {
  if (!settings[num]) settings[num] = {
    mode: 'public', prefix: '.', statusEmoji: '❤️',
    autoview: true, autoreact: true, autotyping: false,
    alwaysonline: false, antidelete: false, antilink: false,
    welcome: true, goodbye: true,
    setwelcome: 'Welcome @user to @group 🎉',
    setgoodbye: 'Goodbye @user 👋', warns: {}
  };
  return settings[num];
}
async function saveSettings() {
  try { if (db) await db.collection('settings').updateOne({ _id: 'all' }, { $set: { data: settings } }, { upsert: true }); } catch (e) { console.log(e.message); }
}
function footer() {
  return `\n\n> *${BOT_NAME}* | Powered by Ryan\n> ${process.env.PANEL_URL || ''}`;
}

app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'panel.html')));
app.get('/ping', (req, res) => res.send('JAY5-MD alive'));
app.get('/api/stats', (req, res) => {
  const paired = bots.size;
  res.json({ max: MAX_SLOTS, paired, available: Math.max(0, MAX_SLOTS - paired), full: paired >= MAX_SLOTS });
});
app.get('/status', (req, res) => {
  const paired = bots.size;
  res.json({ users: paired, online: paired, max: MAX_SLOTS, available: Math.max(0, MAX_SLOTS - paired) });
});
