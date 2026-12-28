import craft from "./craft.webp";

// The two glowing engine centres in the cropped film plate are (35,49) and (92,94).
const ship = new Image();
ship.src = craft;
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const page = document.querySelector<HTMLElement>(".page")!;
const cover = document.querySelector<HTMLElement>(".sleeve")!;
const release = document.querySelector<HTMLElement>(".release")!;
const plane = document.querySelector<HTMLCanvasElement>("#flight")!;
const ctx = plane.getContext("2d")!;
let width = 0,
  height = 0,
  unit = 0,
  floor = 0,
  ascent = 0;
let elapsed = 3.65,
  last = 0,
  frame = 0;

function size() {
  const box = cover.getBoundingClientRect();
  const copy = release.getBoundingClientRect();
  const stacked = copy.top > box.bottom;
  const span = stacked ? copy.top - box.bottom : page.clientHeight - cover.offsetTop - box.height;
  const dpr = Math.min(devicePixelRatio, 2);
  width = page.clientWidth;
  unit = Math.min(width / 950, 1.65);
  ascent = Math.min(width * 0.18, box.height * 0.6);
  floor = Math.ceil(ascent + width * 0.12);
  height = floor + 50;
  plane.style.width = width * 0.56 + "px";
  plane.style.height = height + "px";
  plane.style.top = cover.offsetTop + box.height + span * (stacked ? 0.48 : 0.4) - floor + "px";
  plane.width = Math.ceil(width * 0.56 * dpr);
  plane.height = Math.ceil(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingQuality = "high";
  draw(elapsed);
}

function pose(t: number) {
  const depth = Math.exp(-t / 3.7);
  const x = 0.516 - 0.615 * depth;
  const rise = Math.min(1, Math.max(0, (t - 5) / 8));
  const arc = rise * rise * (3 - 2 * rise);
  const y = floor - width * 0.5 * Math.max(0.39 - x, 0) ** 2 - ascent * arc;
  const scale = (0.57 * depth + 0.033) * unit;
  return { x: x * width, y, scale, roll: 0.12 - 0.81 * arc };
}

function draw(t: number) {
  ctx.clearRect(0, 0, width, height);
  if (t > 14) return;
  const head = pose(t);
  const strength = Math.min(1, Math.max(0, (14 - t) / 3));
  ctx.globalCompositeOperation = "lighter";
  // Integrate the last few seconds of the same perspective path for each engine.
  for (const sign of [-1, 1]) {
    const path = new Path2D();
    let x = 0,
      y = 0;
    for (let k = 0; k <= 84; k++) {
      const p = pose(t - k / 16);
      const c = Math.cos(p.roll),
        s = Math.sin(p.roll);
      const u = p.x + sign * (28.5 * c - 22.5 * s) * p.scale;
      const v = p.y + sign * (28.5 * s + 22.5 * c) * p.scale;
      if (k === 0) {
        x = u;
        y = v;
        path.moveTo(x, y);
      } else path.lineTo(u, v);
    }
    const tail = pose(t - 5.25);
    const paint = ctx.createLinearGradient(x, y, tail.x, tail.y);
    paint.addColorStop(0, "#e5f7ff");
    paint.addColorStop(0.025, "#589eff");
    paint.addColorStop(0.105, "#fe4a63");
    paint.addColorStop(0.48, "#dc143871");
    paint.addColorStop(1, "#de123000");
    ctx.strokeStyle = paint;
    const edge = Math.max(0.52, 4.8 * head.scale);
    for (const [weight, power] of [
      [7, 0.05],
      [3, 0.11],
      [1, 0.84],
    ]) {
      ctx.lineWidth = edge * weight;
      ctx.globalAlpha = strength * power;
      ctx.stroke(path);
    }
    const r = 30 * head.scale + 1;
    const glow = ctx.createRadialGradient(x, y, 0, x, y, r);
    glow.addColorStop(0, "#dcefff");
    glow.addColorStop(0.22, "#669cff77");
    glow.addColorStop(1, "#3a73ff00");
    ctx.fillStyle = glow;
    ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  ctx.save();
  ctx.translate(head.x, head.y);
  ctx.rotate(head.roll);
  ctx.scale(head.scale, head.scale);
  ctx.globalAlpha = strength;
  ctx.drawImage(ship, -63.5, -71.5);
  ctx.restore();
}

function tick(now: number) {
  if (last) elapsed = (elapsed + Math.min(0.075, (now - last) / 1000)) % 16;
  last = now;
  draw(elapsed);
  frame = requestAnimationFrame(tick);
}

function play() {
  cancelAnimationFrame(frame);
  last = 0;
  if (motion.matches) {
    elapsed = 3.65;
    draw(elapsed);
  } else if (!document.hidden) frame = requestAnimationFrame(tick);
}

ship.decode().then(() => {
  const observer = new ResizeObserver(size);
  observer.observe(page);
  observer.observe(cover);
  document.fonts.ready.then(size);
  document.addEventListener("visibilitychange", play);
  motion.addEventListener("change", play);
  size();
  play();
});
