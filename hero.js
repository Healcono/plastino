/* =====================================================================
   PlastiWise | hero.js
   پس‌زمینهٔ زندهٔ هیرو: ذرات میکروپلاستیک (پلت، قطعه، الیاف، فیلم، فوم)
   آرام شناورند و از نشانگر موس یا لمس انگشت فاصله می‌گیرند؛
   یعنی «با انتخاب شما، مواجهه کم می‌شود». بدون کتابخانهٔ بیرونی.
   ===================================================================== */
(function () {
  'use strict';
  const hero = document.querySelector('.hero');
  const cv = document.querySelector('.hero-particles');
  if (!hero || !cv || !cv.getContext) return;
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ctx = cv.getContext('2d');
  const COLORS = ['#7FD1AA', '#8FD0E3', '#F5B840', '#E0654F', '#BFE6D2', '#FFFFFF'];
  const KINDS = ['pellet', 'fragment', 'fiber', 'film', 'foam'];
  let W = 0, H = 0, dpr = 1, parts = [], raf = 0, visible = true;
  const mouse = { x: -9999, y: -9999 };

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function make() {
    const kind = KINDS[Math.floor(Math.random() * KINDS.length)];
    const pts = [];
    if (kind === 'fragment' || kind === 'film') {
      const n = kind === 'film' ? 5 : 4 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + rnd(-.4, .4); pts.push([Math.cos(a) * rnd(.55, 1), Math.sin(a) * rnd(.55, 1)]); }
    } else if (kind === 'fiber') {
      for (let i = 0; i < 5; i++) pts.push([i / 2 - 1, rnd(-.35, .35)]);
    }
    return {
      kind, pts, x: rnd(0, W), y: rnd(0, H), vx: rnd(-.18, .18), vy: rnd(-.12, .12),
      s: kind === 'fiber' ? rnd(9, 18) : rnd(2.5, 6.5), rot: rnd(0, 6.28), vr: rnd(-.006, .006),
      c: COLORS[Math.floor(Math.random() * COLORS.length)], a: rnd(.35, .8)
    };
  }
  function resize() {
    const r = hero.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    cv.width = W * dpr; cv.height = H * dpr;
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(90, Math.max(28, (W * H) / 14000)));
    parts = Array.from({ length: n }, make);
    draw();
  }
  function shape(p) {
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = p.a;
    ctx.fillStyle = p.c; ctx.strokeStyle = p.c;
    if (p.kind === 'pellet') { ctx.beginPath(); ctx.arc(0, 0, p.s, 0, 6.283); ctx.fill(); ctx.globalAlpha = p.a * .5; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-p.s * .35, -p.s * .35, p.s * .3, 0, 6.283); ctx.fill(); }
    else if (p.kind === 'foam') { for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(Math.cos(i * 1.57) * p.s * .55, Math.sin(i * 1.57) * p.s * .55, p.s * .6, 0, 6.283); ctx.fill(); } }
    else if (p.kind === 'fiber') { ctx.lineWidth = 1.4; ctx.lineCap = 'round'; ctx.beginPath(); p.pts.forEach(([x, y], i) => { const X = x * p.s, Y = y * p.s; if (i) ctx.quadraticCurveTo(X - p.s * .25, Y + p.s * .3, X, Y); else ctx.moveTo(X, Y); }); ctx.stroke(); }
    else { ctx.beginPath(); p.pts.forEach(([x, y], i) => { const X = x * p.s * (p.kind === 'film' ? 1.6 : 1.2), Y = y * p.s * (p.kind === 'film' ? 1.6 : 1.2); if (i) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); }); ctx.closePath(); if (p.kind === 'film') { ctx.globalAlpha = p.a * .45; ctx.fill(); ctx.globalAlpha = p.a; ctx.lineWidth = 1; ctx.stroke(); } else ctx.fill(); }
    ctx.restore();
  }
  function step() {
    const R = 120;
    parts.forEach((p) => {
      const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
      if (d2 < R * R) { const d = Math.sqrt(d2) || 1, f = (1 - d / R) * .9; p.vx += (dx / d) * f; p.vy += (dy / d) * f; }
      p.vx *= .96; p.vy *= .96;
      p.vx += rnd(-.01, .01); p.vy += rnd(-.008, .008) - .002; /* کمی رو به بالا، مثل ذرات معلق */
      const sp = Math.hypot(p.vx, p.vy); if (sp < .08) { p.vx *= 1.4; p.vy *= 1.4; }
      p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      if (p.x < -20) p.x = W + 20; else if (p.x > W + 20) p.x = -20;
      if (p.y < -20) p.y = H + 20; else if (p.y > H + 20) p.y = -20;
    });
  }
  function draw() { ctx.clearRect(0, 0, W, H); parts.forEach(shape); }
  function loop() { step(); draw(); raf = visible ? requestAnimationFrame(loop) : 0; }

  hero.addEventListener('pointermove', (e) => { const r = hero.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
  hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });
  window.addEventListener('resize', () => { clearTimeout(resize.t); resize.t = setTimeout(resize, 150); });
  resize();

  /* چرخش مدارها با جاوااسکریپت (روی همهٔ مرورگرها، از جمله سافاری، کار می‌کند).
     اگر کاربر «کاهش حرکت» را روشن کرده باشد، چرخش خیلی آهسته‌تر ولی همچنان زنده است. */
  const orbitEls = Array.from(document.querySelectorAll('.orbit-svg .spin, .orbit-svg .orbit-ring'));
  const PERIOD = { s1: 36, s2: -54, s3: 80, r1: 36, r2: -54, r3: 80 };
  orbitEls.forEach((el) => { el.style.animation = 'none'; });
  const slow = reduce ? 4 : 1;
  const t0 = performance.now();
  function orbitTick(now) {
    const t = (now - t0) / 1000;
    orbitEls.forEach((el) => {
      const key = ['s1', 's2', 's3', 'r1', 'r2', 'r3'].find((k) => el.classList.contains(k)) || 's1';
      const ang = (t / (PERIOD[key] * slow)) * 360;
      el.setAttribute('transform', `rotate(${ang.toFixed(2)} 300 300)`);
    });
    requestAnimationFrame(orbitTick);
  }
  if (orbitEls.length) requestAnimationFrame(orbitTick);

  if (reduce) return; /* حرکت کم: ذرات ثابت می‌مانند */
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible && !raf) raf = requestAnimationFrame(loop); }).observe(hero);
  }
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; if (visible && !raf) raf = requestAnimationFrame(loop); });
  raf = requestAnimationFrame(loop);
})();
