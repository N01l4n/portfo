/* ============================================================================
   N01L4N PORTFOLIO · FLOWING CYBER FIBER CANVAS (NO SQUARES / NO CUBES)
   Smooth 60 FPS flowing wave ribbons + subtle optical nodes
   Adapts live to Dark / Light theme, mobile DPR, and prefers-reduced-motion
   ============================================================================ */
(() => {
  'use strict';

  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = document.createElement('canvas');
  cv.id = 'cyber-canvas';
  cv.setAttribute('aria-hidden', 'true');
  document.body.prepend(cv);

  const ctx = cv.getContext('2d', { alpha: true });
  if (!ctx) return;

  let W = 0, H = 0, dpr = 1;
  let rafId = 0;
  let t = 0;
  let mx = 0.5, my = 0.5, tx = 0.5, ty = 0.5;
  let nodes = [];

  function isLight() {
    return document.documentElement.getAttribute('data-theme') === 'light';
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    W = window.innerWidth;
    H = window.innerHeight;
    cv.width = Math.floor(W * dpr);
    cv.height = Math.floor(H * dpr);
    cv.style.width = W + 'px';
    cv.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = W < 640 ? 18 : (W < 1100 ? 28 : 42);
    nodes = [];
    for (let i = 0; i < count; i++) {
      nodes.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.22,
        r: 1.2 + Math.random() * 1.8,
        gold: i % 3 === 0,
        ph: Math.random() * Math.PI * 2
      });
    }
  }

  function drawFrame() {
    ctx.clearRect(0, 0, W, H);
    const light = isLight();

    // Smooth pointer parallax
    mx += (tx - mx) * 0.04;
    my += (ty - my) * 0.04;

    // 1. Flowing horizontal cyber fiber waves (pure smooth curves, zero grid/squares)
    const waveCount = W < 640 ? 3 : 5;
    for (let w = 0; w < waveCount; w++) {
      const baseY = H * (0.18 + w * 0.17) + (my - 0.5) * (18 + w * 6);
      const amp = (W < 640 ? 14 : 24) + w * 4;
      const freq = 0.0022 + w * 0.00045;
      const speed = (w % 2 === 0 ? 1 : -0.8) * (0.009 + w * 0.002);
      const isGold = w % 2 === 1;

      ctx.beginPath();
      const step = W < 640 ? 28 : 20;
      for (let x = -step; x <= W + step; x += step) {
        const y = baseY +
          Math.sin(x * freq + t * speed + w * 1.3) * amp +
          Math.cos(x * freq * 0.5 - t * speed * 0.7 + mx * 2.2) * (amp * 0.45);
        if (x === -step) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      if (light) {
        ctx.strokeStyle = isGold ? 'rgba(180, 120, 24, 0.09)' : 'rgba(13, 148, 136, 0.10)';
      } else {
        ctx.strokeStyle = isGold ? 'rgba(212, 155, 56, 0.10)' : 'rgba(45, 212, 191, 0.11)';
      }
      ctx.lineWidth = 1.15;
      ctx.stroke();
    }

    // 2. Subtle floating optical nodes & soft proximity filaments
    const maxDist = W < 640 ? 95 : 135;
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (!reducedMotion) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < -10) n.x = W + 10;
        if (n.x > W + 10) n.x = -10;
        if (n.y < -10) n.y = H + 10;
        if (n.y > H + 10) n.y = -10;
      }

      for (let j = i + 1; j < nodes.length; j++) {
        const m = nodes[j];
        const dx = n.x - m.x;
        const dy = n.y - m.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < maxDist * maxDist) {
          const alpha = (1 - Math.sqrt(d2) / maxDist) * (light ? 0.10 : 0.14);
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(m.x, m.y);
          ctx.strokeStyle = light
            ? `rgba(13, 148, 136, ${alpha.toFixed(3)})`
            : `rgba(45, 212, 191, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }

      const pulse = 0.65 + 0.35 * Math.sin(t * 0.03 + n.ph);
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      if (light) {
        ctx.fillStyle = n.gold
          ? `rgba(180, 120, 24, ${(0.28 * pulse).toFixed(3)})`
          : `rgba(13, 148, 136, ${(0.30 * pulse).toFixed(3)})`;
      } else {
        ctx.fillStyle = n.gold
          ? `rgba(240, 201, 122, ${(0.38 * pulse).toFixed(3)})`
          : `rgba(45, 212, 191, ${(0.40 * pulse).toFixed(3)})`;
      }
      ctx.fill();
    }

    if (!reducedMotion) {
      t += 1;
      rafId = requestAnimationFrame(drawFrame);
    }
  }

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('pointermove', e => {
    if (W > 0 && H > 0) {
      tx = e.clientX / W;
      ty = e.clientY / H;
    }
  }, { passive: true });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    } else if (!reducedMotion && !rafId) {
      rafId = requestAnimationFrame(drawFrame);
    }
  });

  resize();
  drawFrame();
})();
