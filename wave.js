/* WebGL scenes: simulated holograms, quantitative phase and wave fields. Synthetic illustrations only.
   Each scene returns false when WebGL is missing, so the canvas versions can take over. */
(function () {
  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';

  function scene(canvas, frag, maxPx, draw) {
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
    if (!gl) return false;
    const pr = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return true; }
      gl.attachShader(pr, s);
    }
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return true;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a');
    const loc = gl.getAttribLocation(pr, 'a');
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = {}, u = n => (n in U ? U[n] : (U[n] = gl.getUniformLocation(pr, n)));
    let slow = 0, frames = 0, t = REDUCED ? 5.2 : 1.5, vis = true, last = performance.now(), asp = 1, lost = false;
    const paint = dt => {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(u('res'), canvas.width, canvas.height);
      gl.uniform1f(u('t'), t);
      draw(gl, u, t, dt, asp);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const fit = () => {
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const k = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(maxPx / (r.width * r.height)));
      canvas.width = Math.max(8, Math.round(r.width * k)); canvas.height = Math.max(8, Math.round(r.height * k));
      asp = canvas.width / canvas.height;
      if (!lost) paint(0);
    };
    canvas.addEventListener('webglcontextlost', () => { lost = true; });
    fit(); new ResizeObserver(fit).observe(canvas);
    new IntersectionObserver(es => es.forEach(e => { vis = e.isIntersecting; })).observe(canvas);
    if (REDUCED) { canvas.addEventListener('repaint', () => paint(0)); return true; }
    (function frame(now) {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
      if (vis && !document.hidden && !lost) { t += dt; paint(dt);
        /* drop the resolution on slow graphics hardware */
        slow += dt; if (++frames === 45) { if (slow / 45 > 0.03 && maxPx > 160000) { maxPx *= 0.5; fit(); } slow = frames = 0; } }
      requestAnimationFrame(frame);
    })(last);
    return true;
  }

  /* ---------- Red blood cell field: raw off-axis fringes <-> quantitative phase ---------- */
  const N = 14;
  const FIELD = `precision highp float;
uniform vec2 res; uniform float t; uniform vec4 c[${N}]; uniform vec2 k[${N}]; uniform float n;
uniform float front, soft, slant, handle, shift, edges, dim; uniform vec3 lens;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
/* phase of one cell (x) and normalised radius (y); type 0 discocyte, 1 spherocyte, 2 echinocyte, 3 stomatocyte */
vec2 cell(vec2 q,float R,float rot,float ty,float sd){
  float cs=cos(rot),sn=sin(rot);q=mat2(cs,-sn,sn,cs)*q/R;
  float r=length(q);if(r>1.6)return vec2(0.,r);
  float a=atan(q.y,q.x),e=1.+.03*sin(2.*a+sd+t*.5)+.018*sin(3.*a-t*.4+sd);
  if(ty>1.5&&ty<2.5)e+=.075*cos(10.*a+sd)*smoothstep(.3,1.,r);
  float s=r/e;if(s>=1.)return vec2(0.,s);
  float h=sqrt(1.-s*s),s2=s*s;
  if(ty<.5)h*=.34+1.9*s2-1.05*s2*s2;
  else if(ty<1.5)h*=1.;
  else if(ty<2.5)h*=.82+.16*cos(10.*a+sd)*s+.06*sin(9.*q.x+sd)*sin(9.*q.y);
  else h*=.98-.8*exp(-(q.x*q.x*2.2+q.y*q.y*20.));
  return vec2(h,s);}
float phase(vec2 p){float s=0.;for(int i=0;i<${N};i++){if(float(i)>=n)break;s+=cell(p-c[i].xy,c[i].z,c[i].w,k[i].x,k[i].y).x;}return s;}
vec3 cmap(float v){v=clamp(v,0.,1.);
  vec3 a=vec3(.035,.058,.105),b=vec3(.07,.27,.42),d=vec3(.12,.68,.65),e=vec3(.62,.86,.45),f=vec3(1.,.79,.28);
  v*=4.;return v<1.?mix(a,b,v):v<2.?mix(b,d,v-1.):v<3.?mix(d,e,v-2.):mix(e,f,v-3.);}
vec3 cls(float ty){return ty<.5?vec3(.37,.92,.83):ty<1.5?vec3(.98,.75,.14):ty<2.5?vec3(.96,.45,.71):vec3(.65,.55,.98);}
void main(){
  vec2 p=(gl_FragCoord.xy-.5*res)/res.y;float px=1./res.y;
  float h=phase(p),eps=.004;
  vec2 g=vec2(phase(p+vec2(eps,0.))-h,phase(p+vec2(0.,eps))-h)/eps;
  /* phase view: colour map, soft light, iso-phase contours */
  vec3 nn=normalize(vec3(-g*.055,1.)),l=normalize(vec3(-.5,.65,.75));
  float df=max(dot(nn,l),0.),sp=pow(max(dot(reflect(-l,nn),vec3(0.,0.,1.)),0.),26.);
  float v=h*.86;vec3 ph=cmap(v);
  float iso=abs(fract(h*7.)-.5)*2.,gw=length(g)*7.*px*2.2;
  ph*=mix(1.,.62+.62*df,step(.001,h));ph+=sp*.34*smoothstep(0.,.2,h);
  ph+=vec3(.75,1.,.95)*(1.-smoothstep(0.,gw+.001,1.-iso))*.13*step(.02,h);
  ph+=vec3(.02,.05,.075)*(.5+.5*sin(p.x*3.+t*.1));
  /* raw view: tilted carrier fringes bent by the phase */
  float fr=.5+.5*cos(dot(p,vec2(150.,92.))+h*13.-t*1.1);
  float gr=hash(gl_FragCoord.xy+floor(t*12.));
  vec3 rw=mix(vec3(.045,.075,.125),vec3(.36,.52,.66),fr*fr)*(.86+.24*gr);
  /* reconstruction front and cursor lens */
  float x=p.x+slant*p.y+slant*.12*sin(p.y*9.+t*1.3),m=smoothstep(-soft,soft,front-x);
  if(handle>.5)m=1.-m;
  float dl=length(p-lens.xy)-.17,lm=(1.-smoothstep(-.02,.02,dl))*lens.z;m=max(m,lm);
  vec3 col=mix(rw,ph,m);
  /* contours */
  for(int i=0;i<${N};i++){if(float(i)>=n)break;
    vec2 q=p-c[i].xy;float R=c[i].z;vec2 o=cell(q,R,c[i].w,k[i].x,k[i].y);if(o.y>1.55)continue;
    float d=(o.y-1.)*R,w=1.6*px;vec3 cc=cls(k[i].x);
    if(edges<1.5){float e2=smoothstep(w*1.6,w*.4,abs(d))+.32*exp(-abs(d)/.010);col+=cc*e2*edges*m;}
    else{float s=shift*.0105,ds=d-s;
      vec3 pc=abs(shift)<.5?cc:abs(shift)>1.5?vec3(.97,.44,.44):vec3(.98,.75,.14);
      float band=shift>0.?step(0.,d)*step(d,s):step(s,d)*step(d,0.);
      float ha=.5+.5*sin((p.x+p.y)*420.);col=mix(col,pc,band*(.22+.3*ha));
      float da=step(.45,fract(atan(q.y,q.x)*5.));
      col=mix(col,vec3(.95),smoothstep(w*1.4,w*.4,abs(d))*da*.75*step(.5,abs(shift)));
      col+=pc*(smoothstep(w*2.,w*.6,abs(ds))+.35*exp(-abs(ds)/.009));}
  }
  /* front glow, divider handle, lens rim */
  if(handle<.5)col+=vec3(.18,.83,.75)*(.55*exp(-abs(front-x)/.006)+.16*exp(-abs(front-x)/.05));
  else{float dx=abs(p.x-front);col=mix(col,vec3(1.),smoothstep(2.2*px,.8*px,dx)*.95);
    float rr=length(p-vec2(front,0.));col=mix(col,vec3(.97),smoothstep(.034+px,.034,rr));
    vec2 ar=vec2(abs(p.x-front)-.018,abs(p.y));col=mix(col,vec3(.06,.1,.17),step(0.,.011-abs(ar.x)-ar.y*.0)*step(ar.y,.011-(p.x>front?1.:1.)*(ar.x+.011)*.5)*step(rr,.034));}
  col+=vec3(.37,.92,.83)*lens.z*(.7*exp(-abs(dl)/.0025)+.18*exp(-abs(dl)/.016));
  col*=1.-.25*dot(p,p)*.8;
  gl_FragColor=vec4(mix(vec3(.031,.051,.09),col,dim),1.);
}`;

  function makeCells(count, asp, o = {}) {
    const a = [], R = o.R || 0.1;
    for (let i = 0; i < count; i++) {
      const ty = [0, 1, 0, 2, 0, 3][i % 6];
      let x, y, tries = 0;
      const r = R * (0.86 + 0.3 * Math.random()) * (ty === 1 ? 0.78 : 1);
      do {
        x = (o.left != null ? o.left + Math.random() * (0.5 - o.left) : Math.random() - 0.5) * (asp + 0.05);
        y = (Math.random() - 0.5) * 0.92;
      } while (++tries < 90 && a.some(b => Math.hypot(b.x - x, b.y - y) < (b.r + r) * 1.12));
      a.push({ x, y, r, ty, w: Math.random() * 6.28, sp: (Math.random() - 0.5) * 0.24, sd: Math.random() * 6.28,
        vx: (Math.random() - 0.5) * 0.022, vy: (Math.random() - 0.5) * 0.022 });
    }
    return a;
  }
  function stepCells(cs, dt, asp, o = {}) {
    const L = (o.left != null ? o.left : -0.5) * asp - 0.02, Rr = asp / 2 + 0.02;
    for (const c of cs) {
      c.x += c.vx * dt; c.y += c.vy * dt; c.w += c.sp * dt;
      if (c.x < L + c.r * 0.6) c.vx = Math.abs(c.vx); if (c.x > Rr - c.r * 0.4) c.vx = -Math.abs(c.vx);
      if (c.y < -0.5 + c.r * 0.6) c.vy = Math.abs(c.vy); if (c.y > 0.5 - c.r * 0.6) c.vy = -Math.abs(c.vy);
    }
    /* soft contact so cells never pass through each other */
    for (let i = 0; i < cs.length; i++) for (let j = i + 1; j < cs.length; j++) {
      const a = cs[i], b = cs[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-3, s = (a.r + b.r) * 1.05 - d;
      if (s > 0) { const f = s * Math.min(1, dt * 2) * 0.5; a.x -= dx / d * f; a.y -= dy / d * f; b.x += dx / d * f; b.y += dy / d * f; }
    }
  }
  function sendCells(gl, u, cs) {
    const A = new Float32Array(N * 4), B = new Float32Array(N * 2);
    cs.slice(0, N).forEach((c, i) => { A.set([c.x, c.y, c.r, c.w], i * 4); B.set([c.ty, c.sd], i * 2); });
    gl.uniform4fv(u('c[0]') || u('c'), A); gl.uniform2fv(u('k[0]') || u('k'), B); gl.uniform1f(u('n'), Math.min(N, cs.length));
  }
  const set = (gl, u, o) => { for (const k in o) gl.uniform1f(u(k), o[k]); };

  /* Hero: a reconstruction front sweeps the hologram and leaves the phase behind; the cursor is a lens. */
  function hero(canvas, area) {
    const opt = {}; let cs = null, was = 0;
    const lens = { x: 0, y: 0, z: 0, on: false };
    area.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      const r = canvas.getBoundingClientRect();
      lens.x = ((e.clientX - r.left) - r.width / 2) / r.height; lens.y = -((e.clientY - r.top) - r.height / 2) / r.height; lens.on = true;
    }, { passive: true });
    area.addEventListener('pointerleave', () => { lens.on = false; });
    return scene(canvas, FIELD, 1500000, (gl, u, t, dt, asp) => {
      if (!cs || Math.abs(asp - was) > 0.4) { opt.left = asp > 1.1 ? 0.06 : -0.5; cs = makeCells(asp > 1.1 ? 9 : 8, asp, { R: 0.105, ...opt }); was = asp; }
      stepCells(cs, dt, asp, opt); sendCells(gl, u, cs);
      const T = 17, q = (t % T) / T, half = asp / 2 + 0.35;
      const e = q < 0.42 ? q / 0.42 : q < 0.8 ? 1 : 1 - (q - 0.8) / 0.2;
      const s = e * e * (3 - 2 * e);
      lens.z += ((lens.on ? 1 : 0) - lens.z) * 0.12;
      set(gl, u, { front: -half + 2 * half * s, soft: 0.02, slant: 0.28, handle: 0, shift: 0, edges: 0.75, dim: 1 });
      gl.uniform3f(u('lens'), lens.x, lens.y, lens.z);
    });
  }

  /* Boundary lab and M2 preview: phase map with a movable predicted boundary. */
  function boundary(canvas, o = {}) {
    let cs = null;
    return scene(canvas, FIELD, 700000, (gl, u, t, dt, asp) => {
      if (!cs) {
        cs = makeCells(o.count || 6, asp, { R: o.R || 0.17 });
        if (o.count == null) cs.forEach((c, i) => { c.ty = [0, 1, 0, 2, 3, 0][i]; });
      }
      stepCells(cs, dt, asp); sendCells(gl, u, cs);
      set(gl, u, { front: 9, soft: 0.02, slant: 0, handle: 0, shift: o.shift ? o.shift() : 0, edges: o.count ? 1 : 2, dim: 1 });
      gl.uniform3f(u('lens'), 0, 0, 0);
    });
  }

  /* Hologram | phase with a draggable divider; the cursor adds a cell. */
  function hologram(canvas, o = {}) {
    let cs = null, split = 0.5, target = 0.5, drag = false, auto = true;
    const p = { x: 0.5, y: 0.5, inside: false };
    const mv = e => { const r = canvas.getBoundingClientRect(); p.x = (e.clientX - r.left) / r.width; p.y = (e.clientY - r.top) / r.height; p.inside = true; };
    canvas.addEventListener('pointermove', mv, { passive: true });
    canvas.addEventListener('pointerdown', e => { mv(e); drag = true; auto = false; });
    canvas.addEventListener('pointerleave', () => { p.inside = false; });
    window.addEventListener('pointerup', () => { drag = false; });
    canvas.style.cursor = 'ew-resize'; canvas.style.touchAction = 'pan-y';
    return scene(canvas, FIELD, 700000, (gl, u, t, dt, asp) => {
      if (!cs) cs = makeCells(o.n || 9, asp, { R: o.R || 0.13 });
      if (drag && p.inside) target = Math.max(0.03, Math.min(0.97, p.x));
      if (auto) target = 0.5 + 0.28 * Math.sin(t * 0.45);
      split += (target - split) * 0.12;
      stepCells(cs, dt, asp);
      const all = p.inside && !drag ? cs.concat([{ x: (p.x - 0.5) * asp, y: 0.5 - p.y, r: 0.13, w: t * 0.2, ty: 0, sd: 1 }]) : cs;
      sendCells(gl, u, all);
      set(gl, u, { front: (split - 0.5) * asp, soft: 0.0015, slant: 0, handle: 1, shift: 0, edges: 0.55, dim: 1 });
      gl.uniform3f(u('lens'), 0, 0, 0);
    });
  }

  /* ---------- Contact band: interfering wavefronts from drifting scatterers ---------- */
  const WAVES = `precision highp float;uniform vec2 res;uniform float t;uniform vec3 s[4];
void main(){vec2 p=(gl_FragCoord.xy-.5*res)/res.y;float asp=res.x/res.y;vec2 f=vec2(0.);float hot=0.;
  for(int i=0;i<4;i++){float r=length(p-s[i].xy)+.012,a=s[i].z/sqrt(r*9.+.25);f+=a*vec2(cos(r*62.-t*2.),sin(r*62.-t*2.));hot+=s[i].z*exp(-r*r*900.);}
  f*=.52;float I=dot(f,f),cr=.5+.5*f.x/(.35+length(f));
  vec3 c=mix(vec3(.031,.051,.09),vec3(.06,.33,.47),smoothstep(.0,.9,I));
  c=mix(c,vec3(.18,.83,.75),smoothstep(.45,1.7,I)*cr);c+=vec3(1.,.78,.3)*(smoothstep(1.5,3.2,I)*cr*.55+hot*.9);
  c+=vec3(.10,.26,.36)*pow(cr,6.)*.55;
  float fade=smoothstep(-.42*asp,.22*asp,p.x);fade=mix(.10,1.,fade)*smoothstep(.62,.30,abs(p.y));
  gl_FragColor=vec4(mix(vec3(.031,.051,.09),c,fade),1.);}`;
  function waves(canvas, area) {
    const m = { x: 0, y: 0, z: 0, on: false };
    area.addEventListener('pointermove', e => {
      const r = canvas.getBoundingClientRect();
      m.x = ((e.clientX - r.left) - r.width / 2) / r.height; m.y = -((e.clientY - r.top) - r.height / 2) / r.height; m.on = e.pointerType !== 'touch';
    }, { passive: true });
    area.addEventListener('pointerleave', () => { m.on = false; });
    return scene(canvas, WAVES, 900000, (gl, u, t, dt, asp) => {
      m.z += ((m.on ? 1 : 0) - m.z) * 0.06;
      const S = [];
      for (let i = 0; i < 3; i++) S.push(asp * (0.14 + 0.13 * i) + 0.05 * Math.sin(t * 0.21 + i * 2.1), 0.30 * Math.sin(i * 2.4 + t * 0.13), 0.62 + 0.3 * Math.sin(i * 1.7 + t * 0.3));
      S.push(m.x, m.y, m.z);
      gl.uniform3fv(u('s[0]') || u('s'), new Float32Array(S));
    });
  }

  window.WAVE = { hero, boundary, hologram, waves };
})();
