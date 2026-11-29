// Lógica de la pelea (la usa la página y las pruebas). El "anfitrión" de la sala corre esto; los demás solo dibujan lo que él manda.
export const MAPA = {
  w: 1800, h: 1100,
  rocas: [[450, 300, 60], [1350, 300, 60], [450, 800, 60], [1350, 800, 60], [900, 550, 85], [900, 180, 45], [900, 920, 45], [640, 550, 38], [1160, 550, 38], [230, 550, 50], [1570, 550, 50]],
  salidas: [[150, 150], [1650, 950], [1650, 150], [150, 950], [900, 60], [900, 1040], [560, 150], [1240, 950]],
  orbes: [[680, 330], [1120, 770], [1120, 330], [680, 770]],
};
const RADIO = 22, VEL = 215, VIDA = 100;
export const DURACION = 150, KOS_GANAR = 10, AWK_DURA = 12;

// t: proyectil | area (cae en el punto) | linea (instantánea) | dash | blink | escudo | invis | gancho | nova (alrededor tuyo) | cadena
export const ELEMENTOS = {
  fuego: {
    nombre: 'Fuego', color: '#ff6a2b', color2: '#ffd166', rango: 250,
    b: { nombre: 'Bola de fuego', t: 'proyectil', cd: .45, dano: 10, vel: 660, dura: .62, r: 10, quema: [1.5, 2] },
    p1: { nombre: 'Explosión', t: 'area', cd: 6.5, dano: 22, alcance: 340, r: 95, espera: .55, quema: [2, 4] },
    p2: { nombre: 'Embestida ígnea', t: 'dash', cd: 7, dano: 15, largo: 270, quema: [2, 4] },
    awk: { nombre: 'Modo Fénix', texto: '+25% daño y un aura que quema a los que se acercan', dano: 1.25, aura: [115, 6] },
    ult: { nombre: 'METEORO', t: 'area', dano: 58, alcance: 460, r: 175, espera: .9, quema: [3, 6] },
  },
  rayo: {
    nombre: 'Rayo', color: '#ffe14a', color2: '#fff8c4', rango: 320,
    b: { nombre: 'Chispa', t: 'proyectil', cd: .33, dano: 8, vel: 980, dura: .5, r: 8 },
    p1: { nombre: 'Relámpago', t: 'linea', cd: 5.5, dano: 25, largo: 500, ancho: 28, aturde: .35 },
    p2: { nombre: 'Destello', t: 'blink', cd: 6, largo: 240 },
    awk: { nombre: 'Modo Tormenta', texto: 'Corres 35% más rápido y disparas el doble', vel: 1.35, cdB: .55 },
    ult: { nombre: 'JUICIO DEL TRUENO', t: 'cadena', dano: 34, alcance: 540, max: 4, aturde: .7 },
  },
  hielo: {
    nombre: 'Hielo', color: '#7fd8ff', color2: '#e6f9ff', rango: 290,
    b: { nombre: 'Fragmento', t: 'proyectil', cd: .48, dano: 11, vel: 720, dura: .6, r: 9, lento: [.7, .2] },
    p1: { nombre: 'Prisión helada', t: 'area', cd: 8, dano: 16, alcance: 330, r: 82, espera: .5, congela: .75 },
    p2: { nombre: 'Escudo de hielo', t: 'escudo', cd: 8, escudo: 40, dura: 3.5 },
    awk: { nombre: 'Era Glacial', texto: 'Recibes 30% menos daño y tus fragmentos atraviesan', defensa: .7, perfora: true },
    ult: { nombre: 'CERO ABSOLUTO', t: 'nova', dano: 30, r: 270, espera: .25, congela: 1.8 },
  },
  sombra: {
    nombre: 'Sombra', color: '#a66bff', color2: '#e0c8ff', rango: 210, vel: 1.07,
    b: { nombre: 'Cuchilla', t: 'proyectil', cd: .45, dano: 13, vel: 820, dura: .5, r: 11, roba: .25 },
    p1: { nombre: 'Garra sombría', t: 'gancho', cd: 6, dano: 14, vel: 860, dura: .48, r: 14 },
    p2: { nombre: 'Desvanecer', t: 'invis', cd: 10, dura: 2.6, vel: 1.25 },
    awk: { nombre: 'Rey de las Sombras', texto: 'Todo tu daño te cura (35%)', roba: .35 },
    ult: { nombre: 'ECLIPSE', t: 'nova', dano: 42, r: 225, espera: .35, roba: .5 },
  },
};
export const MEJORAS = {
  v: { nombre: 'Vida', texto: '+6% vida', max: 5 },
  d: { nombre: 'Daño', texto: '+5% daño', max: 5 },
  r: { nombre: 'Recarga', texto: '−5% tiempo de poderes', max: 5 },
  a: { nombre: 'Despertar', texto: '+10% carga del awakening', max: 5 },
};
export const costoMejora = n => 40 * (n + 1);

const dist = (a, b, c, d) => Math.hypot(a - c, b - d);
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
export function nuevoMundo(sala) {
  return { sala, t: 0, fase: 'lobby', fin: 0, cuenta: 0, sig: 1, jug: {}, proy: [], areas: [], orbes: MAPA.orbes.map(([x, y]) => ({ x, y, listo: 0 })), ev: [], ganador: null, ronda: 0 };
}
const maxVida = p => Math.round(VIDA * (1 + .06 * (p.mej?.v || 0)));
export function agregarJugador(w, id, datos) {
  const ya = w.jug[id];
  const p = ya || { id, kos: 0, muertes: 0, dano: 0, awkVeces: 0 };
  Object.assign(p, { nombre: String(datos.nombre || 'Jugador').slice(0, 16), elem: ELEMENTOS[datos.elem] ? datos.elem : 'fuego', mej: datos.mej || {}, bot: !!datos.bot, nivelBot: datos.nivelBot || 1 });
  if (!ya) { p.max = maxVida(p); renacer(w, p); p.muerto = 0; }
  else p.max = maxVida(p);
  w.jug[id] = p; return p;
}
export const quitarJugador = (w, id) => { delete w.jug[id]; };
function renacer(w, p) {
  const otros = Object.values(w.jug).filter(o => o !== p && !o.muerto);
  let mejor = MAPA.salidas[0], md = -1;
  for (const s of MAPA.salidas) { const d = otros.length ? Math.min(...otros.map(o => dist(s[0], s[1], o.x, o.y))) : Math.random() * 1000; if (d > md) { md = d; mejor = s; } }
  Object.assign(p, { x: mejor[0], y: mejor[1], dir: Math.atan2(550 - mejor[1], 900 - mejor[0]), vida: p.max, cd: { b: 0, p1: 0, p2: 0 }, awk: p.awk || 0, awkT: 0, ult: false,
    ef: { lento: 0, lentoF: 0, cong: 0, aturde: 0, invis: 0, escudo: 0, escudoT: 0, quema: 0, quemaD: 0, quemaDe: null, inv: 1.5, dash: 0, dashX: 0, dashY: 0, golpeados: [] } });
}
export function empezar(w) {
  w.fase = 'cuenta'; w.cuenta = 3; w.fin = DURACION; w.proy = []; w.areas = []; w.ganador = null; w.ronda++;
  for (const o of w.orbes) o.listo = 0;
  for (const p of Object.values(w.jug)) { Object.assign(p, { kos: 0, muertes: 0, dano: 0, awk: 0, awkVeces: 0, muerto: 0 }); p.max = maxVida(p); renacer(w, p); }
}

// ---------- daño ----------
function danar(w, de, a, base, opc = {}) {
  if (!a || a.muerto || a.ef.inv > 0) return 0;
  const E = ELEMENTOS[de?.elem], awk = de && de.awkT > 0;
  let d = base * (1 + .05 * (de?.mej?.d || 0)) * (awk && E.awk.dano ? E.awk.dano : 1);
  if (a.awkT > 0 && ELEMENTOS[a.elem].awk.defensa) d *= ELEMENTOS[a.elem].awk.defensa;
  d = Math.round(d);
  if (a.ef.escudo > 0) { const q = Math.min(a.ef.escudo, d); a.ef.escudo -= q; d -= q; w.ev.push({ t: 'escudo', id: a.id }); }
  a.vida -= d;
  if (de && de !== a) {
    de.dano += d;
    const roba = (opc.roba || 0) + (awk ? E.awk.roba || 0 : 0);
    if (roba) de.vida = Math.min(de.max, de.vida + d * roba);
    if (de.awkT <= 0) de.awk = Math.min(100, de.awk + d * .21 * (1 + .1 * (de.mej?.a || 0)));
    a.ultimo = de.id;
  }
  if (a.awkT <= 0) a.awk = Math.min(100, a.awk + d * .1 * (1 + .1 * (a.mej?.a || 0)));
  if (opc.quema) { a.ef.quema = opc.quema[0]; a.ef.quemaD = opc.quema[1]; a.ef.quemaDe = de?.id; }
  if (opc.lento) { a.ef.lento = opc.lento[0]; a.ef.lentoF = opc.lento[1]; }
  if (opc.congela) a.ef.cong = Math.max(a.ef.cong, opc.congela);
  if (opc.aturde) a.ef.aturde = Math.max(a.ef.aturde, opc.aturde);
  if (a.ef.invis > 0) a.ef.invis = 0;
  if (!opc.silencio) w.ev.push({ t: 'dmg', id: a.id, v: d, de: de?.id, e: de?.elem });
  if (a.vida <= 0) morir(w, a, de || w.jug[a.ultimo]);
  return d;
}
function morir(w, a, de) {
  a.vida = 0; a.muerto = 3; a.muertes++; a.awkT = 0; a.ef.invis = 0;
  if (de && de !== a) { de.kos++; if (de.awkT <= 0) de.awk = Math.min(100, de.awk + 10); }
  w.ev.push({ t: 'ko', a: a.id, de: de?.id });
  if (w.fase === 'pelea' && de && de.kos >= KOS_GANAR) terminar(w);
}
function terminar(w) {
  w.fase = 'fin'; w.cuenta = 9;
  const tabla = Object.values(w.jug).sort((a, b) => b.kos - a.kos || a.muertes - b.muertes || b.dano - a.dano);
  w.ganador = tabla[0]?.id || null;
  w.ev.push({ t: 'fin', ganador: w.ganador });
}

// ---------- poderes ----------
const enemigos = (w, p) => Object.values(w.jug).filter(o => o.id !== p.id && !o.muerto);
function apuntar(w, p, acc, alcance) {   // tocar sin arrastrar = apunta solo al enemigo más cercano
  let ax = acc.ax, ay = acc.ay, m = Math.hypot(ax, ay);
  if (acc.auto || m < .15) {
    const vis = enemigos(w, p).filter(o => o.ef.invis <= 0).sort((a, b) => dist(p.x, p.y, a.x, a.y) - dist(p.x, p.y, b.x, b.y))[0];
    if (vis && dist(p.x, p.y, vis.x, vis.y) < (alcance || 600) + 250) { const d = dist(p.x, p.y, vis.x, vis.y); return { dx: (vis.x - p.x) / d, dy: (vis.y - p.y) / d, d }; }
    return { dx: Math.cos(p.dir), dy: Math.sin(p.dir), d: (alcance || 300) * .7 };
  }
  return { dx: ax / m, dy: ay / m, d: lim(m, 0, 1) * (alcance || 300) };
}
function usar(w, p, acc) {
  if (p.muerto || p.ef.cong > 0 || p.ef.aturde > 0 || w.fase !== 'pelea') return;
  const E = ELEMENTOS[p.elem], k = acc.k;
  if (k === 'awk') {
    if (p.awkT > 0 && !p.ult) return lanzar(w, p, E.ult, acc, 'ult');
    if (p.awkT <= 0 && p.awk >= 100) { p.awkT = AWK_DURA; p.awk = 0; p.ult = false; p.awkVeces++; p.vida = Math.min(p.max, p.vida + 30); w.ev.push({ t: 'awk', id: p.id }); }
    return;
  }
  if (!['b', 'p1', 'p2'].includes(k) || p.cd[k] > 0) return;
  let cd = E[k].cd * (1 - .05 * (p.mej?.r || 0));
  if (k === 'b' && p.awkT > 0 && E.awk.cdB) cd *= E.awk.cdB;
  p.cd[k] = cd;
  lanzar(w, p, E[k], acc, k);
}
function lanzar(w, p, s, acc, k) {
  if (k === 'ult') p.ult = true;
  const a = apuntar(w, p, acc, s.alcance || (s.vel ? s.vel * s.dura : s.largo));
  p.dir = Math.atan2(a.dy, a.dx);
  if (s.t !== 'invis' && p.ef.invis > 0 && k !== 'p2') p.ef.invis = 0;
  const base = { de: p.id, e: p.elem, k };
  if (s.t === 'proyectil' || s.t === 'gancho') {
    const perf = s.t === 'proyectil' && p.awkT > 0 && ELEMENTOS[p.elem].awk.perfora;
    w.proy.push({ id: w.sig++, ...base, x: p.x + a.dx * 26, y: p.y + a.dy * 26, vx: a.dx * s.vel, vy: a.dy * s.vel, r: s.r, dura: s.dura, gancho: s.t === 'gancho', perf, golpeados: [] });
  } else if (s.t === 'area') {
    w.areas.push({ id: w.sig++, ...base, x: lim(p.x + a.dx * Math.min(a.d, s.alcance), 20, MAPA.w - 20), y: lim(p.y + a.dy * Math.min(a.d, s.alcance), 20, MAPA.h - 20), r: s.r, espera: s.espera, total: s.espera });
  } else if (s.t === 'nova') {
    w.areas.push({ id: w.sig++, ...base, sigue: true, x: p.x, y: p.y, r: s.r, espera: s.espera, total: s.espera });
  } else if (s.t === 'linea') {
    const x2 = p.x + a.dx * s.largo, y2 = p.y + a.dy * s.largo;
    for (const o of enemigos(w, p)) {
      const t = lim(((o.x - p.x) * a.dx + (o.y - p.y) * a.dy) / s.largo, 0, 1), cx = p.x + a.dx * s.largo * t, cy = p.y + a.dy * s.largo * t;
      if (dist(cx, cy, o.x, o.y) < s.ancho + RADIO) danar(w, p, o, s.dano, { aturde: s.aturde });
    }
    w.ev.push({ t: 'linea', x1: p.x, y1: p.y, x2, y2, e: p.elem });
  } else if (s.t === 'cadena') {
    const objs = enemigos(w, p).filter(o => dist(p.x, p.y, o.x, o.y) < s.alcance).sort((x, y) => dist(p.x, p.y, x.x, x.y) - dist(p.x, p.y, y.x, y.y)).slice(0, s.max);
    let ox = p.x, oy = p.y;
    for (const o of objs) { w.ev.push({ t: 'linea', x1: ox, y1: oy, x2: o.x, y2: o.y, e: p.elem, gordo: 1 }); danar(w, p, o, s.dano, { aturde: s.aturde }); ox = o.x; oy = o.y; }
    w.ev.push({ t: 'grito', id: p.id, n: s.nombre });
  } else if (s.t === 'dash') {
    p.ef.dash = .18; p.ef.dashX = a.dx * s.largo / .18; p.ef.dashY = a.dy * s.largo / .18; p.ef.golpeados = []; p.ef.inv = Math.max(p.ef.inv, .18);
  } else if (s.t === 'blink') {
    const x1 = p.x, y1 = p.y; let d = s.largo;
    p.x = lim(p.x + a.dx * d, RADIO, MAPA.w - RADIO); p.y = lim(p.y + a.dy * d, RADIO, MAPA.h - RADIO); empujarRocas(p);
    p.ef.inv = Math.max(p.ef.inv, .3); w.ev.push({ t: 'blink', x1, y1, x2: p.x, y2: p.y, e: p.elem });
  } else if (s.t === 'escudo') {
    p.ef.escudo = s.escudo; p.ef.escudoT = s.dura; w.ev.push({ t: 'escudoOn', id: p.id });
  } else if (s.t === 'invis') {
    p.ef.invis = s.dura; w.ev.push({ t: 'humo', x: p.x, y: p.y, e: p.elem });
  }
  if (k === 'ult' && s.t !== 'cadena') w.ev.push({ t: 'grito', id: p.id, n: s.nombre });
}
function empujarRocas(p) {
  for (const [x, y, r] of MAPA.rocas) { const d = dist(p.x, p.y, x, y), m = r + RADIO; if (d < m && d > 0) { p.x = x + (p.x - x) / d * m; p.y = y + (p.y - y) / d * m; } }
  p.x = lim(p.x, RADIO, MAPA.w - RADIO); p.y = lim(p.y, RADIO, MAPA.h - RADIO);
}
// la misma cuenta la usa el teléfono para que tu muñeco se mueva sin esperar al anfitrión
export function velocidad(p) {
  const E = ELEMENTOS[p.elem];
  let v = VEL * (E.vel || 1) * (p.awkT > 0 && E.awk.vel ? E.awk.vel : 1) * (p.ef.invis > 0 ? ELEMENTOS.sombra.p2.vel : 1);
  if (p.ef.lento > 0) v *= 1 - p.ef.lentoF;
  if (p.ef.cong > 0 || p.ef.aturde > 0) v = 0;
  return v;
}
export function mover(p, mx, my, dt) {
  const m = Math.hypot(mx, my); if (m < .1) return;
  const f = Math.min(1, m) / m, v = velocidad(p);
  p.x += mx * f * v * dt; p.y += my * f * v * dt; empujarRocas(p);
}

// ---------- un paso del mundo ----------
// entradas: { id: { mx, my, acc: [ {k, ax, ay, auto} ] } }
export function paso(w, dt, entradas = {}) {
  w.t += dt;
  if (w.fase === 'cuenta') { w.cuenta -= dt; if (w.cuenta <= 0) { w.fase = 'pelea'; w.ev.push({ t: 'ya' }); } }
  if (w.fase === 'fin') { w.cuenta -= dt; if (w.cuenta <= 0) { w.fase = 'lobby'; } }
  if (w.fase === 'pelea') { w.fin -= dt; if (w.fin <= 0) { w.fin = 0; terminar(w); } }
  const jugs = Object.values(w.jug);
  for (const p of jugs) {
    const ent = entradas[p.id] || {};
    if (p.muerto) { if (w.fase === 'pelea' || w.fase === 'cuenta') { p.muerto -= dt; if (p.muerto <= 0) { p.muerto = 0; renacer(w, p); w.ev.push({ t: 'vuelve', id: p.id }); } } continue; }
    const ef = p.ef;
    for (const k of ['lento', 'cong', 'aturde', 'invis', 'inv', 'escudoT']) ef[k] = Math.max(0, ef[k] - dt);
    if (ef.escudoT <= 0) ef.escudo = 0;
    for (const k of ['b', 'p1', 'p2']) p.cd[k] = Math.max(0, p.cd[k] - dt);
    if (p.awkT > 0) { p.awkT = Math.max(0, p.awkT - dt); if (p.awkT === 0) w.ev.push({ t: 'awkFin', id: p.id }); }
    if (w.fase === 'lobby' || w.fase === 'fin') p.vida = p.max;
    // movimiento
    if (ef.dash > 0) {
      ef.dash -= dt; p.x += ef.dashX * dt; p.y += ef.dashY * dt; empujarRocas(p);
      const s = ELEMENTOS[p.elem].p2;
      for (const o of enemigos(w, p)) if (!ef.golpeados.includes(o.id) && dist(p.x, p.y, o.x, o.y) < RADIO * 2 + 8) { ef.golpeados.push(o.id); danar(w, p, o, s.dano, { quema: s.quema }); }
    } else {
      const mx = lim(+ent.mx || 0, -1, 1), my = lim(+ent.my || 0, -1, 1);
      mover(p, mx, my, dt);
      if (Math.hypot(mx, my) > .2 && !(ent.acc || []).length) p.dir = Math.atan2(my, mx);
    }
    for (const a of (ent.acc || []).slice(0, 4)) usar(w, p, a);
    // quemadura y aura de fénix
    if (ef.quema > 0) { ef.quema -= dt; p._q = (p._q || 0) + ef.quemaD * dt; if (p._q >= 1) { const d = Math.floor(p._q); p._q -= d; danar(w, w.jug[ef.quemaDe], p, d, { silencio: true }); } }
    if (p.awkT > 0 && ELEMENTOS[p.elem].awk.aura) {
      const [r, dps] = ELEMENTOS[p.elem].awk.aura;
      for (const o of enemigos(w, p)) if (dist(p.x, p.y, o.x, o.y) < r) { o._a = (o._a || 0) + dps * dt; if (o._a >= 1) { const d = Math.floor(o._a); o._a -= d; danar(w, p, o, d, { silencio: true }); } }
    }
    // orbes de vida
    for (const o of w.orbes) if (o.listo <= 0 && p.vida < p.max && dist(p.x, p.y, o.x, o.y) < RADIO + 16) { p.vida = Math.min(p.max, p.vida + 35); o.listo = 14; w.ev.push({ t: 'cura', id: p.id }); }
  }
  for (const o of w.orbes) o.listo = Math.max(0, o.listo - dt);
  // proyectiles
  for (const b of w.proy) {
    b.dura -= dt; b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.x < 0 || b.y < 0 || b.x > MAPA.w || b.y > MAPA.h) b.dura = 0;
    for (const [x, y, r] of MAPA.rocas) if (dist(b.x, b.y, x, y) < r + b.r) { b.dura = 0; w.ev.push({ t: 'choque', x: b.x, y: b.y, e: b.e }); }
    if (b.dura <= 0) continue;
    const de = w.jug[b.de];
    for (const o of Object.values(w.jug)) {
      if (o.id === b.de || o.muerto || b.golpeados.includes(o.id) || dist(b.x, b.y, o.x, o.y) > b.r + RADIO) continue;
      const s = ELEMENTOS[b.e][b.gancho ? 'p1' : b.k === 'b' ? 'b' : b.k] || ELEMENTOS[b.e].b;
      danar(w, de, o, s.dano, { quema: s.quema, lento: s.lento, roba: s.roba });
      if (b.gancho && de && !de.muerto) { const d = dist(o.x, o.y, de.x, de.y) || 1; o.x = de.x + (o.x - de.x) / d * 60; o.y = de.y + (o.y - de.y) / d * 60; empujarRocas(o); o.ef.aturde = Math.max(o.ef.aturde, .3); w.ev.push({ t: 'jalon', id: o.id, de: de.id }); }
      w.ev.push({ t: 'golpe', x: b.x, y: b.y, e: b.e });
      b.golpeados.push(o.id); if (!b.perf) { b.dura = 0; break; }
    }
  }
  w.proy = w.proy.filter(b => b.dura > 0);
  // áreas (avisan antes de caer)
  for (const a of w.areas) {
    const de = w.jug[a.de];
    if (a.sigue && de && !de.muerto) { a.x = de.x; a.y = de.y; }
    a.espera -= dt;
    if (a.espera <= 0) {
      const s = a.k === 'ult' ? ELEMENTOS[a.e].ult : ELEMENTOS[a.e][a.k];
      for (const o of Object.values(w.jug)) if (o.id !== a.de && !o.muerto && dist(a.x, a.y, o.x, o.y) < a.r + RADIO * .6) danar(w, de, o, s.dano, { quema: s.quema, congela: s.congela, roba: s.roba });
      w.ev.push({ t: 'boom', x: a.x, y: a.y, r: a.r, e: a.e, ult: a.k === 'ult' ? 1 : 0 });
    }
  }
  w.areas = w.areas.filter(a => a.espera > 0);
}

// ---------- bots ----------
const memoria = {};
export function pensarBot(w, p) {
  if (p.muerto || w.fase !== 'pelea' && w.fase !== 'cuenta') return { mx: 0, my: 0, acc: [] };
  const E = ELEMENTOS[p.elem], m = memoria[p.id] ||= { lado: Math.random() < .5 ? 1 : -1, cambio: 0, error: [0, .25, .14, .07][p.nivelBot || 1] };
  m.cambio -= 1 / 30; if (m.cambio <= 0) { m.lado *= -1; m.cambio = 1 + Math.random() * 2; }
  const ene = enemigos(w, p).filter(o => o.ef.invis <= 0 || dist(p.x, p.y, o.x, o.y) < 90);
  const obj = ene.sort((a, b) => dist(p.x, p.y, a.x, a.y) - dist(p.x, p.y, b.x, b.y))[0];
  let mx = 0, my = 0; const acc = [];
  if (p.vida < p.max * .45) {   // poca vida: buscar un orbe
    const orbe = w.orbes.filter(o => o.listo <= 0).sort((a, b) => dist(p.x, p.y, a.x, a.y) - dist(p.x, p.y, b.x, b.y))[0];
    if (orbe && dist(p.x, p.y, orbe.x, orbe.y) < 700) { const d = dist(p.x, p.y, orbe.x, orbe.y); mx = (orbe.x - p.x) / d; my = (orbe.y - p.y) / d; }
  }
  if (obj) {
    const d = dist(p.x, p.y, obj.x, obj.y), dx = (obj.x - p.x) / d, dy = (obj.y - p.y) / d;
    if (!mx && !my) {
      const quiero = E.rango, f = d > quiero + 40 ? 1 : d < quiero - 60 ? -1 : 0;
      mx = dx * f - dy * m.lado * .8; my = dy * f + dx * m.lado * .8;
    }
    // esquivar balas que vienen
    for (const b of w.proy) if (b.de !== p.id) { const bd = dist(b.x, b.y, p.x, p.y); if (bd < 220 && ((p.x - b.x) * b.vx + (p.y - b.y) * b.vy) > 0) { const n = Math.hypot(b.vx, b.vy); mx += -b.vy / n * m.lado * 1.2; my += b.vx / n * m.lado * 1.2; } }
    const err = m.error * (Math.random() * 2 - 1), ang = Math.atan2(dy, dx) + err;
    // apuntar un poquito adelante si el enemigo se mueve
    const tiro = { ax: Math.cos(ang), ay: Math.sin(ang) };
    if (d < (E.b.vel * E.b.dura) + 30 && p.cd.b <= 0 && Math.random() < .5) acc.push({ k: 'b', ...tiro });
    const alc1 = E.p1.alcance || E.p1.largo || E.p1.vel * E.p1.dura;
    if (p.cd.p1 <= 0 && d < alc1 + 20 && Math.random() < .08) acc.push({ k: 'p1', ax: tiro.ax * Math.min(1, d / alc1), ay: tiro.ay * Math.min(1, d / alc1) });
    if (p.cd.p2 <= 0 && Math.random() < .05) {
      const t = E.p2.t;
      if (t === 'escudo' && d < 350) acc.push({ k: 'p2', ax: 0, ay: 0 });
      else if (t === 'dash' && d < 300) acc.push({ k: 'p2', ...tiro });
      else if (t === 'blink' && (p.vida < p.max * .5 || d > 420)) acc.push({ k: 'p2', ax: p.vida < p.max * .5 ? -tiro.ax : tiro.ax, ay: p.vida < p.max * .5 ? -tiro.ay : tiro.ay });
      else if (t === 'invis' && d < 400) acc.push({ k: 'p2', ax: 0, ay: 0 });
    }
    if (p.awk >= 100 && p.awkT <= 0 && d < 500) acc.push({ k: 'awk', ax: 0, ay: 0 });
    const ul = E.ult, alcU = ul.alcance || ul.r;
    if (p.awkT > 0 && !p.ult && d < alcU * .85 && Math.random() < .1) acc.push({ k: 'awk', ax: dx * Math.min(1, d / (ul.alcance || 1)), ay: dy * Math.min(1, d / (ul.alcance || 1)) });
  } else { mx = (900 - p.x) / 900; my = (550 - p.y) / 550; }
  return { mx, my, acc };
}

// ---------- lo que se manda por internet ----------
const r1 = v => Math.round(v * 10) / 10;
const EF0 = { lento: 0, lentoF: 0, cong: 0, aturde: 0, invis: 0, escudo: 0, escudoT: 0, quema: 0, quemaD: 0, quemaDe: null, inv: 0, dash: 0, dashX: 0, dashY: 0, golpeados: [] };
// solo lo necesario y redondeado: así cada foto pesa poquito y llega más rápido
export function foto(w) {
  return {
    sala: w.sala, t: r1(w.t), fase: w.fase, fin: r1(w.fin), cuenta: r1(w.cuenta), sig: w.sig, ganador: w.ganador, ronda: w.ronda,
    jug: Object.fromEntries(Object.values(w.jug).map(p => {
      const ef = {};
      for (const [k, v] of Object.entries(p.ef)) if (v && k !== 'golpeados' && (p.ef.dash > 0 || (k !== 'dashX' && k !== 'dashY' && k !== 'dash'))) ef[k] = typeof v === 'number' ? r1(v) : v;
      const q = { id: p.id, nombre: p.nombre, elem: p.elem, x: r1(p.x), y: r1(p.y), dir: Math.round(p.dir * 100) / 100, vida: Math.round(p.vida), max: p.max, awk: Math.round(p.awk), awkT: r1(p.awkT),
        kos: p.kos, muertes: p.muertes, dano: Math.round(p.dano), awkVeces: p.awkVeces, cd: { b: r1(p.cd.b), p1: r1(p.cd.p1), p2: r1(p.cd.p2) }, ef, muerto: r1(p.muerto) };
      if (p.ult) q.ult = true; if (p.bot) { q.bot = true; q.nivelBot = p.nivelBot; } if (p.mej && Object.values(p.mej).some(Boolean)) q.mej = p.mej;
      return [p.id, q];
    })),
    proy: w.proy.map(b => ({ id: b.id, de: b.de, e: b.e, k: b.k, x: r1(b.x), y: r1(b.y), vx: Math.round(b.vx), vy: Math.round(b.vy), r: b.r, dura: r1(b.dura), gancho: b.gancho || undefined, perf: b.perf || undefined, golpeados: b.golpeados.length ? b.golpeados : undefined })),
    areas: w.areas.map(a => ({ ...a, x: r1(a.x), y: r1(a.y), espera: r1(a.espera) })), orbes: w.orbes.map(o => ({ x: o.x, y: o.y, listo: r1(o.listo) })),
  };
}
// el que queda de anfitrión arma el mundo completo desde la última foto
export function desdeFoto(f) {
  const w = { ...structuredClone(f), ev: [] };
  for (const p of Object.values(w.jug)) { p.ef = { ...EF0, ...p.ef, golpeados: [] }; p.mej ||= {}; p.ult = !!p.ult; p.bot = !!p.bot; }
  for (const b of w.proy) b.golpeados ||= [];
  return w;
}
