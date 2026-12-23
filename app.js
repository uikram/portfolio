/* Usama Ikram — Academic Research Portfolio
   Preserves original published wording from data.js & Claude layout structure,
   integrated with Gemini's refined dark palette, 3D hero scene, Live Lab, and animated manuscript previews. */
(function () {
  const S = window.SITE;
  const { h, chart } = window.UI;
  const SC = window.SCENES;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Scroll progress bar & mobile nav */
  const scrollProg = document.getElementById('scrollProg');
  const navLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')];
  const mobNav = document.getElementById('mobNav');
  const menuBtn = document.getElementById('menuBtn');
  if (menuBtn) {
    menuBtn.addEventListener('click', () => {
      const open = mobNav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    mobNav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => mobNav.classList.remove('open')));
  }
  document.querySelectorAll('.js-cv-link').forEach(a => a.setAttribute('href', S.cv));
  window.addEventListener('scroll', () => {
    const d = document.documentElement;
    const pct = d.scrollHeight > d.clientHeight ? (d.scrollTop / (d.scrollHeight - d.clientHeight)) * 100 : 0;
    scrollProg.style.width = pct.toFixed(2) + '%';
  }, { passive: true });

  /* 2. Hero — Clean Academic Introduction (Original Wording) + Living 3D Cell Backdrop */
  const heroBgCanvas = document.getElementById('heroBgCanvas');
  if (heroBgCanvas && !(window.WAVE && window.WAVE.hero(heroBgCanvas, document.getElementById('top')))) {
    SC.heroCell3D(heroBgCanvas);
    document.querySelector('.hero-cap').remove();
  }

  document.getElementById('heroContent').append(
    h('div', { class: 'hero-grid' },
      h('div', { class: 'hero-in-left' },
        h('div', { class: 'eyebrow mono' }, S.role + ' · DGIST'),
        h('h1', {}, S.name),
        h('div', { class: 'affil' }, S.affiliation),
        h('p', { class: 'lede' }, S.focus),
        h('p', { class: 'bio' }, S.bio),
        h('div', { class: 'cta-row' },
          h('a', { class: 'btn primary', href: '#research' }, 'See the research'),
          h('a', { class: 'btn', href: '#lab' }, 'Live lab'),
          h('a', { class: 'btn', href: S.cv, target: '_blank', rel: 'noopener' }, 'CV (PDF)'),
          h('a', { class: 'btn', href: S.links.github, target: '_blank', rel: 'noopener' }, 'GitHub'),
          h('a', { class: 'btn', href: 'mailto:' + S.links.email }, 'Email')
        )
      ),
      h('div', { class: 'portrait-col' },
        h('img', { class: 'portrait', src: S.photo, alt: 'Portrait of Usama Ikram' })
      )
    ),
    h('div', { class: 'thread-strip' }, S.thread.map(t =>
      h('div', { class: 'thread-item' }, h('b', { class: 'mono' }, t.k), h('p', {}, t.t))
    ))
  );

  function jumpToCase(paperId) {
    const el = document.getElementById('case-' + paperId);
    if (!el) return;
    el.classList.remove('hide');
    el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    const drw = el.querySelector('.case-drawer'), btn = el.querySelector('.js-expand');
    if (drw && !drw.classList.contains('open')) {
      drw.classList.add('open');
      if (btn) btn.textContent = 'Hide details −';
      window.UI.animateCharts(el);
    }
  }

  /* 3. Live Lab — All 5 Interactive Demonstrations (Original Factual Framing) */
  (function initLab() {
    const LB = document.getElementById('labSection');
    LB.append(
      h('h2', {}, 'Live lab'),
      h('p', { class: 'sec-sub' }, 'Interactive synthetic demonstrations illustrating the mechanisms behind the manuscripts. Experimental measurements are reported separately in the research section below.')
    );

    const tabBar = h('div', { class: 'lab-tabs', role: 'tablist' });
    const stagesWrap = h('div');
    const stages = [];

    /* 01: Why a boundary is a measurement */
    const bCanvas = h('canvas');
    const bBox = h('div', { class: 'lab-canvas-box' }, bCanvas);
    const bSlider = h('input', { type: 'range', min: -4, max: 4, step: 1, value: 0, style: 'width:100%;accent-color:#2dd4bf', 'aria-label': 'Boundary shift in pixels' });
    const bPct = h('div', { class: 'big-readout mono' }, '0.0%');
    const bSub = h('div', { class: 'mono', style: 'font-size:12.5px;color:#cbd5e1;margin-top:4px' }, 'Dice 1.000 · shift: 0 px');
    const exp1 = h('div', { class: 'lab-grid' },
      h('div', { class: 'lab-viz-col' }, bBox, h('div', { class: 'viz-ctl' }, 'boundary shift', bSlider)),
      h('div', { class: 'lab-info-col' },
        h('div', {},
          h('div', { class: 'tag-row mono' }, h('span', { class: 'tag-syn' }, 'Synthetic demonstration'), h('span', { class: 'tag-exp' }, 'M1 & M2')),
          h('h3', {}, 'Why a boundary is a measurement'),
          h('p', {}, 'In holographic microscopy, a cell’s dry mass is its phase summed inside the predicted boundary. Drag the slider to move the boundary outward and watch the measurement change while the overlap score barely moves.'),
          bPct, bSub,
          h('div', { class: 'measured-box' }, 'On a synthetic cell. In the dry-mass study (M1), moving every reference boundary out by one pixel changed measured dry mass by 4.8% while Dice stayed at 0.974.')
        ),
        h('div', { class: 'cta-row' },
          h('button', { class: 'btn', type: 'button', onclick: () => jumpToCase('M2') }, 'Open M2 →'),
          h('button', { class: 'btn', type: 'button', onclick: () => jumpToCase('M1') }, 'Open M1 →')
        )
      )
    );

    /* 02: Hologram -> recovered phase */
    const hCanvas = h('canvas');
    const hBox = h('div', { class: 'lab-canvas-box' }, hCanvas);
    const exp2 = h('div', { class: 'lab-grid' },
      h('div', { class: 'lab-viz-col' }, hBox),
      h('div', { class: 'lab-info-col' },
        h('div', {},
          h('div', { class: 'tag-row mono' }, h('span', { class: 'tag-syn' }, 'Synthetic demonstration'), h('span', { class: 'tag-exp' }, 'M1')),
          h('h3', {}, 'Hologram to quantitative phase'),
          h('p', {}, 'Drag the vertical divider to sweep between raw interference fringes (left) and recovered phase (right). Move your cursor across the field to add a synthetic cell.'),
          h('div', { class: 'measured-box' }, 'In M1, one 9.6M-parameter network maps a raw off-axis or in-line hologram to a quantitative phase map and a cell mask in 8.39 ms, reducing off-axis matched-cell dry-mass error from 22.0% to 17.4%.')
        ),
        h('div', {}, h('button', { class: 'btn', type: 'button', onclick: () => jumpToCase('M1') }, 'Open M1 →'))
      )
    );

    /* 03: Visual grounding */
    const gCanvas = h('canvas');
    const gBox = h('div', { class: 'lab-canvas-box' }, gCanvas);
    const exp3 = h('div', { class: 'lab-grid' },
      h('div', { class: 'lab-viz-col' }, gBox),
      h('div', { class: 'lab-info-col' },
        h('div', {},
          h('div', { class: 'tag-row mono' }, h('span', { class: 'tag-syn' }, 'Synthetic demonstration'), h('span', { class: 'tag-exp' }, 'M3')),
          h('h3', {}, 'Visual grounding'),
          h('p', {}, 'A word links to the image patches it rests on. Hover a word on the right (cell, boundary, background, cluster) to trace its spatial patches.'),
          h('div', { class: 'measured-box' }, 'In M3, a fluent generative VLM scored 51.25% under linear probing across five datasets against 85.95% for CLIP (85.69% after LoRA).')
        ),
        h('div', {}, h('button', { class: 'btn', type: 'button', onclick: () => jumpToCase('M3') }, 'Open M3 →'))
      )
    );

    /* 04: Control-loop latency & stability */
    const cCanvas = h('canvas');
    const cBox = h('div', { class: 'lab-canvas-box' }, cCanvas);
    const latSlider = h('input', { type: 'range', 'aria-label': 'Model latency in milliseconds' });
    const latReadout = h('span', { class: 'mono' });
    const setLat = v => { latSlider.value = v; latSlider.dispatchEvent(new Event('input')); };
    const exp4 = h('div', { class: 'lab-grid' },
      h('div', { class: 'lab-viz-col' },
        cBox,
        h('div', { class: 'viz-ctl' }, 'latency', latSlider, latReadout),
        h('div', { class: 'presets' },
          h('button', { class: 'preset', type: 'button', onclick: () => setLat(17.9) }, 'Merged LoRA-CLIP (17.92 ms)'),
          h('button', { class: 'preset', type: 'button', onclick: () => setLat(27.0) }, 'Unmerged (27.01 ms)'),
          h('button', { class: 'preset', type: 'button', onclick: () => setLat(37.8) }, 'Bound (37.77 ms)'),
          h('button', { class: 'preset', type: 'button', onclick: () => setLat(52.0) }, 'Unstable (52 ms)')
        )
      ),
      h('div', { class: 'lab-info-col' },
        h('div', {},
          h('div', { class: 'tag-row mono' }, h('span', { class: 'tag-syn' }, 'Software-in-the-loop simulation'), h('span', { class: 'tag-exp' }, 'M3')),
          h('h3', {}, 'Latency inside a feedback loop'),
          h('p', {}, 'Inference latency enters the control loop as a transport delay. Adjust the slider or select a model preset to compare responses below and above the 37.77 ms stability bound.'),
          h('div', { class: 'measured-box' }, 'In M3, merged LoRA-CLIP met the 37.77 ms bound at 17.92 ms worst-case latency, whereas the generative prefix-LM reached 442.02 ms (11.7× over the bound). Stability was checked in software-in-the-loop simulation, not on a physical robot.')
        ),
        h('div', {}, h('button', { class: 'btn', type: 'button', onclick: () => jumpToCase('M3') }, 'Open M3 →'))
      )
    );

    /* 05: PEARL evidence map — 350 real factor–study pairs that rearrange between four views */
    const pCanvas = h('canvas', { role: 'img', 'aria-label': 'Evidence map of 350 factor–study pairs across five domains. The full table is in the M4 details below.' });
    const pTip = h('div', { class: 'pearl-tip' });
    const pBox = h('div', { class: 'lab-canvas-box pearl-box' }, pCanvas, pTip);
    const pTitle = h('h3', {}, ''), pText = h('p', { class: 'pearl-text' }, '');
    const pViews = h('div', { class: 'presets' });
    const key = (cls, t) => h('span', {}, h('i', { class: 'pk ' + cls }), t);
    const exp5 = h('div', { class: 'lab-grid' },
      h('div', { class: 'lab-viz-col' }, pBox,
        h('div', { class: 'pearl-key' }, key('pk-b', 'better control'), key('pk-p', 'poorer control'), key('pk-m', 'mixed'), key('pk-n', 'not significant'), h('span', {}, 'fainter = p < 0.10, p < 0.15'))),
      h('div', { class: 'lab-info-col' },
        h('div', {},
          h('div', { class: 'tag-row mono' }, h('span', { class: 'tag-syn' }, 'Review data'), h('span', { class: 'tag-exp' }, 'M4')),
          pTitle, pText, pViews,
          h('div', { class: 'measured-box' }, 'Each dot is one factor tested against a glycemic outcome in one study: 350 pairs, 48 factors, 57 studies.')
        ),
        h('div', {}, h('button', { class: 'btn', type: 'button', onclick: () => jumpToCase('M4') }, 'Open M4 →'))
      )
    );

    const defs = [
      ['01 · Boundary & dry mass', exp1, () => SC.boundaryLab(bCanvas, {
        slider: bSlider,
        onUpdate: (pct, dice, s) => {
          bPct.textContent = (pct >= 0 ? '+' : '') + pct.toFixed(1) + '%';
          bSub.textContent = `Dice ${dice.toFixed(3)} · shift: ${s > 0 ? '+' : ''}${s} px (dashed = reference)`;
        }
      })],
      ['02 · Hologram → phase', exp2, () => (window.WAVE && window.WAVE.hologram(hCanvas)) || window.VIZ.hologram(hCanvas)],
      ['03 · Visual grounding', exp3, () => window.VIZ.grounding(gCanvas)],
      ['04 · Latency & stability', exp4, () => SC.controlLoop(cCanvas, { slider: latSlider, readout: latReadout })],
      ['05 · PEARL evidence map', exp5, () => window.PEARL.lab(pCanvas, { tip: pTip, title: pTitle, text: pText, views: pViews })]
    ];

    defs.forEach(([label, el, initFn], idx) => {
      const stage = h('div', { class: 'lab-stage' + (idx === 0 ? ' on' : ''), role: 'tabpanel' }, el);
      const entry = { stage, initFn, ready: false };
      stages.push(entry);
      tabBar.append(h('button', {
        class: 'lab-tab' + (idx === 0 ? ' on' : ''), type: 'button', role: 'tab',
        'aria-selected': String(idx === 0),
        onclick: e => {
          tabBar.querySelectorAll('.lab-tab').forEach(b => { b.classList.remove('on'); b.setAttribute('aria-selected', 'false'); });
          e.currentTarget.classList.add('on'); e.currentTarget.setAttribute('aria-selected', 'true');
          stages.forEach((st, k) => {
            st.stage.classList.toggle('on', k === idx);
            if (k === idx && !st.ready) { st.initFn(); st.ready = true; }
          });
        }
      }, label));
      stagesWrap.append(stage);
    });
    LB.append(tabBar, stagesWrap);
    stages[0].initFn();
    stages[0].ready = true;
  })();

  /* 4. Research — Exact data.js Content + Live Animated Previews */
  const RS = document.getElementById('research');
  RS.append(
    h('h2', {}, 'Research'),
    h('p', { class: 'sec-sub' }, 'Four first-author papers. ' + S.statusLine)
  );
  const fRow = h('div', { class: 'filter-row' });
  const cList = h('div', { class: 'case-list' });
  [['all', 'All (4)'], ['published', 'Published (1)'], ['review', 'Under review (2)'], ['revision', 'Under revision (1)']].forEach(([key, label], i) => {
    fRow.append(h('button', {
      class: 'f-btn' + (i === 0 ? ' on' : ''), type: 'button',
      onclick: e => {
        fRow.querySelectorAll('.f-btn').forEach(b => b.classList.remove('on'));
        e.currentTarget.classList.add('on');
        cList.querySelectorAll('.case').forEach(c => c.classList.toggle('hide', key !== 'all' && c.dataset.status !== key));
      }
    }, label));
  });

  const miniInits = [];
  S.papers.forEach((p, idx) => {
    const miniCanvas = h('canvas', { 'aria-label': 'Animated preview for ' + p.id });
    miniInits.push([miniCanvas, p.id]);
    const drawer = h('div', { class: 'case-drawer' + (idx === 0 ? ' open' : '') },
      h('div', { class: 'case-drawer-in' },
        h('div', { class: 'case-detail-box' },
          h('div', {}, chart(p.chart), h('ul', { class: 'case-notes' }, p.notes.map(n => h('li', {}, n))), p.id === 'M4' ? window.PEARL.table() : null),
          h('div', {},
            h('div', { class: 'mono', style: 'font-size:11.5px;color:var(--muted);text-transform:uppercase;letter-spacing:.08em' }, 'Figures (click to enlarge)'),
            h('div', { class: 'case-figs' }, p.figs.map(f =>
              h('img', { src: f.src, alt: f.cap, 'data-fig': f.src, 'data-cap': p.id + ' · ' + f.cap, loading: 'lazy' })
            ))
          )
        )
      )
    );
    const toggleBtn = h('button', {
      class: 'btn js-expand', type: 'button',
      onclick: () => {
        const open = drawer.classList.toggle('open');
        toggleBtn.textContent = open ? 'Hide details −' : 'Results & figures +';
        if (open) window.UI.animateCharts(drawer);
      }
    }, idx === 0 ? 'Hide details −' : 'Results & figures +');

    cList.append(
      h('article', { class: 'case', id: 'case-' + p.id, 'data-status': p.statusClass },
        h('div', { class: 'case-head' },
          h('div', { class: 'case-live-thumb' }, miniCanvas, h('span', { class: 'live-pill mono' }, p.id)),
          h('div', {},
            h('div', {},
              h('span', { class: 'st-badge st-' + p.statusClass + ' mono' }, p.status),
              h('span', { class: 'case-venue mono' }, p.venue + (p.year ? ' · ' + p.year : ''))
            ),
            h('h3', {}, p.title),
            h('div', { class: 'case-au', html: window.UI.authors(p.authors) }),
            h('p', { class: 'case-tldr' }, p.tldr),
            h('div', { class: 'case-metrics' }, p.metrics.map(m =>
              h('div', { class: 'cm' }, h('b', { class: 'mono' }, m.v), h('span', {}, m.l))
            )),
            h('div', { class: 'case-actions' },
              toggleBtn,
              p.doi ? h('a', { class: 'btn', href: p.doi, target: '_blank', rel: 'noopener' }, 'Read paper (open access) →') : null,
              p.code ? h('a', { class: 'btn', href: p.code, target: '_blank', rel: 'noopener' }, 'Code →') : null
            )
          )
        ),
        drawer
      )
    );
  });

  RS.append(
    fRow, cList,
    h('div', { class: 'ongoing-box' },
      h('strong', {}, 'Ongoing · ' + S.ongoing[0].t),
      h('span', {}, S.ongoing[0].d)
    )
  );
  miniInits.forEach(([cv, id]) => SC.miniPreview(cv, id));

  /* 5. Experience, Education, Honours & Skills (Exact data.js Wording) */
  const EX = document.getElementById('experience');
  EX.append(
    h('h2', {}, 'Experience'),
    h('p', { class: 'sec-sub' }, 'Research at DGIST, an international collaboration, and almost two years of industry AI.')
  );
  const tlFill = h('div', { class: 'tl-fill' });
  const tlItems = S.experience.map(e => h('div', { class: 'tl-item' },
    h('div', { class: 'tl-dot' }),
    h('div', { class: 'tl-when mono' }, e.when),
    h('div', { class: 'tl-role' }, e.what),
    h('div', { class: 'tl-where' }, e.where),
    h('ul', { class: 'tl-pts' }, e.pts.map(pt => h('li', {}, pt)))
  ));
  const tlWrap = h('div', { class: 'tl-wrap' }, h('div', { class: 'tl-track' }), tlFill, tlItems);

  EX.append(
    tlWrap,
    h('div', { class: 'cred-cols' },
      h('div', {},
        h('h3', { class: 'cred-h' }, 'Education'),
        S.education.map(ed => h('div', { class: 'cred-row' },
          h('strong', {}, ed.what + ' · ' + ed.where),
          h('div', { class: 'mono', style: 'font-size:11.5px;color:var(--accent);margin-top:2px' }, ed.when),
          h('div', { class: 'subline' }, ed.d,
            ed.code ? h('a', { href: ed.code, target: '_blank', rel: 'noopener', style: 'margin-left:8px' }, 'Code →') : null)
        )),
        h('h3', { class: 'cred-h', style: 'margin-top:32px' }, 'Honours'),
        S.honours.map(ho => h('div', { class: 'hon-row' },
          h('div', {}, h('strong', {}, ho.t), ' · ' + ho.d),
          h('span', { class: 'mono' }, ho.when)
        ))
      ),
      h('div', {},
        h('h3', { class: 'cred-h' }, 'Skills'),
        S.skills.map(([cat, list]) => h('div', { class: 'cred-row' },
          h('strong', {}, cat + ': '),
          h('span', { style: 'color:var(--muted)' }, list)
        ))
      )
    )
  );
  window.addEventListener('scroll', () => {
    const r = tlWrap.getBoundingClientRect();
    tlFill.style.height = Math.min(100, Math.max(4, ((window.innerHeight * 0.72 - r.top) / Math.max(1, r.height)) * 100)) + '%';
  }, { passive: true });

  /* 6. Contact — PhD, Fall 2027 + Contact Dialog Modal + Telemetry Visitor Pill */
  const CT = document.getElementById('contactContent');
  const visitNum = h('span', { class: 'visit-num mono', id: 'visitCount' }, '1.190k');
  const visitPill = h('div', { class: 'visit-pill', title: '1,190 visitors' },
    h('span', { class: 'visit-dot', 'aria-hidden': 'true' }),
    visitNum,
    h('span', { class: 'visit-lbl mono' }, 'Visitors')
  );

  /* Contact Modal Dialog */
  const cStatus = h('span', { class: 'cstatus mono' }, '');
  const fEmail = h('input', { type: 'email', name: 'email', required: 'true', placeholder: 'professor@university.edu' });
  const fSubj = h('input', { type: 'text', name: 'subject', required: 'true', placeholder: 'PhD Inquiry / Research Collaboration' });
  const fMsg = h('textarea', { name: 'message', required: 'true', placeholder: 'Write your message...' });
  const cForm = h('form', { class: 'cform' },
    h('div', { class: 'cfield' }, h('label', { class: 'mono' }, 'Your email'), fEmail),
    h('div', { class: 'cfield' }, h('label', { class: 'mono' }, 'Subject'), fSubj),
    h('div', { class: 'cfield' }, h('label', { class: 'mono' }, 'Message'), fMsg),
    h('div', { class: 'cmodal-foot' },
      cStatus,
      h('button', { class: 'btn primary', type: 'submit' }, 'Send message →')
    )
  );
  const closeModal = () => modalBg.classList.remove('open');
  const openModal = (e) => {
    if (e) e.preventDefault();
    cStatus.textContent = '';
    modalBg.classList.add('open');
    setTimeout(() => fEmail.focus(), 120);
  };
  const modalBg = h('div', { class: 'cmodal-bg', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Contact Usama Ikram' },
    h('div', { class: 'cmodal' },
      h('div', { class: 'cmodal-head' },
        h('div', {}, h('h3', {}, 'Send a message'), h('p', { class: 'mono' }, 'To: ' + S.links.email)),
        h('button', { class: 'cmodal-x', type: 'button', 'aria-label': 'Close', onclick: closeModal }, '×')
      ),
      cForm
    )
  );
  modalBg.addEventListener('click', e => { if (e.target === modalBg) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && modalBg.classList.contains('open')) closeModal(); });
  document.body.append(modalBg);

  cForm.addEventListener('submit', e => {
    e.preventDefault();
    const subject = encodeURIComponent(fSubj.value.trim());
    const body = encodeURIComponent('From: ' + fEmail.value.trim() + '\n\n' + fMsg.value.trim());
    window.location.href = `mailto:${S.links.email}?subject=${subject}&body=${body}`;
    cStatus.textContent = 'Opening your email app…';
    setTimeout(() => { cForm.reset(); closeModal(); }, 900);
  });

  /* Wire nav Contact links to open the modal */
  document.querySelectorAll('a[href="#contact"]').forEach(a => a.addEventListener('click', openModal));

  CT.append(
    h('h2', {}, 'PhD, Fall 2027'),
    h('p', {}, S.seeking),
    h('div', { class: 'cta-row' },
      h('button', { class: 'btn primary', type: 'button', onclick: openModal }, 'Send a message'),
      h('a', { class: 'btn', href: 'mailto:' + S.links.email }, S.links.email),
      h('button', { class: 'btn', type: 'button', onclick: e => window.UI.copyEmail(e.currentTarget) }, 'Copy email'),
      h('a', { class: 'btn', href: S.cv, target: '_blank', rel: 'noopener' }, 'CV (PDF)'),
      h('a', { class: 'btn', href: S.links.github, target: '_blank', rel: 'noopener' }, 'GitHub'),
      h('a', { class: 'btn', href: S.links.linkedin, target: '_blank', rel: 'noopener' }, 'LinkedIn')
    ),
    h('div', { class: 'foot-line mono' },
      h('span', {}, S.name + ' · ' + S.affiliation),
      visitPill
    )
  );
  const cc = document.getElementById('contactCanvas');
  if (!(window.WAVE && window.WAVE.waves(cc, document.getElementById('contact')))) SC.contactManifold3D(cc);
  (function initVisitorCounter() {
    const BASE = 1190, key = 'ui_site_visited';
    const url = sessionStorage.getItem(key)
      ? 'https://abacus.jasoncameron.dev/get/usamaikram.github.io/visits'
      : 'https://abacus.jasoncameron.dev/hit/usamaikram.github.io/visits';
    fetch(url).then(r => r.ok ? r.json() : null).then(d => {
      if (!d || typeof d.value !== 'number') return;
      sessionStorage.setItem(key, '1');
      const total = BASE + d.value;
      visitNum.textContent = (total / 1000).toFixed(3) + 'k';
      visitPill.title = total.toLocaleString() + ' visitors';
    }).catch(() => {});
  })();

  /* Active section nav highlight + reveal + charts + lightbox */
  const sIO = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) navLinks.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id));
  }), { rootMargin: '-30% 0px -60% 0px' });
  ['lab', 'research', 'experience', 'contact'].forEach(id => { const el = document.getElementById(id); if (el) sIO.observe(el); });

  window.UI.reveal('.sec > h2, .sec-sub, .case, .tl-item, .cred-row, .hon-row');
  window.UI.animateCharts();
  window.UI.initLightbox();
})();
