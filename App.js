 import React, { useEffect } from 'react';
import { StatusBar, View, StyleSheet, Platform } from 'react-native';
import { WebView } from 'react-native-webview';

// Kendi Supabase bilgilerini BURAYA yaz (yalnızca Project URL ve PUBLISHABLE key).
// Secret / service_role anahtarını ASLA buraya koyma.
const SUPABASE_URL = 'https://taikbdilrhhxdhlqeozg.supabase.co';
const SUPABASE_KEY = 'sb_publishable_AT5SCyvbrnXS7mCPk3X1mQ_FNAqHMsE';

const html = `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<style>
  * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
  html, body { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden;
    background: #1d1030; font-family: Arial, Helvetica, sans-serif; color: #fff;
    -webkit-user-select: none; user-select: none; touch-action: none; }
  #wrap { position: fixed; top: 0; left: 0; right: 0; bottom: 0; width: 100%; height: 100%;
    display: flex; align-items: center; justify-content: center; }
  canvas { display: block; }
  #rot { position: fixed; top: 0; left: 0; right: 0; display: none; z-index: 50; pointer-events: none;
    background: #ffb35c; color: #2b1040; font-weight: bold; font-size: 14px; text-align: center; padding: 8px; }
  @media (orientation: portrait) { #rot { display: block; } }
  .screen { position: fixed; top: 0; left: 0; right: 0; bottom: 0; width: 100%; height: 100%; display: none; align-items: center; justify-content: center;
    background: rgba(20, 8, 40, 0.72); overflow-y: auto; padding: 10px; touch-action: auto; }
  .panel { background: rgba(40, 18, 70, 0.95); border: 2px solid #ff9a3c; border-radius: 16px;
    padding: 14px 20px; text-align: center; max-width: 420px; width: 100%; }
  h1 { margin: 0 0 4px; font-size: 26px; color: #ffb35c; }
  h2 { margin: 0 0 6px; font-size: 22px; color: #ffb35c; }
  p { margin: 4px 0; font-size: 14px; color: #f0e0ff; }
  .big { font-size: 34px; font-weight: bold; color: #fff; margin: 4px 0; }
  button { margin: 6px 4px 2px; padding: 11px 22px; font-size: 17px; font-weight: bold; color: #2b1040;
    background: #ffb35c; border: 0; border-radius: 12px; }
  button.alt { background: #c9a8ff; }
  button:disabled { opacity: 0.5; }
  input { width: 80%; padding: 10px; font-size: 17px; border-radius: 10px; border: 2px solid #c9a8ff;
    background: #fff; color: #222; text-align: center; margin: 6px 0; }
  .status { min-height: 18px; font-size: 13px; color: #ffd9a0; }
  .err { color: #ff8a8a; }
  table { width: 100%; border-collapse: collapse; margin: 6px 0; font-size: 14px; }
  td { padding: 3px 6px; border-bottom: 1px solid rgba(255,255,255,0.15); }
  td.r { width: 28px; color: #ffb35c; }
  td.m { text-align: right; }
  tr.me td { background: rgba(255, 179, 92, 0.25); font-weight: bold; }
</style>
</head>
<body>
<div id="rot">Telefonu yan çevir: oyun yatay oynanır</div>
<div id="wrap"><canvas id="c"></canvas></div>

<div id="menu" class="screen">
  <div class="panel">
    <h1>Peri Bacası Koşusu</h1>
    <p>Kapadokya'da gün batımı. Engellerden kaç, hayaletleri geç!</p>
    <p>Kısa dokun: alçak zıpla &middot; Basılı tut: yüksek zıpla</p>
    <p>Kayalardan zıpla, kuşların altından geç.</p>
    <div id="menuStatus" class="status"></div>
    <button id="playBtn">OYNA</button>
    <button id="boardBtn" class="alt">Liderlik</button>
    <p style="font-size:12px;opacity:.7">Telefonu yan çevirirsen daha büyük görünür.</p>
    <p style="font-size:10px;opacity:.5">sürüm 4</p>
  </div>
</div>

<div id="over" class="screen">
  <div class="panel">
    <h2>Çarptın!</h2>
    <div class="big"><span id="finalM">0</span> m</div>
    <input id="nameIn" maxlength="20" placeholder="Adın (1-20 karakter)" autocomplete="off">
    <div id="overStatus" class="status"></div>
    <button id="saveBtn">Kaydet</button>
    <button id="againBtn" class="alt">Kaydetmeden tekrar</button>
  </div>
</div>

<div id="board" class="screen">
  <div class="panel">
    <h2>Liderlik Tablosu</h2>
    <div id="boardStatus" class="status"></div>
    <table id="boardTable"></table>
    <button id="againBtn2">Tekrar Oyna</button>
    <button id="menuBtn" class="alt">Menü</button>
  </div>
</div>

<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script>
var SB_URL = ${JSON.stringify(SUPABASE_URL)};
var SB_KEY = ${JSON.stringify(SUPABASE_KEY)};

// ---------- Supabase ----------
var sb = null;
function initDb() {
  try {
    if (!window.supabase) return false;
    if (SB_URL === 'SUPABASE_URL' || SB_KEY === 'SUPABASE_KEY') return false;
    sb = window.supabase.createClient(SB_URL, SB_KEY);
    return true;
  } catch (e) { return false; }
}
function withTimeout(p, ms) {
  return Promise.race([p, new Promise(function (_, rej) { setTimeout(function () { rej(new Error('timeout')); }, ms); })]);
}

// ---------- Sabitler ----------
var W = 800, H = 400, GY = 330, PX = 120;
var STEP = 1000 / 60;
var canvas = document.getElementById('c');
var ctx = canvas.getContext('2d');
function resize() {
  var vw = window.innerWidth || document.documentElement.clientWidth;
  var vh = window.innerHeight || document.documentElement.clientHeight;
  if (!(vw > 0) || !(vh > 0)) { vw = 800; vh = 400; }
  // Oyun alanının genişliği ekranın en/boy oranına uyar (yükseklik hep 400)
  var nw = Math.max(560, Math.min(1200, Math.round(H * vw / vh)));
  if (nw !== W || canvas.width !== nw * 2) {
    W = nw;
    canvas.width = W * 2;
    canvas.height = H * 2;
    ctx.setTransform(2, 0, 0, 2, 0, 0);
  }
  var s = Math.min(vw / W, vh / H);
  if (!(s > 0)) s = 1;
  canvas.style.width = (W * s) + 'px';
  canvas.style.height = (H * s) + 'px';
}
window.addEventListener('resize', resize);
window.addEventListener('orientationchange', function () { setTimeout(resize, 150); setTimeout(resize, 600); });
resize();
setTimeout(resize, 300);
setTimeout(resize, 1000);
setInterval(resize, 1500);

// ---------- Sabit seed'li parkur ----------
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
var obs = [];
(function () {
  var r = mulberry32(20241212);
  var x = 900;
  for (var i = 0; i < 700; i++) {
    var t = r();
    var type = t < 0.4 ? 0 : (t < 0.7 ? 1 : 2);
    var o;
    if (type === 0) o = { w: 36, h: 40, b: 0 };
    else if (type === 1) o = { w: 40, h: 75, b: 0 };
    else o = { w: 38, h: 24, b: 52 };
    o.x = x; o.t = type;
    obs.push(o);
    x += 480 + Math.floor(r() * 320);
  }
})();

// ---------- Sabit zaman adımlı simülasyon ----------
function speed(f) { return 6 + Math.min(f, 3600) / 1200; }
function newSim() { return { f: 0, wx: 0, py: 0, vy: 0, prev: false, dead: false }; }

function collide(s) {
  var pl = PX + 6, pr = PX + 24, pb = s.py + 3, pt = s.py + 40;
  for (var i = 0; i < obs.length; i++) {
    var o = obs[i];
    var x1 = o.x - s.wx;
    if (x1 > PX + 60) break;
    var x2 = x1 + o.w;
    if (x2 < PX - 20) continue;
    if (pr > x1 + 3 && pl < x2 - 3 && pt > o.b + 3 && pb < o.b + o.h - 3) return true;
  }
  return false;
}

function step(s, down) {
  var jp = down && !s.prev;
  s.prev = down;
  if (s.py === 0 && s.vy === 0 && jp) s.vy = 12;
  if (s.py > 0 || s.vy > 0) {
    var g = (down && s.vy > 0) ? 0.45 : 0.9;
    s.vy -= g;
    s.py += s.vy;
    if (s.py <= 0) { s.py = 0; s.vy = 0; }
  }
  s.wx += speed(s.f);
  s.f++;
  if (collide(s)) s.dead = true;
}

// ---------- Durum ----------
var state = 'menu';
var player = newSim();
var moves = [];
var holding = false, holdStart = 0, latch = false;
var ghosts = [];          // oynayan hayaletler
var ghostData = [];       // Supabase'den gelen kayıtlar
var ghostPromise = null;
var dbMsg = '';
var lastSaved = null;
var acc = 0, lastT = 0;

function show(id) {
  ['menu', 'over', 'board'].forEach(function (k) {
    document.getElementById(k).style.display = (k === id) ? 'flex' : 'none';
  });
}

// ---------- Hayalet verisi ----------
function loadGhosts() {
  if (!sb && !initDb()) {
    ghostData = [];
    dbMsg = (SB_URL === 'SUPABASE_URL') ? 'Supabase bilgileri girilmemiş. Hayaletsiz oynanıyor.' : 'Bağlantı kurulamadı. Hayaletsiz oynanıyor.';
    return Promise.resolve();
  }
  return withTimeout(
    sb.from('hayaletler').select('oyuncu_adi,mesafe,hamleler').order('mesafe', { ascending: false }).limit(3),
    7000
  ).then(function (res) {
    if (res.error) throw res.error;
    ghostData = res.data || [];
    dbMsg = ghostData.length ? (ghostData.length + ' hayalet hazır.') : 'Henüz hayalet yok. İlk kayıt senin olsun!';
  }).catch(function () {
    ghostData = [];
    dbMsg = 'Bağlantı kurulamadı. Hayaletsiz oynanıyor.';
  });
}

function makeGhosts() {
  ghosts = ghostData.map(function (d, i) {
    var mv = Array.isArray(d.hamleler) ? d.hamleler : [];
    return { sim: newSim(), name: String(d.oyuncu_adi || '?'), dist: d.mesafe | 0, moves: mv, mi: 0, i: i };
  });
}
function ghostDown(g, f) {
  while (g.mi < g.moves.length && g.moves[g.mi] && f >= g.moves[g.mi][0] + g.moves[g.mi][1]) g.mi++;
  var m = g.moves[g.mi];
  return !!(m && f >= m[0]);
}

// ---------- Akış ----------
function showMenu() {
  state = 'menu';
  show('menu');
  document.getElementById('menuStatus').textContent = 'Hayaletler yükleniyor...';
  document.getElementById('menuStatus').className = 'status';
  ghostPromise = loadGhosts();
  ghostPromise.then(function () {
    var el = document.getElementById('menuStatus');
    el.textContent = dbMsg;
    el.className = 'status' + (dbMsg.indexOf('Bağlantı') >= 0 || dbMsg.indexOf('girilmemiş') >= 0 ? ' err' : '');
  });
}

function startGame() {
  var btn = document.getElementById('playBtn');
  btn.disabled = true;
  (ghostPromise || Promise.resolve()).then(function () {
    btn.disabled = false;
    player = newSim();
    moves = []; holding = false; latch = false;
    makeGhosts();
    state = 'play';
    show(null);
    acc = 0; lastT = 0;
  });
}

function gameOver() {
  state = 'over';
  if (holding) {
    moves.push([holdStart, Math.max(1, player.f - holdStart)]);
    holding = false;
  }
  var m = Math.floor(player.wx / 10);
  document.getElementById('finalM').textContent = m;
  var nm = '';
  try { nm = localStorage.getItem('pbk_name') || ''; } catch (e) {}
  document.getElementById('nameIn').value = nm;
  var st = document.getElementById('overStatus');
  st.textContent = ''; st.className = 'status';
  document.getElementById('saveBtn').disabled = false;
  setTimeout(function () { if (state === 'over') show('over'); }, 600);
}

function saveScore() {
  var name = document.getElementById('nameIn').value.trim();
  var st = document.getElementById('overStatus');
  if (name.length < 1 || name.length > 20) {
    st.textContent = 'Ad 1-20 karakter olmalı.'; st.className = 'status err'; return;
  }
  if (!sb && !initDb()) {
    st.textContent = 'Bağlantı kurulamadı. Kayıt gönderilemedi.'; st.className = 'status err'; return;
  }
  try { localStorage.setItem('pbk_name', name); } catch (e) {}
  var mesafe = Math.floor(player.wx / 10);
  var rec = moves.slice(0, 500);
  var btn = document.getElementById('saveBtn');
  btn.disabled = true;
  st.textContent = 'Kaydediliyor...'; st.className = 'status';
  withTimeout(
    sb.from('hayaletler').insert({ oyuncu_adi: name, mesafe: mesafe, hamleler: rec }),
    8000
  ).then(function (res) {
    if (res.error) throw res.error;
    lastSaved = { name: name, mesafe: mesafe };
    showBoard();
  }).catch(function () {
    btn.disabled = false;
    st.textContent = 'Bağlantı kurulamadı. Tekrar dene.'; st.className = 'status err';
  });
}

function showBoard() {
  state = 'board';
  show('board');
  var st = document.getElementById('boardStatus');
  var tb = document.getElementById('boardTable');
  tb.innerHTML = '';
  st.textContent = 'Yükleniyor...'; st.className = 'status';
  if (!sb && !initDb()) {
    st.textContent = 'Bağlantı kurulamadı.'; st.className = 'status err'; return;
  }
  withTimeout(
    sb.from('hayaletler').select('oyuncu_adi,mesafe').order('mesafe', { ascending: false }).limit(10),
    8000
  ).then(function (res) {
    if (res.error) throw res.error;
    st.textContent = '';
    var rows = res.data || [];
    if (!rows.length) { st.textContent = 'Henüz kayıt yok.'; return; }
    var marked = false;
    rows.forEach(function (r, i) {
      var tr = document.createElement('tr');
      if (!marked && lastSaved && r.oyuncu_adi === lastSaved.name && r.mesafe === lastSaved.mesafe) {
        tr.className = 'me'; marked = true;
      }
      var a = document.createElement('td'); a.className = 'r'; a.textContent = (i + 1) + '.';
      var b = document.createElement('td'); b.textContent = r.oyuncu_adi;
      var c = document.createElement('td'); c.className = 'm'; c.textContent = r.mesafe + ' m';
      tr.appendChild(a); tr.appendChild(b); tr.appendChild(c);
      tb.appendChild(tr);
    });
  }).catch(function () {
    st.textContent = 'Bağlantı kurulamadı.'; st.className = 'status err';
  });
}

// ---------- Girdi ----------
var wrap = document.getElementById('wrap');
wrap.addEventListener('pointerdown', function (e) {
  if (state !== 'play' || holding) return;
  e.preventDefault();
  holding = true; holdStart = player.f; latch = true;
});
function release() {
  if (state !== 'play' || !holding) return;
  holding = false;
  moves.push([holdStart, Math.max(1, player.f - holdStart)]);
}
window.addEventListener('pointerup', release);
window.addEventListener('pointercancel', release);

window.addEventListener('keydown', function (e){
  if ((e.code === 'ArrowUp' || e.code === 'ArrowRight' || e.code === 'Space') && !e.repeat) {
    if (state !== 'play' || holding) return;
    e.preventDefault();
    holding = true; holdStart = player.f; latch = true;
  }
});

window.addEventListener('keyup', function (e){
  if (e.code === 'ArrowUp' || e.code === 'ArrowRight' || e.code === 'Space') {
    e.preventDefault();
    release();
  }
});

document.getElementById('playBtn').addEventListener('click', startGame);
document.getElementById('boardBtn').addEventListener('click', function () { lastSaved = null; showBoard(); });
document.getElementById('saveBtn').addEventListener('click', saveScore);
document.getElementById('againBtn').addEventListener('click', function () { showMenu(); setTimeout(startGame, 0); });
document.getElementById('againBtn2').addEventListener('click', function () { showMenu(); setTimeout(startGame, 0); });
document.getElementById('menuBtn').addEventListener('click', showMenu);

// ---------- Çizim ----------
function drawBackground(wx) {
  var g = ctx.createLinearGradient(0, 0, 0, GY);
  g.addColorStop(0, '#3a1c71'); g.addColorStop(0.5, '#d76d77'); g.addColorStop(1, '#ffaf7b');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // güneş
  ctx.fillStyle = '#ffe3a3';
  ctx.beginPath(); ctx.arc(W * 0.78, 250, 46, 0, Math.PI * 2); ctx.fill();
  // peri bacaları (uzak ve yakın katman)
  for (var layer = 0; layer < 2; layer++) {
    var par = layer === 0 ? 0.15 : 0.35;
    var gap = layer === 0 ? 170 : 260;
    ctx.fillStyle = layer === 0 ? '#6b2f6e' : '#4a1f55';
    var off = wx * par;
    var first = Math.floor(off / gap) - 1;
    for (var k = first; k < first + Math.ceil(W / gap) + 3; k++) {
      var h = (layer === 0 ? 70 : 100) + ((k * 37 % 5 + 5) % 5) * 16;
      var bx = k * gap - off + 40;
      var bw = layer === 0 ? 40 : 56;
      ctx.beginPath();
      ctx.moveTo(bx - bw / 2, GY);
      ctx.lineTo(bx - bw / 6, GY - h);
      ctx.lineTo(bx + bw / 6, GY - h);
      ctx.lineTo(bx + bw / 2, GY);
      ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.ellipse(bx, GY - h, bw / 3, 9, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  // zemin
  ctx.fillStyle = '#7a3b2e'; ctx.fillRect(0, GY, W, H - GY);
  ctx.fillStyle = '#9a5240'; ctx.fillRect(0, GY, W, 6);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  var d0 = Math.floor(wx / 60);
  for (var j = d0; j < d0 + 15; j++) {
    ctx.fillRect(j * 60 - wx, GY + 22 + (j * 13 % 4) * 10, 26, 3);
  }
}

function drawObstacle(o, wx, f) {
  var x = o.x - wx;
  if (x > W + 50 || x < -80) return;
  var y = GY - o.b - o.h;
  if (o.t === 2) {
    ctx.fillStyle = '#1b1030';
    ctx.beginPath(); ctx.ellipse(x + 19, y + 14, 16, 8, 0, 0, Math.PI * 2); ctx.fill();
    var up = Math.floor(f / 8) % 2 === 0;
    ctx.beginPath();
    ctx.moveTo(x + 10, y + 12); ctx.lineTo(x + 20, up ? y - 6 : y + 26); ctx.lineTo(x + 28, y + 12);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffb35c';
    ctx.beginPath(); ctx.moveTo(x + 34, y + 12); ctx.lineTo(x + 44, y + 15); ctx.lineTo(x + 34, y + 18); ctx.fill();
  } else {
    ctx.fillStyle = o.t === 1 ? '#5a3a3a' : '#6e4a44';
    ctx.beginPath();
    ctx.moveTo(x, GY);
    ctx.lineTo(x + o.w * 0.15, y + o.h * 0.25);
    ctx.lineTo(x + o.w * 0.5, y);
    ctx.lineTo(x + o.w * 0.9, y + o.h * 0.2);
    ctx.lineTo(x + o.w, GY);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(x + o.w * 0.35, y + o.h * 0.3, 4, o.h * 0.4);
  }
}

function drawRunner(x, py, f, alpha, body, dead) {
  ctx.save();
  ctx.globalAlpha = alpha;
  var by = GY - py;
  if (dead) {
    ctx.translate(x + 15, by - 10);
    ctx.rotate(-Math.PI / 2);
    ctx.translate(-(x + 15), -(by - 10));
  }
  ctx.fillStyle = body;
  ctx.fillRect(x + 6, by - 32, 18, 22);                 // gövde
  ctx.beginPath(); ctx.arc(x + 15, by - 38, 8, 0, Math.PI * 2); ctx.fill(); // kafa
  ctx.fillStyle = '#ffdd88';
  ctx.fillRect(x + 8, by - 46, 14, 4);                  // şapka
  var air = py > 0;
  var ph = Math.floor(f / 5) % 2;
  ctx.fillStyle = body;
  if (air) {
    ctx.fillRect(x + 6, by - 10, 6, 10); ctx.fillRect(x + 16, by - 12, 8, 6);
  } else if (ph === 0) {
    ctx.fillRect(x + 6, by - 10, 6, 10); ctx.fillRect(x + 17, by - 6, 8, 6);
  } else {
    ctx.fillRect(x + 8, by - 6, 8, 6); ctx.fillRect(x + 17, by - 10, 6, 10);
  }
  ctx.restore();
}

var ghostColors = ['#7fe3ff', '#a8ff9a', '#ff9ae6'];

function render() {
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  var wx = player.wx;
  drawBackground(wx);
  for (var i = 0; i < obs.length; i++) drawObstacle(obs[i], wx, player.f);
  // hayaletler
  ctx.textAlign = 'center';
  ctx.font = 'bold 12px Arial';
  for (var gi = 0; gi < ghosts.length; gi++) {
    var g = ghosts[gi], s = g.sim;
    var sx = PX + (s.wx - wx) - gi * 8;
    if (sx < -60 || sx > W + 60) continue;
    drawRunner(sx, s.py, s.f, 0.4, ghostColors[g.i % 3], s.dead);
    ctx.fillStyle = ghostColors[g.i % 3];
    ctx.globalAlpha = 0.9;
    ctx.fillText(g.name + ' ' + g.dist + 'm', sx + 15, GY - s.py - 56 - gi * 13);
    ctx.globalAlpha = 1;
  }
  drawRunner(PX, player.py, player.f, 1, '#ffffff', player.dead);
  // HUD
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 24px Arial';
  ctx.fillText(Math.floor(wx / 10) + ' m', 16, 34);
  ctx.font = '13px Arial';
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fillText(ghosts.length ? ('Hayalet: ' + ghosts.length) : 'Hayalet yok', 16, 54);
}

// ---------- Döngü ----------
function frame(t) {
  requestAnimationFrame(frame);
  if (state === 'play') {
    if (!lastT) lastT = t;
    acc += t - lastT; lastT = t;
    if (acc > STEP * 5) acc = STEP * 5;
    while (acc >= STEP && state === 'play') {
      acc -= STEP;
      var down = holding || latch;
      latch = false;
      var f = player.f;
      for (var i = 0; i < ghosts.length; i++) {
        var g = ghosts[i];
        if (!g.sim.dead) {
          step(g.sim, ghostDown(g, f));
          if (Math.floor(g.sim.wx / 10) >= g.dist) g.sim.dead = true;
        }
      }
      step(player, down);
      if (player.dead) { gameOver(); }
    }
  }
  render();
}

showMenu();
requestAnimationFrame(frame);
</script>
</body>
</html>`;

export default function App() {
  // Telefonda yatay moda kilitle (expo-screen-orientation paketi gerekir)
  useEffect(() => {
    if (Platform.OS === 'web') return;
    try {
      const SO = require('expo-screen-orientation');
      SO.lockAsync(SO.OrientationLock.LANDSCAPE).catch(() => {});
    } catch (e) {}
  }, []);

  // Web'de react-native-webview çalışmaz; aynı HTML bir iframe içinde gösterilir
  if (Platform.OS === 'web') {
    return (
      <View style={styles.container}>
        {React.createElement('iframe', {
          srcDoc: html,
          title: 'Peri Bacasi Kosusu',
          style: { border: 0, position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: 'block' },
        })}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      <WebView
        originWhitelist={['*']}
        source={{ html: html, baseUrl: '' }}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        style={styles.web}
        scrollEnabled={false}
        bounces={false}
        overScrollMode="never"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1d1030' },
  web: { flex: 1, backgroundColor: '#1d1030' },
});
