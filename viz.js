/* Live, interactive canvas visuals (synthetic illustrations). Pause automatically when off-screen. */
(function(){
  const DPR = Math.min(2, window.devicePixelRatio || 1);
  const BG = ['#101b2e', '#0b1322'];
  const C = {teal:'#5eead4', amber:'#fbbf24', rose:'#fb7185', violet:'#c4b5fd', pink:'#f9a8d4', soft:'rgba(226,232,240,.6)', text:'#e2e8f0'};
  function setup(canvas){
    const ctx = canvas.getContext('2d');
    const fit = () => { const r = canvas.getBoundingClientRect(); canvas.width = Math.max(10, r.width*DPR); canvas.height = Math.max(10, r.height*DPR); };
    fit(); new ResizeObserver(fit).observe(canvas);
    return ctx;
  }
  function loop(canvas, step){
    let vis = true, last = performance.now(), t = 0;
    new IntersectionObserver(es => es.forEach(e => vis = e.isIntersecting)).observe(canvas);
    (function f(now){ const dt = Math.max(0, Math.min(0.05, (now-last)/1000)); last = now; if (vis){ t += dt; step(t, dt); } requestAnimationFrame(f); })(last);
  }
  function pointer(canvas){
    const p = {x:-1, y:-1, inside:false};
    const set = e => { const r = canvas.getBoundingClientRect(); p.x = (e.clientX-r.left)/r.width; p.y = (e.clientY-r.top)/r.height; };
    canvas.addEventListener('pointermove', e => { set(e); p.inside = true; });
    canvas.addEventListener('pointerleave', () => { p.inside = false; });
    canvas.addEventListener('pointerdown', e => { set(e); p.inside = true; });
    return p;
  }
  function bg(ctx, W, H){ const g = ctx.createLinearGradient(0,0,W,H); g.addColorStop(0, BG[0]); g.addColorStop(1, BG[1]); ctx.fillStyle = g; ctx.fillRect(0,0,W,H); }
  const cmap = v => { v = Math.max(0, Math.min(1, v));
    const c = [[45,62,88],[32,112,146],[45,190,170],[160,220,120],[250,200,90]]; const s = v*4, i = Math.min(3, Math.floor(s)), f = s-i;
    return c[i].map((a,k) => a + (c[i+1][k]-a)*f); };

  /* Hologram (left) and recovered phase (right), draggable divider; the cursor adds a cell. */
  function hologram(canvas, o={}){
    const ctx = setup(canvas), p = pointer(canvas), W = 240, H = 140;
    const off = document.createElement('canvas'); off.width = W; off.height = H; const oc = off.getContext('2d'); const img = oc.createImageData(W, H);
    const cells = Array.from({length: o.n || 11}, (_,k) => ({x: (k+.5)/11*W, y: Math.random()*H, r: 13+Math.random()*10, vx:(Math.random()-.5)*9, vy:(Math.random()-.5)*9, a: 3+Math.random()*2.5}));
    let split = 0.5, target = 0.5, drag = false, auto = true;
    canvas.addEventListener('pointerdown', () => { drag = true; auto = false; });
    addEventListener('pointerup', () => drag = false);
    canvas.style.cursor = 'ew-resize'; canvas.style.touchAction = 'pan-y';
    loop(canvas, (t, dt) => {
      if (drag && p.inside) target = Math.max(0.03, Math.min(0.97, p.x));
      if (auto) target = 0.5 + 0.28*Math.sin(t*0.45);
      split += (target - split)*0.12;
      for (const c of cells){ c.x += c.vx*dt; c.y += c.vy*dt; if (c.x<0||c.x>W) c.vx*=-1; if (c.y<0||c.y>H) c.vy*=-1; }
      const pc = p.inside ? {x: p.x*W, y: p.y*H, r: 17, a: 4.5} : null;
      const all = pc ? cells.concat([pc]) : cells, sx = split*W, d = img.data;
      for (let y=0; y<H; y++) for (let x=0; x<W; x++){
        let ph = 0; for (const c of all){ const q = ((x-c.x)**2 + (y-c.y)**2)/(c.r*c.r); if (q<1) ph += c.a*Math.pow(1-q, 1.5); }
        const i = (y*W+x)*4;
        if (x < sx){ const v = 0.5 + 0.5*Math.cos(1.05*x + 0.5*y - ph + t*2); d[i]=70+140*v; d[i+1]=85+140*v; d[i+2]=105+130*v; }
        else { const [r,g,b] = cmap(ph/5.5); d[i]=r; d[i+1]=g; d[i+2]=b; }
        d[i+3] = 255;
      }
      oc.putImageData(img, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(off, 0, 0, canvas.width, canvas.height);
      const X = split*canvas.width, Hc = canvas.height;
      ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fillRect(X-1*DPR, 0, 2*DPR, Hc);
      ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 8*DPR; ctx.beginPath(); ctx.arc(X, Hc/2, 10*DPR, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.6*DPR; ctx.beginPath(); ctx.moveTo(X-3*DPR, Hc/2-4*DPR); ctx.lineTo(X-6*DPR, Hc/2); ctx.lineTo(X-3*DPR, Hc/2+4*DPR); ctx.moveTo(X+3*DPR, Hc/2-4*DPR); ctx.lineTo(X+6*DPR, Hc/2); ctx.lineTo(X+3*DPR, Hc/2+4*DPR); ctx.stroke();
    });
  }

  /* Glowing cells with live outlines; they drift away from the cursor and swell on hover. */
  function cells(canvas, o={}){
    const ctx = setup(canvas), p = pointer(canvas);
    const cols = [C.teal, C.amber, C.violet, C.pink];
    const cs = Array.from({length: o.n || 13}, (_,i) => ({x:.1+Math.random()*.8, y:.1+Math.random()*.8, r:.05+Math.random()*.035, vx:(Math.random()-.5)*.04, vy:(Math.random()-.5)*.04, k:i%4, ph:Math.random()*6, s:1}));
    const dust = Array.from({length: 60}, () => ({x:Math.random(), y:Math.random(), v:.005+Math.random()*.01}));
    loop(canvas, (t, dt) => {
      const W = canvas.width, H = canvas.height, S = Math.min(W,H);
      bg(ctx, W, H);
      ctx.fillStyle = 'rgba(255,255,255,.10)'; for (const d of dust){ d.y -= d.v*dt*6; if (d.y < 0) d.y = 1; ctx.fillRect(d.x*W, d.y*H, 1.5*DPR, 1.5*DPR); }
      ctx.globalCompositeOperation = 'lighter';
      for (const c of cs){
        if (p.inside){ const dx = p.x-c.x, dy = p.y-c.y, d = Math.hypot(dx,dy)+.01; if (d < .25){ c.vx -= dx/d*0.002; c.vy -= dy/d*0.002; } }
        c.vx *= 0.995; c.vy *= 0.995; if (Math.hypot(c.vx,c.vy) < .012){ c.vx *= 1.03; c.vy *= 1.03; }
        c.x += c.vx*dt; c.y += c.vy*dt;
        if (c.x<.05){ c.x=.05; c.vx=Math.abs(c.vx); } if (c.x>.95){ c.x=.95; c.vx=-Math.abs(c.vx); }
        if (c.y<.07){ c.y=.07; c.vy=Math.abs(c.vy); } if (c.y>.93){ c.y=.93; c.vy=-Math.abs(c.vy); }
        const near = p.inside && Math.hypot((p.x-c.x)*W, (p.y-c.y)*H) < c.r*S*1.2; c.s += ((near?1.25:1) - c.s)*0.15;
        const X = c.x*W, Y = c.y*H, R = c.r*S*c.s*(1+.04*Math.sin(t*1.6+c.ph));
        const g = ctx.createRadialGradient(X,Y,0,X,Y,R*1.6); g.addColorStop(0,'rgba(250,210,110,.45)'); g.addColorStop(.35,'rgba(45,190,170,.30)'); g.addColorStop(.7,'rgba(40,110,150,.10)'); g.addColorStop(1,'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(X,Y,R*1.6,0,7); ctx.fill();
        ctx.strokeStyle = cols[c.k]; ctx.globalAlpha = near ? 1 : .8; ctx.lineWidth = (near?2.6:1.6)*DPR;
        ctx.beginPath(); for (let a=0;a<=6.35;a+=0.18){ const rr = R*(1+0.045*Math.sin(a*4+t*1.8+c.ph)+0.03*Math.sin(a*7-t)); ctx.lineTo(X+rr*Math.cos(a), Y+rr*Math.sin(a)); } ctx.closePath(); ctx.stroke(); ctx.globalAlpha = 1;
      }
      ctx.globalCompositeOperation = 'source-over';
    });
  }

  /* Phosphor oscilloscope: feedback loop with a delay set by the slider. */
  function scope(canvas, o={}){
    const ctx = setup(canvas);
    const a = 3.2, b = 6, K = 1.3, dt = 0.002;
    function grows(tau){ const n = Math.round(tau/dt)+1, buf = new Float64Array(n); let y=0,v=0,i=0,mx=0;
      for (let k=0;k<12000;k++){ const yd = buf[i]; buf[i] = y; i = (i+1)%n; const u = K*(1-yd); const acc = b*u - a*v - b*y; v += acc*dt; y += v*dt; if (k>9000) mx = Math.max(mx, Math.abs(y-K/(1+K))); }
      return mx > 0.05; }
    let lo = 0.001, hi = 3; for (let k=0;k<30;k++){ const m=(lo+hi)/2; grows(m) ? hi=m : lo=m; }
    const tauCrit = (lo+hi)/2, BOUND = 37.77, N = 700;
    let ms = o.start || 20, hist = [], y=0, v=0, buf = [], ref = 1, tt = 0, sub = 0;
    const slider = o.slider, out = o.readout;
    if (slider){ slider.min = 5; slider.max = 60; slider.step = 0.5; slider.value = ms; slider.addEventListener('input', () => { ms = +slider.value; }); }
    loop(canvas, (t, dtr) => {
      const tau = ms/BOUND*tauCrit, n = Math.max(1, Math.round(tau/dt));
      for (let k=0;k<Math.round(dtr/dt*0.9);k++){
        tt += dt; if (tt > 6){ tt = 0; ref = -ref; }
        buf.push(y); while (buf.length > n+1) buf.shift(); const yd = buf.length > n ? buf[0] : 0;
        const acc = b*K*(ref - yd) - a*v - b*y; v += acc*dt; y += v*dt;
        if (Math.abs(y) > 2.4){ y = Math.sign(y)*2.4; v *= -0.3; }
        if (++sub % 8 === 0) hist.push([y, ref]);
      }
      if (hist.length > N) hist = hist.slice(-N);
      const W = canvas.width, H = canvas.height, mid = H/2, sc = H/5.5, bad = ms > BOUND, col = bad ? C.rose : C.teal;
      bg(ctx, W, H);
      ctx.strokeStyle = 'rgba(255,255,255,.07)'; ctx.lineWidth = 1; for (let gx=0; gx<W; gx+=W/14){ ctx.beginPath(); ctx.moveTo(gx,0); ctx.lineTo(gx,H); ctx.stroke(); } for (let gy=0; gy<H; gy+=H/7){ ctx.beginPath(); ctx.moveTo(0,gy); ctx.lineTo(W,gy); ctx.stroke(); }
      const tgt = K/(1+K);
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.setLineDash([5*DPR,6*DPR]); ctx.lineWidth = 1*DPR; ctx.beginPath(); hist.forEach(([_,r],i) => { const X = i/N*W, Y = mid - r*tgt*sc; i?ctx.lineTo(X,Y):ctx.moveTo(X,Y); }); ctx.stroke(); ctx.setLineDash([]);
      for (const [w,al,bl] of [[7,.12,18],[3.5,.35,8],[1.8,1,0]]){ ctx.strokeStyle = col; ctx.globalAlpha = al; ctx.lineWidth = w*DPR; ctx.shadowColor = col; ctx.shadowBlur = bl*DPR;
        ctx.beginPath(); hist.forEach(([v1],i) => { const X = i/N*W, Y = mid - v1*sc; i?ctx.lineTo(X,Y):ctx.moveTo(X,Y); }); ctx.stroke(); }
      ctx.globalAlpha = 1; ctx.shadowBlur = 0;
      if (hist.length){ const X = (hist.length-1)/N*W, Y = mid - hist[hist.length-1][0]*sc; ctx.fillStyle = '#fff'; ctx.shadowColor = col; ctx.shadowBlur = 14*DPR; ctx.beginPath(); ctx.arc(X,Y,3.5*DPR,0,7); ctx.fill(); ctx.shadowBlur = 0; }
      if (out) out.innerHTML = `<b>${ms.toFixed(1)} ms</b> · <span style="color:${bad?'#e11d48':'#0d9488'};font-weight:600">${bad ? 'unstable' : 'stable'}</span>`;
    });
  }

  /* Vibration signal with its reconstruction; faults show as shaded bands. Click to add a fault. */
  function stream(canvas, o={}){
    const ctx = setup(canvas), N = 480;
    let data = [], fault = 0, s = 0, acc = 0, nextFault = 4;
    canvas.addEventListener('click', () => fault = 50); canvas.style.cursor = 'pointer';
    for (let k=0;k<N;k++) push();
    function push(){
      s += 0.07;
      const clean = Math.sin(s)*0.55 + Math.sin(s*2.3+1)*0.22;
      let v = clean + (Math.random()-.5)*0.08, bad = false;
      if (fault > 0){ v += Math.sin(s*11)*0.6*Math.sin(Math.PI*fault/50); bad = true; fault--; }
      data.push([v, clean, bad]); if (data.length > N) data.shift();
    }
    loop(canvas, (t, dt) => {
      acc += dt*60; while (acc >= 1){ push(); acc -= 1; }
      nextFault -= dt; if (nextFault <= 0){ fault = 50; nextFault = 5 + Math.random()*4; }
      const W = canvas.width, H = canvas.height, mid = H*0.5, sc = H*0.36, dx = W/(N-1);
      bg(ctx, W, H);
      ctx.fillStyle = 'rgba(251,113,133,.20)'; let st = -1; data.forEach(([,,bad],i) => { if (bad && st < 0) st = i; if ((!bad || i === data.length-1) && st >= 0){ ctx.fillRect(st*dx, 0, (i-st)*dx, H); st = -1; } });
      const g = ctx.createLinearGradient(0, mid-sc, 0, H); g.addColorStop(0, 'rgba(94,234,212,.30)'); g.addColorStop(1, 'rgba(94,234,212,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, H); data.forEach((d,i) => ctx.lineTo(i*dx, mid-d[1]*sc)); ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = C.soft; ctx.lineWidth = 1.2*DPR; ctx.beginPath(); data.forEach((d,i) => { const Y = mid-d[0]*sc; i?ctx.lineTo(i*dx,Y):ctx.moveTo(0,Y); }); ctx.stroke();
      ctx.strokeStyle = C.teal; ctx.lineWidth = 2.2*DPR; ctx.shadowColor = C.teal; ctx.shadowBlur = 10*DPR; ctx.beginPath(); data.forEach((d,i) => { const Y = mid-d[1]*sc; i?ctx.lineTo(i*dx,Y):ctx.moveTo(0,Y); }); ctx.stroke(); ctx.shadowBlur = 0;
      const last = data[data.length-1]; ctx.fillStyle = last[2] ? C.rose : '#fff'; ctx.shadowColor = last[2] ? C.rose : C.teal; ctx.shadowBlur = 14*DPR;
      ctx.beginPath(); ctx.arc(W-3*DPR, mid-last[0]*sc, 3.5*DPR, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
    });
  }

  /* Grounding: a word links to the image patches it rests on; hover a word to choose it. */
  function grounding(canvas, o={}){
    const ctx = setup(canvas), p = pointer(canvas), G = 8;
    const words = [['cell',[[2,2],[2,3],[3,2],[3,3]]],['boundary',[[1,2],[2,1],[4,3],[3,4],[1,3],[4,2]]],['background',[[6,6],[7,5],[6,0],[0,7],[7,1]]],['cluster',[[5,4],[5,5],[6,4]]]];
    const on = C.teal;
    let cur = 0, fade = 1;
    loop(canvas, (t) => {
      const W = canvas.width, H = canvas.height, S = Math.min(H*0.84, W*0.52), x0 = W*0.06, y0 = (H-S)/2, cs = S/G, wx = x0+S+W*0.1;
      bg(ctx, W, H);
      let act = Math.floor(t/2.4) % words.length;
      words.forEach((w,i) => { const wy = y0 + (i+0.5)*S/words.length; if (p.inside && p.x*W > wx-20*DPR && Math.abs(p.y*H-wy) < 16*DPR) act = i; });
      if (act !== cur){ cur = act; fade = 0; } fade = Math.min(1, fade + 0.05);
      for (let i=0;i<G;i++) for (let j=0;j<G;j++){ const blob = Math.exp(-(((i-2.5)**2+(j-2.5)**2)/3)) + 0.7*Math.exp(-(((i-5.3)**2+(j-4.6)**2)/1.2));
        const [r,g,b] = cmap(blob*0.85+0.08); ctx.fillStyle = `rgb(${r},${g},${b})`; const pad = 2*DPR;
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x0+i*cs+pad, y0+j*cs+pad, cs-2*pad, cs-2*pad, 4*DPR) : ctx.rect(x0+i*cs+pad, y0+j*cs+pad, cs-2*pad, cs-2*pad); ctx.fill(); }
      const [, ps] = words[cur], wy = y0 + (cur+0.5)*S/words.length;
      ps.forEach(([i,j],k) => { const cx = x0+(i+.5)*cs, cy = y0+(j+.5)*cs, q = (t*0.8 + k*0.17) % 1;
        ctx.strokeStyle = on; ctx.globalAlpha = 0.45*fade; ctx.lineWidth = 1.4*DPR; ctx.beginPath(); ctx.moveTo(wx-8*DPR, wy); ctx.bezierCurveTo(wx-70*DPR, wy, cx+70*DPR, cy, cx, cy); ctx.stroke();
        const bx = (1-q)**3*(wx-8*DPR) + 3*(1-q)**2*q*(wx-70*DPR) + 3*(1-q)*q*q*(cx+70*DPR) + q**3*cx, by = (1-q)**3*wy + 3*(1-q)**2*q*wy + 3*(1-q)*q*q*cy + q**3*cy;
        ctx.globalAlpha = fade; ctx.fillStyle = on; ctx.shadowColor = on; ctx.shadowBlur = 10*DPR; ctx.beginPath(); ctx.arc(bx, by, 2.6*DPR, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
        ctx.lineWidth = 2.4*DPR; ctx.strokeRect(x0+i*cs+3*DPR, y0+j*cs+3*DPR, cs-6*DPR, cs-6*DPR); });
      ctx.globalAlpha = 1;
      words.forEach(([w],i) => { const yy = y0 + (i+0.5)*S/words.length; ctx.font = `${i===cur?'600 ':''}${14*DPR}px Inter, sans-serif`; ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.fillStyle = i===cur ? on : C.text; ctx.globalAlpha = i===cur ? 1 : .6; ctx.fillText(w, wx, yy); });
      ctx.globalAlpha = 1;
    });
  }

  window.VIZ = { hologram, cells, scope, stream, grounding };
})();
