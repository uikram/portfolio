/* M4: the PEARL evidence map as a unit visualization. One dot = one factor-study pair (350 in all).
   The same dots rearrange between four views, so a pair can be followed from one to the next. */
(function () {
  const E = window.EVIDENCE, { h } = window.UI;
  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const COL = { b: '#3987e5', p: '#d95926', n: '#56657d' }, ALPHA = [1, 0.62, 0.4];
  const sum = a => a.reduce((x, y) => x + y, 0);
  const DOM = E.domains.map(([k, name, studies]) => {
    const fs = E.factors.filter(f => f[0] === k), n = sum(fs.map(f => sum(f.slice(2))));
    return { k, name, studies, factors: fs.length, n, sig: sum(fs.map(f => f[2] + f[5] + f[8])) };
  });
  const dIdx = k => DOM.findIndex(d => d.k === k);

  /* one record per pair: dir b|p|m|n, tier 0..2 */
  function units() {
    const u = [];
    E.factors.forEach((f, fi) => {
      const c = f.slice(2); let up = 0, down = 0, rest = 0;
      const add = (dir, tier, n) => { for (let i = 0; i < n; i++) u.push({ f: fi, d: dIdx(f[0]), dir, tier,
        slot: dir === 'b' ? up++ : dir === 'p' ? down++ : rest++ }); };
      [0, 1, 2].forEach(t => add('b', t, c[t])); [0, 1, 2].forEach(t => add('p', t, c[3 + t])); [0, 1, 2].forEach(t => add('m', t, c[6 + t]));
      add('n', 0, c[9]);
    });
    /* rank inside the domain: p<0.05 first, so significant pairs form the core of each cluster */
    DOM.forEach((_, d) => u.filter(x => x.d === d)
      .sort((a, b) => (a.dir === 'n' ? 9 : a.tier) - (b.dir === 'n' ? 9 : b.tier) || a.dir.localeCompare(b.dir) || a.f - b.f)
      .forEach((x, i) => { x.rank = i; }));
    return u;
  }

  const spiral = (i, c) => { const a = i * 2.399963, r = c * Math.sqrt(i + 0.5); return [Math.cos(a) * r, Math.sin(a) * r]; };

  /* Each layout returns {pos(u) -> [x, y], r, under(ctx), over(ctx)} in CSS pixels. */
  const LAYOUTS = {
    volume(W, H, small) {
      const gap = small ? 7 : 16, pad = small ? 10 : 20;
      const c = Math.min((W - 2 * pad - 4 * gap) / sum(DOM.map(d => 2 * Math.sqrt(d.n))), H / 34), cy = small ? H * 0.52 : H * 0.44;
      let x = (W - sum(DOM.map(d => 2 * c * Math.sqrt(d.n))) - 4 * gap) / 2;
      const cx = DOM.map(d => { const r = c * Math.sqrt(d.n), m = x + r; x += 2 * r + gap; return m; });
      const base = cy + c * Math.sqrt(170);
      return { r: c * 0.76, pos: u => { const s = spiral(u.rank, c); return [cx[u.d] + s[0], cy + s[1]]; },
        over(g) { DOM.forEach((d, i) => {
          if (small) return text(g, d.k, cx[i], base + 13, 11, '#e2e8f0', 'center', 600);
          text(g, W < 480 ? d.k : d.name, cx[i], base + 26, 12.5, '#f1f5f9', 'center', 600);
          text(g, d.n + (W < 480 ? '' : ' pairs'), cx[i], base + 43, 11.5, '#94a3b8');
          if (W >= 480) text(g, d.factors + ' factors', cx[i], base + 58, 11.5, '#94a3b8');
        }); } };
    },
    direction(W, H, small) {
      const left = small ? 8 : 50, right = small ? 8 : 12, top = small ? 36 : 40, bot = small ? 6 : 12;
      const cw = (W - left - right) / 52, gapY = small ? 6 : 24, ph = (H - top - bot - gapY) / 47.5, r = Math.min(cw, ph) * 0.44;
      const x = f => left + (f + 0.5 + dIdx(E.factors[f][0])) * cw, zero = top + 10 * ph, rest = zero + 12 * ph + gapY + 2;
      return { r, pos: u => [x(u.f), u.dir === 'b' ? zero - (u.slot + 0.6) * ph : u.dir === 'p' ? zero + (u.slot + 0.6) * ph : rest + (u.slot + 0.5) * ph], x, cw,
        under(g) {
          DOM.forEach((d, i) => {
            const a = E.factors.findIndex(f => f[0] === d.k), x0 = x(a) - cw / 2, x1 = x(a + d.factors - 1) + cw / 2;
            g.fillStyle = 'rgba(148,163,184,0.05)'; g.fillRect(x0, top - 4, x1 - x0, H - top - bot + 8);
            g.fillStyle = 'rgba(226,232,240,0.5)'; g.fillRect(x0, zero - 0.5, x1 - x0, 1);
            text(g, small || W < 520 ? d.k : d.k + ' ' + (d.factors * cw > 78 ? d.name : ''), (x0 + x1) / 2, top - (small ? 10 : 14), small ? 9 : 11.5, '#e2e8f0', 'center', 600);
          });
          if (!small) { text(g, 'better', left - 8, zero - 5 * ph, 11, '#cbd5e1', 'right'); text(g, 'poorer', left - 8, zero + 6 * ph, 11, '#cbd5e1', 'right');
            text(g, 'mixed', left - 8, rest + 9, 11, '#94a3b8', 'right'); text(g, 'or n.s.', left - 8, rest + 23, 11, '#94a3b8', 'right'); }
        } };
    },
    consistency(W, H, small) {
      const L = small ? 14 : 46, B = small ? 14 : 40, T = small ? 14 : 22, R = small ? 10 : 24, c = Math.min(W / 172, H / 100) * (small ? 1.05 : 1);
      const X = v => L + v / 190 * (W - L - R), Y = v => H - B - (v - 15) / 70 * (H - B - T);
      const P = DOM.map(d => [X(d.n), Y(100 * d.sig / d.n)]);
      return { r: c * 0.78, pos: u => { const s = spiral(u.rank, c); return [P[u.d][0] + s[0], P[u.d][1] + s[1]]; },
        under(g) {
          g.strokeStyle = 'rgba(148,163,184,0.13)'; g.lineWidth = 1;
          [25, 50, 75].forEach(v => { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - R, Y(v)); g.stroke(); if (!small) text(g, v + '%', L - 8, Y(v), 11, '#94a3b8', 'right'); });
          if (!small) { [50, 100, 150].forEach(v => text(g, String(v), X(v), H - B + 14, 11, '#94a3b8'));
            text(g, 'factor–study pairs in the domain →', W - R, H - 9, 11, '#94a3b8', 'right'); text(g, '↑ share reaching p < 0.05', 8, 11, 11, '#94a3b8', 'left'); }
        },
        over(g) { DOM.forEach((d, i) => {
          const rr = c * Math.sqrt(d.n) + (small ? 4 : 9);
          if (small) return text(g, d.k, P[i][0] + (i === 3 ? -rr - 2 : rr), P[i][1], 10, '#f1f5f9', i === 3 ? 'right' : 'left', 600);
          /* Physiology labels to the left and Relationships below, so no two labels meet */
          const al = i === 0 ? 'right' : i === 3 ? 'center' : 'left', x = P[i][0] + (i === 0 ? -rr : i === 3 ? 0 : rr), y = P[i][1] + (i === 3 ? rr + 4 : -7);
          text(g, d.name, x, y, 12.5, '#f1f5f9', al, 600);
          text(g, Math.round(100 * d.sig / d.n) + '%  (' + d.sig + '/' + d.n + ')', x, y + 16, 11.5, '#94a3b8', al);
        }); } };
    },
    together(W, H, small) {
      const c = Math.min(W / 190, H / 108), cx = W / 2, cy = H * (small ? 0.54 : 0.53), rx = Math.min(W * 0.36, H * 0.62), ry = H * 0.34;
      const P = DOM.map((_, i) => { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
      const edges = Object.entries(E.together).map(([k, n]) => [dIdx(k[0]), dIdx(k[1]), n]);
      return { r: c * 0.78, pos: u => { const s = spiral(u.rank, c); return [P[u.d][0] + s[0], P[u.d][1] + s[1]]; },
        under(g, t) {
          edges.forEach(([a, b, n]) => {
            g.strokeStyle = `rgba(45,212,191,${0.10 + 0.4 * n / 27})`; g.lineWidth = n / 27 * (small ? 5 : 11);
            g.beginPath(); g.moveTo(...P[a]); g.lineTo(...P[b]); g.stroke();
            const q = (t * 0.16 + a * 0.37 + b * 0.21) % 1, x = P[a][0] + (P[b][0] - P[a][0]) * q, y = P[a][1] + (P[b][1] - P[a][1]) * q;
            g.fillStyle = 'rgba(153,246,228,0.85)'; g.beginPath(); g.arc(x, y, small ? 1.1 : 2, 0, 7); g.fill();
          });
          DOM.forEach((d, i) => { g.fillStyle = '#0c1424'; g.beginPath(); g.arc(P[i][0], P[i][1], c * Math.sqrt(d.n) + 1, 0, 7); g.fill(); });
        },
        over(g) {
          if (!small) edges.forEach(([a, b, n]) => {
            const x = (P[a][0] + P[b][0]) / 2, y = (P[a][1] + P[b][1]) / 2;
            g.fillStyle = '#0c1424'; g.beginPath(); g.arc(x, y, 10.5, 0, 7); g.fill(); text(g, String(n), x, y + 0.5, 11, '#e2e8f0', 'center', 600);
          });
          DOM.forEach((d, i) => {
            const rr = c * Math.sqrt(d.n), low = i === 2 || i === 3;
            if (small) return text(g, d.k, P[i][0] + (i === 0 ? rr + 8 : i < 3 ? rr + 7 : -rr - 7), P[i][1], 10, '#f1f5f9', 'center', 600);
            const y = i === 0 ? P[i][1] - 7 : low ? P[i][1] + rr + 14 : P[i][1] - rr - 24, xx = i === 0 ? P[i][0] + rr + 10 : P[i][0], al = i === 0 ? 'left' : 'center';
            text(g, d.name, xx, y, 12.5, '#f1f5f9', al, 600); text(g, d.studies + ' studies', xx, y + 15, 11.5, '#94a3b8', al);
          });
        } };
    }
  };
  const VIEWS = [
    ['volume', 'Volume', 'Where the evidence is', 'Physiology holds a third of the factors but almost half of the evidence: 170 of 350 pairs. The psychological literature is the smallest, with 28.'],
    ['direction', 'Direction', 'Which way each factor points', 'One column per factor. Duration of diabetes points only to poorer control; self-care adherence only to better. Sex is the most tested factor, and mostly not significant. Hover a column for its name.'],
    ['consistency', 'Consistency', 'Less evidence, more significance', 'The share of pairs reaching p < 0.05 rises from 33% in Physiology to 75% in Emotional as volume falls. This may reflect selective reporting and statistical power.'],
    ['together', 'Studied together', 'Which domains share a study', 'Line width is the number of studies examining both domains. Physiology with Lifestyle appears in 27; Emotional with Autonomy in only 7.']
  ];

  function text(g, s, x, y, px, col, al = 'center', w = 400) {
    g.font = `${w} ${px}px Inter, sans-serif`; g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y);
  }
  const ease = q => q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2;

  function engine(canvas, small) {
    const g = canvas.getContext('2d'), U = units(); let W = 0, H = 0, view = 'volume', lay = null, t = 0, q = 1, fade = 1, hot = -1, vis = true, last = 0;
    U.forEach((u, i) => { u.x = u.y = u.sx = u.sy = 0; u.lag = 0.35 * ((i * 0.618034) % 1); });
    const aim = () => { lay = LAYOUTS[view](W, H, small); U.forEach(u => { [u.tx, u.ty] = lay.pos(u); }); };
    const dot = (u, r) => {
      const off = hot >= 0 && hot !== u.f;
      g.globalAlpha = (off ? 0.18 : 1) * (u.dir === 'n' ? 0.85 : ALPHA[u.tier]);
      if (u.dir === 'm') { [[COL.b, -1], [COL.p, 1]].forEach(([c, s]) => { g.fillStyle = c; g.beginPath(); g.arc(u.x, u.y, r, s * Math.PI / 2, s * Math.PI / 2 + Math.PI); g.fill(); }); }
      else { g.fillStyle = COL[u.dir]; g.beginPath(); g.arc(u.x, u.y, r, 0, Math.PI * 2); g.fill(); }
      g.globalAlpha = 1;
    };
    let rad = 0, rFrom = 0;
    function paint() {
      if (!W) return;
      const k = canvas.width / W; g.setTransform(k, 0, 0, k, 0, 0);
      g.fillStyle = '#0c1424'; g.fillRect(0, 0, W, H);
      const lab = Math.max(0, Math.min(1, (q - 0.55) / 0.45));
      g.globalAlpha = lab; if (lay.under && lab) { g.save(); lay.under(g, t); g.restore(); } g.globalAlpha = 1;
      rad = rFrom + (lay.r - rFrom) * ease(Math.min(1, q));
      U.forEach(u => {
        const e = ease(Math.max(0, Math.min(1, (q * 1.35 - u.lag)))), dx = u.tx - u.sx, dy = u.ty - u.sy, arc = Math.sin(e * Math.PI) * 0.12;
        u.x = u.sx + dx * e - dy * arc; u.y = u.sy + dy * e + dx * arc; dot(u, rad);
      });
      g.globalAlpha = lab; if (lay.over && lab) lay.over(g, t); g.globalAlpha = 1;
    }
    function go(v, instant) { U.forEach(u => { u.sx = u.x; u.sy = u.y; }); rFrom = rad; view = v; hot = -1; aim(); q = REDUCED || instant ? 1 : 0; paint(); }
    new ResizeObserver(() => {
      const r = canvas.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2); if (!r.width) return;
      const first = !W; W = r.width; H = r.height; canvas.width = Math.round(W * d); canvas.height = Math.round(H * d);
      if (first) U.forEach((u, i) => { u.x = u.sx = W / 2 + Math.cos(i * 2.4) * W * 0.7; u.y = u.sy = H / 2 + Math.sin(i * 2.4) * H * 0.9; });
      aim(); q = first && !REDUCED ? 0 : 1; if (first) rFrom = lay.r; paint();
    }).observe(canvas);
    const api = { go, paint, U, onTick: null, get view() { return view; }, get lay() { return lay; }, get W() { return W; }, get r() { return rad; }, hover(f) { if (f !== hot) { hot = f; paint(); } } };
    if (!REDUCED) {
      new IntersectionObserver(es => es.forEach(e => { vis = e.isIntersecting; })).observe(canvas);
      (function frame(now) {
        const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
        if (vis && !document.hidden && W) {
          t += dt; const moving = q < 1; q = Math.min(1, q + dt / 1.5);
          if (moving || view === 'together') paint();
          if (api.onTick) api.onTick(dt);
        }
        requestAnimationFrame(frame);
      })(performance.now());
    }
    return api;
  }

  /* Card thumbnail: plays through the views by itself. */
  function mini(canvas) {
    const e = engine(canvas, true); let i = 0, s = 0;
    e.onTick = dt => { s += dt; if (s > 4.6) { s = 0; i = (i + 1) % VIEWS.length; e.go(VIEWS[i][0]); } };
  }

  const countText = f => {
    const b = sum(f.slice(2, 5)), p = sum(f.slice(5, 8)), m = sum(f.slice(8, 11));
    return [[b, 'better'], [p, 'poorer'], [m, 'mixed'], [f[11], 'not significant']].filter(x => x[0]).map(x => x.join(' ')).join(' · ');
  };

  function lab(canvas, ui) {
    const e = engine(canvas, false); let auto = !REDUCED, s = 0, i = 0;
    const btns = VIEWS.map(([, label], k) => h('button', { class: 'preset', type: 'button', 'aria-pressed': 'false', onclick: () => { auto = false; show(k); } }, label));
    ui.views.append(...btns);
    function show(k, first) {
      i = k; s = 0; const [v, , title, body] = VIEWS[k];
      ui.title.textContent = title; ui.text.textContent = body; ui.tip.classList.remove('on');
      btns.forEach((b, j) => { b.classList.toggle('on', j === k); b.setAttribute('aria-pressed', String(j === k)); });
      if (!first) e.go(v);
    }
    show(0, true);
    e.onTick = dt => { if (auto && (s += dt) > 9) show((i + 1) % VIEWS.length); };
    const point = ev => {
      const r = canvas.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top; let f = -1; s = 0;
      if (e.view === 'direction') { const n = E.factors.findIndex((_, j) => Math.abs(e.lay.x(j) - x) <= e.lay.cw / 2); f = n; }
      else { let best = 14; e.U.forEach(u => { const d = Math.hypot(u.x - x, u.y - y); if (d < best) { best = d; f = u.f; } }); }
      e.hover(f); ui.tip.classList.toggle('on', f >= 0); if (f < 0) return;
      const F = E.factors[f], n = sum(F.slice(2));
      ui.tip.replaceChildren(h('b', {}, F[1]), h('span', {}, `${n} ${n === 1 ? 'study' : 'studies'}: ${countText(F)}`));
      const tw = ui.tip.offsetWidth, th = ui.tip.offsetHeight;
      ui.tip.style.left = Math.max(6, Math.min(r.width - tw - 6, x + (x > r.width / 2 ? -tw - 14 : 14))) + 'px';
      ui.tip.style.top = Math.max(6, Math.min(r.height - th - 6, y - th / 2)) + 'px';
    };
    canvas.addEventListener('pointermove', point); canvas.addEventListener('pointerdown', point);
    canvas.addEventListener('pointerleave', () => { e.hover(-1); ui.tip.classList.remove('on'); });
  }

  /* Plain table of the same data, inside the M4 details. */
  function table() {
    const cell = a => sum(a) || '–';
    return h('details', { class: 'ev-table' }, h('summary', {}, 'All 48 factors as a table'),
      h('div', { class: 'ev-scroll', tabindex: '0' }, h('table', {},
        h('thead', {}, h('tr', {}, ['', 'Factor', 'Studies', 'Better', 'Poorer', 'Mixed', 'n.s.'].map(x => h('th', { scope: 'col' }, x)))),
        h('tbody', {}, E.factors.map(f => h('tr', {}, h('td', {}, f[0]), h('th', { scope: 'row' }, f[1]),
          [sum(f.slice(2)), cell(f.slice(2, 5)), cell(f.slice(5, 8)), cell(f.slice(8, 11)), f[11] || '–'].map(x => h('td', {}, String(x)))))))),
      h('div', { class: 'ch-note' }, 'Better, poorer and mixed include the p < 0.10 and p < 0.15 tiers.'));
  }

  window.PEARL = { lab, mini, table };
})();
