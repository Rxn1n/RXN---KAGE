'use strict';
/* =========================================================
   FIGURAS ANIMADAS DE LOS EJERCICIOS
   Un muñeco dibujado con SVG (de perfil o de frente). Cada
   ejercicio se define con 2 o más posturas clave y se anima en
   bucle. Brazos y piernas se calculan con cinemática inversa:
   basta con decir dónde van manos, pies, cadera y tronco.
   Brillo naranja = músculos que trabajan.
   ========================================================= */
const Fig = (() => {
  const L = { tor: 27, cue: 3, cab: 6, bra: 14.5, ant: 14, mus: 20, pie: 19.5 };
  const G = 100, BY = 8, W = 160, H = 104;
  const R = d => d * Math.PI / 180, D = r => r * 180 / Math.PI;
  const pt = (p, l, a) => [p[0] + l * Math.cos(R(a)), p[1] - l * Math.sin(R(a))];
  const ang = (a, b) => D(Math.atan2(-(b[1] - a[1]), b[0] - a[0]));
  const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);

  function ik(s, t, l1, l2, lado) {
    const d = dist(s, t), base = ang(s, t);
    const dd = Math.min(Math.max(d, Math.abs(l1 - l2) + 0.5), l1 + l2 - 0.01);
    const c = (l1 * l1 + dd * dd - l2 * l2) / (2 * l1 * dd);
    const j = pt(s, l1, base + lado * D(Math.acos(Math.min(1, Math.max(-1, c)))));
    return [j, d > l1 + l2 - 0.01 ? pt(j, l2, ang(j, t)) : t];
  }

  /* ---------- dibujo v3: shinobi con volumen ----------
     El esqueleto (cinemática inversa) es el mismo; encima se dibuja
     un cuerpo con volumen: miembros con músculo, torso en V, máscara,
     bandana con placa 影, vendas en manos y espinillas, cinturón y
     sombra en el suelo. Los músculos que trabajan brillan (chakra). */
  const f1 = n => n.toFixed(1);
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], mul = (a, k) => [a[0] * k, a[1] * k];
  const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  const nor = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; }, perp = v => [-v[1], v[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1];
  const P2 = p => f1(p[0]) + ' ' + f1(p[1]);
  const LUZ = nor([-0.45, -1]);
  const angS = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
  function suave(pts) {
    const n = pts.length; let d = 'M' + P2(pts[0]);
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      d += 'C' + P2([p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]) + ' ' + P2([p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]) + ' ' + P2(p2);
    }
    return d + 'Z';
  }
  // miembro con forma de músculo: radio en el origen, en el vientre (por lado) y en el extremo
  function forma(a, b, ra, rm1, rm2, rb, k = 0.42) {
    const d = nor(sub(b, a)), n = perp(d), m = lerp(a, b, k);
    return suave([add(a, mul(n, ra)), add(m, mul(n, rm1)), add(b, mul(n, rb)), add(b, mul(d, rb * 0.8)), sub(b, mul(n, rb)), sub(m, mul(n, rm2)), sub(a, mul(n, ra)), sub(a, mul(d, ra * 0.8))]);
  }
  function brillo(a, b, ra, rm, rb, k = 0.42) {
    const d = nor(sub(b, a)); let n = perp(d); if (dot(n, LUZ) < 0) n = mul(n, -1);
    const s = add(lerp(a, b, 0.1), mul(n, ra * 0.5)), e = add(lerp(a, b, 0.88), mul(n, rb * 0.45)), m = add(lerp(a, b, k), mul(n, rm * 0.6));
    const c = sub(mul(m, 2), mul(add(s, e), 0.5));
    return `<path d="M${P2(s)}Q${P2(c)} ${P2(e)}" class="lz" stroke-width="${f1(Math.max(0.6, Math.min(ra, rb) * 0.55))}"/>`;
  }
  const parte = (cls, a, b, ra, rm1, rm2, rb, k) => `<path d="${forma(a, b, ra, rm1, rm2, rb, k)}" class="${cls}"/>` + brillo(a, b, ra, Math.max(rm1, rm2), rb, k);
  // brillo de músculo (halo + núcleo)
  function mz(c, rx, ry, deg, op) {
    if (op <= 0.02) return '';
    const t = `transform="rotate(${f1(deg)} ${P2(c)})"`, cx = `cx="${f1(c[0])}" cy="${f1(c[1])}"`;
    return `<ellipse ${cx} rx="${f1(rx * 1.45)}" ry="${f1(ry * 1.6)}" ${t} class="mz" opacity="${(op * 0.28).toFixed(2)}"/><ellipse ${cx} rx="${f1(rx)}" ry="${f1(ry)}" ${t} class="mz" opacity="${op.toFixed(2)}"/>`;
  }

  /* ---------- utilería ---------- */
  function props(p = {}, P = {}, clave) {
    let s = '';
    if (p.suelo !== false) s += `<line x1="-60" y1="${G + 2}" x2="220" y2="${G + 2}" class="sl"/>`;
    if (p.esterilla) s += `<rect x="14" y="${G - 0.6}" width="132" height="2.8" rx="1.4" class="mat"/>`;
    if (p.barra) s += `<rect x="40" y="-2" width="84" height="4" rx="1" class="mrc"/><line x1="82" y1="1" x2="82" y2="${BY}" class="brk"/><circle cx="82" cy="${BY}" r="2.4" class="brc"/><circle cx="81.3" cy="${BY - 0.8}" r="0.8" class="brl"/>`;
    if (p.barraF) s += `<rect x="36" y="-2" width="5" height="${BY + 9}" rx="1" class="mrc"/><rect x="119" y="-2" width="5" height="${BY + 9}" rx="1" class="mrc"/><line x1="38" y1="${BY}" x2="122" y2="${BY}" class="br"/><line x1="40" y1="${BY - 0.9}" x2="120" y2="${BY - 0.9}" class="brl2"/>`;
    if (p.pared != null) s += `<rect x="${p.pared}" y="4" width="5" height="${G - 2}" class="wall"/>`;
    if (p.saco) {
      const dx = Math.min(1, P.fo || 0) * (P.g ? 2.4 : 0);
      s += (Biomecanica.rectos(clave)?'<g transform="translate(-16 0)">':'') + `<line x1="123" y1="-2" x2="${f1(123 + dx * 0.4)}" y2="8" class="chn"/><rect x="${f1(113 + dx)}" y="8" width="20" height="61" rx="9" class="bag"/>`
        + `<rect x="${f1(113 + dx)}" y="17" width="20" height="3" class="bagT"/><rect x="${f1(113 + dx)}" y="57" width="20" height="3" class="bagT"/><line x1="${f1(116.5 + dx)}" y1="14" x2="${f1(116.5 + dx)}" y2="63" class="lz" stroke-width="1.6"/>`+(Biomecanica.rectos(clave)?"</g>":"");
    }
    if (p.caja) s += `<rect x="28" y="80" width="22" height="22" rx="2.5" class="box"/>`;
    if (p.giro) s += `<path d="M44 62 q16 -14 32 0" class="fxs"/><path d="M73 57 l4 5 l-6 1" class="fxs"/>`;
    return s;
  }

  /* ---------- geometría del cuerpo ---------- */
  function geo(P, S) {
    P=Biomecanica.apoyos(S._accion,P);
    const fr = S.v === 'frente', sy = P.sy || 0;
    const hip = P.c, sh = pt(hip, L.tor, P.t), ha = P.t + (P.h || 0), hd = pt(sh, L.cue + L.cab * 0.8, ha);
    const shN = fr ? [sh[0] + 7.5, sh[1] + 1.5 + sy] : sh, shF = fr ? [sh[0] - 7.5, sh[1] + 1.5 + sy] : sh;
    const hpN = fr ? [hip[0] + 4.5, hip[1]] : hip, hpF = fr ? [hip[0] - 4.5, hip[1]] : hip;
    const e = P.e || [-1, -1], k = P.k || [1, 1];
    const [elN, haN] = ik(shN, P.mn, L.bra, L.ant, e[0]), [elF, haF] = ik(shF, P.mf, L.bra, L.ant, e[1]);
    const [knN, anN] = ik(hpN, P.pn, L.mus, L.pie, k[0]), [knF, anF] = ik(hpF, P.pf, L.mus, L.pie, k[1]);
    const toe = (kn, an, lado) => fr ? pt(an, 3.6, lado ? -20 : -160) : pt(an, 6, ang(kn, an) + 90);
    const u = [Math.cos(R(P.t)), -Math.sin(R(P.t))], dirF = P.ba ? -1 : 1;
    const f = fr ? [-u[1], u[0]] : mul([-u[1], u[0]], dirF);
    return { fr, hip, sh, ha, hd, shN, shF, hpN, hpF, elN, haN, elF, haF, knN, anN, knF, anF, toeN: Biomecanica.punta(S._accion,'N',anN)||toe(knN, anN, 1), toeF: Biomecanica.punta(S._accion,'F',anF)||toe(knF, anF, 0), u, f, dirF };
  }

  /* ---------- músculos ---------- */
  function musOp(S, t) {
    const m = S._mz || {}, puls = 0.78 + 0.22 * Math.sin(t / 260);
    return id => (m[id] === 1 ? 0.8 * puls : m[id] === 2 ? 0.34 : 0);
  }

  function dibujar(P, S, t = 0) {
    const g = geo(P, S), { fr, hip, sh, hd, u, f } = g, op = musOp(S, t);
    const T = (a, b) => add(add(hip, mul(u, a)), mul(f, b));
    let s = props(S.p, P, S._accion);

    // sombra en el suelo (se encoge al saltar)
    if (!S.p || S.p.suelo !== false) {
      const pts = [g.anN, g.anF, g.toeN, g.toeF, g.haN, g.haF, g.knN, g.knF, hip, sh, hd];
      const low = Math.max(...pts.map(p => p[1])), cerca = pts.filter(p => p[1] > low - 9);
      const x0 = Math.min(...cerca.map(p => p[0])), x1 = Math.max(...cerca.map(p => p[0])), h = Math.max(0, G - low);
      const o = 0.34 * Math.max(0, 1 - h / 26);
      if (o > 0.02) s += `<ellipse cx="${f1((x0 + x1) / 2)}" cy="${G + 1.4}" rx="${f1(Math.min(54, Math.max(8, (x1 - x0) / 2 + 6) * (1 - h / 60)))}" ry="1.9" class="shd" opacity="${o.toFixed(2)}"/>`;
    }

    const lejos = fr ? '' : ' f', kz = fr ? 1 : 0.75;
    // ---------- pierna ----------
    function pierna(hp, kn, an, toe, cls, z) {
      const dT = nor(sub(kn, hp)), nT = perp(dT), mT = lerp(hp, kn, 0.45);
      let lado = dot(sub(an, mT), nT); if (Math.abs(lado) < 1.2) lado = -dot(f, nT);
      const sb = Math.sign(lado) || 1; // lado de los isquios
      let o = parte('gi' + cls, hp, kn, 4.6, sb > 0 ? 4.6 : 5.0, sb > 0 ? 5.0 : 4.6, 3.0, 0.38);
      o += mz(add(lerp(hp, kn, 0.5), mul(nT, -sb * 1.5)), 6.2, 2.2, angS(hp, kn), op('cuadriceps') * z) + mz(add(lerp(hp, kn, 0.5), mul(nT, sb * 1.6)), 5.8, 1.9, angS(hp, kn), op('isquios') * z);
      const dS = nor(sub(an, kn)), nS = perp(dS); let lc = -dot(sub(toe, an), nS); if (fr) lc = 0;
      const sc = Math.sign(lc) || 1, mid = lerp(kn, an, 0.52);
      o += parte('gi' + cls, kn, mid, 3.0, sc > 0 ? 3.4 : 2.9, sc > 0 ? 2.9 : 3.4, 2.5, 0.45);
      o += parte('vd' + cls, lerp(kn, an, 0.48), an, 2.55, sc > 0 ? 2.7 : 2.3, sc > 0 ? 2.3 : 2.7, 1.95, 0.25);
      for (const q of [0.66, 0.82]) { const c = lerp(kn, an, q), r = 2.5 - q * 0.6; o += `<line x1="${P2(add(c, mul(nS, r))).replace(' ', '" y1="')}" x2="${P2(add(lerp(kn, an, q + 0.04), mul(nS, -r))).replace(' ', '" y2="')}" class="vdl"/>`; }
      o += mz(add(lerp(kn, an, 0.34), mul(nS, sc * 1.4)), 4.2, 1.7, angS(kn, an), op('gemelos') * z);
      o += parte('pie' + cls, an, toe, 2.0, 1.9, 1.9, 1.35, 0.4);
      return o;
    }
    // ---------- brazo ----------
    function brazo(shp, el, hnd, cls, z, conDb) {
      const dU = nor(sub(el, shp)), nU = perp(dU), mU = lerp(shp, el, 0.5);
      let lado = dot(sub(hnd, mU), nU); if (Math.abs(lado) < 1.5) lado = dot(f, nU) || 1;
      const sb = Math.sign(lado) || 1; // lado del bíceps
      let o = parte('gi' + cls, shp, el, 3.5, sb > 0 ? 3.75 : 3.25, sb > 0 ? 3.25 : 3.75, 2.45, 0.45);
      o += mz(lerp(shp, el, 0.1), 3.7, 3.3, angS(shp, el), op('deltoide') * z);
      o += mz(add(lerp(shp, el, 0.56), mul(nU, sb * 1.35)), 4.0, 1.6, angS(shp, el), op('biceps') * z);
      o += mz(add(lerp(shp, el, 0.52), mul(nU, -sb * 1.35)), 4.3, 1.6, angS(shp, el), op('triceps') * z);
      const w = lerp(el, hnd, 0.68);
      o += parte('pi' + cls, el, w, 2.55, 2.9, 2.75, 1.95, 0.3);
      o += parte('vd' + cls, lerp(el, hnd, 0.62), hnd, 2.05, 2.1, 2.1, 1.9, 0.5);
      o += mz(lerp(el, hnd, 0.36), 4.0, 2.0, angS(el, hnd), op('antebrazo') * z);
      o += `<circle cx="${f1(hnd[0])}" cy="${f1(hnd[1])}" r="2.4" class="vd${cls}"/>`;
      if (conDb) {
        const d = nor(sub(hnd, el)), n = perp(d), p1 = add(hnd, mul(n, 4.4)), p2 = add(hnd, mul(n, -4.4));
        const pl = c => `<line x1="${f1(c[0] - d[0] * 2.4)}" y1="${f1(c[1] - d[1] * 2.4)}" x2="${f1(c[0] + d[0] * 2.4)}" y2="${f1(c[1] + d[1] * 2.4)}" class="dbp"/>`;
        o += `<line x1="${f1(p1[0])}" y1="${f1(p1[1])}" x2="${f1(p2[0])}" y2="${f1(p2[1])}" class="dbh"/>` + pl(p1) + pl(p2);
      }
      return o;
    }
    // ---------- torso ----------
    function torso() {
      let o = '';
      if (fr) {
        const W = (a, b) => add(add(hip, mul(u, a)), mul(f, b));
        const hw = [[-2.4, 4.3], [0.5, 5.8], [5, 5.1], [9, 4.9], [14, 5.9], [19, 7.2], [23, 8.0], [26.2, 8.5], [27.8, 6.3], [28.7, 2.6]];
        o += `<path d="${suave([...hw.map(([a, b]) => W(a, b)), ...hw.slice().reverse().map(([a, b]) => W(a, -b))])}" class="gi"/>`;
        o += `<path d="M${P2(W(27.9, 3))}L${P2(W(18.5, 0))}L${P2(W(27.9, -3))}" class="lap"/>`;
        o += `<path d="M${P2(W(2.5, -5.4))}L${P2(W(2.5, 5.4))}L${P2(W(5.3, 5.15))}L${P2(W(5.3, -5.15))}Z" class="cin"/>`;
        o += `<path d="M${P2(W(3.9, 2.4))}q${f1(1.5 + Math.sin(t / 300))} 4 ${f1(0.6 + Math.sin(t / 300))} 7.5" class="cinT"/><circle cx="${f1(W(3.9, 2.4)[0])}" cy="${f1(W(3.9, 2.4)[1])}" r="1.3" class="cin"/>`;
        const M2 = (id, a, b, ra, rb) => mz(W(a, b), ra, rb, angS(hip, sh), op(id)) + mz(W(a, -b), ra, rb, angS(hip, sh), op(id));
        o += M2('pecho', 21, 3.5, 2.4, 3.1) + mz(W(10.8, 0), 6, 2.5, angS(hip, sh), op('abdomen')) + M2('oblicuos', 11, 4.4, 4.6, 1.3)
          + M2('dorsal', 17, 6.4, 4.6, 1.3) + M2('serrato', 18, 5.2, 2, 1) + M2('trapecio', 27.6, 3.3, 1.2, 2.6) + M2('espalda', 24, 6.2, 1.6, 1.1) + M2('lumbar', 5, 4.6, 1.8, 0.8);
        return o;
      }
      const pts = [[-2.6, 1.0], [0.5, 4.4], [6, 3.6], [11, 3.5], [16, 4.4], [21, 5.1], [25, 4.4], [27.8, 2.2], [28.6, -0.6], [27.0, -3.6], [23, -4.7], [17, -4.4], [11, -3.4], [6, -3.5], [1.5, -5.0], [-1.6, -4.0]];
      o += `<path d="${suave(pts.map(([a, b]) => T(a, b)))}" class="gi"/>`;
      const ld = dot(f, LUZ) > 0 ? 1 : -1;
      o += `<path d="M${P2(T(2, 3.2 * ld))}Q${P2(T(12, 2.4 * ld))} ${P2(T(23, 3.6 * ld))}" class="lz" stroke-width="1.6"/>`;
      o += `<path d="M${P2(T(27.4, 1.6))}Q${P2(T(23, 4.1))} ${P2(T(18.2, 4.5))}" class="lap"/>`;
      o += `<path d="M${P2(T(2.5, -3.8))}L${P2(T(2.5, 4.1))}L${P2(T(5.4, 3.7))}L${P2(T(5.4, -3.5))}Z" class="cin"/>`;
      const kb = T(4, -3.7), sw = Math.sin(t / 300) * 1.2;
      if (-u[1] > 0.5) { const e = add(kb, [-f[0] * 2.2 + sw, 5.2]), c = add(kb, [-f[0] * 2.6 + sw * 0.4, 2]); o += `<path d="M${P2(kb)}Q${P2(c)} ${P2(e)}" class="cinT"/>`; }
      const M = (id, a, b, ra, rb) => mz(T(a, b), ra, rb, angS(hip, sh), op(id));
      o += M('pecho', 21, 3.1, 3.4, 2.0) + M('serrato', 17, 2.9, 2.4, 1.2) + M('abdomen', 10.5, 2.6, 6, 1.4) + M('oblicuos', 11, 0.2, 5, 2.1)
        + M('dorsal', 17.5, -2.5, 5.6, 2.0) + M('espalda', 23, -3.1, 3.1, 1.7) + M('trapecio', 27, -2.3, 2.6, 1.5) + M('lumbar', 5.5, -2.7, 3.8, 1.4) + M('gluteos', 0, -3.4, 3.2, 2.5);
      return o;
    }
    // ---------- cabeza ----------
    function cabeza() {
      const uh = [Math.cos(R(g.ha)), -Math.sin(R(g.ha))], fh = fr ? [-uh[1], uh[0]] : mul([-uh[1], uh[0]], g.dirF);
      const H = (a, b) => add(add(hd, mul(uh, a)), mul(fh, b));
      const sw = Math.sin(t / 230) * 1.4, sw2 = Math.sin(t / 230 + 1.3) * 1.4;
      let o = '';
      // cuello
      o += parte('gi', sh, pt(sh, L.cue + 1, g.ha), 2.3, 2.2, 2.2, 2.2, 0.5);
      if (fr) {
        for (const sg of [1, -1]) { const b = H(3.3, 5.4 * sg); o += `<path d="M${P2(b)}q${f1(2.2 * sg)} 1.5 ${f1(3.6 * sg)} ${f1(5 + sw * sg * 0.4)}" class="cinT"/>`; }
        o += `<circle cx="${f1(hd[0])}" cy="${f1(hd[1])}" r="${L.cab}" class="mk"/>`;
        o += `<path d="M${P2(H(1.8, -5.1))}L${P2(H(1.8, 5.1))}L${P2(H(-0.5, 5.3))}L${P2(H(-0.5, -5.3))}Z" class="pi"/>`;
        for (const sg of [1, -1]) o += `<circle cx="${f1(H(0.65, 2.2 * sg)[0])}" cy="${f1(H(0.65, 2.2 * sg)[1])}" r="0.8" class="ojo"/>`;
        o += `<path d="M${P2(H(2.3, -5.5))}L${P2(H(2.3, 5.5))}L${P2(H(4.3, 4.2))}L${P2(H(4.3, -4.2))}Z" class="cin"/>`;
        o += `<path d="M${P2(H(2.05, -1.7))}L${P2(H(2.05, 1.7))}L${P2(H(4.55, 1.7))}L${P2(H(4.55, -1.7))}Z" class="pl"/><path d="M${P2(H(3.3, -0.8))}L${P2(H(3.3, 0.8))}" class="plk"/>`;
        return o;
      }
      // colas de la bandana (detrás)
      const base = H(3.3, -5.2);
      const suelo = q => [q[0], Math.min(q[1], G + 0.6)], erg = Math.max(0.35, -uh[1]);
      const tumbado = Math.abs(uh[1]) < 0.5 && base[1] > G - 12;
      const cola = (lar, caida, ond) => {
        const e = tumbado ? suelo(add(base, add(mul(uh, lar * 0.8), [ond * 0.3, 2.4]))) : suelo(add(base, add(mul(fh, -lar * erg), [ond * 0.4, caida + ond])));
        const c = tumbado ? suelo(add(base, add(mul(uh, lar * 0.4), [0, 1]))) : suelo(add(base, add(mul(fh, -lar * 0.55 * erg), [0, -0.6 + ond * 0.3])));
        return `<path d="M${P2(base)}Q${P2(c)} ${P2(e)}" class="cinT"/>`;
      };
      o += cola(7, 2.6, sw) + cola(5.4, 4.6, sw2);
      o += `<circle cx="${f1(hd[0])}" cy="${f1(hd[1])}" r="${L.cab}" class="mk"/>`;
      o += `<path d="M${P2(H(2, 1.0))}L${P2(H(1.75, 5.72))}L${P2(H(-0.5, 5.9))}L${P2(H(-0.45, 1.3))}Z" class="pi"/>`;
      o += `<circle cx="${f1(H(0.7, 3.9)[0])}" cy="${f1(H(0.7, 3.9)[1])}" r="0.85" class="ojo"/><circle cx="${f1(H(1.0, 4.2)[0])}" cy="${f1(H(1.0, 4.2)[1])}" r="0.3" class="glw"/>`;
      o += `<path d="M${P2(H(2.3, -5.54))}L${P2(H(2.3, 5.54))}L${P2(H(4.3, 4.18))}L${P2(H(4.3, -4.18))}Z" class="cin"/>`;
      o += `<path d="M${P2(H(2.1, 2.3))}L${P2(H(2.1, 5.5))}L${P2(H(4.5, 4.05))}L${P2(H(4.5, 2.3))}Z" class="pl"/>`;
      const lzA = dot(fh, LUZ) > 0 ? 1 : -1;
      o += `<path d="M${P2(H(-3.6, 3.8 * lzA))}Q${P2(H(0, 5.4 * lzA))} ${P2(H(3.8, 3.4 * lzA))}" class="lz" stroke-width="1.1"/>`;
      return o;
    }

    const db = S.db || [];
    if (fr) {
      s += pierna(g.hpF, g.knF, g.anF, g.toeF, '', 1) + pierna(g.hpN, g.knN, g.anN, g.toeN, '', 1);
      s += torso();
      s += brazo(g.shF, g.elF, g.haF, '', 1, db.includes('f')) + brazo(g.shN, g.elN, g.haN, '', 1, db.includes('n'));
      s += cabeza();
    } else {
      s += pierna(g.hpF, g.knF, g.anF, g.toeF, lejos, kz);
      s += brazo(g.shF, g.elF, g.haF, lejos, kz, db.includes('f'));
      s += torso() + cabeza();
      s += pierna(g.hpN, g.knN, g.anN, g.toeN, '', 1);
      s += brazo(g.shN, g.elN, g.haN, '', 1, db.includes('n'));
    }

    // cuerda fantasma
    if (S.cuerda) {
      const ph = Math.PI / 2 - (t % 480) / 480 * Math.PI * 2, c0 = [hip[0] + 2, hip[1] - 4];
      let tip = add(c0, [Math.cos(ph) * 30, -Math.sin(ph) * 44]); tip[1] = Math.min(tip[1], G + 1);
      const arc = (h, sg) => { const m = lerp(h, tip, 0.5); return add(m, mul(perp(nor(sub(tip, h))), 7 * sg)); };
      s += `<path d="M${P2(g.haF)}Q${P2(arc(g.haF, 1))} ${P2(tip)}Q${P2(arc(g.haN, -1))} ${P2(g.haN)}" class="rope"/>`;
    }
    // efecto del golpe
    if (P.g && P.fo > 0.05) {
      const pierna_ = ['patada', 'baja', 'teep'].includes(P.tg), rod = P.tg === 'rodilla', codo = P.tg === 'codo';
      const m = P.g === 'n' ? (pierna_ ? g.anN : rod ? g.knN : codo ? g.elN : g.haN) : (pierna_ ? g.anF : rod ? g.knF : codo ? g.elF : g.haF), o = Math.min(1, P.fo).toFixed(2);
      const fx = d => `<path d="${d}" class="fxg" opacity="${o}"/><path d="${d}" class="fx" opacity="${o}"/>`;
      if (P.tg === 'patada' || P.tg === 'baja') s += fx(`M${f1(m[0] - 22)} ${f1(m[1] + 14)} q8 -18 20 -12`) + fx(`M${f1(m[0] - 26)} ${f1(m[1] + 6)} q8 -14 18 -10`);
      else if (rod) s += fx(`M${f1(m[0] - 4)} ${f1(m[1] + 18)} q-4 -10 2 -16`) + fx(`M${f1(m[0] + 4)} ${f1(m[1] + 16)} q-2 -9 3 -14`);
      else if (codo) s += fx(`M${f1(m[0] - 12)} ${f1(m[1] + 6)} q6 -10 12 -6`);
      else if (P.tg === 'gancho') s += fx(`M${f1(m[0] - 14)} ${f1(m[1] + 9)} q8 -14 16 -9`);
      else if (P.tg === 'upper') s += fx(`M${f1(m[0] - 6)} ${f1(m[1] + 18)} q-2 -12 6 -16`);
      else s += [-3, 0, 3].map(dy => fx(`M${f1(m[0] - 21)} ${f1(m[1] + dy)}L${f1(m[0] - 8)} ${f1(m[1] + dy)}`)).join('');
      s += `<circle cx="${f1(m[0] + 2)}" cy="${f1(m[1])}" r="${f1(2 + 3 * P.fo)}" class="imp" opacity="${(P.fo * 0.5).toFixed(2)}"/>`;
    }
    return s;
  }

  /* ---------- músculos por ejercicio ---------- */
  const NOMBRES = { deltoide: 'Hombros', pecho: 'Pecho', triceps: 'Tríceps', biceps: 'Bíceps', antebrazo: 'Antebrazos', dorsal: 'Dorsales', espalda: 'Espalda alta', trapecio: 'Trapecio', serrato: 'Serrato', abdomen: 'Abdomen', oblicuos: 'Oblicuos', lumbar: 'Lumbar', gluteos: 'Glúteos', cuadriceps: 'Cuádriceps', isquios: 'Isquios', gemelos: 'Gemelos' };
  const MUS = {
    dominadas_pronadas: 'dorsal,biceps|antebrazo,espalda,abdomen', supinadas_negativa: 'biceps,dorsal|antebrazo', dominadas_rapidas: 'dorsal,biceps|antebrazo',
    dominadas_arquero: 'dorsal,biceps|deltoide,antebrazo', dominadas_anchas: 'dorsal|biceps,trapecio,espalda', typewriter: 'dorsal,biceps|deltoide,antebrazo',
    isometrica_90: 'biceps,dorsal|antebrazo', isometrica_arriba: 'dorsal,biceps|antebrazo', encogimientos_escap: 'trapecio,dorsal|antebrazo', colgado_activo: 'antebrazo,dorsal|trapecio',
    elevaciones_colgado: 'abdomen,oblicuos|antebrazo,dorsal', flexiones_pike: 'deltoide,triceps|trapecio', pike_pausa: 'deltoide,triceps|trapecio',
    pseudo_planche: 'deltoide,pecho|triceps,abdomen,biceps', flexiones_arquero: 'pecho,triceps|deltoide', flexiones_palmada: 'pecho,triceps|deltoide',
    flexiones_tempo: 'pecho,triceps|deltoide,abdomen', diamante: 'triceps,pecho|deltoide', flexiones_protraccion: 'serrato,pecho|deltoide',
    handstand_pared: 'deltoide,trapecio|triceps,abdomen', handstand_toques: 'deltoide,abdomen|triceps,trapecio', press_unilateral: 'deltoide,triceps|oblicuos,trapecio',
    triceps_overhead: 'triceps|deltoide', laterales: 'deltoide|trapecio', remo_unilateral: 'dorsal,espalda|biceps,antebrazo', pajaros: 'deltoide,espalda|trapecio',
    curl_supino: 'biceps|antebrazo', curl_martillo: 'antebrazo,biceps', remo_unilateral_lento: 'dorsal,espalda|biceps', remo_unilateral_pausa: 'dorsal,espalda|biceps',
    remo_explosivo: 'dorsal,espalda|biceps', remo_isometrico: 'dorsal,espalda|biceps,antebrazo', remo_inclinado_bilateral: 'dorsal,espalda|biceps,lumbar', remo_inclinado_abierto: 'espalda,deltoide|dorsal',
    encogimientos_mancuerna: 'trapecio|antebrazo', agarre_estatico_mancuernas: 'antebrazo|trapecio', ytw_pie: 'espalda,deltoide|trapecio,lumbar', retracciones_escapulares_pie: 'espalda,trapecio',
    elevaciones_tumbado: 'abdomen|oblicuos', movilidad_brazos: 'deltoide', hollow_hold: 'abdomen|oblicuos,cuadriceps', hollow_rocks: 'abdomen|oblicuos', plank_rkc: 'abdomen|gluteos,deltoide',
    lsit_suelo: 'abdomen,triceps|cuadriceps', plancha_lateral: 'oblicuos|deltoide,gluteos', limpiaparabrisas_suelo: 'oblicuos|abdomen', granjero: 'antebrazo,trapecio|abdomen,gluteos',
    maleta: 'oblicuos,antebrazo|trapecio', overhead_carry: 'deltoide,abdomen|trapecio', curl_muneca: 'antebrazo', dead_bug: 'abdomen|oblicuos', toques_hombro: 'abdomen,oblicuos|deltoide',
    crunch_inverso: 'abdomen', bicicleta: 'oblicuos,abdomen', plancha_lateral_cadera: 'oblicuos|gluteos', bird_dog: 'lumbar,gluteos|abdomen', plancha_alcance: 'abdomen,deltoide',
    v_ups: 'abdomen|cuadriceps', mountain: 'abdomen,cuadriceps|deltoide', vacio: 'abdomen', balanceo_munecas: 'antebrazo', plancha_punos: 'antebrazo,abdomen|pecho',
    cuervo: 'deltoide,abdomen|triceps,antebrazo',
    jumping_jacks: 'deltoide,gemelos|cuadriceps,gluteos', burpee: 'cuadriceps,pecho|deltoide,abdomen,gluteos,triceps', rodillas_altas: 'cuadriceps,abdomen|gemelos,gluteos',
    saltar_cuerda: 'gemelos|cuadriceps,deltoide,antebrazo', boxer_skip: 'gemelos|cuadriceps,deltoide', sprawl: 'abdomen,cuadriceps|pecho,gluteos',
    swing_mancuerna: 'gluteos,isquios|lumbar,deltoide,antebrazo', thruster: 'cuadriceps,deltoide|gluteos,triceps', clean_press: 'deltoide,gluteos|trapecio,cuadriceps,triceps',
    remo_alto: 'trapecio,deltoide|biceps,gluteos', sentadilla_golpe: 'cuadriceps,deltoide|gluteos,oblicuos', burpee_sin_salto: 'cuadriceps,pecho|abdomen,deltoide',
    patinador: 'gluteos,cuadriceps|gemelos', golpes_rapidos: 'deltoide|triceps,oblicuos', marcha_alta: 'cuadriceps,deltoide|abdomen', sombra_desplazamiento: 'deltoide,oblicuos|gemelos,triceps',
    rebote: 'gemelos,deltoide|oblicuos', rafaga_rectos: 'deltoide,triceps|pecho,oblicuos', sentadilla: 'cuadriceps,gluteos|abdomen', pino_cabeza: 'deltoide,abdomen|trapecio', resp9090: 'abdomen'
  };
  const MUS_FOCO = { brazos: 'biceps,triceps,deltoide', torso: 'abdomen,oblicuos', piernas: 'cuadriceps' };
  function musculos(k, sp) {
    let txt = MUS[k];
    if (!txt && k && (k.startsWith('combo:') || k.startsWith('sombra:'))) txt = /PD|PI|LD|LI|TE|RD|RI/i.test(k) ? 'oblicuos,gluteos,cuadriceps|abdomen,deltoide' : 'deltoide,oblicuos|triceps,pecho,cuadriceps';
    if (!txt && sp && sp.mus) txt = sp.mus;
    if (!txt && sp && sp.foco) txt = sp.foco.map(x => MUS_FOCO[x] || '').filter(Boolean).join(',');
    const [a = '', b = ''] = String(txt || '').split('|');
    return { p: a.split(',').filter(Boolean), s: b.split(',').filter(Boolean) };
  }
  function mzMapa(m) { const o = {}; m.s.forEach(x => o[x] = 2); m.p.forEach(x => o[x] = 1); return o; }

  /* ---------- mapa muscular (frente y espalda) ---------- */
  function mapa(k, carga, seleccionado) {
    const sp = spec(k); if (!sp && !carga) return '';
    const m = mzMapa(musculos(k, sp)), cl = id => carga ? 'mm nivel'+Math.min(4,Math.ceil((carga[id]||0)/3))+(seleccionado===id?' selecta':'') : 'mm' + (m[id] === 1 ? ' on' : m[id] === 2 ? ' on2' : '');
    const E = (id, cx, cy, rx, ry, rot = 0) => `<ellipse ${carga?`data-act="kmusculo" data-id="${id}"`:""} cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" ${rot ? `transform="rotate(${rot} ${cx} ${cy})"` : ''} class="${cl(id)}"/>`;
    const cuerpo = cx => `<g class="mb"><circle cx="${cx}" cy="9" r="5.2"/><rect x="${cx - 2}" y="13" width="4" height="5" rx="1.5"/>`
      + `<path d="M${cx - 11} 19 Q${cx} 15 ${cx + 11} 19 L${cx + 8.5} 34 L${cx + 7} 45 L${cx + 8.6} 51 L${cx - 8.6} 51 L${cx - 7} 45 L${cx - 8.5} 34Z"/>`
      + [1, -1].map(sg => `<line x1="${cx + sg * 11.5}" y1="21" x2="${cx + sg * 13.6}" y2="34" class="mbl" stroke-width="6"/><line x1="${cx + sg * 13.6}" y1="34" x2="${cx + sg * 15.4}" y2="47" class="mbl" stroke-width="4.6"/><circle cx="${cx + sg * 15.8}" cy="49.5" r="2.4"/>`
        + `<line x1="${cx + sg * 4.7}" y1="52" x2="${cx + sg * 5.4}" y2="70" class="mbl" stroke-width="8"/><line x1="${cx + sg * 5.4}" y1="70" x2="${cx + sg * 5.6}" y2="87" class="mbl" stroke-width="5.6"/><ellipse cx="${cx + sg * 6.4}" cy="89.5" rx="3.2" ry="1.6"/>`).join('') + '</g>';
    const fx = 25, bx = 75;
    let s = cuerpo(fx) + cuerpo(bx);
    for (const sg of [1, -1]) {
      s += E('trapecio', fx + sg * 4.2, 17.6, 3, 1.4, sg * 14) + E('deltoide', fx + sg * 10.4, 21.5, 3.3, 3.9) + E('pecho', fx + sg * 4.6, 24.6, 4.5, 3.3)
        + E('biceps', fx + sg * 12.7, 29.5, 2.1, 4.4, -sg * 9) + E('antebrazo', fx + sg * 14.5, 40.5, 1.9, 5.4, -sg * 8) + E('serrato', fx + sg * 7.4, 30.5, 1.4, 2.8, sg * 10)
        + E('oblicuos', fx + sg * 6.4, 38.5, 1.9, 5.6, sg * 6) + E('cuadriceps', fx + sg * 5.1, 61, 3.3, 8.5, -sg * 3);
      s += E('trapecio', bx + sg * 3.6, 21, 3.4, 4.4, sg * 20) + E('deltoide', bx + sg * 10.4, 21.5, 3.3, 3.9) + E('espalda', bx + sg * 4.4, 27, 2.8, 3)
        + E('dorsal', bx + sg * 6.4, 34, 3.4, 6.8, -sg * 12) + E('triceps', bx + sg * 12.7, 29.5, 2.1, 4.6, -sg * 9) + E('antebrazo', bx + sg * 14.5, 40.5, 1.9, 5.4, -sg * 8)
        + E('lumbar', bx + sg * 2.3, 44, 1.9, 3.4) + E('gluteos', bx + sg * 4.4, 52.5, 4.2, 3.9) + E('isquios', bx + sg * 5.1, 63.5, 3.1, 7.6, -sg * 3) + E('gemelos', bx + sg * 5.5, 78.5, 2.6, 5.4);
    }
    s += `<rect ${carga?`data-act="kmusculo" data-id="abdomen"`:""} x="${fx - 3.3}" y="29.5" width="6.6" height="17" rx="2.6" class="${cl('abdomen')}"/><path d="M${fx - 3} 35h6M${fx - 3} 40.5h6M${fx} 30v16" class="mml"/>`;
    s += `<text x="${fx}" y="98" class="mt">FRENTE</text><text x="${bx}" y="98" class="mt">ESPALDA</text>`;
    return `<svg class="mapa" viewBox="0 0 100 100" role="img" aria-label="Músculos que trabaja">${s}</svg>`;
  }

  /* ---------- animación ---------- */
  const ease = x => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
  function mezclar(a, b, k) {
    const o = {};
    for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
      const x = a[key] ?? b[key], y = b[key] ?? a[key];
      if (typeof x === 'number') o[key] = x + (y - x) * k;
      else if (Array.isArray(x) && key !== 'e' && key !== 'k') o[key] = x.map((v, i) => v + (y[i] - v) * k);
      else o[key] = k < 0.5 ? x : y;
    }
    if (a.fo == null && b.fo != null) o.fo = b.fo * k;
    if (b.fo == null && a.fo != null) o.fo = a.fo * (1 - k);
    o.g = b.g || a.g; o.tg = b.tg || a.tg;
    return o;
  }
  function poseEn(S, ms) {
    const F = S.f; if (F.length === 1) return F[0].p;
    const tot = S._tot || (S._tot = F.reduce((a, f) => a + f.d + (f.h || 0), 0));
    let t = ms % tot;
    for (let i = 0; i < F.length; i++) {
      const f = F[i], prev = F[(i - 1 + F.length) % F.length];
      if (t < f.d) return mezclar(prev.p, f.p, ease(t / f.d));
      t -= f.d; if (t < (f.h || 0)) return f.p; t -= f.h || 0;
    }
    return F[0].p;
  }

  /* ---------- posturas base ---------- */
  const X = (o, extra) => Object.assign({}, o, extra);
  // de pie, de perfil, mirando a la derecha
  const pie_ = (o = {}) => X({ c: [78, 60], t: 90, mn: [80, 61], mf: [77, 61], pn: [81, 99], pf: [75, 99], e: [-1, -1], k: [1, 1] }, o);
  // de pie, de frente
  const frente = (o = {}) => X({ c: [80, 60], t: 90, mn: [91, 60], mf: [69, 60], pn: [85, 99], pf: [75, 99], e: [1, -1], k: [1, -1] }, o);
  // colgado de la barra, de perfil (shY = altura de hombros)
  function colgado(shY, o = {}) {
    const t = o.t ?? 95, sh = [79, shY], c = [sh[0] - L.tor * Math.cos(R(t)), sh[1] + L.tor * Math.sin(R(t))];
    return X({ c, t, mn: [83, BY + 1.5], mf: [81, BY + 1.5], pn: [c[0] - 4, c[1] + 37], pf: [c[0] - 8, c[1] + 36], e: [-1, -1], k: [1, 1] }, o);
  }
  // colgado de frente, agarre ancho
  function colgadoF(shY, x = 80, o = {}) {
    const c = [x, shY + L.tor];
    return X({ c, t: 90, mn: [99, BY + 1.5], mf: [61, BY + 1.5], pn: [x + 3, c[1] + 38], pf: [x - 3, c[1] + 38], e: [-1, 1], k: [1, -1] }, o);
  }
  // flexión: cuerpo recto de pies a hombros
  function flex(shY, o = {}) {
    const pies = o.pies || [36, 98], sh = [o.shx ?? 97, shY], dir = ang(pies, sh), c = pt(pies, 40, dir);
    return X({ c, t: ang(c, sh), mn: [101, 99], mf: [99, 99], pn: pies, pf: [pies[0] - 2, pies[1]], e: [-1, -1], k: [1, 1] }, o);
  }
  function pike(abajo, o = {}) {
    const c = abajo ? [72, 63] : [69, 62], sh = abajo ? [96, 86] : [97, 72];
    return X({ c, t: ang(c, sh), mn: [101, 99], mf: [99, 99], pn: [50, 98], pf: [48, 98], e: [-1, -1], k: [1, 1] }, o);
  }
  // tumbado boca arriba, cabeza a la derecha
  const supino = (o = {}) => X({ ba: 1, c: [60, 95], t: 2, mn: [66, 97], mf: [64, 97], pn: [21, 96], pf: [22, 96], e: [1, 1], k: [-1, -1] }, o);
  // inclinado (remos), cadera atrás
  const incl = (o = {}) => X({ c: [64, 62], t: 28, mn: [89, 77], mf: [87, 77], pn: [70, 99], pf: [62, 99], e: [-1, -1], k: [1, 1] }, o);
  // cuadrupedia
  const cuadru = (o = {}) => X({ c: [64, 74], t: 4, mn: [93, 99], mf: [91, 99], pn: [44, 98], pf: [42, 98], e: [1, 1], k: [1, 1] }, o);
  // parada de manos contra la pared
  const vertical = (o = {}) => X({ ba: 1, c: [100, 42], t: -90, mn: [102, 99], mf: [98, 99], pn: [104, 3], pf: [102, 3], e: [1, -1], k: [1, 1] }, o);
  // guardia de boxeo (ortodoxa: la mano y el pie de atrás son los cercanos)
  const guardia = (o = {}) => X({ c: [64, 61], t: 86, mn: [75, 32], mf: [78, 29], pn: [54, 99], pf: [77, 99], e: [-1, -1], k: [1, 1] }, o);

  // utilidades de fotogramas
  const fr = (p, d = 900, h = 300) => ({ p, d, h });
  const ab = (A, B, dB = 900, hB = 300, dA = 1000, hA = 300) => [fr(A, dA, hA), fr(B, dB, hB)];

  /* ---------- biblioteca ---------- */
  const BARRA = { barra: 1, suelo: false }, SUELO = {}, MAT = { esterilla: 1 };
  const plancha = (shY = 84) => { const pies = [22, 98], sh = [92, shY], c = pt(pies, 40, ang(pies, sh)); return { c, t: ang(c, sh), mn: [106, 98], mf: [104, 98], pn: pies, pf: [20, 98], e: [-1, -1], k: [1, 1] }; };
  const tabla = (o = {}) => supino(X({ t: 4, mn: [89, 66], mf: [87, 66], pn: [41, 75], pf: [43, 75], e: [1, 1], k: [-1, -1] }, o));
  const hollow = (o = {}) => supino(X({ c: [62, 94], t: 10, mn: [122, 81], mf: [121, 82], pn: [24, 84], pf: [25, 84] }, o));
  const LIB = {
    // ---- barra ----
    dominadas_pronadas: { p: BARRA, foco: ['brazos'], f: ab(colgado(37), colgado(15), 900, 400, 1200, 400) },
    supinadas_negativa: { p: BARRA, foco: ['brazos'], f: ab(colgado(37), colgado(15), 700, 300, 3600, 300) },
    dominadas_rapidas: { p: BARRA, foco: ['brazos'], f: ab(colgado(37), colgado(14), 420, 250, 1100, 500) },
    dominadas_arquero: { v: 'frente', p: { barraF: 1, suelo: false }, foco: ['brazos'], f: [fr(colgadoF(33), 900, 300), fr(colgadoF(18, 91), 1000, 400), fr(colgadoF(33), 1000, 300), fr(colgadoF(18, 69), 1000, 400)] },
    dominadas_anchas: { v: 'frente', p: { barraF: 1, suelo: false }, foco: ['brazos'], f: ab(colgadoF(33), colgadoF(17), 900, 300, 1200, 300) },
    typewriter: { v: 'frente', p: { barraF: 1, suelo: false }, foco: ['brazos'], f: [fr(colgadoF(17), 800, 200), fr(colgadoF(18, 92), 1300, 300), fr(colgadoF(18, 68), 2200, 300)] },
    isometrica_90: { p: BARRA, foco: ['brazos'], f: [fr(colgado(25), 1, 0)] },
    encogimientos_escap: { p: BARRA, foco: ['torso'], f: ab(colgado(38.5), colgado(34.5), 600, 400, 700, 300) },
    colgado_activo: { p: BARRA, foco: ['brazos'], f: [fr(colgado(36), 1, 0)] },
    elevaciones_colgado: { p: BARRA, foco: ['torso', 'piernas'], f: ab(colgado(36), colgado(36, { pn: [101, 82], pf: [99, 82] }), 1000, 400, 1300, 300) },
    // ---- empuje ----
    flexiones_pike: { p: SUELO, foco: ['brazos'], f: ab(pike(false), pike(true), 1200, 200, 900, 300) },
    pike_pausa: { p: SUELO, foco: ['brazos'], f: ab(pike(false), pike(true), 1200, 2000, 900, 300) },
    pseudo_planche: { p: SUELO, foco: ['brazos'], f: ab(flex(72, { shx: 96, mn: [83, 99], mf: [81, 99] }), flex(87, { shx: 95, mn: [83, 99], mf: [81, 99] }), 1200, 200, 900, 300) },
    flexiones_arquero: { p: SUELO, foco: ['brazos'], f: ab(flex(70), flex(87), 1100, 200, 900, 300) },
    flexiones_palmada: { p: SUELO, foco: ['brazos'], f: [fr(flex(87), 900, 100), fr(flex(62, { mn: [100, 90], mf: [98, 90] }), 220, 140), fr(flex(70), 220, 400)] },
    flexiones_tempo: { p: SUELO, foco: ['brazos'], f: ab(flex(70), flex(87), 4000, 1000, 1000, 300) },
    diamante: { p: SUELO, foco: ['brazos'], f: ab(flex(70, { mn: [95, 99], mf: [94, 99] }), flex(86, { mn: [95, 99], mf: [94, 99] }), 1100, 200, 900, 300) },
    flexiones_protraccion: { p: SUELO, foco: ['torso'], f: ab(flex(72), flex(68), 600, 300, 600, 300) },
    handstand_pared: { p: { pared: 108 }, foco: ['brazos', 'torso'], f: [fr(vertical(), 1, 0)] },
    handstand_toques: { p: { pared: 108 }, foco: ['brazos', 'torso'], f: [fr(vertical(), 500, 300), fr(vertical({ mn: [103, 73] }), 500, 300), fr(vertical(), 500, 300), fr(vertical({ mf: [99, 73] }), 500, 300)] },
    press_unilateral: { db: ['n'], foco: ['brazos'], f: ab(pie_({ mn: [86, 31] }), pie_({ mn: [80, 3] }), 900, 300, 1500, 300) },
    triceps_overhead: { db: ['n'], foco: ['brazos'], f: ab(pie_({ mn: [69, 25], mf: [69, 26], e: [-1, -1] }), pie_({ mn: [80, 3], mf: [79, 3] }), 900, 300, 1200, 300) },
    laterales: { v: 'frente', db: ['n', 'f'], foco: ['brazos'], f: ab(frente(), frente({ mn: [116, 34], mf: [44, 34] }), 900, 300, 1200, 300) },
    // ---- tirón con mancuernas ----
    remo_unilateral: { p: { pared: 114 }, db: ['n'], foco: ['brazos', 'torso'], f: ab(incl({ mf: [113, 44] }), incl({ mf: [113, 44], mn: [77, 61] }), 800, 600, 1100, 300) },
    pajaros: { db: ['n', 'f'], foco: ['brazos'], f: ab(incl({ t: 32 }), incl({ t: 32, mn: [92, 57], mf: [90, 57] }), 900, 300, 1200, 300) },
    curl_supino: { db: ['n', 'f'], foco: ['brazos'], f: ab(pie_({ mn: [79, 61.5], mf: [77, 61.5] }), pie_({ mn: [83, 35], mf: [81, 36] }), 900, 300, 1200, 300) },
    curl_martillo: { db: ['n', 'f'], foco: ['brazos'], f: ab(pie_({ mn: [79, 61.5], mf: [77, 61.5] }), pie_({ mn: [83, 35], mf: [81, 36] }), 900, 300, 1200, 300) },
    // ---- sustitutos de lluvia ----
    remo_unilateral_lento: { p: { pared: 114 }, db: ['n'], foco: ['brazos', 'torso'], f: ab(incl({ mf: [113, 44] }), incl({ mf: [113, 44], mn: [77, 61] }), 1600, 1000, 2600, 300) },
    remo_unilateral_pausa: { p: { pared: 114 }, db: ['n'], foco: ['brazos', 'torso'], f: ab(incl({ mf: [113, 44] }), incl({ mf: [113, 44], mn: [77, 61] }), 900, 2000, 1200, 300) },
    remo_explosivo: { p: { pared: 114 }, db: ['n'], foco: ['brazos', 'torso'], f: ab(incl({ mf: [113, 44] }), incl({ mf: [113, 44], mn: [77, 61] }), 350, 200, 1100, 400) },
    remo_isometrico: { p: { pared: 114 }, db: ['n'], foco: ['brazos', 'torso'], f: [fr(incl({ mf: [113, 44], mn: [79, 64] }), 1, 0)] },
    remo_inclinado_bilateral: { db: ['n', 'f'], foco: ['brazos', 'torso'], f: ab(incl(), incl({ mn: [77, 61], mf: [75, 61] }), 900, 400, 3000, 300) },
    remo_inclinado_abierto: { db: ['n', 'f'], foco: ['brazos', 'torso'], f: ab(incl(), incl({ mn: [83, 59], mf: [81, 59] }), 900, 400, 1200, 300) },
    encogimientos_mancuerna: { v: 'frente', db: ['n', 'f'], foco: ['torso'], f: ab(frente(), frente({ sy: -4, mn: [91, 56], mf: [69, 56] }), 600, 500, 700, 300) },
    agarre_estatico_mancuernas: { v: 'frente', db: ['n', 'f'], foco: ['brazos'], f: [fr(frente(), 1, 0)] },
    ytw_pie: { foco: ['brazos', 'torso'], f: [fr(incl({ t: 40, c: [66, 61] }), 700, 300), fr(incl({ t: 40, c: [66, 61], mn: [112, 24], mf: [110, 25] }), 900, 500)] },
    retracciones_escapulares_pie: { foco: ['torso'], f: ab(pie_({ mn: [107, 34], mf: [105, 35] }), pie_({ c: [77, 60], mn: [104, 34], mf: [102, 35] }), 600, 500, 600, 300) },
    elevaciones_tumbado: { p: MAT, foco: ['torso', 'piernas'], f: ab(supino(), supino({ pn: [62, 56], pf: [60, 56], mn: [62, 98], mf: [60, 98] }), 1100, 300, 1400, 300) },
    // ---- calentamiento ----
    movilidad_brazos: { foco: ['brazos'], f: [fr(pie_({ mn: [79, 3], mf: [78, 63] }), 500, 0), fr(pie_({ mn: [108, 33], mf: [49, 33] }), 500, 0), fr(pie_({ mn: [79, 63], mf: [78, 3] }), 500, 0), fr(pie_({ mn: [49, 33], mf: [108, 33] }), 500, 0)] },
    colgado_activo_cal: null, dominadas_escapulares: null,
    // ---- core y agarre (sábado) ----
    hollow_hold: { p: MAT, foco: ['torso'], f: [fr(hollow(), 1, 0)] },
    hollow_hold_j: null,
    hollow_rocks: { p: MAT, foco: ['torso'], f: ab(hollow({ t: 16, pn: [24, 90], pf: [25, 90], mn: [119, 74], mf: [118, 75] }), hollow({ t: 4, pn: [26, 76], pf: [27, 76], mn: [123, 90], mf: [122, 90] }), 600, 0, 600, 0) },
    plank_rkc: { p: MAT, foco: ['torso'], f: [fr(plancha(), 1, 0)] },
    lsit_suelo: { foco: ['torso', 'piernas'], f: ab(X(pie_(), { c: [70, 95], t: 92, mn: [73, 99], mf: [71, 99], pn: [108, 98], pf: [106, 98], e: [1, 1], k: [-1, -1] }), X(pie_(), { c: [70, 91], t: 92, mn: [73, 99], mf: [71, 99], pn: [109, 88], pf: [107, 88], e: [1, 1], k: [-1, -1] }), 700, 1600, 700, 400) },
    plancha_lateral: { p: MAT, foco: ['torso'], f: [fr(X(plancha(84), { pf: [22, 98], mn: [94, 55], e: [1, 1] }), 1, 0)] },
    limpiaparabrisas_suelo: { p: X(MAT, { giro: 1 }), foco: ['torso'], f: [fr(tabla({ mn: [88, 97], mf: [86, 97], e: [1, 1] }), 600, 200), fr(tabla({ mn: [88, 97], mf: [86, 97], pn: [42, 86], pf: [44, 86] }), 900, 300), fr(tabla({ mn: [88, 97], mf: [86, 97] }), 900, 200), fr(tabla({ mn: [88, 97], mf: [86, 97], pn: [40, 66], pf: [42, 66] }), 900, 300)] },
    granjero: { db: ['n', 'f'], foco: ['brazos'], f: ab(pie_({ c: [78, 60], pn: [88, 99], pf: [68, 99] }), pie_({ c: [80, 59], pn: [70, 99], pf: [90, 99] }), 450, 0, 450, 0) },
    maleta: { db: ['n'], foco: ['torso'], f: ab(pie_({ c: [78, 60], pn: [88, 99], pf: [68, 99] }), pie_({ c: [80, 59], pn: [70, 99], pf: [90, 99] }), 450, 0, 450, 0) },
    overhead_carry: { db: ['n'], foco: ['brazos', 'torso'], f: ab(pie_({ c: [78, 60], pn: [88, 99], pf: [68, 99], mn: [79, 3] }), pie_({ c: [80, 59], pn: [70, 99], pf: [90, 99], mn: [81, 2] }), 450, 0, 450, 0) },
    curl_muneca: { db: ['n'], foco: ['brazos'], f: ab(pie_({ mn: [93, 50] }), pie_({ mn: [93, 45] }), 600, 200, 700, 200) },
    // ---- abdomen ----
    dead_bug: { p: MAT, foco: ['torso'], f: [fr(tabla(), 700, 300), fr(tabla({ pn: [22, 92], mf: [121, 92] }), 1200, 600), fr(tabla(), 1000, 300), fr(tabla({ pf: [24, 92], mn: [121, 92] }), 1200, 600)] },
    toques_hombro: { p: SUELO, foco: ['torso'], f: [fr(flex(70), 500, 200), fr(flex(70, { mn: [96, 74] }), 500, 300), fr(flex(70), 500, 200), fr(flex(70, { mf: [95, 74] }), 500, 300)] },
    crunch_inverso: { p: MAT, foco: ['torso'], f: ab(tabla({ mn: [88, 97], mf: [86, 97], e: [1, 1] }), tabla({ c: [62, 91], mn: [88, 97], mf: [86, 97], pn: [58, 62], pf: [60, 62] }), 900, 300, 1200, 300) },
    bicicleta: { p: MAT, foco: ['torso'], f: ab(supino({ t: 14, mn: [97, 80], mf: [96, 80], e: [1, 1], pn: [52, 74], pf: [24, 90], k: [-1, -1] }), supino({ t: 14, mn: [97, 80], mf: [96, 80], e: [1, 1], pn: [24, 90], pf: [52, 74], k: [-1, -1] }), 1200, 300, 1200, 300) },
    plancha_lateral_cadera: { p: MAT, foco: ['torso'], f: ab(X(plancha(84), { pf: [22, 98], mn: [94, 55], e: [1, 1] }), X(plancha(84), { c: [58, 95], t: 18, pf: [22, 98], mn: [94, 58], e: [1, 1] }), 900, 200, 900, 300) },
    bird_dog: { p: MAT, foco: ['torso'], f: [fr(cuadru(), 600, 200), fr(cuadru({ mn: [120, 70], pf: [22, 72], k: [1, -1] }), 900, 2000), fr(cuadru(), 800, 200), fr(cuadru({ mf: [119, 70], pn: [22, 72], k: [-1, 1] }), 900, 2000)] },
    plancha_alcance: { p: SUELO, foco: ['torso'], f: [fr(flex(70), 500, 200), fr(flex(70, { mn: [128, 72] }), 700, 600), fr(flex(70), 600, 200), fr(flex(70, { mf: [127, 72] }), 700, 600)] },
    v_ups: { p: MAT, foco: ['torso', 'piernas'], f: ab(supino({ c: [62, 95], t: 0, mn: [123, 93], mf: [122, 93], pn: [22, 95], pf: [23, 95] }), supino({ c: [62, 95], t: 55, mn: [46, 58], mf: [45, 59], pn: [40, 63], pf: [41, 64] }), 900, 300, 1200, 300) },
    mountain: { p: SUELO, foco: ['torso', 'piernas'], f: ab(flex(70, { pn: [76, 96] }), flex(70, { pf: [76, 96] }), 700, 100, 700, 100) },
    vacio: { foco: ['torso'], f: [fr(pie_({ mn: [70, 54], mf: [70, 55], e: [1, 1] }), 1, 0)] },
    isometrica_arriba: { p: BARRA, foco: ['brazos'], f: [fr(colgado(15), 1, 0)] },
    balanceo_munecas: { p: MAT, foco: ['brazos'], f: ab(cuadru({ c: [61, 74] }), cuadru({ c: [69, 74], t: 2 }), 900, 200, 900, 200) },
    plancha_punos: { p: MAT, foco: ['brazos', 'torso'], f: [fr(flex(71), 1, 0)] },
    cuervo: { p: MAT, foco: ['brazos', 'torso'], f: ab({ c: [80, 72], t: -7, mn: [98, 99], mf: [96, 99], pn: [80, 99], pf: [78, 99], e: [-1, -1], k: [1, 1] }, { c: [82, 70], t: -9, mn: [98, 99], mf: [96, 99], pn: [73, 80], pf: [71, 80], e: [-1, -1], k: [1, 1] }, 900, 1600, 900, 300) },
    pino_cabeza: { p: MAT, foco: ['torso', 'brazos'], f: ab({ c: [100, 62], t: -90, mn: [89, 99], mf: [91, 99], pn: [92, 60], pf: [90, 60], e: [1, 1], k: [-1, -1] }, { c: [100, 61], t: -90, mn: [89, 99], mf: [91, 99], pn: [102, 22], pf: [100, 22], e: [1, 1], k: [-1, -1] }, 1200, 1800, 1000, 400) },
    resp9090: { p: { caja: 1, esterilla: 1 }, foco: ['torso'], f: ab(supino({ c: [62, 95], pn: [44, 79], pf: [42, 79], k: [-1, -1] }), supino({ c: [62, 95], t: 4, pn: [44, 79], pf: [42, 79], k: [-1, -1] }), 4000, 0, 6000, 0) }
  };
  LIB.colgado_activo_cal = LIB.colgado_activo; LIB.dominadas_escapulares = LIB.encogimientos_escap; LIB.hollow_hold_j = LIB.hollow_hold;

  /* ---------- golpes de saco ---------- */
  const SACO = { saco: 1 };
  const MT = {
    PD: () => ['n', 'patada', guardia({ c: [66, 60], t: 101, pn: [110, 55], pf: [72, 99], mn: [64, 50], mf: [77, 30] })],
    PI: () => ['f', 'patada', guardia({ c: [66, 60], t: 101, pf: [110, 55], pn: [55, 99], mf: [63, 50], mn: [75, 32] })],
    LD: () => ['n', 'baja', guardia({ c: [66, 61], t: 97, pn: [103, 88], pf: [74, 99], mn: [66, 52] })],
    LI: () => ['f', 'baja', guardia({ c: [65, 61], t: 97, pf: [103, 88], pn: [55, 99], mf: [65, 52] })],
    TE: () => ['f', 'teep', guardia({ c: [63, 60], t: 100, pf: [106, 63], pn: [55, 99] })],
    RD: () => ['n', 'rodilla', guardia({ c: [72, 60], t: 82, pn: [84, 82], pf: [80, 99], mn: [106, 24], mf: [108, 22] })],
    RI: () => ['f', 'rodilla', guardia({ c: [72, 60], t: 82, pf: [86, 82], pn: [60, 99], mn: [106, 24], mf: [108, 22] })],
    CD: () => ['n', 'codo', guardia({ c: [68, 61], t: 80, mn: [81, 25] })],
    CI: () => ['f', 'codo', guardia({ c: [66, 61], t: 82, mf: [83, 24] })]
  };
  const esPierna = tok => /^(PD|PI|LD|LI|TE|RD|RI)$/i.test(String(tok).trim());
  function golpe(tok) {
    const mt = MT[String(tok).trim().toUpperCase()];
    if (mt) { const [g, tg, p] = mt(); return X(p, { fo: 1, g, tg }); }
    const m = String(tok).trim().match(/^([1-6])(b?)$/i);
    if (!m) {
      const d = String(tok).trim().toUpperCase();
      if (d === 'S') return guardia({ c: [66, 62], t: 74, h: -12 });
      if (d === 'R') return guardia({ c: [62, 68], t: 70, h: -10, pn: [52, 99], pf: [78, 99] });
      if (d === 'P') return guardia({ c: [60, 61], t: 88, pn: [46, 99] });
      if (d === 'B') return guardia({ c: [65, 62], t: 84, mn: [73, 25], mf: [76, 23], e: [-1, -1] });
      if (d === 'PA') return guardia({ c: [64, 61], t: 86, mn: [88, 31] });
      if (d === 'CH') return guardia({ c: [63, 59], t: 92, pf: [85, 82] });
      if (d === 'VA') return guardia({ c: [64, 60], t: 90, mn: [90, 40], mf: [95, 37], e: [-1, -1] });
      if (d === 'PL') return X(guardia({ t: 79, c: [67, 61], mn: [108, 27] }), { fo: 1, g: 'n', tg: 'recto' });
      if (d === 'SA') return guardia({ c: [52, 61], t: 92, pn: [40, 99], pf: [64, 99] });
      return guardia();
    }
    const n = +m[1], cuerpo = !!m[2], dy = cuerpo ? 16 : 0, ex = cuerpo ? { c: [65, 65], t: 78 } : {};
    const lead = n % 2 === 1, lado = lead ? 'f' : 'n', key = lead ? 'mf' : 'mn';
    let p;
    if (n <= 2) p = guardia(X({ t: lead ? 84 : 79, c: lead ? [64, 61] : [67, 61], [key]: [110, 30 + dy] }, ex));
    else if (n <= 4) p = guardia(X({ t: lead ? 82 : 78, c: [66, 61], [key]: [100, 31 + dy], e: lead ? [-1, 1] : [1, -1] }, ex));
    else p = guardia(X({ c: [64, 64], t: 82, [key]: [97, 22 + dy * 0.8], e: lead ? [-1, -1] : [-1, -1] }, ex));
    return X(p, { fo: 1, g: lado, tg: n <= 2 ? 'recto' : n <= 4 ? 'gancho' : 'upper' });
  }
  function combo(code) {
    const partes = String(code).split('-').filter(Boolean);
    const f = [fr(guardia(), 300, 250)];
    partes.forEach(t => { const pi = esPierna(t); f.push(fr(golpe(t), pi ? 230 : 150, pi ? 150 : 110)); f.push(fr(guardia(), pi ? 240 : 170, 30)); });
    f[f.length - 1].h = 700;
    return { p: SACO, foco: ['brazos'], f };
  }


  /* ---------- cardio ---------- */
  const mover = (p, dx, dy = 0) => { const o = Object.assign({}, p); for (const k of ['c', 'mn', 'mf', 'pn', 'pf']) if (o[k]) o[k] = [o[k][0] + dx, o[k][1] + dy]; return o; };
  const sq = (o = {}) => X({ c: [70, 78], t: 58, mn: [100, 58], mf: [98, 59], pn: [82, 99], pf: [78, 99], e: [-1, -1], k: [1, 1] }, o);
  const manosSuelo = (o = {}) => X({ c: [72, 82], t: 40, mn: [93, 99], mf: [91, 99], pn: [77, 99], pf: [74, 99], e: [-1, -1], k: [1, 1] }, o);
  const arriba = { mn: [82, -4], mf: [79, -4] };
  const rap = (sp, f) => X({ foco: ['brazos'] }, X(sp, { f }));
  Object.assign(LIB, {
    
    talones: { mus:'gemelos', f:ab(pie_(),pie_({c:[80,53],pn:[82,94],pf:[77,94]}),900,200,900,200) },
    silla: { mus:'cuadriceps,gluteos|abdomen', f:ab(sq(),sq(),900,200,900,200) },
    sentadilla: { foco: ['piernas'], f: ab(pie_({ mn: [100, 34], mf: [98, 35] }), sq(), 800, 200, 800, 200) },
    jumping_jacks: { v: 'frente', foco: ['brazos', 'piernas'], f: ab(frente(), frente({ c: [80, 57], mn: [99, 9], mf: [61, 9], e: [-1, 1], pn: [95, 97], pf: [65, 97] }), 300, 60, 300, 60) },
    burpee: { foco: ['piernas', 'torso'], f: [fr(pie_(), 260, 60), fr(manosSuelo(), 300, 40), fr(flex(84), 240, 90), fr(manosSuelo(), 260, 30), fr(pie_(X({ c: [78, 50], pn: [80, 90], pf: [77, 90] }, arriba)), 260, 90), fr(pie_(), 230, 120)] },
    rodillas_altas: { foco: ['piernas', 'torso'], f: ab(pie_({ c: [78, 58], pn: [97, 77], pf: [77, 99], mn: [70, 52], mf: [94, 40] }), pie_({ c: [78, 58], pf: [97, 77], pn: [78, 99], mf: [70, 52], mn: [94, 40] }), 210, 30, 210, 30) },
    saltar_cuerda: { cuerda: 1, foco: ['piernas'], f: ab(pie_({ c: [78, 56], pn: [80, 95], pf: [77, 95], mn: [91, 62], mf: [89, 62] }), pie_({ c: [78, 60], pn: [81, 99], pf: [76, 99], mn: [92, 64], mf: [90, 64] }), 240, 0, 240, 0) },
    boxer_skip: { cuerda: 1, foco: ['piernas'], f: ab(pie_({ c: [78, 57], pn: [85, 98], pf: [73, 95], mn: [91, 62], mf: [89, 62] }), pie_({ c: [78, 57], pn: [81, 95], pf: [75, 98], mn: [92, 63], mf: [90, 63] }), 240, 0, 240, 0) },
    sprawl: { foco: ['torso', 'piernas'], f: ab(guardia(), { c: [58, 91], t: 10, mn: [90, 99], mf: [88, 99], pn: [21, 98], pf: [23, 98], e: [-1, -1], k: [1, 1] }, 330, 220, 380, 250) },
    swing_mancuerna: { db: ['n'], foco: ['piernas', 'torso'], f: ab({ c: [64, 63], t: 38, mn: [74, 86], mf: [73, 86], pn: [80, 99], pf: [73, 99], e: [-1, -1], k: [1, 1] }, pie_({ mn: [104, 40], mf: [103, 41] }), 430, 120, 450, 60) },
    thruster: { db: ['n', 'f'], foco: ['piernas', 'brazos'], f: ab(sq({ t: 72, c: [71, 79], mn: [87, 52], mf: [86, 53] }), pie_({ mn: [80, 3], mf: [79, 3] }), 600, 150, 700, 150) },
    clean_press: { db: ['n', 'f'], foco: ['brazos', 'piernas'], f: [fr(pie_({ mn: [81, 63], mf: [79, 63] }), 600, 150), fr(pie_({ c: [77, 63], mn: [88, 33], mf: [87, 34] }), 380, 200), fr(pie_({ mn: [80, 3], mf: [79, 3] }), 600, 200), fr(pie_({ mn: [88, 33], mf: [87, 34] }), 500, 100)] },
    remo_alto: { db: ['n', 'f'], foco: ['brazos', 'torso'], f: ab(pie_({ mn: [81, 63], mf: [79, 63] }), pie_({ mn: [84, 38], mf: [82, 38], e: [1, 1] }), 450, 150, 650, 150) },
    sentadilla_golpe: { foco: ['piernas', 'brazos'], f: [fr(sq({ c: [62, 78], t: 70, mn: [78, 50], mf: [81, 47], pn: [54, 99], pf: [77, 99] }), 600, 100), fr(guardia(), 400, 60), fr(golpe('2'), 160, 120), fr(guardia(), 200, 100)] },
    burpee_sin_salto: { foco: ['piernas', 'torso'], f: [fr(pie_(), 350, 120), fr(manosSuelo(), 450, 80), fr(manosSuelo({ c: [64, 84], t: 26, pn: [46, 98] }), 400, 80), fr(flex(84), 400, 200), fr(manosSuelo({ c: [64, 84], t: 26, pn: [46, 98] }), 400, 80), fr(manosSuelo(), 400, 80), fr(pie_(X({}, arriba)), 450, 200)] },
    patinador: { v: 'frente', foco: ['piernas'], f: ab(frente({ c: [72, 64], pf: [70, 99], pn: [86, 94], mn: [62, 58], mf: [55, 50] }), frente({ c: [88, 64], pn: [90, 99], pf: [74, 94], mf: [98, 58], mn: [105, 50] }), 420, 120, 420, 120) },
    golpes_rapidos: { foco: ['brazos'], f: [fr(golpe('1'), 110, 30), fr(guardia(), 90, 0), fr(golpe('2'), 110, 30), fr(guardia(), 90, 0)] },
    rafaga_rectos: { p: SACO, foco: ['brazos'], f: [fr(golpe('1'), 100, 20), fr(guardia(), 80, 0), fr(golpe('2'), 100, 20), fr(guardia(), 80, 0)] },
    marcha_alta: { foco: ['piernas', 'brazos'], f: ab(pie_({ pn: [95, 80], mn: [82, 4], mf: [72, 55] }), pie_({ pf: [95, 80], mf: [80, 4], mn: [72, 55] }), 380, 80, 380, 80) },
    sombra_desplazamiento: { foco: ['brazos'], f: [fr(mover(guardia(), -6), 300, 60), fr(mover(golpe('1'), 2), 170, 90), fr(mover(guardia(), 6), 280, 60), fr(mover(golpe('2'), 2), 170, 90), fr(mover(guardia(), 0), 250, 40), fr(mover(golpe('3'), -2), 170, 90)] },
    rebote: { p: SACO, foco: ['brazos'], f: [fr(guardia({ c: [64, 59], pn: [54, 97], pf: [77, 97] }), 220, 0), fr(guardia(), 220, 0), fr(guardia({ c: [64, 59], pn: [54, 97], pf: [77, 97] }), 220, 0), fr(golpe('1'), 150, 80), fr(guardia(), 200, 0)] }
  });
  LIB.escaladores = LIB.mountain;
  /* ---------- buscar figura por id o por nombre ---------- */
  const PALABRAS = [
    [/burpee.*sin salto|sin salto.*burpee/i, 'burpee_sin_salto'], [/burpee/i, 'burpee'], [/jumping|tijeras/i, 'jumping_jacks'], [/marcha/i, 'marcha_alta'],
    [/rodillas altas|skipping/i, 'rodillas_altas'], [/boxer skip/i, 'boxer_skip'], [/cuerda|saltos? b[aá]sic|doble rebote/i, 'saltar_cuerda'], [/sprawl/i, 'sprawl'],
    [/swing/i, 'swing_mancuerna'], [/thruster/i, 'thruster'], [/cargada|clean/i, 'clean_press'], [/remo alto|high pull/i, 'remo_alto'],
    [/sentadilla.*(golpe|cros|jab)/i, 'sentadilla_golpe'], [/sentadilla/i, 'sentadilla'], [/patinador/i, 'patinador'], [/r[aá]faga/i, 'rafaga_rectos'],
    [/golpes? r[aá]pidos|speed/i, 'golpes_rapidos'], [/sombra|desplaz/i, 'sombra_desplazamiento'], [/rebote/i, 'rebote'],
    [/dead ?bug/i, 'dead_bug'], [/toques? de hombro/i, 'toques_hombro'], [/crunch inverso/i, 'crunch_inverso'], [/bicicleta/i, 'bicicleta'],
    [/plancha lateral con elev/i, 'plancha_lateral_cadera'], [/bird ?dog/i, 'bird_dog'], [/alcance/i, 'plancha_alcance'], [/v-?ups?/i, 'v_ups'],
    [/mountain|escalador/i, 'mountain'], [/vac[ií]o abdominal/i, 'vacio'], [/90\/90/i, 'resp9090'], [/hollow rock/i, 'hollow_rocks'],
    [/hollow/i, 'hollow_hold'], [/plancha lateral/i, 'plancha_lateral'], [/plancha|plank/i, 'plank_rkc'], [/limpiaparabrisas/i, 'limpiaparabrisas_suelo'],
    [/toques/i, 'handstand_toques'], [/parada de manos|handstand/i, 'handstand_pared'], [/pike/i, 'flexiones_pike'], [/pseudo/i, 'pseudo_planche'],
    [/diamante/i, 'diamante'], [/palmada|explosiv.*flex/i, 'flexiones_palmada'], [/protracci/i, 'flexiones_protraccion'], [/flexi/i, 'flexiones_arquero'],
    [/typewriter/i, 'typewriter'], [/arquero.*domin|domin.*arquero/i, 'dominadas_arquero'], [/domin.*anch/i, 'dominadas_anchas'],
    [/elevaciones? de (rodillas|piernas).*colgad/i, 'elevaciones_colgado'], [/elevaciones? de piernas/i, 'elevaciones_tumbado'],
    [/escapular/i, 'encogimientos_escap'], [/colgad/i, 'colgado_activo'], [/isom[eé]trica/i, 'isometrica_90'], [/domin/i, 'dominadas_pronadas'],
    [/remo/i, 'remo_unilateral'], [/p[aá]jaro/i, 'pajaros'], [/martillo/i, 'curl_martillo'], [/curl de mu[ñn]eca/i, 'curl_muneca'], [/curl/i, 'curl_supino'],
    [/press/i, 'press_unilateral'], [/tr[ií]ceps/i, 'triceps_overhead'], [/laterales/i, 'laterales'], [/encogimiento/i, 'encogimientos_mancuerna'],
    [/granjero/i, 'granjero'], [/maleta/i, 'maleta'], [/sobre la cabeza.*paseo|paseo.*cabeza/i, 'overhead_carry'], [/l-?sit/i, 'lsit_suelo'],
    [/y-?t-?w/i, 'ytw_pie'], [/retracci/i, 'retracciones_escapulares_pie'], [/c[ií]rculos de brazos|movilidad/i, 'movilidad_brazos'], [/sujeci[oó]n|agarre/i, 'agarre_estatico_mancuernas']
  ];
  function clave(id, nombre) {
    if (id && LIB[id]) return id;
    if (nombre) for (const [re, k] of PALABRAS) if (re.test(nombre)) return k;
    return null;
  }
  const cache = {};
  function spec(k) {
    if (!k) return null;
    const sp = k.startsWith('combo:') ? (cache[k] || (cache[k] = combo(k.slice(6)))) : k.startsWith('sombra:') ? (cache[k] || (cache[k] = Object.assign(combo(k.slice(7)), { p: {} }))) : LIB[k] || null;
    if(sp)sp._accion=k;
    if (sp && !sp._mz) sp._mz = mzMapa(musculos(k, sp));
    return sp;
  }
  // encuadre automático: viewBox ajustado a todo el recorrido del movimiento
  function caja(sp) {
    if (sp._vb) return sp._vb;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    const add_ = (x, y, r = 0) => { x0 = Math.min(x0, x - r); y0 = Math.min(y0, y - r); x1 = Math.max(x1, x + r); y1 = Math.max(y1, y + r); };
    const poses = [];
    sp.f.forEach((f, i) => { poses.push(f.p); poses.push(mezclar(sp.f[(i - 1 + sp.f.length) % sp.f.length].p, f.p, 0.5)); });
    for (const p of poses) {
      const g = geo(p, sp);
      for (const q of [g.hip, g.sh, g.shN, g.shF, g.hpN, g.hpF, g.knN, g.knF, g.anN, g.anF, g.toeN, g.toeF, g.elN, g.elF]) add_(q[0], q[1], 4.5);
      for (const q of [g.haN, g.haF]) add_(q[0], q[1], (sp.db || []).length ? 5.5 : 3);
      add_(g.hd[0], g.hd[1], 7.5);
      if (!g.fr) { const bk = sub(g.hd, mul(g.f, 12)); add_(bk[0], bk[1] + 6, 1); }
    }
    const pr = sp.p || {};
    if (sp._accion==='saltar_cuerda'){add_(37,5);add_(133,103)}
    if (pr.barra) { add_(40, -2); add_(124, BY + 3); }
    if (pr.barraF) { add_(36, -2); add_(124, BY + 7); }
    if (pr.saco) { add_(112, -2); add_(Biomecanica.rectos(sp._accion)?120:135, 70); }
    if (pr.pared != null) { add_(pr.pared, 6); add_(pr.pared + 5, G); }
    if (pr.caja) { add_(28, 80); add_(50, 102); }
    const pad = 4; x0 -= pad; y0 -= pad; x1 += pad; y1 += pad;
    if (pr.suelo !== false) y1 = Math.max(y1, G + 6);
    let w = x1 - x0, h = y1 - y0;
    if (w < 72) { x0 -= (72 - w) / 2; w = 72; }
    if (h < 46) { y0 -= 46 - h; h = 46; }
    if (w / h > 3) { const nh = w / 3; y0 -= nh - h; h = nh; }
    return (sp._vb = [x0, y0, w, h].map(n => n.toFixed(1)).join(' '));
  }
  const svg = (k, cls = '') => { const sp = k && spec(k); return sp ? `<svg class="fig ${cls}" viewBox="${caja(sp)}" data-fig="${esc(k)}" role="img" aria-label="Demostración del movimiento"></svg>` : ''; };

  /* ---------- motor: solo anima lo que está a la vista ---------- */
  const vivos = new Map(); let raf = null, ultimo = 0;
  const animar = () => (typeof S === 'undefined' || !S || S.ajustes.animaciones !== false && !S.kage?.ahorro) && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  function pintar(el, ahora) {
    const sp = spec(el.dataset.fig); if (!sp) return;
    const t0 = +(el.dataset.t0 || 0);
    const p = animar() ? poseEn(sp, ahora - t0) : sp.f[Math.min(sp.f.length - 1, sp.est ?? 1)].p;
    el.innerHTML = dibujar(p, sp, animar() ? ahora - t0 : 0);
  }
const observados=new Set();
  function limpiar(){
    for (const el of observados)if(!el.isConnected){io?.unobserve(el);observados.delete(el);vivos.delete(el)}
    for (const el of vivos.keys())if(!el.isConnected)vivos.delete(el)
  }
  function despertar(){
    if(!raf&&vivos.size&&!document.hidden)raf=requestAnimationFrame(bucle)
  }
  function bucle(ahora) {
    raf=null;
    if(document.hidden)return;
    if(ahora-ultimo<33){despertar();return}
    ultimo=ahora;
    const dialogo=document.querySelector('#modal:not(.hidden)')?.id==='modal';
    const reloj=document.querySelector('#timer:not(.hidden)')?.id==='timer';
    let visible=false;
    for(const el of vivos.keys()){
      if(!el.isConnected){vivos.delete(el);continue}
      if(el.classList.contains('hidden'))continue;
      if(dialogo&&!el.closest?.('#modal'))continue;
      if(!dialogo&&reloj){
        if(el.id==='tmFig'&&($('#timer').classList.contains('dmini')||$('#timer').classList.contains('r9timer')||Timer.sq?.pausado))continue;
        if(el.id!=='tmFig'&&!$('#timer').classList.contains('dmini'))continue
      }
      const dinamica=spec(el.dataset.fig)?.f.length>1;
      if(dinamica)visible=true;
      if((dinamica&&animar())||!el.innerHTML)pintar(el,ahora)
    }
    if(visible&&animar())despertar()
  }
  const io=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(ents=>{
    for(const e of ents){if(e.isIntersecting&&e.target.isConnected&&observados.has(e.target))vivos.set(e.target,1);else vivos.delete(e.target)}
    despertar()
  }):null;
  function montar(raiz=document) {
    limpiar();
    const ahora=performance.now();
    raiz.querySelectorAll('svg.fig[data-fig]:not([data-m])').forEach(el=>{
      el.dataset.m=1;el.dataset.t0=ahora;
      if(io){observados.add(el);io.observe(el)}
      else {pintar(el,ahora);vivos.set(el,1)}
    });
    despertar()
  }
  function poner(el,k){
    if(!el)return;
    const sp=spec(k);el.classList.toggle('hidden',!sp);if(!sp){vivos.delete(el);return}
    const ahora=performance.now();el.dataset.fig=k;el.setAttribute('viewBox',caja(sp));el.dataset.t0=ahora;
    pintar(el,ahora);vivos.set(el,1);despertar()
  }
  document.addEventListener('visibilitychange',despertar);

  return { limpiar, despertar, clave, svg, montar, poner, spec, LIB, golpe, dibujar, geo, poseEn, mapa, musculos, NOMBRES, caja };
})();

