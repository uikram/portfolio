/* Procedural 3D & Scientific Motion Engine (scenes.js)
   All scenes are continuous, off-screen paused, and respect prefers-reduced-motion.
   Clearly synthetic scientific illustrations — never presented as experimental measurements. */
(function () {
  const DPR = Math.min(2, window.devicePixelRatio || 1);
  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function makeCanvas(canvas) {
    const ctx = canvas.getContext('2d');
    let W = 10, H = 10;
    const fit = () => {
      const r = canvas.getBoundingClientRect();
      W = canvas.width = Math.max(10, Math.round(r.width * DPR));
      H = canvas.height = Math.max(10, Math.round(r.height * DPR));
    };
    fit();
    new ResizeObserver(fit).observe(canvas);
    return { ctx, size: () => [W, H] };
  }

  function runLoop(canvas, step) {
    let vis = true, last = performance.now(), t = 0;
    new IntersectionObserver(es => es.forEach(e => { vis = e.isIntersecting; }), { threshold: 0.05 }).observe(canvas);
    function frame(now) {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      if (vis && !document.hidden) {
        if (!REDUCED) t += dt;
        step(t, dt);
      }
      if (!REDUCED) requestAnimationFrame(frame);
    }
    step(0.016, 0.016);
    if (!REDUCED) requestAnimationFrame(frame);
    else new ResizeObserver(() => step(t, 0)).observe(canvas);   // a resize clears the canvas
  }

  function pointer(canvas) {
    const p = { x: 0.5, y: 0.5, inside: false, down: false };
    const set = e => {
      const r = canvas.getBoundingClientRect();
      p.x = (e.clientX - r.left) / Math.max(1, r.width);
      p.y = (e.clientY - r.top) / Math.max(1, r.height);
    };
    canvas.addEventListener('pointermove', e => { set(e); p.inside = true; }, { passive: true });
    canvas.addEventListener('pointerleave', () => { p.inside = false; p.down = false; });
    canvas.addEventListener('pointerdown', e => { set(e); p.inside = true; p.down = true; });
    window.addEventListener('pointerup', () => { p.down = false; });
    return p;
  }

  function phaseColor(v) {
    v = Math.max(0, Math.min(1, v));
    const stops = [[15, 25, 45], [22, 92, 130], [45, 212, 191], [163, 230, 125], [251, 191, 36]];
    const s = v * 4, i = Math.min(3, Math.floor(s)), f = s - i;
    return [
      Math.round(stops[i][0] + (stops[i + 1][0] - stops[i][0]) * f),
      Math.round(stops[i][1] + (stops[i + 1][1] - stops[i][1]) * f),
      Math.round(stops[i][2] + (stops[i + 1][2] - stops[i][2]) * f)
    ];
  }

  /* =========================================================================
     1. HERO: Living 3D Rotating Biological Cell + Scanning Laser + Interference
     ========================================================================= */
  function heroCell3D(canvas) {
    const { ctx, size } = makeCanvas(canvas);
    const ptr = pointer(canvas);

    // Build parametric 3D organic cell mesh (lat/lon vertices)
    const RINGS = 18, SEGS = 28;
    const verts = [];
    for (let i = 0; i <= RINGS; i++) {
      const v = i / RINGS;
      const phi = v * Math.PI;
      for (let j = 0; j < SEGS; j++) {
        const u = j / SEGS;
        const theta = u * Math.PI * 2;
        verts.push({ phi, theta, i, j });
      }
    }

    // 3D orbiting micro-particles
    const particles = Array.from({ length: 75 }, () => ({
      r: 1.25 + Math.random() * 1.45,
      a: Math.random() * Math.PI * 2,
      y: (Math.random() - 0.5) * 1.9,
      sp: (0.08 + Math.random() * 0.16) * (Math.random() < 0.5 ? 1 : -1),
      sz: 1.2 + Math.random() * 2.2,
      col: Math.random() < 0.7 ? '#5eead4' : '#60a5fa'
    }));

    function project(x, y, z, cx, cy, scale) {
      const fov = 3.6;
      const k = fov / (fov + z);
      return { x: cx + x * scale * k, y: cy + y * scale * k, z, k };
    }

    runLoop(canvas, (t) => {
      const [W, H] = size();
      ctx.clearRect(0, 0, W, H);

      // Subtle atmospheric backdrop glow
      const cx = W * 0.52;
      const cy = H * 0.5;
      const scale = Math.min(W, H) * 0.34;

      const bgGlow = ctx.createRadialGradient(cx, cy, scale * 0.08, cx, cy, scale * 1.85);
      bgGlow.addColorStop(0, 'rgba(45, 212, 191, 0.16)');
      bgGlow.addColorStop(0.45, 'rgba(56, 189, 248, 0.08)');
      bgGlow.addColorStop(1, 'rgba(10, 15, 26, 0)');
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, W, H);

      // Expanding holographic interference rings
      for (let r = 0; r < 5; r++) {
        const phase = (t * 0.24 + r * 0.2) % 1;
        const rad = scale * (0.45 + phase * 1.45);
        const alpha = (1 - phase) * 0.26;
        ctx.strokeStyle = r % 2 === 0 ? `rgba(45, 212, 191, ${alpha})` : `rgba(96, 165, 250, ${alpha})`;
        ctx.lineWidth = (1.4 - phase * 0.8) * DPR;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rad, rad * 0.78, -0.25, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Light rays travelling horizontally through the cell
      const scanY = Math.sin(t * 0.75) * 0.92; // -0.92 to +0.92 in 3D space
      const scanScreenY = cy + scanY * scale;
      for (let i = -3; i <= 3; i++) {
        const ly = cy + i * scale * 0.28;
        const g = ctx.createLinearGradient(0, ly, W, ly);
        g.addColorStop(0, 'rgba(96, 165, 250, 0)');
        g.addColorStop(0.35, 'rgba(96, 165, 250, 0.07)');
        g.addColorStop(0.52, 'rgba(45, 212, 191, 0.16)');
        g.addColorStop(0.7, 'rgba(251, 191, 36, 0.07)');
        g.addColorStop(1, 'rgba(96, 165, 250, 0)');
        ctx.strokeStyle = g;
        ctx.lineWidth = 1 * DPR;
        ctx.beginPath();
        ctx.moveTo(0, ly + Math.sin(t * 1.4 + i) * 6 * DPR);
        ctx.quadraticCurveTo(cx, ly + Math.cos(t * 1.1 + i) * 14 * DPR, W, ly - Math.sin(t * 1.2 + i) * 6 * DPR);
        ctx.stroke();
      }

      // 3D rotation angles (continuous + subtle cursor parallax)
      const rotY = t * 0.38 + (ptr.inside ? (ptr.x - 0.5) * 0.7 : 0);
      const rotX = 0.32 + Math.sin(t * 0.25) * 0.18 + (ptr.inside ? (ptr.y - 0.5) * 0.5 : 0);
      const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX), sinX = Math.sin(rotX);

      // Draw back particles (z > 0)
      const projPts = particles.map(p => {
        const a = p.a + t * p.sp;
        const x0 = Math.cos(a) * p.r;
        const z0 = Math.sin(a) * p.r;
        const y0 = p.y + Math.sin(t * 0.8 + p.a) * 0.08;
        const x1 = x0 * cosY - z0 * sinY;
        const z1 = x0 * sinY + z0 * cosY;
        const y2 = y0 * cosX - z1 * sinX;
        const z2 = y0 * sinX + z1 * cosX;
        return { ...project(x1, y2, z2, cx, cy, scale), sz: p.sz, col: p.col };
      });
      projPts.filter(p => p.z > 0).forEach(p => {
        ctx.fillStyle = p.col;
        ctx.globalAlpha = 0.32 * p.k;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.sz * p.k * DPR, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      // Glowing inner nucleus core (3D depth-shifted)
      const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, scale * 0.52);
      coreGrad.addColorStop(0, 'rgba(251, 191, 36, 0.72)');
      coreGrad.addColorStop(0.42, 'rgba(45, 212, 191, 0.35)');
      coreGrad.addColorStop(0.8, 'rgba(56, 189, 248, 0.12)');
      coreGrad.addColorStop(1, 'rgba(10, 15, 26, 0)');
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, scale * 0.56, 0, Math.PI * 2);
      ctx.fill();

      // Compute deformed 3D cell vertices
      const grid = [];
      for (let i = 0; i <= RINGS; i++) {
        grid[i] = [];
        const phi = (i / RINGS) * Math.PI;
        for (let j = 0; j < SEGS; j++) {
          const theta = (j / SEGS) * Math.PI * 2;
          // Organic morphing membrane
          const wobble =
            1 +
            0.11 * Math.sin(3 * theta + t * 0.9) * Math.sin(phi) +
            0.07 * Math.cos(4 * phi - t * 1.1) +
            0.05 * Math.sin(2 * theta - 3 * phi + t * 0.6);
          const x0 = Math.sin(phi) * Math.cos(theta) * wobble * 0.96;
          const y0 = Math.cos(phi) * wobble * 0.86;
          const z0 = Math.sin(phi) * Math.sin(theta) * wobble * 0.96;

          const x1 = x0 * cosY - z0 * sinY;
          const z1 = x0 * sinY + z0 * cosY;
          const y2 = y0 * cosX - z1 * sinX;
          const z2 = y0 * sinX + z1 * cosX;

          const pr = project(x1, y2, z2, cx, cy, scale);
          // Phase intensity peaks near scanning beam
          const nearScan = Math.exp(-Math.pow((y2 - scanY) * 4.2, 2));
          grid[i][j] = { ...pr, y3: y2, nearScan, phase: 0.35 + 0.45 * (1 - Math.abs(y2)) + 0.45 * nearScan };
        }
      }

      // Draw translucent phase-mapped wireframe & latitude contours
      for (let i = 1; i < RINGS; i++) {
        for (let j = 0; j < SEGS; j++) {
          const a = grid[i][j];
          const b = grid[i][(j + 1) % SEGS];
          const c = grid[i + 1] ? grid[i + 1][j] : null;
          const depthAlpha = Math.max(0.08, Math.min(0.88, (1.15 - a.z) * 0.48));
          const [r, g, bl] = phaseColor(a.phase);
          ctx.strokeStyle = `rgba(${r},${g},${bl},${(depthAlpha * (0.45 + a.nearScan * 0.65)).toFixed(3)})`;
          ctx.lineWidth = (0.85 + a.nearScan * 1.4) * DPR;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          if (c && j % 2 === 0) {
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(c.x, c.y);
          }
          ctx.stroke();

          // Luminous phase nodes along the active scan plane
          if (a.nearScan > 0.55 && a.z < 0.35) {
            ctx.fillStyle = `rgba(251, 191, 36, ${(a.nearScan * 0.9).toFixed(2)})`;
            ctx.beginPath();
            ctx.arc(a.x, a.y, 2.2 * a.k * DPR, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Glowing horizontal laser scanning beam
      const beamG = ctx.createLinearGradient(0, scanScreenY - 18 * DPR, 0, scanScreenY + 18 * DPR);
      beamG.addColorStop(0, 'rgba(45, 212, 191, 0)');
      beamG.addColorStop(0.5, 'rgba(45, 212, 191, 0.32)');
      beamG.addColorStop(1, 'rgba(45, 212, 191, 0)');
      ctx.fillStyle = beamG;
      ctx.fillRect(cx - scale * 1.45, scanScreenY - 18 * DPR, scale * 2.9, 36 * DPR);
      ctx.strokeStyle = 'rgba(94, 234, 212, 0.85)';
      ctx.lineWidth = 1.4 * DPR;
      ctx.beginPath();
      ctx.moveTo(cx - scale * 1.35, scanScreenY);
      ctx.lineTo(cx + scale * 1.35, scanScreenY);
      ctx.stroke();

      // Front particles (z <= 0)
      projPts.filter(p => p.z <= 0).forEach(p => {
        ctx.fillStyle = p.col;
        ctx.globalAlpha = 0.72 * p.k;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.sz * p.k * DPR, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    });
  }

  /* =========================================================================
     2. LAB 01: Animated Multi-Cell Segmentation & Dry-Mass Boundary Scanner
     ========================================================================= */
  function boundaryLab(canvas, opts = {}) {
    let shiftPx = 0;
    const cells = [
      { x: 0.27, y: 0.38, r: 0.145, vx: 0.012, vy: 0.008, k: 0, ph: 0.4, rot: 0.14 },
      { x: 0.56, y: 0.52, r: 0.175, vx: -0.01, vy: 0.009, k: 1, ph: 1.7, rot: -0.12 },
      { x: 0.77, y: 0.34, r: 0.125, vx: -0.009, vy: -0.011, k: 2, ph: 3.1, rot: 0.18 },
      { x: 0.36, y: 0.74, r: 0.115, vx: 0.011, vy: -0.008, k: 3, ph: 4.5, rot: -0.15 }
    ];
    const palette = ['#2dd4bf', '#60a5fa', '#fbbf24', '#c084fc'];

    function updateReadout(s) {
      // Synthetic cell analytical mass/Dice response calibrated to M1 (+1 px ≈ +4.8% mass, Dice ≈ 0.974)
      const R = 20;
      const massPct = (Math.pow((R + s * 0.47) / R, 2) - 1) * 100;
      const inter = Math.pow(Math.min(R, R + s * 0.52), 2);
      const dice = (2 * inter) / (R * R + Math.pow(R + s * 0.52, 2));
      if (opts.onUpdate) opts.onUpdate(massPct, dice, s);
    }

    if (opts.slider) {
      opts.slider.addEventListener('input', () => {
        shiftPx = +opts.slider.value;
        updateReadout(shiftPx);
      });
    }
    updateReadout(0);
    if (window.WAVE && window.WAVE.boundary(canvas, { shift: () => shiftPx })) {
      if (opts.slider) opts.slider.addEventListener('input', () => canvas.dispatchEvent(new Event('repaint')));
      return;
    }

    const { ctx, size } = makeCanvas(canvas);
    runLoop(canvas, (t, dt) => {
      const [W, H] = size();
      const S = Math.min(W, H);
      ctx.fillStyle = '#0c1424';
      ctx.fillRect(0, 0, W, H);

      // Subtle microscope reticle grid
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.07)';
      ctx.lineWidth = 1;
      const step = S / 8;
      for (let x = step; x < W; x += step) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = step; y < H; y += step) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

      const scanX = ((t * 0.22) % 1.2 - 0.1) * W;

      cells.forEach(c => {
        c.x += c.vx * dt; c.y += c.vy * dt;
        if (c.x < 0.16 || c.x > 0.84) c.vx *= -1;
        if (c.y < 0.2 || c.y > 0.8) c.vy *= -1;

        const X = c.x * W, Y = c.y * H, baseR = c.r * S;
        const predR = baseR + shiftPx * 3.4 * DPR;
        const col = palette[c.k];

        // Quantitative phase glow interior
        const g = ctx.createRadialGradient(X, Y, baseR * 0.08, X, Y, baseR * 1.35);
        g.addColorStop(0, 'rgba(251, 191, 36, 0.65)');
        g.addColorStop(0.45, 'rgba(45, 212, 191, 0.35)');
        g.addColorStop(0.85, 'rgba(56, 189, 248, 0.12)');
        g.addColorStop(1, 'rgba(12, 20, 36, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(X, Y, baseR * 1.35, 0, Math.PI * 2); ctx.fill();

        const tracePath = (rad) => {
          ctx.beginPath();
          for (let a = 0; a <= Math.PI * 2 + 0.1; a += 0.12) {
            const rr = rad * (1 + 0.06 * Math.sin(a * 3 + t * c.rot * 6 + c.ph) + 0.035 * Math.cos(a * 5 - t * 0.9));
            const px = X + Math.cos(a) * rr, py = Y + Math.sin(a) * rr;
            if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.closePath();
        };

        // Highlight error annulus when shiftPx != 0
        if (shiftPx !== 0) {
          tracePath(Math.max(baseR, predR));
          ctx.fillStyle = shiftPx > 0 ? 'rgba(248, 113, 113, 0.18)' : 'rgba(251, 191, 36, 0.18)';
          ctx.fill();
        }

        // Dashed ground-truth reference boundary
        ctx.strokeStyle = 'rgba(241, 245, 249, 0.55)';
        ctx.setLineDash([5 * DPR, 5 * DPR]);
        ctx.lineWidth = 1.4 * DPR;
        tracePath(baseR);
        ctx.stroke();
        ctx.setLineDash([]);

        // Animated predicted segmentation contour (brightens as laser sweeps past)
        const swept = Math.exp(-Math.pow((X - scanX) / (W * 0.18), 2));
        ctx.strokeStyle = shiftPx === 0 ? col : (Math.abs(shiftPx) >= 2 ? '#f87171' : '#fbbf24');
        ctx.lineWidth = (2 + swept * 1.6) * DPR;
        ctx.shadowColor = ctx.strokeStyle;
        ctx.shadowBlur = (6 + swept * 12) * DPR;
        tracePath(predR);
        ctx.stroke();
        ctx.shadowBlur = 0;
      });

      // Sweeping vertical optical scan beam
      const sg = ctx.createLinearGradient(scanX - 24 * DPR, 0, scanX + 24 * DPR, 0);
      sg.addColorStop(0, 'rgba(45, 212, 191, 0)');
      sg.addColorStop(0.5, 'rgba(45, 212, 191, 0.25)');
      sg.addColorStop(1, 'rgba(45, 212, 191, 0)');
      ctx.fillStyle = sg;
      ctx.fillRect(scanX - 24 * DPR, 0, 48 * DPR, H);
      ctx.strokeStyle = 'rgba(94, 234, 212, 0.85)';
      ctx.lineWidth = 1.5 * DPR;
      ctx.beginPath(); ctx.moveTo(scanX, 0); ctx.lineTo(scanX, H); ctx.stroke();
    });
  }

  /* =========================================================================
     3. LAB 04: Animated Control-Loop Schematic + Live Stability Oscilloscope
     ========================================================================= */
  function controlLoop(canvas, opts = {}) {
    const { ctx, size } = makeCanvas(canvas);
    const a = 3.2, b = 6, K = 1.3, dtSim = 0.002;
    function grows(tau) {
      const n = Math.round(tau / dtSim) + 1, buf = new Float64Array(n);
      let y = 0, v = 0, i = 0, mx = 0;
      for (let k = 0; k < 12000; k++) {
        const yd = buf[i]; buf[i] = y; i = (i + 1) % n;
        const acc = b * K * (1 - yd) - a * v - b * y;
        v += acc * dtSim; y += v * dtSim;
        if (k > 9000) mx = Math.max(mx, Math.abs(y - K / (1 + K)));
      }
      return mx > 0.05;
    }
    let lo = 0.001, hi = 3;
    for (let k = 0; k < 28; k++) { const m = (lo + hi) / 2; grows(m) ? hi = m : lo = m; }
    const tauCrit = (lo + hi) / 2, BOUND = 37.77, N = 460;

    let ms = 17.92, hist = [], y = 0, v = 0, buf = [], ref = 1, tt = 0, sub = 0;
    if (opts.slider) {
      opts.slider.min = 5; opts.slider.max = 60; opts.slider.step = 0.5; opts.slider.value = ms;
      opts.slider.addEventListener('input', () => { ms = +opts.slider.value; });
    }

    const stages = ['Sensor', 'Encoder', 'LoRA / VLM', 'Controller', 'Actuator'];

    runLoop(canvas, (t, dtr) => {
      const tau = (ms / BOUND) * tauCrit, n = Math.max(1, Math.round(tau / dtSim));
      for (let k = 0; k < Math.round((dtr / dtSim) * 0.9); k++) {
        tt += dtSim; if (tt > 5.5) { tt = 0; ref = -ref; }
        buf.push(y); while (buf.length > n + 1) buf.shift();
        const yd = buf.length > n ? buf[0] : 0;
        const acc = b * K * (ref - yd) - a * v - b * y;
        v += acc * dtSim; y += v * dtSim;
        if (Math.abs(y) > 2.3) { y = Math.sign(y) * 2.3; v *= -0.3; }
        if (++sub % 8 === 0) hist.push([y, ref]);
      }
      if (hist.length > N) hist = hist.slice(-N);

      const [W, H] = size();
      const bad = ms > BOUND;
      const col = bad ? '#f87171' : '#2dd4bf';
      ctx.fillStyle = '#0c1424';
      ctx.fillRect(0, 0, W, H);

      // Top 28%: Animated feedback-loop schematic with travelling signal packets
      const loopY = H * 0.17;
      const padX = W * 0.08;
      const span = (W - padX * 2) / (stages.length - 1);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
      ctx.lineWidth = 1.4 * DPR;
      ctx.beginPath(); ctx.moveTo(padX, loopY); ctx.lineTo(W - padX, loopY); ctx.stroke();

      // Feedback return arc
      ctx.beginPath();
      ctx.moveTo(W - padX, loopY);
      ctx.quadraticCurveTo(W * 0.5, loopY + H * 0.13, padX, loopY);
      ctx.stroke();

      // Travelling signal pulse (slower when latency is high)
      const speed = Math.max(0.18, 1.15 - ms / 70);
      const q = (t * speed) % 1;
      const px = padX + q * (W - padX * 2);
      ctx.fillStyle = col;
      ctx.shadowColor = col; ctx.shadowBlur = 12 * DPR;
      ctx.beginPath(); ctx.arc(px, loopY, 4.2 * DPR, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;

      // Stage nodes
      ctx.font = `500 ${10.5 * DPR}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      stages.forEach((name, idx) => {
        const sx = padX + idx * span;
        ctx.fillStyle = idx === 2 ? (bad ? 'rgba(248,113,113,0.22)' : 'rgba(45,212,191,0.2)') : '#131d2f';
        ctx.strokeStyle = idx === 2 ? col : 'rgba(148,163,184,0.35)';
        ctx.lineWidth = 1.2 * DPR;
        const bw = 66 * DPR, bh = 22 * DPR;
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(sx - bw / 2, loopY - bh / 2, bw, bh, 6 * DPR) : ctx.rect(sx - bw / 2, loopY - bh / 2, bw, bh);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = idx === 2 ? col : '#e2e8f0';
        ctx.fillText(name, sx, loopY + 3.5 * DPR);
      });

      // Bottom 68%: Phosphor oscilloscope waveform
      const waveTop = H * 0.34, waveH = H * 0.62, mid = waveTop + waveH / 2, sc = waveH / 5.2;
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < W; gx += W / 12) { ctx.beginPath(); ctx.moveTo(gx, waveTop); ctx.lineTo(gx, H); ctx.stroke(); }
      for (let gy = waveTop; gy < H; gy += waveH / 4) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }

      const tgt = K / (1 + K);
      ctx.strokeStyle = 'rgba(255,255,255,0.3)';
      ctx.setLineDash([4 * DPR, 5 * DPR]);
      ctx.lineWidth = 1 * DPR;
      ctx.beginPath();
      hist.forEach(([_, r], i) => { const X = (i / N) * W, Y = mid - r * tgt * sc; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); });
      ctx.stroke(); ctx.setLineDash([]);

      for (const [lw, al, bl] of [[6, 0.14, 14], [2.2, 1, 0]]) {
        ctx.strokeStyle = col; ctx.globalAlpha = al; ctx.lineWidth = lw * DPR; ctx.shadowColor = col; ctx.shadowBlur = bl * DPR;
        ctx.beginPath();
        hist.forEach(([val], i) => { const X = (i / N) * W, Y = mid - val * sc; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); });
        ctx.stroke();
      }
      ctx.globalAlpha = 1; ctx.shadowBlur = 0;

      if (opts.readout) {
        opts.readout.innerHTML = `<b>${ms.toFixed(1)} ms</b> · <span style="color:${bad ? '#f87171' : '#2dd4bf'};font-weight:600">${bad ? 'unstable (> 37.77 ms)' : 'stable'}</span>`;
      }
    });
  }

  /* =========================================================================
     5. MINI ANIMATED PREVIEWS FOR EACH MANUSCRIPT CARD (M1, M2, M3, M4)
     ========================================================================= */
  function miniPreview(canvas, paperId) {
    if (paperId === 'M1' && window.WAVE && window.WAVE.hologram(canvas, { n: 7, R: 0.17 })) return;
    if (paperId === 'M2' && window.WAVE && window.WAVE.boundary(canvas, { count: 9, R: 0.15 })) return;
    if (paperId === 'M1' && window.VIZ && window.VIZ.hologram) {
      window.VIZ.hologram(canvas, { n: 7 });
      return;
    }
    if (paperId === 'M2' && window.VIZ && window.VIZ.cells) {
      window.VIZ.cells(canvas, { n: 8 });
      return;
    }
    if (paperId === 'M3' && window.VIZ && window.VIZ.scope) {
      window.VIZ.scope(canvas, { start: 22 });
      return;
    }
    if (paperId === 'M4') {
      window.PEARL.mini(canvas);
    }
  }

  /* =========================================================================
     6. CLOSING CONTACT BAND: 3D Rotating Holographic Torus Manifold
     ========================================================================= */
  function contactManifold3D(canvas) {
    const { ctx, size } = makeCanvas(canvas);
    const U = 24, V = 18;
    const R = 1.05, rTube = 0.42;
    const sparks = Array.from({ length: 28 }, (_, i) => ({
      u: (i / 28) * Math.PI * 2,
      v: Math.random() * Math.PI * 2,
      sp: 0.35 + Math.random() * 0.35,
      col: i % 3 === 0 ? '#fbbf24' : (i % 2 === 0 ? '#5eead4' : '#60a5fa')
    }));

    runLoop(canvas, (t) => {
      const [W, H] = size();
      ctx.clearRect(0, 0, W, H);
      const cx = W * 0.78, cy = H * 0.48;
      const scale = Math.min(W * 0.22, H * 0.48);

      const glow = ctx.createRadialGradient(cx, cy, scale * 0.1, cx, cy, scale * 1.9);
      glow.addColorStop(0, 'rgba(45, 212, 191, 0.22)');
      glow.addColorStop(0.5, 'rgba(96, 165, 250, 0.09)');
      glow.addColorStop(1, 'rgba(8, 13, 23, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);

      const rotY = t * 0.32, rotX = 0.65 + Math.sin(t * 0.22) * 0.22;
      const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX), sinX = Math.sin(rotX);

      const proj = (x0, y0, z0) => {
        const x1 = x0 * cosY - z0 * sinY, z1 = x0 * sinY + z0 * cosY;
        const y2 = y0 * cosX - z1 * sinX, z2 = y0 * sinX + z1 * cosX;
        const k = 3.8 / (3.8 + z2);
        return { x: cx + x1 * scale * k, y: cy + y2 * scale * k, z: z2, k };
      };

      const grid = [];
      for (let i = 0; i < U; i++) {
        grid[i] = [];
        const u = (i / U) * Math.PI * 2;
        for (let j = 0; j < V; j++) {
          const v = (j / V) * Math.PI * 2;
          const wave = 1 + 0.08 * Math.sin(3 * u + t * 0.9);
          const rr = R + rTube * Math.cos(v) * wave;
          const x0 = rr * Math.cos(u);
          const y0 = rTube * Math.sin(v) * wave;
          const z0 = rr * Math.sin(u);
          grid[i][j] = { ...proj(x0, y0, z0), phase: 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(u + v + t * 0.6)) };
        }
      }

      for (let i = 0; i < U; i++) {
        for (let j = 0; j < V; j++) {
          const a = grid[i][j];
          const b = grid[(i + 1) % U][j];
          const c = grid[i][(j + 1) % V];
          const alpha = Math.max(0.08, Math.min(0.85, (1.2 - a.z) * 0.44));
          const [cr, cg, cb] = phaseColor(a.phase);
          ctx.strokeStyle = `rgba(${cr},${cg},${cb},${alpha.toFixed(3)})`;
          ctx.lineWidth = (0.9 + (1.2 - a.z) * 0.35) * DPR;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
          if (i % 2 === 0) { ctx.moveTo(a.x, a.y); ctx.lineTo(c.x, c.y); }
          ctx.stroke();
        }
      }

      sparks.forEach(s => {
        const u = s.u + t * s.sp, v = s.v + t * s.sp * 1.6;
        const rr = R + (rTube + 0.06) * Math.cos(v);
        const p = proj(rr * Math.cos(u), (rTube + 0.06) * Math.sin(v), rr * Math.sin(u));
        ctx.fillStyle = s.col;
        ctx.globalAlpha = Math.max(0.18, Math.min(0.92, (1.2 - p.z) * 0.55));
        ctx.shadowColor = s.col; ctx.shadowBlur = 10 * DPR;
        ctx.beginPath(); ctx.arc(p.x, p.y, 2.4 * p.k * DPR, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      });
      ctx.globalAlpha = 1;
    });
  }

  window.SCENES = { heroCell3D, boundaryLab, controlLoop, miniPreview, contactManifold3D };
})();
