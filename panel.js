<!DOCTYPE html>
<html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#0a0a2e"><title>JAY5-MD V4</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;font-family:'Inter',sans-serif}body{margin:0;color:#fff;background:linear-gradient(180deg,#0d0d33,#07071c);padding-bottom:160px;min-height:100vh}
.rainbow{background:linear-gradient(90deg,#ff1744,#ff9100,#ffea00,#00e676,#00b0ff,#651fff);-webkit-background-clip:text;background-clip:text;color:transparent}
.top{display:flex;justify-content:space-between;align-items:center;padding:14px 16px;background:#050510;position:sticky;top:0;z-index:5}
.logo{font-size:23px;font-weight:900;letter-spacing:.5px}
.signin{background:linear-gradient(90deg,#ff1744,#651fff,#2979ff);color:#fff;border:0;padding:12px 18px;border-radius:14px;font-weight:800}
#status{font-size:12px;font-weight:800;color:#00e676}#status.off{color:#ff5252}
section{display:none;padding:18px 16px;animation:up .35s}.active{display:block}@keyframes up{from{opacity:0;transform:translateY(14px)}}
.hero{text-align:center;padding:22px 4px}
.pill{display:inline-block;border:1px solid #7c4dff;background:#311b9255;color:#b388ff;padding:10px 20px;border-radius:30px;font-weight:700}
h1{font-size:46px;line-height:1.12;margin:22px 0 14px;font-weight:900}
.sub{opacity:.82;line-height:1.65;font-size:17px}
.card{background:#111118;border:1px solid #ffffff22;padding:20px;border-radius:24px;margin:14px 0}
.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.stat{text-align:center;margin:0;padding:18px 6px}.stat .icon{font-size:34px}.stat b{font-size:34px;display:block;margin:8px 0}.stat p{font-size:11px;letter-spacing:1px;opacity:.75;margin:0;font-weight:700}
.btn{display:block;width:100%;text-align:center;background:linear-gradient(90deg,#ff1744,#651fff,#2979ff);color:#fff;border:0;padding:16px;border-radius:16px;font-weight:900;font-size:16px;margin:10px 0;text-decoration:none}
.dark{background:#1c1c28;color:#fff;border:1px solid #ffffff2a}
input{width:100%;padding:17px;border-radius:16px;border:1px solid #ffffff2a;background:#07071c;color:#fff;font-size:18px;text-align:center}
.code{display:none;font-size:32px;letter-spacing:5px;text-align:center;color:#00e676;font-weight:900;padding:18px;border:2px dashed #00e676;border-radius:18px;margin:14px 0}
.step{display:flex;gap:12px;align-items:center;margin:14px 0}.num{width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,#ff1744,#2979ff);display:grid;place-items:center;font-weight:900;flex:none}
.gold{background:linear-gradient(135deg,#ffe082,#ff8f00);color:#000;text-align:center}
.creator{text-align:center}.creator .avatar{width:80px;height:80px;margin:auto;border-radius:50%;display:grid;place-items:center;font-size:40px;background:linear-gradient(135deg,#ff1744,#651fff,#00b0ff)}
#install{position:fixed;left:14px;right:14px;bottom:96px;z-index:6;background:#1a1a24;border:1px solid #ffffff2a;border-radius:20px;padding:14px;display:flex;justify-content:space-between;align-items:center}
#install button{background:#fff;color:#000;border:0;padding:11px 18px;border-radius:12px;font-weight:900}
nav{position:fixed;bottom:0;left:0;right:0;background:#050510;border-top:1px solid #ffffff1c;display:flex;justify-content:space-around;padding:10px 2px 14px;z-index:6}
nav button{background:none;border:0;color:#cfd8dc;font-size:11px;font-weight:700}nav b{display:block;font-size:23px;margin-bottom:3px}nav button:first-child{color:#ffea00}
footer{text-align:center;opacity:.6;padding:16px;font-size:13px}
</style></head><body>

<div class="top">
<div><div class="logo"><span class="rainbow">JAY5-MD</span> <span class="rainbow">V4</span></div><div id="status">● ONLINE</div></div>
<button class="signin" onclick="show('pair')">➜ Sign In</button>
</div>

<section id="home" class="active">
<div class="hero">
<span class="pill">⚡ JAY5-MD V4 Free</span>
<h1>Deploy <span class="rainbow">JAY5-MD<br>V4</span> Free</h1>
<p class="sub">The free WhatsApp bot you deploy and manage from one dashboard. Real commands, Premium, AI voice and more, zero setup required.</p>
<button class="btn" onclick="show('pair')">🚀 Deploy Your Bot</button>
</div>

<div class="stats">
<div class="card stat"><div class="icon">🤖</div><b id="bots">0</b><p>BOTS PAIRED</p></div>
<div class="card stat"><div class="icon">🗄️</div><b>1</b><p>SERVER</p></div>
<div class="card stat"><div class="icon">🔌</div><b id="slots">500</b><p>AVAILABLE SLOTS</p></div>
</div>
<div class="stats">
<div class="card stat"><div class="icon">📱</div><b id="sessions">0</b><p>SESSIONS</p></div>
<div class="card stat"><div class="icon">👥</div><b id="users">0</b><p>USERS</p></div>
<div class="card stat"><div class="icon">⚡</div><b>24/7</b><p>UPTIME</p></div>
</div>

<div class="card"><h2>Deploy your bot</h2><p class="sub">Link your WhatsApp number with pairing code, takes about a minute.</p>
<button class="btn" onclick="show('pair')">🔗 Get Pairing Code</button></div>

<div class="card creator"><div class="avatar">👨‍💻</div><h2>Created by <span class="rainbow">Ryan</span></h2><p class="sub">Developer & Owner of JAY5-MD V4</p>
<a class="btn dark" href="https://wa.me/256753799497">💬 Contact Ryan</a></div>
</section>

<section id="pair"><div class="card"><h2>🚀 Deploy Bot</h2><p class="sub">Enter WhatsApp number with country code, no + sign.</p>
<input id="num" type="tel" placeholder="2567XXXXXXXX">
<button class="btn" onclick="pair()">✨ Get Pairing Code</button>
<div class="code" id="code"></div><p id="msg" style="text-align:center"></p></div>
<div class="card"><h3>How to link:</h3>
<div class="step"><div class="num">1</div><p>Enter number, get pairing code</p></div>
<div class="step"><div class="num">2</div><p>WhatsApp > Linked Devices</p></div>
<div class="step"><div class="num">3</div><p>Link with phone number, enter code ✅</p></div></div></section>

<section id="premium"><div class="card gold"><h1>👑</h1><h2>PREMIUM</h2><h3>COMING SOON</h3><p>Exclusive features loading...</p><button class="btn dark" disabled>🔒 Coming Soon</button></div></section>

<section id="contact"><div class="card"><h2>📞 Contact Us</h2><p class="sub">Need help? Talk to us direct, digits hidden.</p>
<a class="btn" href="https://wa.me/256753799497">💬 Chat on WhatsApp</a>
<a class="btn dark" href="https://t.me/Jay5mdbot">✈️ Chat on Telegram</a></div></section>

<section id="community"><div class="card"><h2>👥 Community</h2><p class="sub">Join official Telegram channel for updates.</p>
<a class="btn" href="https://t.me/jay5bbot">✈️ Join Telegram Channel</a>
<a class="btn dark" href="https://t.me/Jay5mdbot">🤖 Open Telegram Bot</a></div></section>

<footer>JAY5-MD V4 © 2026 • Created by Ryan</footer>

<div id="install"><div><b>Install JAY5-MD V4</b><br><small style="opacity:.7">Add to home screen</small></div><button onclick="installApp()">Install</button></div>

<nav>
<button onclick="show('home')"><b>🏠</b>Home</button>
<button onclick="show('pair')"><b>🚀</b>Deploy Bots</button>
<button onclick="show('premium')"><b>👑</b>Premium</button>
<button onclick="show('community')"><b>💬</b>Community</button>
<button onclick="show('contact')"><b>•••</b>More</button>
</nav>

<script>
function show(id){document.querySelectorAll('section').forEach(s=>s.classList.remove('active'));document.getElementById(id).classList.add('active');scrollTo(0,0)}
function setStatus(on){let s=document.getElementById('status');s.innerText=on?'● ONLINE':'● OFFLINE';s.classList.toggle('off',!on)}
async function checkStatus(){
 if(!navigator.onLine)return setStatus(false);
 try{let r=await fetch('/stats?t='+Date.now(),{cache:'no-store'});setStatus(r.ok);
  if(r.ok){let d=await r.json();bots.innerText=d.bots??0;sessions.innerText=d.sessions??0;users.innerText=d.users??0;if(d.slots)slots.innerText=d.slots}
 }catch(e){setStatus(false)}
}
addEventListener('online',checkStatus);addEventListener('offline',()=>setStatus(false));
checkStatus();setInterval(checkStatus,10000);
async function pair(){
 let n=num.value.replace(/\D/g,'');if(n.length<10)return msg.innerText='Enter correct number 😕';
 msg.innerText='Generating pairing code... ⏳';code.style.display='none';
 try{let r=await fetch('/pair?number='+n);let d=await r.json();let c=d.code||d.pairingCode;if(!c)throw 0;
 code.innerText=c;code.style.display='block';msg.innerText='Enter this code in WhatsApp ✅';
 }catch(e){msg.innerText='Pairing server waking up, try again in 30 seconds 😕'}
}
let deferred;addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e});
async function installApp(){if(deferred){deferred.prompt();await deferred.userChoice}else alert('Tap browser menu ⋮ > Install app / Add to Home screen 📲')}
</script></body></html>
