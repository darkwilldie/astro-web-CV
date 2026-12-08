type Point = { x: number; y: number };

type Meteor = {
  origin: Point;
  travel: Point;
  startedAt: number;
};

const METEOR_COUNT = 4;
const METEOR_DURATION = 1840;

export function mountAmbientEffects(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d');
  if (!context) return () => {};

  const ctx = context;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let dark = false;
  let pointer: Point | null = null;
  let meteors: Meteor[] = [];
  let frame = 0;
  let width = 0;
  let height = 0;

  function queueFrame() {
    if (!frame) frame = requestAnimationFrame(render);
  }

  function createMeteor(startedAt: number): Meteor {
    return {
      origin: { x: width * (0.03 + Math.random() * 0.36), y: height * (0.03 + Math.random() * 0.24) },
      travel: { x: width * (0.32 + Math.random() * 0.26), y: height * (0.29 + Math.random() * 0.26) },
      startedAt,
    };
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

    for (const [index, meteor] of meteors.entries()) {
      const elapsed = Math.max(0, now - meteor.startedAt);
      if (elapsed >= METEOR_DURATION) {
        meteors[index] = createMeteor(now - (elapsed % METEOR_DURATION));
      }
      drawMeteor(meteors[index], (elapsed % METEOR_DURATION) / METEOR_DURATION);
    }

    if (meteors.length) queueFrame();
  }

  function drawMeteor({ origin, travel }: Meteor, progress: number) {
    const tailProgress = Math.max(0, progress - Math.min(0.24, 128 / Math.hypot(travel.x, travel.y)));
    const head = { x: origin.x + travel.x * progress, y: origin.y + travel.y * progress };
    const tail = { x: origin.x + travel.x * tailProgress, y: origin.y + travel.y * tailProgress };
    const opacity = 0.36 * Math.min(1, progress / 0.12, (1 - progress) / 0.22);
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
  }

  function resetMeteors() {
    meteors = [];
    if (dark && !reducedMotion.matches && !document.hidden) {
      const now = performance.now();
      const spacing = METEOR_DURATION / METEOR_COUNT;
      meteors = Array.from({ length: METEOR_COUNT }, (_, index) =>
        createMeteor(now - spacing * (index + 0.5))
      );
    }
    queueFrame();
  }

  function resize() {
    const scale = Math.min(window.devicePixelRatio, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    resetMeteors();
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
  reducedMotion.addEventListener('change', resetMeteors);
  document.addEventListener('visibilitychange', resetMeteors);
  resize();

  return (darkTheme: boolean) => {
    dark = darkTheme;
    resetMeteors();
  };
}
