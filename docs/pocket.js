/* The drawing on the front page: a section through an invented protein pocket with the vitamin biotin in it, twice.
   Ivory: the deposited pose. Orange: the predicted pose, which the visitor moves. The RMSD is computed from the coordinates below.
   The coordinates of biotin are a computed conformer (RDKit, MMFF94), not taken from an entry of the PDB; the protein is made of random spheres. */
(() => {
  const EL = 'OCOCCCCCSCCNCONC', LIG = [[6.24, -.12, .15], [4.99, .39, .13], [4.78, 1.52, .53], [4, -.59, -.44], [2.58, -.01, -.43], [1.57, -1.01, -1.01], [.16, -.44, -1.15], [-.51, .03, .15], [-.76, -1.31, 1.36], [-2.44, -.82, 1.83], [-2.71, .56, 1.22], [-4.06, .65, .7], [-4.09, .27, -.63], [-5.08, .11, -1.31], [-2.77, .11, -1.05], [-1.88, .68, -.06]];
  const BOND = '0-1 1-2= 1-3 3-4 4-5 5-6 6-7 7-8 8-9 9-10 10-11 11-12 12-13= 12-14 14-15 15-7 15-10'.split(' ').map((b) => [...b.replace('=', '').split('-').map(Number), b.endsWith('=')]);
  const N = LIG.length, LIFT = 3.2, LIMIT = 2, { sin, cos, sqrt, PI, min, max, abs, round, ceil, floor } = Math, clamp = (v, a, b) => max(a, min(b, v));

  /* t = 0: the deposited pose; t = 1: turned round by half a turn in the same pocket. In between the ligand swings out and back in. */
  const pose = (t) => { const c = cos(PI * t), s = sin(PI * t); return LIG.map(([x, y, z]) => [x * c - z * s, y, x * s + z * c + LIFT * s]); };
  const dist = (a, b) => sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2);
  /* RMSD over the heavy atoms. The two oxygens of the acid group are the same chemically, so the better of the two assignments counts. */
  function compare(P) {
    const [a, b] = [[0, 2], [2, 0]].map((o) => { const d = P.map((p, i) => dist(p, LIG[i === 0 ? o[0] : i === 2 ? o[1] : i])); return { d, swap: o[0] === 2, rmsd: sqrt(d.reduce((s, v) => s + v * v, 0) / N) }; });
    return a.rmsd <= b.rmsd ? a : b;
  }
  const TAB = Array.from({ length: 401 }, (_, i) => compare(pose(i / 400)).rmsd), TOP = TAB[400];
  const tOf = (r) => { let i = 1; while (i < 400 && TAB[i] < r) i++; return clamp((i - 1 + (r - TAB[i - 1]) / (TAB[i] - TAB[i - 1])) / 400, 0, 1); };

  /* the protein: random spheres, never closer than 2.4 angstrom, inside a round body, outside the space the ligand needs */
  let seed = 20261223; const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const body = (x, y, z) => { const u = x - .4, w = z + 9.4, a = Math.atan2(w, u); return sqrt(u * u + y * y + w * w) < 17.4 + .9 * sin(3 * a + .4) + .5 * sin(5 * a + y * .35) + .4 * sin(y * .7 + 2 * a); };
  const PROT = (() => {
    const path = [], out = [], D = 2.4, cell = new Map(), key = (a, b, c) => (a + 40) * 10000 + (b + 40) * 100 + c + 40; for (let i = 0; i <= 20; i++) path.push(...pose(i / 20));
    for (let n = 0; n < 70000; n++) {
      const p = [rnd() * 38 - 19, rnd() * 38 - 19, rnd() * 39 - 29.5]; if (!body(...p)) continue;
      const g = p.map((v) => floor(v / D)); let ok = true;
      for (let a = -1; a < 2 && ok; a++) for (let b = -1; b < 2 && ok; b++) for (let c = -1; c < 2 && ok; c++) for (const q of cell.get(key(g[0] + a, g[1] + b, g[2] + c)) || []) if (dist(p, q) < D) { ok = false; break; }
      if (!ok || path.some((q) => dist(p, q) < 3.3) || (p[2] > 2.2 && abs(p[1]) < 4.4 && p[0] > -4 && p[0] < 6.6)) continue;
      const u = rnd(), k = key(...g); p.push(u < .63 ? 0 : u < .81 ? 1 : 2); out.push(p); cell.has(k) ? cell.get(k).push(p) : cell.set(k, [p]);
    }
    return out;
  })();

  const hold = document.querySelector('#scene'), canvas = hold?.querySelector('canvas'); if (!canvas) return; const ctx = canvas.getContext('2d');
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), pack = (c) => (255 << 24 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0;
  const SEA = pack(hex('#06232a')), LINE = pack(hex('#02121a')), CAP = ['#1b5a5f', '#1f5c74', '#2a6358'].map((c) => pack(hex(c))), FILL = pack(hex('#0f3d45')), CLINE = pack(hex('#0c343c')), WALL = ['#a3dcd0', '#97c6ea', '#cbe6b4'].map(hex), DEEP = hex('#0b3a43');
  const INK = { C: ['#fdf7e6', '#ff8412'], N: ['#8db7ff', '#4f8bff'], O: ['#ff9384', '#ff4636'], S: ['#f8df66', '#f5c816'] }; for (const k in INK) INK[k] = INK[k].map(hex);
  const PLANE = -1.15, RAD = [1.86, 1.68, 1.62], ATOM = (i) => EL[i] === 'C' ? .42 : .52, FRONT = [-.14, .34];
  let [yaw, pitch] = FRONT, r = 0, conf = 0, t = 0, W = 0, H = 0, S = 20, cx = 0, cy = 0, base = null, fresh = true, was = null, later = 0, raf = 0, coarse = .6;
  const view = ([x, y, z]) => { const a = cos(yaw), b = sin(yaw), c = cos(pitch), d = sin(pitch), X = x * a - y * b, Y = x * b + y * a; return [X, z * c + Y * d, z * d - Y * c]; };
  const WIDE = max(...PROT.map((p) => RAD[p[3]] - view(p)[0])); // how far the protein reaches to the left of its middle, in ångström

  /* spheres into a depth buffer. With a plane: what lies in front of it is cut away, what crosses it shows a flat cut. */
  function balls(list, w, h, s, ox, oy, Z, ID, plane, pad) {
    for (const [X, Y, V, r0, id] of list) {
      const R = r0 + pad; if (pad && (V - R > plane)) continue; const px = ox + X * s, py = oy - Y * s, R2 = R * R, less = R2 - r0 * r0, dz2 = (plane - V) ** 2, y1 = min(h - 1, floor(py + R * s - .5));
      for (let y = max(0, ceil(py - R * s - .5)); y <= y1; y++) {
        const dy = (y + .5 - py) / s, hh = R2 - dy * dy; if (hh <= 0) continue; const e = sqrt(hh) * s, x0 = max(0, ceil(px - e - .5)), x1 = min(w - 1, floor(px + e - .5)); let k = y * w + x0, dx = (x0 + .5 - px) / s;
        for (let x = x0; x <= x1; x++, k++, dx += 1 / s) {
          const q2 = hh - dx * dx, q = q2 - less; let z, i = id;
          if (!pad) { if (q <= 0) continue; z = V + sqrt(q); } else if (q > dz2) z = plane + .001 * (q - dz2); else if (q2 > dz2) { z = plane - .02; i = -2; } else if (V < plane && q > 0) z = V + sqrt(q); else continue;
          if (z > Z[k]) { Z[k] = z; ID[k] = i; }
        }
      }
    }
  }
  function protein(q) {
    const w = round(W * q), h = round(H * q), s = S * q, ox = cx * q, oy = cy * q, Z = new Float32Array(w * h).fill(-99), ID = new Int16Array(w * h).fill(-1), out = new Uint32Array(w * h).fill(SEA);
    balls(PROT.map((p, i) => [...view(p), RAD[p[3]], i]), w, h, s, ox, oy, Z, ID, PLANE, .6);
    /* soft shadow: compare the depth with a blurred copy of it */
    const g = max(2, round(4 * q)), bw = ceil(w / g), bh = ceil(h / g), B = new Float32Array(bw * bh), C = new Float32Array(bw * bh), n = max(1, round(1.5 * s / g));
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) B[y * bw + x] = max(PLANE - 9, Z[min(h - 1, y * g + (g >> 1)) * w + min(w - 1, x * g + (g >> 1))]);
    for (let it = 0; it < 2; it++) {
      for (let y = 0; y < bh; y++) { let a = 0; for (let x = -n; x <= n; x++) a += B[y * bw + clamp(x, 0, bw - 1)]; for (let x = 0; x < bw; x++) { C[y * bw + x] = a / (2 * n + 1); a += B[y * bw + min(bw - 1, x + n + 1)] - B[y * bw + max(0, x - n)]; } }
      for (let x = 0; x < bw; x++) { let a = 0; for (let y = -n; y <= n; y++) a += C[clamp(y, 0, bh - 1) * bw + x]; for (let y = 0; y < bh; y++) { B[y * bw + x] = a / (2 * n + 1); a += C[min(bh - 1, y + n + 1) * bw + x] - C[max(0, y - n) * bw + x]; } }
    }
    const o = max(1, round(.7 * q)), soft = (x, y) => { const u = clamp(x / g - .5, 0, bw - 1.001), v = clamp(y / g - .5, 0, bh - 1.001), i = u | 0, l = v | 0, a = u - i, b = v - l, m = l * bw + i; return (B[m] * (1 - a) + B[m + 1] * a) * (1 - b) + (B[m + bw] * (1 - a) + B[m + bw + 1] * a) * b; };
    for (let y = 0, k = 0; y < h; y++) for (let x = 0; x < w; x++, k++) {
      const id = ID[k], a = x >= o ? k - o : k, b = x < w - o ? k + o : k, c = y >= o ? k - o * w : k, d = y < h - o ? k + o * w : k, z = Z[k];
      if (id === -1) { if (ID[a] !== -1 || ID[b] !== -1 || ID[c] !== -1 || ID[d] !== -1) out[k] = LINE; continue; }
      if (z > PLANE - .03) { const e = PLANE - .03; out[k] = Z[a] < e || Z[b] < e || Z[c] < e || Z[d] < e ? LINE : id === -2 ? FILL : ID[a] !== id || ID[c] !== id ? CLINE : CAP[PROT[id][3]]; continue; }
      const e = z - .9; if (Z[a] < e || Z[b] < e || Z[c] < e || Z[d] < e) { out[k] = LINE; continue; }
      const f = min(.95, .04 + .8 * clamp((soft(x, y) - z) / 4.4, 0, 1) + .5 * clamp((PLANE - z) / 12, 0, 1) + (ID[a] !== id || ID[c] !== id ? .34 : 0)), u = WALL[PROT[id][3]];
      out[k] = 255 << 24 | (u[2] + (DEEP[2] - u[2]) * f) << 16 | (u[1] + (DEEP[1] - u[1]) * f) << 8 | (u[0] + (DEEP[0] - u[0]) * f);
    }
    fresh = true; return { q, w, h, s, ox, oy, Z, ID, out };
  }
  function ligand() {
    const { q, w, h, s, ox, oy, Z, ID, out } = base, P = [LIG, pose(t)].map((l) => l.map(view)), L = [], still = r < .02;
    P.forEach((A, m) => {
      if (still && !m) return; const near = m * .03;
      A.forEach((p, i) => L.push([p[0], p[1], p[2] + near, ATOM(i), m * 100 + i]));
      for (const [i, j, two] of BOND) {
        const a = A[i], b = A[j], n = ceil(dist(a, b) / .08), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, ux = two ? -dy / l * .18 : 0, uy = two ? dx / l * .18 : 0;
        for (let u = 1; u < n; u++) { const f = u / n, id = m * 100 + (f < .5 ? i : j), x = a[0] + dx * f, y = a[1] + dy * f, z = a[2] + (b[2] - a[2]) * f + near; if (two) L.push([x + ux, y + uy, z, .125, id], [x - ux, y - uy, z, .125, id]); else L.push([x, y, z, .21, id]); }
      }
    });
    const X = L.map((b) => ox + b[0] * s), Y = L.map((b) => oy - b[1] * s), m = ceil(.7 * s), x0 = clamp(floor(min(...X)) - m, 0, w), x1 = clamp(ceil(max(...X)) + m, 0, w), y0 = clamp(floor(min(...Y)) - m, 0, h), y1 = clamp(ceil(max(...Y)) + m, 0, h), rw = x1 - x0, rh = y1 - y0;
    if (fresh) { if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } ctx.putImageData(new ImageData(new Uint8ClampedArray(out.buffer), w, h), 0, 0); fresh = false; was = null; }
    /* only the part around the ligand is drawn again */
    const u0 = was ? min(x0, was[0]) : x0, v0 = was ? min(y0, was[1]) : y0, uw = max(1, (was ? max(x1, was[2]) : x1) - u0), uh = max(1, (was ? max(y1, was[3]) : y1) - v0), img = ctx.createImageData(uw, uh), pic = new Uint32Array(img.data.buffer); was = [x0, y0, x1, y1]; for (let y = 0; y < uh; y++) pic.set(out.subarray((y + v0) * w + u0, (y + v0) * w + u0 + uw), y * uw);
    const zz = new Float32Array(rw * rh), ii = new Int16Array(rw * rh).fill(-1);
    for (let y = 0; y < rh; y++) zz.set(Z.subarray((y + y0) * w + x0, (y + y0) * w + x1), y * rw);
    balls(L, rw, rh, s, ox - x0, oy - y0, zz, ii, 0, 0);
    const o = max(1, round(.75 * q));
    for (let y = o; y < rh - o; y++) for (let x = o, k = y * rw + o; x < rw - o; x++, k++) {
      const id = ii[k]; if (id < 0) continue; const who = id >= 100 ? 1 : 0, i = id % 100, z = zz[k], at = (y + y0 - v0) * uw + x + x0 - u0; let edge = false;
      for (const n of [k - o, k + o, k - o * rw, k + o * rw]) { const e = ii[n]; if (e < 0 || ((e >= 100 ? 1 : 0) !== who ? z - zz[n] > .12 : z - zz[n] > .62)) { edge = true; break; } }
      if (edge) { pic[at] = LINE; continue; }
      const p = P[who][i], R = ATOM(i), dx = (x + x0 + .5 - ox) / s - p[0], dy = (oy - y - y0 - .5) / s - p[1], d2 = dx * dx + dy * dy, c = INK[EL[i]][who]; let f = 1;
      if (d2 < R * R) { const v = (-.42 * dx + .62 * dy + .66 * sqrt(R * R - d2)) / R; f = v > .94 ? 1.18 : v > .3 ? 1 : .8; }
      pic[at] = 255 << 24 | min(255, c[2] * f) << 16 | min(255, c[1] * f) << 8 | min(255, c[0] * f);
    }
    ctx.putImageData(img, u0, v0);
    /* a dotted line from every atom to its place in the deposited pose: the distances that go into the RMSD */
    if (r > .5) { const { swap } = compare(pose(t)); ctx.save(); ctx.scale(q, q); ctx.lineWidth = 1.4; ctx.strokeStyle = '#ffdca6'; ctx.setLineDash([1.5, 3.5]); ctx.beginPath(); P[1].forEach((p, i) => { const g = P[0][swap && i === 0 ? 2 : swap && i === 2 ? 0 : i]; ctx.moveTo(cx + g[0] * S, cy - g[1] * S); ctx.lineTo(cx + p[0] * S, cy - p[1] * S); }); ctx.stroke(); ctx.restore(); }
  }
  const fine = () => min(2, window.devicePixelRatio || 1, sqrt(3e6 / (W * H)));
  function draw(turning) {
    cancelAnimationFrame(raf); clearTimeout(later);
    raf = requestAnimationFrame(() => { if (!W || !H) return; if (turning || !base) { const a = performance.now(); base = protein(turning ? min(coarse, fine()) : fine()); if (turning) coarse = clamp(coarse * sqrt(30 / max(6, performance.now() - a)), .4, 1); } ligand(); });
    if (turning) later = setTimeout(() => { base = null; draw(false); }, 160);
  }
  function size() { const b = hold.getBoundingClientRect(), c = getComputedStyle(hold), v = (k, d) => +c.getPropertyValue(k) || d; W = round(b.width); H = round(b.height); S = v('--zoom', 24); cx = W * v('--x', .5); cy = H * v('--y', .5);
    /* beside the text: as large as fits, and never behind the words */
    const say = $('.say')?.getBoundingClientRect(); if (say?.width) { const from = say.right - b.left + 20; S = min(S, (W - from - 14) / (WIDE + 7.6)); cx = max(cx, from + WIDE * S); }
    hold.parentElement.style.setProperty('--two', `${2 * S}px`); base = null; draw(false); }

  /* ---- the map: distance on one side, stated confidence on the other */
  const $ = (s) => document.querySelector(s), map = $('#map'), xs = $('#pose'), x2 = $('#pose2'), ys = $('#conf'), MAXR = 7.5;
  const words = () => {
    const sure = conf >= 50, right = r <= LIMIT; if (r > TOP - .06) return `Turned round. The ligand fills the same pocket, but no atom is in its place. The model is ${sure ? 'sure of it' : 'not sure'}.`;
    return `${right ? 'Right' : 'Wrong'} by the usual rule: the RMSD is ${right ? 'at most' : 'above'} 2\u00a0Å. The model is ${sure ? 'sure of it' : 'not sure'}.`;
  };
  /* the distances of the single atoms on one axis, the RMSD as a line through them */
  const box = $('#strip'); function strip() {
    const w = box.clientWidth; if (!w) return; const X = (v) => 9 + v / 13 * (w - 18), { d } = compare(pose(t)), o = d.map((v, i) => [X(v), i]).sort((a, b) => a[0] - b[0]), lev = []; let s = '';
    for (const [x, i] of o) { let l = 0; while (lev[l] !== undefined && lev[l] > x - 15) l++; lev[l] = x; s += `<circle cx="${x.toFixed(1)}" cy="${98 - Math.min(l, 6) * 13}" r="6.5" fill="${EL[i] === 'C' ? '#ff8412' : EL[i] === 'N' ? '#4f8bff' : EL[i] === 'O' ? '#ff4636' : '#f5c816'}" stroke="#08191e" stroke-width="1.3"/>`; }
    for (let v = 0; v <= 12; v += 2) s += `<path d="M${X(v)} 106v5" stroke="var(--ink)"/><text x="${X(v)}" y="126" text-anchor="middle">${v}</text>`;
    x2.style.width = `${X(TOP) + 9}px`; const m = X(r), side = m > w - 110 ? 'end' : 'start';
    box.innerHTML = `<svg width="${w}" height="132" viewBox="0 0 ${w} 132" aria-hidden="true"><path d="M0 106H${w}" stroke="var(--ink)" stroke-width="1.5"/><path d="M${X(2)} 106V20" stroke="var(--ink)" stroke-dasharray="4 4"/>${s}<path d="M${m} 112V3" stroke="var(--ink)" stroke-width="3"/><text x="${m + (side === 'end' ? -8 : 8)}" y="14" text-anchor="${side}" style="font-weight:700">RMSD ${r.toFixed(2)}</text></svg>`;
  }
  let talk = 0;
  function put(nr, nc, from) {
    r = clamp(nr, 0, TOP); conf = clamp(nc, 0, 100); t = tOf(r); const st = map.style; st.setProperty('--px', `${r / MAXR * 100}%`); st.setProperty('--py', `${100 - conf}%`);
    if (from !== xs) xs.value = r; if (from !== x2) x2.value = r; if (from !== ys) ys.value = conf; for (const e of [xs, x2]) e.setAttribute('aria-valuetext', `RMSD ${r.toFixed(1)} ångström`); ys.setAttribute('aria-valuetext', conf >= 50 ? 'sure' : 'not sure');
    map.dataset.at = (conf >= 50 ? 'sure' : 'unsure') + (r <= LIMIT ? '-right' : '-wrong'); $('#rmsd').textContent = `${r.toFixed(2)} Å`; clearTimeout(talk); talk = setTimeout(() => { $('#live').textContent = `RMSD ${r.toFixed(1)} Å. ${words()}`; }, 500); $('#say').textContent = words(); strip(); draw(false);
  }
  xs.max = x2.max = TOP.toFixed(2); for (const e of [xs, x2]) e.addEventListener('input', () => put(+e.value, conf, e)); ys.addEventListener('input', () => put(r, +ys.value, ys));
  const field = map.querySelector('.field'), at = (e) => { const b = field.getBoundingClientRect(); put((e.clientX - b.left) / b.width * MAXR, 100 - (e.clientY - b.top) / b.height * 100); };
  field.addEventListener('pointerdown', (e) => { field.setPointerCapture(e.pointerId); at(e); }); field.addEventListener('pointermove', (e) => { if (field.hasPointerCapture(e.pointerId)) at(e); });

  /* ---- turning the scene */
  let last = null; const turn = (a, b) => { yaw += a; pitch = clamp(pitch + b, -1.45, 1.45); draw(true); };
  canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); last = [e.clientX, e.clientY]; });
  canvas.addEventListener('pointermove', (e) => { if (!last || !canvas.hasPointerCapture(e.pointerId)) return; turn((e.clientX - last[0]) * .008, (e.clientY - last[1]) * .008); last = [e.clientX, e.clientY]; });
  hold.addEventListener('keydown', (e) => { const d = { ArrowLeft: [-.12, 0], ArrowRight: [.12, 0], ArrowUp: [0, -.12], ArrowDown: [0, .12] }[e.key]; if (d) { e.preventDefault(); turn(...d); } });
  $('#front')?.addEventListener('click', () => { [yaw, pitch] = FRONT; base = null; draw(false); });
  let free = false; window.pocket = { put: (...a) => { free = false; put(...a); }, turn, compare, pose, tOf, TOP, LIG, EL, BOND, state: () => ({ r, conf, t, yaw, pitch, atoms: PROT.length, coarse }) };
  /* at the start the ligand swings out once, so that one sees what the slider does */
  const goal = +xs.value, level = +ys.value, calm = matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden; let start = 0; free = !calm; const stop = () => { free = false; };
  ['pointerdown', 'keydown', 'input'].forEach((n) => addEventListener(n, stop, { capture: true, once: true }));
  put(calm ? goal : 0, level); if (!calm) requestAnimationFrame(function go(now) { if (!free) return; start ||= now + 350; const f = clamp((now - start) / 1100, 0, 1); put(goal * f * f * (3 - 2 * f), level); if (f < 1) requestAnimationFrame(go); });
  new ResizeObserver(size).observe(hold); new ResizeObserver(strip).observe(box); document.fonts?.ready.then(strip);
})();
