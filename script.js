/* ==========================================================================
   Nithya's Manjal Neerattu Vizha
   Interactive Flower Blessing Ceremony + Looping Background Music
   + 3D Flip Traveling-Flower Calendar + Bi-Directional Scroll Choreography
   ========================================================================== */

(function () {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Looping Background Music Player (assets/bgm.mp3)
        - Plays automatically on the opening blessing tap and repeats cleanly
        - Controlled via the floating flower music toggle button
     ------------------------------------------------------------------------ */
  const bgm = (function createBackgroundMusic() {
    let audio = null;
    let isPlaying = false;

    function getAudio() {
      if (!audio) {
        audio = document.getElementById('bgmAudio') || new Audio('assets/bgm.mp3');
        audio.loop = true;
        audio.preload = 'auto';
        audio.volume = 0.78;
        audio.addEventListener('play', () => {
          isPlaying = true;
          syncUI();
        });
        audio.addEventListener('pause', () => {
          isPlaying = false;
          syncUI();
        });
        audio.addEventListener('ended', () => {
          audio.currentTime = 0;
          audio.play().catch(() => {});
        });
      }
      return audio;
    }

    function start() {
      const el = getAudio();
      el.loop = true;
      if (!el.paused) {
        isPlaying = true;
        syncUI();
        return;
      }
      const playPromise = el.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise.then(() => {
          isPlaying = true;
          syncUI();
        }).catch(() => {
          isPlaying = false;
          syncUI();
        });
      } else {
        isPlaying = !el.paused;
        syncUI();
      }
    }

    function stop() {
      const el = getAudio();
      el.pause();
      isPlaying = false;
      syncUI();
    }

    function toggle() {
      const el = getAudio();
      if (!el.paused) stop();
      else start();
    }

    function syncUI() {
      const btn = document.getElementById('audioToggleBtn');
      if (btn) {
        btn.classList.toggle('is-playing', isPlaying);
        btn.setAttribute('aria-pressed', String(isPlaying));
        btn.setAttribute('title', isPlaying ? 'Mute music' : 'Play music');
      }
    }

    return { start, stop, toggle, get playing() { return isPlaying; } };
  })();

  /* ------------------------------------------------------------------------
     2. Build Accurate January 2028 Calendar Grid
        Verified: Jan 1, 2028 = Saturday (31 days)  =>  Jan 18, 2028 = Tuesday
     ------------------------------------------------------------------------ */
  function buildGrid(container, firstWeekday, totalDays, markTarget) {
    if (!container) return;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < firstWeekday; i++) {
      const empty = document.createElement('span');
      empty.className = 'cal-day is-empty';
      empty.setAttribute('aria-hidden', 'true');
      frag.appendChild(empty);
    }
    for (let d = 1; d <= totalDays; d++) {
      const cell = document.createElement('span');
      cell.className = 'cal-day';
      cell.setAttribute('data-day', String(d));
      if (markTarget) cell.setAttribute('role', 'gridcell');
      if ((firstWeekday + d - 1) % 7 === 0) cell.classList.add('is-sunday');
      if (markTarget && d === 18) {
        cell.classList.add('is-target');
        cell.id = 'targetDate18';
        cell.setAttribute('aria-label', 'Tuesday, 18 January 2028 - Manjal Neerattu Vizha');
        const sparkles = document.createElement('div');
        sparkles.className = 'sparkle-burst-layer';
        sparkles.setAttribute('aria-hidden', 'true');
        sparkles.innerHTML =
          '<span class="date-sparkle">✦</span><span class="date-sparkle">✧</span>' +
          '<span class="date-sparkle">✦</span><span class="date-sparkle">✦</span>' +
          '<span class="date-sparkle">✧</span><span class="date-sparkle">✦</span>' +
          '<span class="date-sparkle">✧</span><span class="date-sparkle">✦</span>';
        cell.appendChild(sparkles);
      }
      const num = document.createElement('span');
      num.textContent = String(d);
      cell.appendChild(num);
      frag.appendChild(cell);
    }
    container.appendChild(frag);
  }

  buildGrid(document.getElementById('jan2028Grid'), 6, 31, true);

  /* ------------------------------------------------------------------------
     3. Reusable Rose Petal & Jasmine Blossom Canvas Helpers
     ------------------------------------------------------------------------ */
  function drawRosePetal(ctx, x, y, size, rot, tilt, alpha, c1, c2) {
    const scaleY = Math.max(0.24, Math.abs(Math.cos(tilt)));
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(1, scaleY);
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    const grad = ctx.createRadialGradient(-size * 0.2, -size * 0.15, size * 0.1, 0, 0, size * 1.15);
    grad.addColorStop(0, c1);
    grad.addColorStop(0.7, c2);
    grad.addColorStop(1, 'rgba(205, 86, 122, 0.85)');
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.65);
    ctx.bezierCurveTo(size * 0.9, -size * 0.78, size * 1.12, size * 0.35, 0, size * 0.82);
    ctx.bezierCurveTo(-size * 1.12, size * 0.35, -size * 0.9, -size * 0.78, 0, -size * 0.65);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.45);
    ctx.quadraticCurveTo(size * 0.08, size * 0.1, 0, size * 0.56);
    ctx.strokeStyle = 'rgba(255, 245, 248, 0.55)';
    ctx.lineWidth = Math.max(0.6, size * 0.06);
    ctx.stroke();
    ctx.restore();
  }

  function drawJasmineBloom(ctx, x, y, size, rot, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 3);
      ctx.beginPath();
      ctx.ellipse(0, -size * 0.52, size * 0.26, size * 0.44, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#fffdf7';
      ctx.fill();
      ctx.strokeStyle = 'rgba(214, 182, 120, 0.5)';
      ctx.lineWidth = 0.7;
      ctx.stroke();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.22, 0, Math.PI * 2);
    ctx.fillStyle = '#f0c659';
    ctx.fill();
    ctx.restore();
  }

  function drawSparkleStar(ctx, x, y, r, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.fillStyle = '#e7b54d';
    ctx.shadowColor = 'rgba(252, 214, 114, 0.92)';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.lineTo(Math.cos(a + Math.PI / 4) * r * 0.32, Math.sin(a + Math.PI / 4) * r * 0.32);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  /* ------------------------------------------------------------------------
     4. ACT 1: Interactive Flower-Blessing Snow Shower & Flowers Landing on Head
     ------------------------------------------------------------------------ */
  const blessingCanvas = document.getElementById('blessingCanvas');
  const bCtx = blessingCanvas ? blessingCanvas.getContext('2d') : null;
  let bRaf = null;
  let bDrops = [];
  let bActive = false;

  const ROSE_PALETTE = [
    ['#fdd4e1', '#e57799'],
    ['#f9bfd0', '#dc6084'],
    ['#fbe0e8', '#ea8aa7'],
    ['#f7b1c6', '#d45177'],
    ['#fff0f5', '#f19cb6']
  ];

  function resizeBlessingCanvas() {
    if (!blessingCanvas || !bCtx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    blessingCanvas.width = Math.floor(window.innerWidth * dpr);
    blessingCanvas.height = Math.floor(window.innerHeight * dpr);
    bCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function startBlessingSnow() {
    if (!blessingCanvas || !bCtx) return;
    resizeBlessingCanvas();
    bDrops = [];
    bActive = true;

    const w = window.innerWidth;
    const h = window.innerHeight;
    const cx = w / 2;

    // 115 lush falling petals, jasmine flowers & golden blessing sparkles concentrated over the girl!
    for (let i = 0; i < 115; i++) {
      const spread = Math.random() < 0.72 ? (Math.random() - 0.5) * Math.min(460, w * 0.85) : (Math.random() - 0.5) * w;
      const roll = Math.random();
      const type = roll < 0.28 ? 'jasmine' : roll < 0.42 ? 'sparkle' : 'rose';
      const colors = ROSE_PALETTE[Math.floor(Math.random() * ROSE_PALETTE.length)];
      bDrops.push({
        type,
        x: cx + spread,
        y: -20 - Math.random() * (h * 0.95),
        vx: (Math.random() - 0.5) * 1.1,
        vy: type === 'sparkle' ? 1.4 + Math.random() * 1.8 : 2.1 + Math.random() * 2.5,
        size: type === 'jasmine' ? 8 + Math.random() * 7 : type === 'sparkle' ? 5 + Math.random() * 5 : 8 + Math.random() * 8.5,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.08,
        tilt: Math.random() * Math.PI * 2,
        tiltSpeed: 0.03 + Math.random() * 0.04,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.88 + Math.random() * 0.12,
        c1: colors[0],
        c2: colors[1]
      });
    }

    function step() {
      if (!bActive) return;
      bCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      let alive = 0;
      bDrops.forEach((d) => {
        d.phase += 0.03;
        d.x += d.vx + Math.sin(d.phase) * 0.85;
        d.y += d.vy;
        d.rot += d.rotSpeed;
        d.tilt += d.tiltSpeed;
        if (d.y < window.innerHeight + 50) alive++;

        if (d.type === 'jasmine') drawJasmineBloom(bCtx, d.x, d.y, d.size, d.rot, d.alpha);
        else if (d.type === 'sparkle') drawSparkleStar(bCtx, d.x, d.y, d.size, d.alpha * (0.55 + 0.45 * Math.sin(d.phase * 3)));
        else drawRosePetal(bCtx, d.x, d.y, d.size, d.rot, d.tilt, d.alpha, d.c1, d.c2);
      });
      if (alive > 0 && bActive) bRaf = requestAnimationFrame(step);
    }
    bRaf = requestAnimationFrame(step);
  }

  function stopBlessingSnow() {
    bActive = false;
    if (bRaf) { cancelAnimationFrame(bRaf); bRaf = null; }
    if (bCtx) bCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }

  // Dedicated jasmine & pink blossoms descending and SETTLING RIGHT ON HER HEAD & SHOULDERS!
  function animateFlowersOntoHead() {
    const layer = document.getElementById('headBlessingLayer');
    if (!layer || typeof window.gsap === 'undefined') return;
    layer.innerHTML = '';

    // Exact crown-of-head & shoulder resting targets (% inside .intro-girl-stage)
    const landings = [
      { left: 48, top: 10, size: 22, kind: 'pink' },
      { left: 40, top: 13, size: 17, kind: 'jasmine' },
      { left: 56, top: 13, size: 18, kind: 'jasmine' },
      { left: 45, top: 17, size: 15, kind: 'jasmine' },
      { left: 53, top: 17, size: 16, kind: 'pink' },
      { left: 37, top: 21, size: 14, kind: 'pink' },
      { left: 60, top: 21, size: 15, kind: 'jasmine' },
      { left: 31, top: 34, size: 15, kind: 'pink' },
      { left: 67, top: 35, size: 14, kind: 'jasmine' },
      { left: 49, top: 8,  size: 16, kind: 'gold' }
    ];

    const flowerSVG = (kind, size) => {
      if (kind === 'gold') {
        return `<svg viewBox="0 0 24 24" width="${size}" height="${size}"><path d="M12,1 L14.5,9.5 L23,12 L14.5,14.5 L12,23 L9.5,14.5 L1,12 L9.5,9.5 Z" fill="#f5c95e"/></svg>`;
      }
      const petalFill = kind === 'pink' ? '#f48eab' : '#fffdf6';
      const stroke = kind === 'pink' ? '#d45a7e' : '#dcc086';
      return `<svg viewBox="0 0 36 36" width="${size}" height="${size}">
        <g transform="translate(18,18)">
          <ellipse cx="0" cy="-9" rx="4.5" ry="7" fill="${petalFill}" stroke="${stroke}" stroke-width="0.9"/>
          <ellipse cx="0" cy="-9" rx="4.5" ry="7" fill="${petalFill}" stroke="${stroke}" stroke-width="0.9" transform="rotate(60)"/>
          <ellipse cx="0" cy="-9" rx="4.5" ry="7" fill="${petalFill}" stroke="${stroke}" stroke-width="0.9" transform="rotate(120)"/>
          <ellipse cx="0" cy="-9" rx="4.5" ry="7" fill="${petalFill}" stroke="${stroke}" stroke-width="0.9" transform="rotate(180)"/>
          <ellipse cx="0" cy="-9" rx="4.5" ry="7" fill="${petalFill}" stroke="${stroke}" stroke-width="0.9" transform="rotate(240)"/>
          <ellipse cx="0" cy="-9" rx="4.5" ry="7" fill="${petalFill}" stroke="${stroke}" stroke-width="0.9" transform="rotate(300)"/>
          <circle r="3.6" fill="#ecc259"/>
        </g>
      </svg>`;
    };

    landings.forEach((spot, i) => {
      const el = document.createElement('span');
      el.className = 'blessing-flower-drop';
      el.style.left = `${spot.left}%`;
      el.style.top = `${spot.top}%`;
      el.style.marginLeft = `${-spot.size / 2}px`;
      el.style.marginTop = `${-spot.size / 2}px`;
      el.innerHTML = flowerSVG(spot.kind, spot.size);
      layer.appendChild(el);

      gsap.fromTo(el,
        { y: -150 - Math.random() * 80, x: (Math.random() - 0.5) * 44, rotation: -120 + Math.random() * 240, scale: 0.45, opacity: 0 },
        {
          y: 0, x: 0, rotation: (Math.random() - 0.5) * 28, scale: 1, opacity: 1,
          duration: 1.1 + Math.random() * 0.45,
          delay: 0.15 + i * 0.12,
          ease: 'bounce.out'
        }
      );
    });
  }

  /* ------------------------------------------------------------------------
     5. Global 60fps Ambient Tumbling Rose Petals & Bokeh Engine
     ------------------------------------------------------------------------ */
  const petalEngine = (function createPetalEngine() {
    const canvas = document.getElementById('petalCanvas');
    if (!canvas || reducedMotion) return { burstAt: () => {}, trailAt: () => {} };

    const ctx = canvas.getContext('2d');
    let width = 0, height = 0, dpr = 1;
    const pointer = { x: -9999, y: -9999, active: false };
    const petals = [], motes = [], burstPetals = [];

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawnPetal(randomY) {
      const depth = 0.48 + Math.random() * 0.85;
      const colors = ROSE_PALETTE[Math.floor(Math.random() * ROSE_PALETTE.length)];
      return {
        x: Math.random() * (width + 100) - 50,
        y: randomY ? Math.random() * height : -20 - Math.random() * 120,
        size: (6.5 + Math.random() * 7.5) * depth,
        vx: (0.18 + Math.random() * 0.32) * (Math.random() > 0.36 ? 1 : -1) * depth,
        vy: (0.42 + Math.random() * 0.66) * depth,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.03,
        tilt: Math.random() * Math.PI * 2,
        tiltSpeed: 0.018 + Math.random() * 0.03,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: 0.42 + Math.random() * 0.65,
        alpha: 0.36 + depth * 0.32,
        c1: colors[0], c2: colors[1]
      };
    }

    function spawnMote(randomY) {
      return {
        x: Math.random() * width, y: randomY ? Math.random() * height : height + 12,
        r: 1.2 + Math.random() * 2.5, vy: -(0.16 + Math.random() * 0.34),
        vx: (Math.random() - 0.5) * 0.14, phase: Math.random() * Math.PI * 2,
        speed: 0.015 + Math.random() * 0.024, alpha: 0.22 + Math.random() * 0.38
      };
    }

    function burstAt(cx, cy, count = 14) {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.42;
        const speed = 1.6 + Math.random() * 2.9;
        const colors = ROSE_PALETTE[Math.floor(Math.random() * ROSE_PALETTE.length)];
        burstPetals.push({
          isSparkle: i % 3 === 0,
          x: cx, y: cy, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 0.9,
          size: 6 + Math.random() * 7.5, rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.085, tilt: Math.random() * Math.PI * 2,
          tiltSpeed: 0.045 + Math.random() * 0.05, life: 1, decay: 0.011 + Math.random() * 0.008,
          c1: colors[0], c2: colors[1]
        });
      }
    }

    function trailAt(cx, cy) {
      const colors = ROSE_PALETTE[Math.floor(Math.random() * ROSE_PALETTE.length)];
      burstPetals.push({
        isSparkle: Math.random() > 0.42,
        x: cx + (Math.random() - 0.5) * 16, y: cy + (Math.random() - 0.5) * 16,
        vx: (Math.random() - 0.5) * 0.8, vy: -0.3 + (Math.random() - 0.5) * 0.6,
        size: 4.5 + Math.random() * 5, rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.06, tilt: Math.random() * Math.PI * 2,
        tiltSpeed: 0.04, life: 0.92, decay: 0.02 + Math.random() * 0.012,
        c1: colors[0], c2: colors[1]
      });
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });
    for (let i = 0; i < (window.innerWidth < 768 ? 10 : 18); i++) petals.push(spawnPetal(true));
    for (let i = 0; i < (window.innerWidth < 768 ? 8 : 14); i++) motes.push(spawnMote(true));

    window.addEventListener('mousemove', (e) => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.active = true; }, { passive: true });
    window.addEventListener('mouseleave', () => { pointer.active = false; });
    document.addEventListener('click', (e) => {
      if (document.body.classList.contains('is-intro-active')) return;
      if (e.target.closest('a, button')) return;
      burstAt(e.clientX, e.clientY, 10);
    });

    function tick() {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        m.phase += m.speed; m.x += m.vx + Math.sin(m.phase) * 0.22; m.y += m.vy;
        const tw = m.alpha * (0.5 + 0.5 * Math.sin(m.phase * 1.8));
        if (m.y < -12) { motes[i] = spawnMote(false); continue; }
        const g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 2.6);
        g.addColorStop(0, `rgba(255, 232, 162, ${tw})`);
        g.addColorStop(0.5, `rgba(235, 185, 76, ${tw * 0.44})`);
        g.addColorStop(1, 'rgba(235, 185, 76, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(m.x, m.y, m.r * 2.6, 0, Math.PI * 2); ctx.fill();
      }
      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.swayPhase += 0.018; p.x += p.vx + Math.sin(p.swayPhase) * p.swayAmp; p.y += p.vy;
        p.rot += p.rotSpeed; p.tilt += p.tiltSpeed;
        if (pointer.active) {
          const dx = p.x - pointer.x, dy = p.y - pointer.y, distSq = dx * dx + dy * dy;
          if (distSq < 11000 && distSq > 1) {
            const dist = Math.sqrt(distSq), force = (1 - dist / 105) * 0.5;
            p.x += (dx / dist) * force * 3; p.y += (dy / dist) * force * 1.3;
          }
        }
        if (p.y > height + 34 || p.x < -80 || p.x > width + 80) { petals[i] = spawnPetal(false); continue; }
        drawRosePetal(ctx, p.x, p.y, p.size, p.rot, p.tilt, p.alpha, p.c1, p.c2);
      }
      for (let i = burstPetals.length - 1; i >= 0; i--) {
        const b = burstPetals[i];
        b.vx *= 0.968; b.vy = b.vy * 0.968 + 0.042; b.x += b.vx; b.y += b.vy;
        b.rot += b.rotSpeed; b.tilt += b.tiltSpeed; b.life -= b.decay;
        if (b.life <= 0) { burstPetals.splice(i, 1); continue; }
        if (b.isSparkle) drawSparkleStar(ctx, b.x, b.y, b.size * 0.85 * b.life, b.life);
        else drawRosePetal(ctx, b.x, b.y, b.size, b.rot, b.tilt, b.life * 0.96, b.c1, b.c2);
      }
      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
    return { burstAt, trailAt };
  })();

  /* ------------------------------------------------------------------------
     6. Right-Edge Scroll Progress Thread
     ------------------------------------------------------------------------ */
  const threadFill = document.getElementById('storyThreadFill');
  function updateScrollThread() {
    if (!threadFill) return;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const pct = maxScroll > 0 ? Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100)) : 0;
    threadFill.style.height = `${pct.toFixed(2)}%`;
  }
  window.addEventListener('scroll', updateScrollThread, { passive: true });

  /* ------------------------------------------------------------------------
     7. Exact Live Coordinate Helpers for Traveling Calendar Flower
     ------------------------------------------------------------------------ */
  function getDayCenterRelativeToGrid(dayNumber) {
    const wrap = document.getElementById('janGridWrap');
    const cell = wrap ? wrap.querySelector(`[data-day="${dayNumber}"]`) : null;
    if (!wrap || !cell) return { x: 0, y: 0 };
    const wr = wrap.getBoundingClientRect();
    const cr = cell.getBoundingClientRect();
    return { x: cr.left - wr.left + cr.width / 2, y: cr.top - wr.top + cr.height / 2 };
  }

  function getDayViewportCenter(dayNumber) {
    const cell = document.querySelector(`#janGridWrap [data-day="${dayNumber}"]`);
    if (!cell) return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const r = cell.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  function markVisited(dayNumber) {
    const cell = document.querySelector(`#janGridWrap [data-day="${dayNumber}"]`);
    if (!cell) return;
    cell.classList.add('is-visited');
    setTimeout(() => cell.classList.remove('is-visited'), 560);
  }

  /* ------------------------------------------------------------------------
     8. Main Story GSAP Choreography + Blessing Intro Transition Controller
     ------------------------------------------------------------------------ */
  function initApp() {
    const hasGSAP = typeof window.gsap !== 'undefined';
    const hasST = typeof window.ScrollTrigger !== 'undefined';

    const overlay = document.getElementById('blessingOverlay');
    const blessBtn = document.getElementById('blessBtn');
    const introGirl = document.getElementById('introGirlStage');
    const skipBtn = document.getElementById('introSkipBtn');
    const ctaWrap = document.getElementById('blessingCtaWrap');
    const statusEl = document.getElementById('blessingStatus');
    const raysEl = document.getElementById('blessingRays');
    const veil = document.getElementById('transitionVeil');
    const floatingControls = document.getElementById('floatingControls');
    const audioToggleBtn = document.getElementById('audioToggleBtn');
    const replayIntroBtn = document.getElementById('replayIntroBtn');
    const flowerEl = document.getElementById('travellingFlower');
    const targetCell = document.getElementById('targetDate18');

    let blessingRunning = false;
    let mainInitialized = false;
    let heroTL = null;

    if (audioToggleBtn) audioToggleBtn.addEventListener('click', () => bgm.toggle());

    function snapFlowerToDate18() {
      if (!flowerEl) return;
      const pos = getDayCenterRelativeToGrid(18);
      if (hasGSAP) gsap.set(flowerEl, { x: pos.x, y: pos.y, xPercent: -50, yPercent: -50, opacity: 1, scale: 1 });
      else {
        flowerEl.style.opacity = '1';
        flowerEl.style.transform = `translate(${pos.x}px, ${pos.y}px) translate(-50%, -50%)`;
      }
      if (targetCell) targetCell.classList.add('is-selected');
    }

    function playHeroEntrance() {
      if (!hasGSAP || reducedMotion) return;
      if (heroTL) heroTL.kill();
      heroTL = gsap.timeline({ defaults: { ease: 'power3.out' } });
      heroTL
        .from('#floralTopLeft', { opacity: 0, x: -30, y: -24, duration: 0.95 })
        .from('#floralTopRight', { opacity: 0, x: 26, y: -24, duration: 0.95 }, '<0.1')
        .from('#characterInner', { opacity: 0, y: 34, scale: 0.97, duration: 1.05, ease: 'power2.out' }, '<0.12')
        .to('#hero .draw-svg path, #hero .draw-svg line', { strokeDashoffset: 0, duration: 1.0, stagger: 0.06, ease: 'power2.inOut' }, '-=0.78')
        .to('#hero .draw-dot', { opacity: 1, scale: 1, duration: 0.38, stagger: 0.05 }, '-=0.5')
        .from('.hero-kicker', { opacity: 0, y: 16, duration: 0.6 }, '-=0.7')
        .from('.tamil-title', { opacity: 0, y: 20, scale: 0.97, duration: 0.85 }, '-=0.45')
        .from('.hero-subtitle', { opacity: 0, y: 14, duration: 0.56 }, '-=0.5')
        .from('.daughter-label', { opacity: 0, y: 12, duration: 0.48 }, '-=0.42')
        .from('.daughter-name', { opacity: 0, y: 16, scale: 0.92, duration: 0.85, ease: 'back.out(1.3)' }, '-=0.38')
        .from('.name-sprig', { opacity: 0, scale: 0.42, duration: 0.65, stagger: 0.1, ease: 'back.out(1.6)' }, '-=0.6')
        .from('.event-english', { opacity: 0, y: 14, duration: 0.58 }, '-=0.4')
        .from('.mobile-hero-girl', { opacity: 0, y: 24, duration: 0.85 }, '-=0.72')
        .from('.scroll-cue', { opacity: 0, y: 10, duration: 0.55 }, '-=0.65');
    }

    function enterInvitation() {
      stopBlessingSnow();
      window.scrollTo(0, 0);
      document.body.classList.remove('is-intro-active');
      overlay.classList.add('is-hidden');
      if (floatingControls) floatingControls.classList.add('is-visible');
      updateScrollThread();

      if (!mainInitialized) {
        mainInitialized = true;
        initMainStoryAnimations();
      } else if (hasST) {
        ScrollTrigger.refresh();
      }

      playHeroEntrance();
    }

    function triggerBlessingCeremony() {
      if (blessingRunning) return;
      blessingRunning = true;

      // 1. Start looping background music right on tap!
      bgm.start();

      // 2. Hide CTA smoothly and launch flower blessing snow shower + landing blossoms on her head!
      if (hasGSAP && !reducedMotion) {
        gsap.to([ctaWrap, skipBtn], { opacity: 0, y: 10, duration: 0.35, pointerEvents: 'none' });
        gsap.to(raysEl, { opacity: 1, duration: 0.7, ease: 'power2.out' });
        if (statusEl) {
          statusEl.textContent = 'Showering Love & Blessings…';
          gsap.fromTo(statusEl, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.5 });
        }

        startBlessingSnow();
        animateFlowersOntoHead();

        // Warm message crossfade mid-shower
        setTimeout(() => {
          if (statusEl) {
            gsap.to(statusEl, {
              opacity: 0, duration: 0.25,
              onComplete: () => {
                statusEl.textContent = 'May she be blessed forever ✦';
                gsap.to(statusEl, { opacity: 1, duration: 0.4 });
              }
            });
          }
        }, 1700);

        // Smooth golden-blush silk transition into the main invitation!
        setTimeout(() => {
          gsap.timeline()
            .to(veil, { opacity: 1, duration: 0.65, ease: 'power2.inOut' })
            .add(() => enterInvitation())
            .to(veil, { opacity: 0, duration: 0.85, ease: 'power2.out' });
        }, 3200);
      } else {
        enterInvitation();
      }
    }

    function replayIntro() {
      blessingRunning = false;
      window.scrollTo(0, 0);
      document.body.classList.add('is-intro-active');
      overlay.classList.remove('is-hidden');
      if (floatingControls) floatingControls.classList.remove('is-visible');
      const headLayer = document.getElementById('headBlessingLayer');
      if (headLayer) headLayer.innerHTML = '';
      if (hasGSAP) {
        gsap.set([ctaWrap, skipBtn], { opacity: 1, y: 0, pointerEvents: 'auto' });
        gsap.set(raysEl, { opacity: 0 });
        gsap.set(statusEl, { opacity: 0 });
      }
    }

    if (blessBtn) blessBtn.addEventListener('click', triggerBlessingCeremony);
    if (introGirl) {
      introGirl.addEventListener('click', triggerBlessingCeremony);
      introGirl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); triggerBlessingCeremony(); }
      });
    }
    if (skipBtn) skipBtn.addEventListener('click', enterInvitation);
    if (replayIntroBtn) replayIntroBtn.addEventListener('click', replayIntro);

    /* ---- Main Invitation Scroll & Calendar Animations ---- */
    function initMainStoryAnimations() {
      if (!hasGSAP || reducedMotion) {
        document.querySelectorAll('.draw-svg path, .draw-svg line').forEach((p) => { p.style.strokeDashoffset = '0'; });
        document.querySelectorAll('.draw-dot').forEach((d) => { d.style.opacity = '1'; });
        snapFlowerToDate18();
        const fill = document.getElementById('timelineTrackFill');
        if (fill) fill.style.transform = 'scaleX(1)';
        return;
      }

      gsap.registerPlugin(ScrollTrigger);

      if (hasST) {
        gsap.to('#floralTopLeft', { x: -34, y: -40, rotation: -4, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: 1.2 } });
        gsap.to('#floralTopRight', { x: 32, y: -36, rotation: 4, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: 1.2 } });
        gsap.to('#characterInner', { y: -28, rotation: 0.7, ease: 'none', scrollTrigger: { trigger: '#storyMain', start: 'top top', end: 'bottom bottom', scrub: 1.4 } });
        gsap.to('#ribbonCalendar', { y: -60, x: 30, ease: 'none', scrollTrigger: { trigger: '#calendar', start: 'top bottom', end: 'bottom top', scrub: 1.5 } });
        gsap.to('#ribbonFamily', { y: -46, x: -28, ease: 'none', scrollTrigger: { trigger: '#family', start: 'top bottom', end: 'bottom bottom', scrub: 1.5 } });

        gsap.fromTo('#sideVine', { y: -36, opacity: 0.25 }, { y: 52, opacity: 1, ease: 'none', scrollTrigger: { trigger: '#calendar', start: 'top bottom', end: 'bottom top', scrub: 1.2 } });
        gsap.fromTo('#closingFloral', { y: 52, scale: 0.84, opacity: 0.22 }, { y: 0, scale: 1, opacity: 1, ease: 'none', scrollTrigger: { trigger: '#family', start: 'top 95%', end: 'bottom bottom', scrub: 1.1 } });

        gsap.utils.toArray('.scroll-draw-block').forEach((block) => {
          const paths = block.querySelectorAll('.draw-svg path, .draw-svg line');
          const dots = block.querySelectorAll('.draw-dot');
          gsap.timeline({ scrollTrigger: { trigger: block, start: 'top 90%', end: 'bottom 10%', toggleActions: 'play reverse play reverse' } })
            .to(paths, { strokeDashoffset: 0, duration: 0.85, stagger: 0.08, ease: 'power2.inOut' })
            .to(dots, { opacity: 1, duration: 0.35, stagger: 0.05 }, '-=0.4');
        });

        gsap.utils.toArray('.anim-up').forEach((el) => {
          gsap.fromTo(el, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.78, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 90%', end: 'bottom 10%', toggleActions: 'play reverse play reverse' } });
        });

        gsap.fromTo('.anim-from-left', { opacity: 0, x: -36, y: 14 }, { opacity: 1, x: 0, y: 0, duration: 0.85, ease: 'power3.out', scrollTrigger: { trigger: '#venue', start: 'top 82%', end: 'bottom 16%', toggleActions: 'play reverse play reverse' } });
        gsap.fromTo('.anim-from-right', { opacity: 0, x: 38, y: 14 }, { opacity: 1, x: 0, y: 0, duration: 0.85, ease: 'power3.out', scrollTrigger: { trigger: '#venue', start: 'top 82%', end: 'bottom 16%', toggleActions: 'play reverse play reverse' } });
        gsap.fromTo('#family .msg-line', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.65, stagger: 0.1, ease: 'power2.out', scrollTrigger: { trigger: '#family .family-message', start: 'top 88%', end: 'bottom 12%', toggleActions: 'play reverse play reverse' } });

        const isMobile = window.matchMedia('(max-width: 767px)').matches;
        gsap.to('#timelineTrackFill', { ...(isMobile ? { scaleY: 1 } : { scaleX: 1 }), ease: 'none', scrollTrigger: { trigger: '#programmeTimeline', start: 'top 82%', end: 'bottom 58%', scrub: 0.9 } });

        gsap.utils.toArray('#programmeTimeline .timeline-item').forEach((item, idx) => {
          const medallion = item.querySelector('.timeline-medallion');
          const scallop = item.querySelector('.scallop-frame path');
          const copy = item.querySelector('.timeline-copy');
          gsap.timeline({ scrollTrigger: { trigger: item, start: 'top 88%', end: 'bottom 12%', toggleActions: 'play reverse play reverse' } })
            .fromTo(medallion, { opacity: 0, scale: 0.66, y: 20 }, { opacity: 1, scale: 1, y: 0, duration: 0.56, delay: isMobile ? 0 : idx * 0.1, ease: 'back.out(1.5)' })
            .to(scallop, { strokeDashoffset: 0, duration: 0.72, ease: 'power2.inOut' }, '<0.08')
            .fromTo(copy, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.48, ease: 'power2.out' }, '<0.18');
        });
      }

      /* ---- SHOWPIECE: 3D Page Flip + Traveling Flower to Date 18! ---- */
      let sparkleTwinkleTween = null;
      let bloomBreathTween = null;
      let flowerLanded = false;
      let trailTimer = null;
      const calTimeline = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });

      function startFlowerTrail() {
        stopFlowerTrail();
        trailTimer = setInterval(() => {
          if (!flowerEl) return;
          const r = flowerEl.getBoundingClientRect();
          if (r.width > 0) petalEngine.trailAt(r.left + r.width / 2, r.top + r.height / 2);
        }, 90);
      }

      function stopFlowerTrail() { if (trailTimer) { clearInterval(trailTimer); trailTimer = null; } }

      function runCalendarJourney() {
        calTimeline.clear();
        stopFlowerTrail();
        if (sparkleTwinkleTween) { sparkleTwinkleTween.kill(); sparkleTwinkleTween = null; }
        if (bloomBreathTween) { bloomBreathTween.kill(); bloomBreathTween = null; }
        gsap.killTweensOf(['.date-sparkle', '#travellingFlowerInner', '#flowerHalo']);

        flowerLanded = false;
        document.querySelectorAll('#janGridWrap .cal-day').forEach((c) => c.classList.remove('is-visited', 'is-selected'));

        const pStart = getDayCenterRelativeToGrid(2);
        const pRight1 = getDayCenterRelativeToGrid(8);
        const pRight2 = getDayCenterRelativeToGrid(22);
        const pBottom = getDayCenterRelativeToGrid(26);
        const pLeft = getDayCenterRelativeToGrid(16);
        const pTarget = getDayCenterRelativeToGrid(18);

        gsap.set('#calendarFrame', { opacity: 0, y: 28, scale: 0.94 });
        gsap.set('.calendar-rings', { opacity: 0, y: 16 });
        gsap.set('.cal-floral-tl', { opacity: 0, scale: 0.72 });
        gsap.set('.cal-floral-br', { opacity: 0, scale: 0.72 });
        gsap.set('#travellingFlower', { x: pStart.x - 48, y: pStart.y - 44, xPercent: -50, yPercent: -50, scale: 0.56, rotation: -45, opacity: 0 });
        gsap.set('#travellingFlowerInner', { scale: 1, rotation: 0 });
        gsap.set('#flowerHalo', { opacity: 0, scale: 0.5 });
        gsap.set('.date-sparkle', { opacity: 0, scale: 0, x: 0, y: 0 });
        gsap.set('#eventDetailsPill', { opacity: 0, y: 26, scale: 0.95 });

        calTimeline
          .to('#calendarFrame', { opacity: 1, y: 0, scale: 1, duration: 0.76 })
          .to('.calendar-rings', { opacity: 1, y: 0, duration: 0.5 }, '-=0.6')
          .to('.cal-floral-tl', { opacity: 1, scale: 1, duration: 0.68, ease: 'back.out(1.4)' }, '-=0.5')
          .to('.cal-floral-br', { opacity: 1, scale: 1, duration: 0.68, ease: 'back.out(1.4)' }, '-=0.56')
          .to('#travellingFlower', { opacity: 1, x: pStart.x, y: pStart.y, scale: 0.76, rotation: 0, duration: 0.62, ease: 'power2.out', onStart: startFlowerTrail, onComplete: () => markVisited(2) }, '+=0.12')
          .to('#travellingFlower', { x: pRight1.x, y: pRight1.y, scale: 0.8, rotation: 48, duration: 0.76, ease: 'sine.inOut', onComplete: () => markVisited(8) })
          .to('#travellingFlower', { x: pRight2.x, y: pRight2.y, scale: 0.74, rotation: 105, duration: 0.68, ease: 'sine.inOut', onComplete: () => markVisited(22) })
          .to('#travellingFlower', { x: pBottom.x, y: pBottom.y, scale: 0.76, rotation: 175, duration: 0.64, ease: 'sine.inOut', onComplete: () => markVisited(26) })
          .to('#travellingFlower', { x: pLeft.x, y: pLeft.y, scale: 0.86, rotation: 290, duration: 0.62, ease: 'sine.inOut', onComplete: () => markVisited(16) })
          .to('#travellingFlower', {
            x: pTarget.x, y: pTarget.y, scale: 1.18, rotation: 360, duration: 0.62, ease: 'back.out(1.48)',
            onComplete: () => {
              stopFlowerTrail();
              flowerLanded = true;
              if (targetCell) targetCell.classList.add('is-selected');
              const vp = getDayViewportCenter(18);
              petalEngine.burstAt(vp.x, vp.y, 20);
            }
          })
          .to('#flowerHalo', { opacity: 1, scale: 1.2, duration: 0.52, ease: 'power2.out' }, '<0.12')
          .to('#travellingFlower', { scale: 1, duration: 0.36, ease: 'sine.out' });

        const sparkleOffsets = [
          { x: -44, y: -34, s: 1.1 }, { x: 40, y: -36, s: 0.96 }, { x: 50, y: -2, s: 0.92 },
          { x: 40, y: 36, s: 1.05 }, { x: -40, y: 36, s: 0.94 }, { x: -50, y: 4, s: 1.0 },
          { x: 2, y: -50, s: 1.14 }, { x: -2, y: 48, s: 0.9 }
        ];

        calTimeline.addLabel('sparkleBurst', '-=0.45');
        document.querySelectorAll('.date-sparkle').forEach((sp, i) => {
          const off = sparkleOffsets[i % sparkleOffsets.length];
          calTimeline.to(sp, { opacity: 1, x: off.x, y: off.y, scale: off.s, duration: 0.62, ease: 'power2.out' }, `sparkleBurst+=${i * 0.04}`);
        });

        calTimeline.to('#eventDetailsPill', {
          opacity: 1, y: 0, scale: 1, duration: 0.82, ease: 'power3.out',
          onComplete: () => {
            sparkleTwinkleTween = gsap.to('.date-sparkle', { opacity: 0.38, scale: '+=0.18', duration: 1.2, stagger: { each: 0.14, yoyo: true, repeat: -1 }, ease: 'sine.inOut' });
            bloomBreathTween = gsap.to('#travellingFlowerInner', { scale: 1.06, rotation: 3, duration: 2.7, yoyo: true, repeat: -1, ease: 'sine.inOut' });
          }
        }, 'sparkleBurst+=0.4');

        calTimeline.play(0);
      }

      gsap.set('#calendarFrame', { opacity: 0, y: 28 });
      gsap.set('#eventDetailsPill', { opacity: 0, y: 26 });

      let calendarPlayed = false;
      const calObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !calendarPlayed) {
            calendarPlayed = true;
            runCalendarJourney();
          }
        });
      }, { threshold: 0.2 });
      calObserver.observe(document.getElementById('calendar'));

      const replayBtn = document.getElementById('replayCalendarBtn');
      if (replayBtn) {
        replayBtn.addEventListener('click', () => { calendarPlayed = true; runCalendarJourney(); });
      }

      window.addEventListener('resize', () => { if (flowerLanded) snapFlowerToDate18(); }, { passive: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }
})();
