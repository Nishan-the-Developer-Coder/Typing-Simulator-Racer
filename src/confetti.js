/**
 * Lightweight zero-dependency canvas confetti burst for new personal records.
 * Automatically respects prefers-reduced-motion and cleans up its canvas.
 */
export function triggerConfettiBurst({ colors = [], durationMs = 2600 } = {}) {
  if (typeof window === 'undefined') return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  const palette =
    colors.length > 0
      ? colors.filter(Boolean)
      : ['#f5b041', '#56a8f5', '#4fd1a5', '#eef1f6'];

  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.position = 'fixed';
  canvas.style.inset = '0';
  canvas.style.width = '100vw';
  canvas.style.height = '100vh';
  canvas.style.pointerEvents = 'none';
  canvas.style.zIndex = '999';
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    canvas.remove();
    return;
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let width = window.innerWidth;
  let height = window.innerHeight;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.scale(dpr, dpr);

  const onResize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  window.addEventListener('resize', onResize);

  const count = 90;
  const particles = [];
  for (let i = 0; i < count; i++) {
    const fromLeft = i % 2 === 0;
    const originX = fromLeft ? width * 0.22 : width * 0.78;
    const originY = height * 0.28;
    const spreadAngle = fromLeft
      ? -Math.PI * 0.42 + Math.random() * 0.72
      : -Math.PI * 0.58 - Math.random() * 0.72;
    const speed = 260 + Math.random() * 440;

    particles.push({
      x: originX + (Math.random() - 0.5) * 40,
      y: originY + (Math.random() - 0.5) * 20,
      vx: Math.cos(spreadAngle) * speed,
      vy: Math.sin(spreadAngle) * speed - 90,
      w: 5 + Math.random() * 6,
      h: 7 + Math.random() * 7,
      rotation: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 10,
      tilt: Math.random() * Math.PI,
      tiltSpeed: 3 + Math.random() * 5,
      color: palette[Math.floor(Math.random() * palette.length)],
      gravity: 540 + Math.random() * 200,
      drag: 0.985,
    });
  }

  const start = performance.now();
  let last = start;

  function frame(now) {
    const elapsed = now - start;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    ctx.clearRect(0, 0, width, height);
    const fadeStart = durationMs * 0.6;
    const globalAlpha =
      elapsed > fadeStart
        ? Math.max(0, 1 - (elapsed - fadeStart) / (durationMs - fadeStart))
        : 1;

    for (const p of particles) {
      p.vx *= Math.pow(p.drag, dt * 60);
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rotation += p.spin * dt;
      p.tilt += p.tiltSpeed * dt;

      const scaleY = Math.cos(p.tilt);
      ctx.save();
      ctx.globalAlpha = globalAlpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, (-p.h * scaleY) / 2, p.w, Math.max(2, Math.abs(p.h * scaleY)));
      ctx.restore();
    }

    if (elapsed < durationMs) {
      requestAnimationFrame(frame);
    } else {
      window.removeEventListener('resize', onResize);
      canvas.remove();
    }
  }

  requestAnimationFrame(frame);
}
