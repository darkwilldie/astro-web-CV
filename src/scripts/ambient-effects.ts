type Point = { x: number; y: number };

type Meteor = {
  origin: Point;
  travel: Point;
  startedAt: number;
  duration: number;
};

export function mountAmbientEffects(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d');
  if (!context) return () => {};

  const ctx = context;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let dark = false;
  let pointer: Point | null = null;
  let meteor: Meteor | null = null;
  let frame = 0;
  let meteorTimer = 0;
  let width = 0;
  let height = 0;

  function queueFrame() {
    if (!frame) frame = requestAnimationFrame(render);
  }

  function scheduleMeteor() {
    if (!dark || reducedMotion.matches || document.hidden) return;

    meteorTimer = window.setTimeout(() => {
      meteor = {
        origin: { x: width * (0.03 + Math.random() * 0.28), y: height * (0.03 + Math.random() * 0.19) },
        travel: { x: width * (0.36 + Math.random() * 0.25), y: height * (0.31 + Math.random() * 0.25) },
        startedAt: performance.now(),
        duration: 950 + Math.random() * 500,
      };
      queueFrame();
      scheduleMeteor();
    }, 2200 + Math.random() * 4400);
  }

  function render(now: number) {
    frame = 0;
    ctx.clearRect(0, 0, width, height);
    if (reducedMotion.matches) return;

    if (pointer) {
      const { x, y } = pointer;
      const radius = Math.min(180, width * 0.35);
      const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
      glow.addColorStop(0, dark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(255, 255, 255, 0.24)');
      glow.addColorStop(0.45, 'rgba(255, 255, 255, 0.08)');
      glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }

    if (!meteor) return;

    const progress = Math.max(0, (now - meteor.startedAt) / meteor.duration);
    if (progress >= 1) {
      meteor = null;
      return;
    }

    const { origin, travel } = meteor;
    const tailProgress = Math.max(0, progress - Math.min(0.24, 128 / Math.hypot(travel.x, travel.y)));
    const head = { x: origin.x + travel.x * progress, y: origin.y + travel.y * progress };
    const tail = { x: origin.x + travel.x * tailProgress, y: origin.y + travel.y * tailProgress };
    const opacity = 0.46 * Math.min(1, progress * 8) * (1 - progress);
    const trail = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);
    trail.addColorStop(0, 'rgba(255, 255, 255, 0)');
    trail.addColorStop(1, `rgba(255, 255, 255, ${opacity})`);

    ctx.beginPath();
    ctx.moveTo(tail.x, tail.y);
    ctx.lineTo(head.x, head.y);
    ctx.lineWidth = 1.15;
    ctx.strokeStyle = trail;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(head.x, head.y, 1.25, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
    ctx.fill();

    queueFrame();
  }

  function resetMeteor() {
    window.clearTimeout(meteorTimer);
    meteor = null;
    scheduleMeteor();
    queueFrame();
  }

  function resize() {
    const scale = Math.min(window.devicePixelRatio, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    queueFrame();
  }

  window.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse' || reducedMotion.matches) return;

    pointer = { x: event.clientX, y: event.clientY };
    queueFrame();
  });

  document.documentElement.addEventListener('pointerleave', () => {
    pointer = null;
    queueFrame();
  });

  window.addEventListener('resize', resize);
  reducedMotion.addEventListener('change', resetMeteor);
  document.addEventListener('visibilitychange', resetMeteor);
  resize();

  return (darkTheme: boolean) => {
    dark = darkTheme;
    resetMeteor();
  };
}
