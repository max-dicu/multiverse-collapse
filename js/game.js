'use strict';
// MAXI: MULTIVERSE COLLAPSE – Nexus, Portale, Universen (Splitter sammeln), Fähigkeiten, Endboss „Der Riss“, 9 Kapitel, Speichern.
(function () {
  const T = THREE, U = window.MU, P = MX.P;
  const KEY = 'multiverse-v1';
  const S = MX.load(KEY, { ch: 0, done: [], ab: {}, best: {}, playT: 0, vol: 1, won: false, deaths: 0, skin: 'std', skins: [], stars: 0 });
  const G = (window.MV = { S, state: 'menu', where: 'nexus', L: null, u: null, shards: [], got: 0, hearts: 3, inv: 0, chasers: [], shots: [], cds: {}, boss: null });
  const save = () => MX.save(KEY, S); G.save = save;
  const maxHearts = () => 3 + (S.ab.heart || 0) + Math.min(2, Math.floor((S.stars || 0) / 300));
  const NR = 30;

  // ---------- Nexus ----------
  const nexus = new T.Group(); MX.scene.add(nexus); let nexusSolids = [], portals = [], core = null;
  function buildNexus() {
    MX.solids = [];
    MX.mesh('cyl', '#2a2440', 0, -1, 0, NR, 2, NR, nexus).castShadow = false; MX.mesh('cyl', '#3a3060', 0, 0.02, 0, 8, 0.05, 8, nexus).castShadow = false;
    MX.mesh('cone', '#1a1630', 0, -9, 0, NR, 14, NR, nexus).rotation.x = Math.PI;
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; MX.mesh('ico', MX.mat('#8a6aff', { em: '#3a1a8a' }), Math.sin(a) * (NR - 1.5), 2.5, Math.cos(a) * (NR - 1.5), 0.6, 2.5, 0.6, nexus); }
    core = MX.mesh('sph', MX.mat('#c0a0ff', { em: '#6a2aff' }), 0, 5, 0, 2.4, 2.4, 2.4, nexus); MX.solid(0, 0, 3, 3, 8);
    core.rings = [0, 1, 2].map((k) => { const r = MX.mesh('tor', MX.mat('#ffd84a', { basic: true }), 0, 5, 0, 3.4 + k * 0.6, 3.4 + k * 0.6, 3.4 + k * 0.6, nexus); r.rotation.x = k; return r; });
    U.LIST.forEach((u, i) => { const a = i / 8 * 6.283 + Math.PI / 8, x = Math.sin(a) * 20, z = Math.cos(a) * 20; const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = a; nexus.add(g);
      const ring = MX.mesh('tor', MX.mat('#8a6aff'), 0, 2.4, 0, 1.9, 1.9, 1.9, g); const disc = MX.mesh(new T.CircleGeometry(1.8, 24), MX.mat(u.sky, { basic: true, op: 0.85 }), 0, 2.4, 0, 1, 1, 1, g); disc.material = disc.material.clone(); disc.material.side = T.DoubleSide;
      const lb = MX.label(u.n, '#ffffff', 0.9); lb.position.set(0, 5, 0); g.add(lb); const lk = MX.label('🔒', '#ffd84a', 1.6); lk.position.set(0, 2.4, 0.3); g.add(lk); const ok = MX.label('✔', '#5aff8a', 1.6); ok.position.set(0, 2.4, 0.3); g.add(ok);
      portals.push({ u, i, x, z, ring, disc, lk, ok, g }); });
    nexusSolids = MX.solids.slice();
  }
  function syncPortals() { portals.forEach((p) => { const open = p.i <= S.ch && S.ch < 9 || S.done.includes(p.u.id), done = S.done.includes(p.u.id); p.lk.visible = !open; p.ok.visible = done; p.ring.material = MX.mat(done ? '#5aff8a' : open ? '#ffd84a' : '#4a4a5a'); p.disc.visible = open; }); }
  function toNexus(msg) { clearLevel(); G.where = 'nexus'; nexus.visible = true; MX.solids = nexusSolids.slice(); MX.groundAt = (x, z) => (Math.hypot(x, z) < NR ? 0 : -200); MX.bounds = null; P.grav = 28; P.jump = 10 * (S.ab.highjump ? 1.5 : 1);
    MX.scene.background.set('#0a0618'); MX.hemi.intensity = 0.85; MX.sun.intensity = 0.8; MX.scene.fog.color.set('#0a0618'); MX.scene.fog.near = 50; MX.scene.fog.far = 220; P.x = 0; P.z = 10; P.y = 0; MX.cam.yaw = 0; syncPortals(); syncBtns();
    if (msg) MX.banner(msg[0], msg[1], 3800); if (S.ch >= 8 && !S.won) setTimeout(() => { if (G.where === 'nexus' && !G.boss) MX.toast('⚠️ Alle 8 Universen geschafft – der Kern bricht! Geh zur Mitte.', 4000); }, 1500); }
  G.toNexus = toNexus;

  // ---------- Universum ----------
  const lvl = new T.Group(); MX.scene.add(lvl);
  function clearLevel() { for (const c of [...lvl.children]) lvl.remove(c); G.shards = []; G.chasers = []; for (const s of G.shots) MX.scene.remove(s.m); G.shots = []; G.L = null; G.u = null; G.exitM = null; endBoss(true); }
  function enter(u) {
    clearLevel(); nexus.visible = false; MX.solids = []; G.where = 'level'; G.u = u; G.got = 0; G.hearts = maxHearts(); G.shield = !!S.ab.shield; G.inv = 2; G.t = 0;
    MX.scene.background.set(u.sky); MX.scene.fog.color.set(u.sky); const dark = u.id === 'park' || u.id === 'ryokan'; MX.hemi.intensity = dark ? 0.38 : 0.85; MX.sun.intensity = dark ? 0.22 : 0.8; MX.scene.fog.near = u.fog * 0.3; MX.scene.fog.far = u.fog * 1.6;
    const L = (G.L = U.build(u, lvl)); MX.groundAt = L.void ? () => -200 : null; MX.bounds = null; P.grav = L.void ? 14 : 28;
    P.x = L.start.x; P.z = L.start.z; P.y = L.void ? 0.2 : 0; MX.cam.yaw = 0; G.lastSafe = { x: P.x, z: P.z, y: P.y };
    for (const s of L.spots) { const m = MX.mesh('ico', MX.mat('#c0a0ff', { em: '#6a2aff' }), s.x, s.y, s.z, 0.55, 0.85, 0.55, lvl); G.shards.push({ m, x: s.x, z: s.z, y: s.y, got: false }); }
    if (u.type === 'chase') { const n = u.id === 'schule' ? 1 : 2; for (let i = 0; i < n; i++) { const m = U.chaser(u, lvl); const x = (i ? 1 : -1) * 15, z = -15; m.root.position.set(x, 0, z); G.chasers.push({ m, x, z, stun: 0, spd: u.id === 'schule' ? 6.6 : u.id === 'ryokan' ? 7 : 7.4, r: u.id === 'schule' ? 1.6 : 0.8 }); } }
    G.timeLeft = u.type === 'race' ? 75 : 0;
    MX.banner(u.n.toUpperCase(), u.lore, 4200); MX.toast('Sammle 5 Multiversum-Splitter 💎 – dann öffnet sich das Ausgangsportal.', 4200); syncBtns();
  }
  G.enter = enter;
  function hit(why) { if (G.inv > 0 || G.state !== 'play') return; if (G.shield) { G.shield = false; G.inv = 1.2; MX.toast('🛡️ Schild hat den Treffer geblockt!'); MX.sfx.click(); return; } G.hearts--; G.inv = 1.6; MX.sfx.bad(); MX.float('-1 ❤', P.x, P.y + 2.6, P.z, '#ff4040', true);
    if (G.hearts <= 0) { S.deaths++; save(); if (G.boss) { MX.banner('💀 DER RISS IST ZU STARK', 'Versuch es nochmal – nutz deine Fähigkeiten!', 3500); endBoss(true); G.hearts = maxHearts(); setTimeout(() => { if (G.where === 'nexus') startBoss(); }, 3600); return; } MX.banner('💥 UNIVERSUM KOLLABIERT', (why || '') + ' – Neustart dieses Universums.', 3200); const u = G.u; setTimeout(() => enter(u), 50); } }
  function pushOut(o, r) { for (const b of MX.solids) { if (!b.on || b.y2 < 0.5) continue; if (o.x + r > b.x1 && o.x - r < b.x2 && o.z + r > b.z1 && o.z - r < b.z2) { const ox = Math.min(o.x + r - b.x1, b.x2 - (o.x - r)), oz = Math.min(o.z + r - b.z1, b.z2 - (o.z - r)); if (ox < oz) o.x += o.x < (b.x1 + b.x2) / 2 ? -ox : ox; else o.z += o.z < (b.z1 + b.z2) / 2 ? -oz : oz; } } }
  function updLevel(dt) {
    const L = G.L, u = G.u; G.t += dt; if (L.wheel) L.wheel.rotation.z += dt * 0.2;
    for (const s of G.shards) { if (s.got) continue; s.m.rotation.y += dt * 2; s.m.position.y = s.y + Math.sin(G.t * 3 + s.x) * 0.2; if (Math.hypot(P.x - s.x, P.z - s.z) < 1.6 && Math.abs(P.y + 1 - s.y) < 2.2) { s.got = true; s.m.visible = false; G.got++; MX.sfx.coin(); MX.burst(s.x, s.y, s.z, '#c0a0ff', 18); MX.toast('💎 Splitter ' + G.got + '/5'); if (G.got >= 5) openExit(); } }
    if (G.exitM) { G.exitM.rotation.z += dt * 2; const e = L.exit; if (Math.hypot(P.x - e.x, P.z - e.z) < 2 && Math.abs(P.y - (e.y || 0)) < 2.5) finishLevel(); }
    for (const c of G.chasers) { if (c.stun > 0) { c.stun -= dt; c.m.root.rotation.z = Math.sin(G.t * 20) * 0.1; continue; } c.m.root.rotation.z = 0; const dx = P.x - c.x, dz = P.z - c.z, d = Math.hypot(dx, dz); if (G.t > 2.5 && d > 0.1) { c.x += dx / d * c.spd * dt; c.z += dz / d * c.spd * dt; pushOut(c, c.r); } c.m.root.position.set(c.x, 0, c.z); c.m.root.rotation.y = Math.atan2(dx, dz); if (c.m.anim) c.m.anim(dt, c.spd, false); if (d < c.r + 0.6 && P.y < 2) { hit('Erwischt von ' + u.enemy); const k = d || 1; P.x += dx / k * 3; P.z += dz / k * 3; } }
    for (const t of L.throwers) { t.cd -= dt; if (t.fly) { t.m.position.y = t.y + Math.sin(G.t * 2 + t.x) * 0.6; t.m.rotation.y += dt * 3; } if (t.cd <= 0 && Math.hypot(P.x - t.x, P.z - t.z) < 26 && G.t > 2) { t.cd = MX.rand(1.6, 2.8); shoot(t.x, t.y + (t.fly ? 0.2 : 0), t.z, t.col, 13); } }
    if (u.type === 'race') { G.timeLeft -= dt; if (G.timeLeft <= 0) { G.timeLeft = 0; MX.banner('⏱️ ZEIT ABGELAUFEN', 'Nochmal!', 2500); enter(u); return; } }
    if (L.void) { for (const p of L.plats) if (P.ground && Math.abs(P.x - p.x) < 1.8 && Math.abs(P.z - p.z) < 1.8 && Math.abs(P.y - p.y) < 0.3) G.lastSafe = { x: p.x, z: p.z, y: p.y }; if (P.y < -18) { hit('Ins Nichts gefallen'); if (G.where === 'level' && G.hearts > 0) { P.x = G.lastSafe.x; P.z = G.lastSafe.z; P.y = G.lastSafe.y + 0.5; P.vy = 0; } } }
    else { P.x = MX.clamp(P.x, -27, 27); P.z = MX.clamp(P.z, -27, 27); }
  }
  function shoot(x, y, z, col, sp) { const m = MX.mesh('sph', MX.mat(col, { basic: true }), x, y, z, 0.35, 0.35, 0.35); const tx = P.x + MX.rand(-1, 1), tz = P.z + MX.rand(-1, 1), ty = P.y + 1.1; const dx = tx - x, dy = ty - y, dz = tz - z, d = Math.hypot(dx, dy, dz) || 1; G.shots.push({ m, vx: dx / d * sp, vy: dy / d * sp, vz: dz / d * sp, t: 3.2 }); MX.beep(500, 0.08, 'triangle', 0.03, 300); }
  function updShots(dt) { for (let i = G.shots.length - 1; i >= 0; i--) { const s = G.shots[i]; s.t -= dt; s.m.position.x += s.vx * dt; s.m.position.y += s.vy * dt; s.m.position.z += s.vz * dt; const p = s.m.position; if (Math.hypot(p.x - P.x, p.y - (P.y + 1), p.z - P.z) < 0.95) { hit(G.u ? 'Getroffen von ' + G.u.enemy : 'Getroffen'); s.t = 0; } if (s.t <= 0 || p.y < -1) { MX.scene.remove(s.m); G.shots.splice(i, 1); } } }
  function openExit() { const e = G.L.exit; G.exitM = MX.mesh('tor', MX.mat('#5aff8a', { basic: true }), e.x, (e.y || 0) + 2.2, e.z, 1.8, 1.8, 1.8, lvl); MX.banner('🌀 AUSGANG OFFEN!', 'Lauf zum grünen Portal.', 2600); MX.sfx.up(); }
  function finishLevel() { const u = G.u; const first = !S.done.includes(u.id); if (first) { S.done.push(u.id); S.ab[u.reward] = u.reward === 'heart' ? (S.ab.heart || 0) + 1 : true; if (U.LIST.indexOf(u) === S.ch) S.ch++; }
    const tm = Math.round(G.t); if (!S.best[u.id] || tm < S.best[u.id]) S.best[u.id] = tm; save(); toNexus(first ? ['✨ ' + u.n.toUpperCase() + ' GERETTET', 'Neue Fähigkeit: ' + u.rn + ' · Zeit ' + tm + ' s'] : ['✔ ' + u.n, 'Zeit ' + tm + ' s (Bestzeit ' + S.best[u.id] + ' s)']); }
  G.finishLevel = finishLevel;

  // ---------- Endboss: Der Riss ----------
  function startBoss() { if (G.boss) return; const g = new T.Group(); MX.scene.add(g); const body = MX.mesh(new T.OctahedronGeometry(3, 0), MX.mat('#120a1e', { em: '#3a0a5a' }), 0, 0, 0, 1, 1.4, 1, g); const eye = MX.mesh('sph', MX.mat('#ff2a6a', { basic: true }), 0, 0.6, 2.3, 0.6, 0.6, 0.3, g); const sh = []; for (let i = 0; i < 6; i++) sh.push(MX.mesh('ico', MX.mat('#8a6aff', { em: '#3a1a8a' }), 0, 0, 0, 0.6, 1.2, 0.6, g));
    g.position.set(0, 9, 0); core.visible = false; core.rings.forEach((r) => (r.visible = false)); G.boss = { g, body, eye, sh, hp: 120, max: 120, t: 0, orbT: 3, ringT: 6, sumT: 10, ring: null }; G.hearts = maxHearts(); G.shield = !!S.ab.shield;
    MX.banner('⚠️ KAPITEL 9: DER KOLLAPS', 'DER RISS erwacht! Klick/Tippen = Splitter-Strahl · Ausweichen!', 4200); MX.sfx.bad(); bossBar.style.display = 'block'; syncBtns(); }
  const bossBar = MX.ui('mvBoss', 'left:50%;top:10px;transform:translateX(-50%);width:min(420px,60vw);text-align:center;font:800 15px system-ui,Arial;display:none');
  function endBoss(silent) { const B = G.boss; if (!B) return; MX.scene.remove(B.g); if (B.ring) MX.scene.remove(B.ring); G.boss = null; bossBar.style.display = 'none'; if (core) { core.visible = true; core.rings.forEach((r) => (r.visible = true)); } for (const c of G.chasers) MX.scene.remove(c.m.root); G.chasers = []; }
  function fire() { const B = G.boss; if (!B || (G.cds.fire || 0) > 0) return; G.cds.fire = 0.28; const p = B.g.position; const m = MX.mesh('ico', MX.mat('#c0a0ff', { basic: true }), P.x, P.y + 1.5, P.z, 0.3, 0.3, 0.3); const dx = p.x - P.x, dy = p.y - (P.y + 1.5), dz = p.z - P.z, d = Math.hypot(dx, dy, dz); G.bolts = G.bolts || []; G.bolts.push({ m, vx: dx / d * 30, vy: dy / d * 30, vz: dz / d * 30, t: 1.5 }); MX.beep(900, 0.06, 'square', 0.04, 1400); }
  function updBoss(dt) { const B = G.boss; B.t += dt; const ph = B.hp > 80 ? 1 : B.hp > 40 ? 2 : 3; const p = B.g.position; p.x = Math.sin(B.t * 0.4) * 8; p.z = Math.cos(B.t * 0.3) * 8; p.y = 8 + Math.sin(B.t) * 1.2; B.body.rotation.y += dt * (0.5 + ph * 0.4); B.eye.lookAt(P.x, P.y + 1, P.z);
    B.sh.forEach((s, i) => { const a = B.t * (1 + ph * 0.3) + i / 6 * 6.283; s.position.set(Math.sin(a) * 5, Math.sin(a * 2) * 1.5, Math.cos(a) * 5); s.rotation.y += dt * 3; });
    B.orbT -= dt; if (B.orbT <= 0) { B.orbT = ph === 1 ? 1.8 : ph === 2 ? 1.3 : 0.9; shoot(p.x, p.y, p.z, '#ff2a6a', 12 + ph * 2); }
    if (ph >= 2) { B.ringT -= dt; if (B.ringT <= 0 && !B.ring) { B.ring = MX.mesh(new T.RingGeometry(0.3, 5, 32), MX.mat('#ff2a2a', { basic: true, op: 0.5 }), P.x, 0.06, P.z); B.ring.rotation.x = -Math.PI / 2; B.ring.castShadow = false; B.rT = 1.2; } if (B.ring) { B.rT -= dt; if (B.rT <= 0) { if (Math.hypot(P.x - B.ring.position.x, P.z - B.ring.position.z) < 5 && P.y < 1.5) hit('Schockwelle'); MX.burst(B.ring.position.x, 0.3, B.ring.position.z, '#ff5a2a', 16); MX.scene.remove(B.ring); B.ring = null; B.ringT = ph === 3 ? 3 : 4.5; } } }
    if (ph === 3) { B.sumT -= dt; if (B.sumT <= 0 && G.chasers.length < 2) { B.sumT = 9; const u = { id: 'ryokan' }; const m = U.chaser(u, MX.scene); const a = Math.random() * 6.283; const c = { m, x: Math.sin(a) * 22, z: Math.cos(a) * 22, stun: 0, spd: 6, r: 0.8 }; G.chasers.push(c); MX.toast('👁️ Schatten-Wesen erscheinen!'); } }
    for (const c of G.chasers) { if (c.stun > 0) { c.stun -= dt; continue; } const dx = P.x - c.x, dz = P.z - c.z, d = Math.hypot(dx, dz) || 1; c.x += dx / d * c.spd * dt; c.z += dz / d * c.spd * dt; c.m.root.position.set(c.x, 0, c.z); c.m.root.rotation.y = Math.atan2(dx, dz); if (d < 1.4) { hit('Schatten-Wesen'); c.stun = 1.5; } }
    for (let i = (G.bolts || []).length - 1; i >= 0; i--) { const b = G.bolts[i]; b.t -= dt; b.m.position.x += b.vx * dt; b.m.position.y += b.vy * dt; b.m.position.z += b.vz * dt; if (b.m.position.distanceTo(p) < 3.2) { B.hp--; b.t = 0; MX.burst(b.m.position.x, b.m.position.y, b.m.position.z, '#c0a0ff', 5); MX.beep(220, 0.05, 'square', 0.04); if (B.hp === 80 || B.hp === 40) MX.banner('PHASE ' + (B.hp === 80 ? 2 : 3), B.hp === 80 ? 'Schockwellen am Boden!' : 'Schatten-Wesen kommen – 💡 Blendlicht hilft!', 2600); if (B.hp <= 0) { win(); return; } } if (b.t <= 0) { MX.scene.remove(b.m); G.bolts.splice(i, 1); } }
    bossBar.innerHTML = '🌀 DER RISS · Phase ' + ph + '<div class="mxBar"><i style="width:' + Math.max(0, B.hp / B.max * 100) + '%;background:linear-gradient(90deg,#8a3aff,#ff2a6a)"></i></div>'; }
  function win() { for (const b of G.bolts || []) MX.scene.remove(b.m); G.bolts = []; MX.burst(G.boss.g.position.x, 8, G.boss.g.position.z, '#ffd84a', 60); endBoss(); S.won = true; S.ch = 9; save(); MX.sfx.up();
    MX.modal('<h2>🌌 DAS MULTIVERSUM IST GERETTET</h2><p>Der Riss zerfällt in Milliarden leuchtender Splitter. Sie fliegen zurück in ihre Universen: in den ewigen Winter, den nächtlichen Freizeitpark, das Gasthaus im Walross-Wald, die endlose Küche…</p><p>Im Nexus ist es still. Der Kern leuchtet wieder golden. Und irgendwo, in einem Universum, das noch niemand kennt, miaut eine weiß-orange-schwarze Katze.</p><p><b>ENDE</b> – Danke fürs Spielen! Du kannst alle Universen erneut besuchen und Bestzeiten jagen.</p><p>Tode: ' + S.deaths + ' · Spielzeit: ' + Math.floor(S.playT / 60) + ' min</p>'); }
  G.startBoss = startBoss; G.fire = fire;

  // ---------- Fähigkeiten / Eingabe ----------
  function jump() { if (G.state !== 'play') return; if (P.ground) { MX.jumpReq = true; G.dj = false; } else if (S.ab.double && !G.dj) { G.dj = true; P.vy = P.jump * 0.9; MX.beep(520, 0.08, 'sine', 0.05, 780); MX.burst(P.x, P.y, P.z, '#ffffff', 6, 2); } }
  function sprint() { if (!S.ab.sprint || (G.cds.sprint || 0) > 0) return; G.sprintT = 2; G.cds.sprint = 4.5; MX.beep(300, 0.2, 'sawtooth', 0.04, 900); }
  function flash() { if (!S.ab.flash || (G.cds.flash || 0) > 0) return; G.cds.flash = 8; let n = 0; for (const c of G.chasers) if (Math.hypot(c.x - P.x, c.z - P.z) < 13) { c.stun = 3; n++; } MX.burst(P.x, P.y + 1.5, P.z, '#ffffa0', 30, 8); MX.beep(1200, 0.3, 'sine', 0.06, 600); MX.toast(n ? '💡 ' + n + ' betäubt!' : '💡 Niemand in der Nähe'); }
  G.jump = jump; G.sprint = sprint; G.flash = flash;
  const B = {}; B.fire = MX.btn('💥', () => (G.boss ? fire() : null), { big: true }); B.jump = MX.btn('⬆️', jump); B.sprint = MX.btn('⚡', sprint); B.flash = MX.btn('💡', flash); B.home = MX.btn('🏠', () => { if (G.where === 'level') toNexus(['↩️ ZURÜCK IM NEXUS', 'Universum abgebrochen.']); });
  function syncBtns() { B.fire.style.display = G.boss ? '' : 'none'; B.sprint.style.display = S.ab.sprint ? '' : 'none'; B.flash.style.display = S.ab.flash ? '' : 'none'; B.home.style.display = G.where === 'level' ? '' : 'none'; }
  MX.onAction = () => { if (G.boss) fire(); };
  const hud = MX.ui('mvHud', 'left:10px;top:8px;font:700 15px system-ui,Arial;line-height:1.5;background:rgba(10,6,24,.55);padding:8px 12px;border-radius:12px;pointer-events:none;max-width:46vw');
  function drawHud() { const ab = [S.ab.double && '🦘', S.ab.sprint && '⚡' + ((G.cds.sprint || 0) > 0 ? Math.ceil(G.cds.sprint) : ''), S.ab.flash && '💡' + ((G.cds.flash || 0) > 0 ? Math.ceil(G.cds.flash) : ''), S.ab.glide && '⛸️', S.ab.highjump && '🚀', S.ab.shield && (G.shield ? '🛡️' : '▫️')].filter(Boolean).join(' ');
    let h = (S.won ? '🏆 Multiversum gerettet' : 'Kapitel ' + Math.min(9, S.ch + 1) + '/9') + '<br>' + '❤'.repeat(Math.max(0, G.hearts)) + '<span style="opacity:.3">' + '❤'.repeat(Math.max(0, maxHearts() - G.hearts)) + '</span>';
    if (G.where === 'level') h += '<br>💎 ' + G.got + '/5' + (G.u.type === 'race' ? ' · ⏱️ ' + Math.ceil(G.timeLeft) + ' s' : ' · ' + Math.floor(G.t) + ' s'); else h += '<br>💎 Universen: ' + S.done.length + '/8';
    hud.innerHTML = h + (ab ? '<br>' + ab : ''); }

  // ---------- Start / Schleife ----------
  buildNexus();
  G.start = () => { document.getElementById('menu').style.display = 'none'; G.state = 'play'; MX.vol = S.vol; MX.audio(); buildHero(); if (window.MXNet) MXNet.show(true); G.hearts = maxHearts();
    toNexus(S.playT ? null : ['🌀 DER NEXUS', 'Der Multiversum-Kern bricht! Splitter sind in 8 Universen gefallen. Geh durch das gelbe Portal.']); };
  let hero = null;
  const BASE = { skin: '#f0c8a0', top: '#6a3ad0', legs: '#1a1a3a', hair: '#4a2a14' }; const look = () => (window.MXA ? MXA.look(BASE, S.skin) : BASE);
  function buildHero() { if (hero) MX.scene.remove(hero.root); hero = MX.human(look()); MX.scene.add(hero.root); const l = MX.label('Maxi', '#c0a0ff', 0.8); l.position.y = 2.7; hero.root.add(l); }
  G.update = (dt) => {
    if (core) { core.rotation.y += dt * 0.3; core.rings.forEach((r, k) => { r.rotation.y += dt * (0.4 + k * 0.3); r.rotation.z += dt * 0.2; }); const cr = S.ch / 8; core.material = MX.mat(S.won ? '#ffd84a' : cr > 0.6 ? '#ff6aa0' : '#c0a0ff', { em: S.won ? '#aa7a00' : '#6a2aff' }); core.position.x = !S.won && S.ch >= 8 ? Math.sin(performance.now() / 40) * 0.08 : 0; }
    portals.forEach((p) => { p.ring.rotation.z += dt * 0.6; }); if (window.MXNet) MXNet.update(dt, G.state === 'play');
    if (G.state !== 'play') { MX.cam.yaw += dt * 0.06; MX.updateCam({ x: 0, y: 2, z: 0 }, dt); return; }
    S.playT += dt; G.inv = Math.max(0, G.inv - dt); for (const k in G.cds) G.cds[k] = Math.max(0, G.cds[k] - dt); G.sprintT = Math.max(0, (G.sprintT || 0) - dt);
    if (MX.hit('Space')) jump(); if (MX.jumpReq && !P.ground) { MX.jumpReq = false; jump(); } if (MX.hit('ShiftLeft') || MX.hit('ShiftRight')) sprint(); if (MX.hit('KeyF')) flash(); if (MX.hit('KeyE') && G.boss) fire();
    if (P.ground) G.dj = false;
    if (window.MXNet && MXNet.near && G.hearts > 0 && G.hearts < maxHearts()) { G.regT = (G.regT || 0) + dt; if (G.regT > 20) { G.regT = 0; G.hearts++; MX.toast('👥 Teamwork: +1 ❤'); MX.sfx.coin(); } } else G.regT = 0;
    MX.movePlayer(dt, { lock: MX.uiOpen, mul: (S.ab.glide ? 1.2 : 1) * (G.sprintT > 0 ? 1.7 : 1) });
    if (G.where === 'nexus') { if (P.y < -15) { P.x = 0; P.z = 10; P.y = 0; P.vy = 0; }
      for (const p of portals) { if (Math.hypot(P.x - p.x, P.z - p.z) < 1.8) { const open = p.i <= S.ch || S.done.includes(p.u.id); if (open && S.ch < 9 || S.done.includes(p.u.id)) { enter(p.u); break; } else if (!G.lockMsg) { G.lockMsg = 2; MX.toast('🔒 Erst das vorherige Universum retten!'); } } }
      G.lockMsg = Math.max(0, (G.lockMsg || 0) - dt);
      if (S.ch >= 8 && !S.won && !G.boss && Math.hypot(P.x, P.z) < 6) startBoss(); if (G.boss) updBoss(dt); }
    else if (G.L) updLevel(dt);
    updShots(dt);
    if (hero) { hero.root.position.set(P.x, P.y, P.z); hero.root.rotation.y = P.yaw; hero.anim(dt, P.sp, !P.ground); hero.root.visible = G.inv > 0 ? Math.floor(performance.now() / 90) % 2 === 0 : true; }
    drawHud(); syncBtns(); MX.updateCam({ x: P.x, y: P.y, z: P.z }, dt); if (G.where === 'level' && G.L && !G.L.void) { const c = MX.camera.position; c.x = MX.clamp(c.x, -27.3, 27.3); c.z = MX.clamp(c.z, -27.3, 27.3); }
    G.saveT = (G.saveT || 0) + dt; if (G.saveT > 10) { G.saveT = 0; save(); } };
  // ---------- Online + Adventskalender ----------
  if (window.MXNet) MXNet.setup({ game: 'multi', bonusText: 'wer im selben Universum nah beieinander ist, bekommt alle 20 s ein Herz zurück',
    self: () => (G.state === 'play' && hero ? { x: P.x, y: P.y, z: P.z, yaw: P.yaw, sp: P.sp, air: !P.ground, pv: hero.punch } : null),
    look, zone: () => (G.where === 'level' && G.u ? 'u-' + G.u.id : 'nexus'), info: () => (S.won ? '🏆' : 'Kap. ' + Math.min(9, S.ch + 1)) + (G.where === 'level' && G.u ? ' · ' + G.u.n : ' · Nexus') });
  if (window.MXA) { const A = MXA.setup({ key: 'multiverse', title: 'MULTIVERSUM-ADVENT', S, save, coinName: 'Sterne', coinIcon: '⭐', coinDesc: 'Je 300 Sterne = 1 Extra-Herz (bis +2).', coins: (d) => 20 + d * 5 + (d === 6 ? 60 : d === 20 ? 120 : 0), getCoins: () => S.stars || 0, addCoins: (n) => { S.stars = (S.stars || 0) + n; }, onSkin: () => { if (hero) buildHero(); }, col: ['#1a0a3a', '#c0a0ff', '#ff6aa0'], deco: ['🎄', '🌀', '⭐'] });
    if (A) { const b = A.button('🎄 Adventskalender'); b.style.cssText = 'background:linear-gradient(135deg,#1a8a4a,#d8202a);color:#fff;position:relative'; const row = document.querySelector('#menu .row'); if (row) row.appendChild(b); if (window.MXNet) MXNet.addEl(A.button('🎄')); } }
  addEventListener('beforeunload', save);
  G.reset = () => { localStorage.removeItem(KEY); location.reload(); };
})();
