/* Ember Living Orbital Horizon Canvas
 * Dithered chalcedony-violet & subtle ember-corona horizon arc dissolving into
 * single-pixel starfield stippling, inspired by minimalist aerospace telemetry.
 * Zero dependencies; respects prefers-reduced-motion.
 */
(function () {
  const canvas = document.getElementById("orbital-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) return;

  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function mulberry32(seed) {
    return function () {
      let t = (seed += 0x6d2b79f5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  let width = 0, height = 0, dpr = 1;
  let particles = [], bgStars = [];
  let mouseX = 0, mouseY = 0, smoothMouseX = 0, smoothMouseY = 0;

  function buildField() {
    const rand = mulberry32(20261227);
    const diag = Math.hypot(width, height);
    const arcCount = Math.min(7200, Math.max(2600, Math.floor((width * height) / 280)));
    const starCount = Math.min(950, Math.max(320, Math.floor((width * height) / 2200)));

    particles = new Array(arcCount);
    for (let i = 0; i < arcCount; i++) {
      const u = rand();
      const angle = -0.58 + u * 2.25;
      const spreadSign = rand() < 0.72 ? 1 : -0.35;
      const radialNorm = Math.pow(rand(), 1.85) * spreadSign;
      let palette = 0;
      const c = rand();
      if (c < 0.50) palette = 0;
      else if (c < 0.75) palette = 1;
      else if (c < 0.89) palette = 2;
      else if (c < 0.965) palette = 3;
      else palette = 4;

      particles[i] = {
        angle,
        radialNorm,
        driftSpeed: (0.004 + rand() * 0.011) * (rand() < 0.5 ? 1 : 0.65),
        twinklePhase: rand() * Math.PI * 2,
        twinkleRate: 0.4 + rand() * 1.4,
        size: rand() < 0.84 ? 1.0 : 1.55,
        alphaBase: 0.14 + Math.pow(1 - Math.min(1, Math.abs(radialNorm)), 1.6) * 0.76,
        palette,
        jitter: (rand() - 0.5) * 0.032 * diag,
      };
    }

    bgStars = new Array(starCount);
    for (let i = 0; i < starCount; i++) {
      bgStars[i] = {
        x: rand(), y: rand(),
        vx: (rand() - 0.5) * 0.000018,
        vy: (rand() - 0.5) * 0.000014,
        phase: rand() * Math.PI * 2,
        rate: 0.3 + rand() * 0.9,
        alpha: 0.08 + rand() * 0.36,
        size: rand() < 0.88 ? 1 : 1.4,
      };
    }
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildField();
    if (reducedMotion) render(performance.now());
  }

  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener("pointermove", function (e) {
    mouseX = (e.clientX / Math.max(1, width) - 0.5) * 2;
    mouseY = (e.clientY / Math.max(1, height) - 0.5) * 2;
  }, { passive: true });

  const waypoints = Array.from(document.querySelectorAll(".waypoint"));
  const centerEl = document.querySelector(".hero-center");

  const PALETTES = [
    [183, 148, 199],
    [118, 92, 168],
    [239, 232, 216],
    [235, 108, 52],
    [114, 178, 152],
  ];

  let startTime = performance.now();

  function render(now) {
    const t = reducedMotion ? 12.0 : (now - startTime) * 0.001;
    smoothMouseX += (mouseX - smoothMouseX) * 0.035;
    smoothMouseY += (mouseY - smoothMouseY) * 0.035;

    ctx.fillStyle = "#050507";
    ctx.fillRect(0, 0, width, height);

    const cx = width * 0.36 + smoothMouseX * -14;
    const cy = height * 1.12 + smoothMouseY * -10;
    const radius = Math.hypot(width, height) * 0.86;
    const bandWidth = Math.min(width, height) * 0.34;

    const grad = ctx.createRadialGradient(
      width * 0.78 + smoothMouseX * -18,
      height * 0.16 + smoothMouseY * -12,
      10,
      width * 0.72,
      height * 0.24,
      Math.max(width, height) * 0.68
    );
    grad.addColorStop(0.0, "rgba(183, 148, 199, 0.17)");
    grad.addColorStop(0.28, "rgba(107, 79, 122, 0.09)");
    grad.addColorStop(0.56, "rgba(235, 94, 40, 0.032)");
    grad.addColorStop(1.0, "rgba(5, 5, 7, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, -Math.PI * 0.56, -Math.PI * 0.04);
    ctx.strokeStyle = "rgba(183, 148, 199, 0.11)";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.945, -Math.PI * 0.54, -Math.PI * 0.06);
    ctx.strokeStyle = "rgba(239, 232, 216, 0.045)";
    ctx.lineWidth = 0.75;
    ctx.stroke();
    ctx.restore();

    for (let i = 0; i < bgStars.length; i++) {
      const s = bgStars[i];
      const sx = (((s.x + s.vx * t * 60) % 1) + 1) % 1;
      const sy = (((s.y + s.vy * t * 60) % 1) + 1) % 1;
      const x = sx * width + smoothMouseX * -4;
      const y = sy * height + smoothMouseY * -4;
      const tw = 0.68 + 0.32 * Math.sin(t * s.rate + s.phase);
      ctx.fillStyle = `rgba(239, 232, 216, ${(s.alpha * tw).toFixed(3)})`;
      ctx.fillRect(x, y, s.size, s.size);
    }

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const a = -1.62 + ((((p.angle + t * p.driftSpeed) + 0.58) % 2.25) + 2.25) % 2.25 * 0.68;
      const wave = Math.sin(a * 5.0 - t * 0.45 + p.twinklePhase * 0.5) * 9.0;
      const r = radius + p.radialNorm * bandWidth + wave + p.jitter * 0.25;
      const x = cx + Math.cos(a) * r + smoothMouseX * (p.radialNorm * 14);
      const y = cy + Math.sin(a) * r + smoothMouseY * (p.radialNorm * 10);

      if (x < -4 || x > width + 4 || y < -4 || y > height + 4) continue;

      const shimmer = 0.62 + 0.38 * Math.sin(t * p.twinkleRate + p.twinklePhase);
      const edgeFade = Math.sin(Math.min(1, Math.max(0, (a + 1.62) / 1.53)) * Math.PI);
      const alpha = p.alphaBase * shimmer * (0.3 + 0.7 * edgeFade);
      if (alpha < 0.025) continue;

      const rgb = PALETTES[p.palette];
      ctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha.toFixed(3)})`;
      ctx.fillRect(x, y, p.size, p.size);
    }

    if (!reducedMotion) {
      for (let i = 0; i < waypoints.length; i++) {
        const el = waypoints[i];
        const dx = Math.sin(t * 0.34 + i * 1.7) * 5.0 + smoothMouseX * -(6 + i * 1.5);
        const dy = Math.cos(t * 0.28 + i * 2.1) * 4.0 + smoothMouseY * -(5 + i * 1.2);
        el.style.transform = `translate(calc(-50% + ${dx.toFixed(2)}px), calc(-50% + ${dy.toFixed(2)}px))`;
      }
      if (centerEl) {
        const cyOff = Math.sin(t * 0.52) * 3.5 + smoothMouseY * -4;
        const cxOff = smoothMouseX * -5;
        centerEl.style.transform = `translate(calc(-50% + ${cxOff.toFixed(2)}px), calc(-50% + ${cyOff.toFixed(2)}px))`;
      }
      requestAnimationFrame(render);
    }
  }

  resize();
  requestAnimationFrame(render);
})();
