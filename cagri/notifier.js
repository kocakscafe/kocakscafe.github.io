/*
 * Koçak's Plus · Garson çağrı bildirimi (yalnızca garsonlar ve yetkili garsonlar)
 * Garson uygulamasına ve panele eklenir. Menüden gelen "Garson çağır" / "Hesap iste"
 * çağrılarını, uygulamanın sipariş seslerinden AYRI, kendine özgü bir zil sesiyle bildirir.
 * Bu cihazda garson hesabıyla giriş yapılmamışsa (kasa, bar, mutfak) hiçbir şey göstermez.
 */
(() => {
  'use strict';
  // Panel içinde (iframe) açılan ekranlar tekrar çalmasın: bildirimi en üst pencere gösterir.
  try { if (window.top !== window.self && window.top.__kocaksCalls) return; } catch {}
  if (window.__kocaksCalls) return;
  window.__kocaksCalls = true;

  const URL_ = 'https://wxwjdnzjbaqmqwxkatzn.supabase.co';
  const KEY = 'sb_publishable_rdLksU6ulOTA3G2M2Frgeg_vpKCpouO';
  const POLL_MS = 4000;
  const REMIND_MS = 20000;   // cevaplanmayan çağrı için hatırlatma sesi
  const SHOW_MIN = 30;       // dakikadan eski açık çağrılar gösterilmez
  const WAITER_ROLES = ['waiter'];

  /* ---------- garson oturumu ---------- */
  function sessions() {
    const out = [];
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k || !/auth/.test(k)) continue;
        let v; try { v = JSON.parse(localStorage.getItem(k)); } catch { continue; }
        const s = v && (v.access_token ? v : v.currentSession || v.session);
        if (!s || !s.access_token) continue;
        if ((s.expires_at || 0) * 1000 < Date.now() + 15000) continue;
        out.push({ k, t: s.access_token });
      }
    } catch {}
    return out;
  }
  const sub = (t) => { try { return JSON.parse(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).sub; } catch { return null; } };
  let waiter = null;          // { key, name, lead }
  const roleCache = new Map(); // sub -> { ok, name, lead, at }
  async function findWaiter() {
    for (const s of sessions()) {
      const id = sub(s.t); if (!id) continue;
      let r = roleCache.get(id);
      if (!r || Date.now() - r.at > 5 * 60e3) {
        try {
          const res = await fetch(`${URL_}/rest/v1/staff_profiles?select=role,is_active,is_lead,display_name&user_id=eq.${encodeURIComponent(id)}`,
            { headers: { apikey: KEY, Authorization: 'Bearer ' + s.t }, cache: 'no-store' });
          if (!res.ok) continue;
          const row = (await res.json())[0] || {};
          r = { ok: !!row.is_active && WAITER_ROLES.includes(String(row.role)), name: row.display_name, lead: !!row.is_lead, at: Date.now() };
          roleCache.set(id, r);
        } catch { continue; }
      }
      if (r.ok) return { key: s.k, name: r.name, lead: r.lead };
    }
    return null;
  }
  function token() {
    if (!waiter) return null;
    try { const v = JSON.parse(localStorage.getItem(waiter.key)); const s = v && (v.access_token ? v : v.currentSession || v.session); if (s && s.expires_at * 1000 > Date.now() + 5000) return s.access_token; } catch {}
    return null;
  }
  async function api(path, opts = {}) {
    const t = token(); if (!t) return null;
    const res = await fetch(URL_ + path, { ...opts, cache: 'no-store',
      headers: { apikey: KEY, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json', ...(opts.headers || {}) } });
    if (!res.ok) { const e = new Error('HTTP ' + res.status); e.status = res.status; throw e; }
    const tx = await res.text(); return tx ? JSON.parse(tx) : null;
  }

  /* ---------- arayüz (shadow DOM: uygulamanın stilleriyle çakışmaz) ---------- */
  const host = document.createElement('div');
  host.style.cssText = 'position:fixed;top:0;right:0;z-index:2147483000;pointer-events:none';
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>
    .stack { position: fixed; top: max(.75rem, env(safe-area-inset-top)); right: .75rem; display: flex; flex-direction: column; gap: .6rem;
      width: min(24rem, calc(100vw - 1.5rem)); font-family: system-ui, -apple-system, "Segoe UI", sans-serif; }
    .card { pointer-events: auto; display: flex; align-items: center; gap: .8rem; padding: .85rem .8rem .85rem 1rem; border-radius: 1.1rem;
      background: #17130e; color: #f6efe3; border: 2px solid #d6ad55; box-shadow: 0 18px 50px rgba(0,0,0,.55);
      animation: in .45s cubic-bezier(.2,.9,.25,1) both, glow 1.4s ease-in-out infinite; }
    .card.bill { border-color: #7ed6a1; animation: in .45s cubic-bezier(.2,.9,.25,1) both, glowg 1.4s ease-in-out infinite; }
    .card.out { animation: out .35s ease forwards; }
    .ico { flex: none; width: 3rem; height: 3rem; border-radius: .9rem; display: grid; place-items: center; font-size: 1.55rem;
      background: linear-gradient(120deg,#b8892f,#fbe9a6,#c99a3f); animation: ring 1.2s ease-in-out infinite; }
    .bill .ico { background: linear-gradient(120deg,#5cc48a,#b5f0cf); }
    .txt { flex: 1; min-width: 0; }
    .k { font-size: .72rem; font-weight: 800; letter-spacing: .06em; color: #d6ad55; }
    .bill .k { color: #7ed6a1; }
    .t { font-weight: 800; font-size: 1.15rem; line-height: 1.2; }
    .s { font-size: .82rem; color: #b5a892; margin-top: .1rem; }
    button { flex: none; border: 0; border-radius: .8rem; padding: .75rem 1rem; font: inherit; font-weight: 800; cursor: pointer;
      background: #f3dc8a; color: #1a1208; min-height: 3rem; }
    .bill button.go { background: #9ae8b9; color: #082013; }
    button:active { transform: scale(.96); }
    button[disabled] { opacity: .6; }
    .card .x { background: transparent; color: #8a7e6c; padding: .4rem; min-height: 0; font-size: 1.1rem; }
    .mute { pointer-events: auto; align-self: flex-end; background: #17130e; color: #f3dc8a; border: 1px solid #d6ad55; border-radius: 999px;
      padding: .45rem .9rem; font-size: .8rem; min-height: 0; }
    @keyframes in { from { opacity: 0; transform: translateX(110%) scale(.95); } }
    @keyframes out { to { opacity: 0; transform: translateX(110%); } }
    @keyframes glow { 0%,100% { box-shadow: 0 18px 50px rgba(0,0,0,.55), 0 0 0 0 rgba(214,173,85,.55); } 50% { box-shadow: 0 18px 50px rgba(0,0,0,.55), 0 0 0 10px rgba(214,173,85,0); } }
    @keyframes glowg { 0%,100% { box-shadow: 0 18px 50px rgba(0,0,0,.55), 0 0 0 0 rgba(126,214,161,.55); } 50% { box-shadow: 0 18px 50px rgba(0,0,0,.55), 0 0 0 10px rgba(126,214,161,0); } }
    @keyframes ring { 0%,60%,100% { transform: rotate(0); } 70% { transform: rotate(14deg); } 80% { transform: rotate(-12deg); } 90% { transform: rotate(7deg); } }
  </style><div class="stack"><button class="mute" type="button" hidden>🔔 Çağrı sesini aç</button></div>`;
  const stack = root.querySelector('.stack');
  const muteBtn = root.querySelector('.mute');
  const mount = () => document.body ? document.body.appendChild(host) : setTimeout(mount, 50);
  mount();

  /* ---------- kendine özgü çağrı sesi (uygulamanın sipariş sesinden farklı) ---------- */
  let ctx = null;
  const shown = new Map();
  const unlock = () => {
    try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== 'running') ctx.resume(); } catch {}
    setTimeout(() => { muteBtn.hidden = !shown.size || (ctx && ctx.state === 'running'); }, 100);
  };
  ['pointerdown', 'keydown', 'touchstart'].forEach((e) => window.addEventListener(e, unlock, { capture: true, passive: true }));
  muteBtn.addEventListener('click', () => { unlock(); setTimeout(() => chime(lastKind), 50); });
  // Kapı zili gibi "ding-dong": garson için iki kez, hesap için yükselen üçlü
  function bell(f, t0, dur, vol) {
    const g = ctx.createGain(); g.connect(ctx.destination);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
    for (const [mult, amp] of [[1, 1], [2.76, 0.35], [5.4, 0.12]]) { // zil tınısı için üst tonlar
      const o = ctx.createOscillator(); const og = ctx.createGain();
      o.type = 'sine'; o.frequency.value = f * mult; og.gain.value = amp;
      o.connect(og).connect(g); o.start(t0); o.stop(t0 + dur + 0.05);
    }
  }
  let lastKind = 'waiter';
  function chime(kind) {
    lastKind = kind;
    if (!ctx || ctx.state !== 'running') { muteBtn.hidden = false; return; }
    const t = ctx.currentTime + 0.03;
    if (kind === 'bill') { for (const off of [0, 1.3]) [659, 880, 1175].forEach((f, i) => bell(f, t + off + i * 0.22, 1.1, 0.5)); }
    else { for (const off of [0, 1.4]) { bell(988, t + off, 1.2, 0.55); bell(784, t + off + 0.45, 1.6, 0.55); } }
  }
  // Uygulama arka plandayken (ekran kilitli vb.) sistem bildirimi de göster
  async function systemNotify(c) {
    try {
      if (!document.hidden || !('Notification' in window) || Notification.permission !== 'granted') return;
      const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration();
      const label = (c.table && c.table.label) || '?';
      const title = c.kind === 'bill' ? `🧾 Masa ${label} hesap istiyor` : `🔔 Masa ${label} garson çağırıyor`;
      const opt = { body: 'Menüden çağrı', tag: 'cagri-' + c.id, renotify: true, requireInteraction: true, vibrate: [600, 200, 600, 200, 600] };
      if (reg) await reg.showNotification(title, opt); else new Notification(title, opt);
    } catch {}
  }

  const dismissed = new Set();
  let firstPoll = true;
  const ago = (iso) => { const m = Math.max(0, Math.floor((Date.now() - new Date(iso)) / 60000)); return m ? `${m} dk önce` : 'şimdi'; };

  function cardFor(c) {
    const el = document.createElement('div');
    const bill = c.kind === 'bill';
    el.className = 'card' + (bill ? ' bill' : '');
    el.innerHTML = `<div class="ico">${bill ? '🧾' : '🔔'}</div>
      <div class="txt"><div class="k">MENÜDEN ÇAĞRI</div><div class="t"></div><div class="s"></div></div>
      <button type="button" class="go">${bill ? 'Getiriyorum' : 'Gidiyorum'}</button>
      <button type="button" class="x" title="Gizle">✕</button>`;
    el.querySelector('.t').textContent = `Masa ${(c.table && c.table.label) || '?'} · ${bill ? 'Hesap istiyor' : 'Garson çağırıyor'}`;
    el.querySelector('.s').textContent = ago(c.created_at);
    el.querySelector('.go').addEventListener('click', async (e) => {
      const b = e.currentTarget; b.disabled = true; b.textContent = '…';
      try { await api('/rest/v1/rpc/ack_waiter_call', { method: 'POST', body: JSON.stringify({ p_id: c.id }) }); remove(c.id); }
      catch { b.disabled = false; b.textContent = 'Tekrar dene'; }
    });
    el.querySelector('.x').addEventListener('click', () => { dismissed.add(c.id); remove(c.id); });
    return el;
  }
  function remove(id) {
    const el = shown.get(id); if (!el) return;
    shown.delete(id); el.classList.add('out'); setTimeout(() => el.remove(), 360);
    updateTitle();
  }
  const baseTitle = () => document.title.replace(/^\(\d+\) 🔔 /, '');
  function updateTitle() {
    const n = shown.size, b = baseTitle();
    document.title = n ? `(${n}) 🔔 ${b}` : b;
    if (!n) muteBtn.hidden = true;
  }

  async function poll() {
    if (!waiter || !token()) { waiter = await findWaiter(); if (!waiter) { for (const id of [...shown.keys()]) remove(id); return; } }
    let rows;
    try {
      const since = new Date(Date.now() - SHOW_MIN * 60000).toISOString();
      rows = await api(`/rest/v1/waiter_calls?select=id,kind,status,created_at,table:tables(label)&status=eq.open&created_at=gt.${encodeURIComponent(since)}&order=created_at.asc`);
    } catch (e) {
      if (e.status === 401 || e.status === 403) waiter = null;
      return;
    }
    if (!rows) return;
    const ids = new Set(rows.map((r) => r.id));
    for (const id of [...shown.keys()]) if (!ids.has(id)) remove(id); // başka garson "Gidiyorum" dedi
    let fresh = null;
    for (const r of rows) {
      if (dismissed.has(r.id)) continue;
      if (!shown.has(r.id)) {
        const el = cardFor(r); stack.appendChild(el); shown.set(r.id, el);
        if (!firstPoll || Date.now() - new Date(r.created_at) < 120000) { fresh = r; systemNotify(r); }
      } else {
        shown.get(r.id).querySelector('.s').textContent = ago(r.created_at);
      }
    }
    if (fresh) { chime(fresh.kind); if (navigator.vibrate) navigator.vibrate([400, 150, 400, 150, 400]); }
    firstPoll = false;
    updateTitle();
  }

  setTimeout(poll, 1500);
  setInterval(poll, POLL_MS);
  setInterval(() => { // cevaplanmayan çağrı varsa tekrar çal
    if (!shown.size) return;
    const any = [...shown.values()].some((el) => el.classList.contains('bill'));
    chime(any ? 'bill' : 'waiter'); if (navigator.vibrate) navigator.vibrate([300, 120, 300]);
  }, REMIND_MS);
  window.addEventListener('storage', () => { waiter = null; });
})();
