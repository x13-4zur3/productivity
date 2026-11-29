const turn = Math.PI * 2;
const resolution = 96;
const circle = Array.from({ length: resolution }, (_, index) => {
  const angle = index / resolution * turn;
  return [Math.cos(angle), Math.sin(angle)];
});

const rings = [
  { radius: 1.22, bore: 1.075, depth: .086, lift: -.16, pitch: 0, yaw: 0, accent: "indigo" },
  { radius: 1.006, bore: .851, depth: .119, lift: -.018, pitch: -.022, yaw: .048, accent: "cyan" },
  { radius: .778, bore: .63, depth: .104, lift: .113, pitch: .064, yaw: -.045, accent: "indigo" },
  { radius: .536, bore: .413, depth: .076, lift: .228, pitch: -.055, yaw: -.025, accent: "cyan" },
];

const colors = {
  dark: {
    silver: "224,232,248", steel: "152,168,198", shadow: "25,34,71", white: "246,250,255",
    indigo: "145,143,248", cyan: "126,221,243", rail: "164,175,209", tint: .94,
  },
  light: {
    silver: "106,123,155", steel: "87,105,143", shadow: "70,84,132", white: "255,255,255",
    indigo: "91,82,194", cyan: "34,140,173", rail: "86,100,145", tint: 1,
  },
};

const rgba = (channels, opacity) => `rgba(${channels},${opacity})`;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function basis(pitch, yaw, roll) {
  const a = Math.cos(yaw), b = Math.sin(yaw);
  const c = Math.cos(pitch), d = Math.sin(pitch);
  const e = Math.cos(roll), f = Math.sin(roll);
  return {
    x: [a * e - b * d * f, a * f + b * d * e, -b * c],
    y: [-c * f, c * e, d],
    z: [b * e + a * d * f, b * f - a * d * e, a * c],
  };
}

export function mount(canvas) {
  const ctx = canvas.getContext("2d", { alpha: true });
  const hero = canvas.closest(".docs-hero");
  if (!ctx || !hero) return undefined;

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const events = new AbortController();
  const listen = (element, type, handler) => element.addEventListener(type, handler, {
    signal: events.signal, passive: true,
  });
  const horizontal = { value: 0, velocity: 0, target: 0 };
  const vertical = { value: 0, velocity: 0, target: 0 };
  const pace = { value: 0, velocity: 0, target: 0 };
  const axes = [horizontal, vertical, pace];
  const meshes = rings.map(ring => ({
    ...ring,
    bevel: Math.min(.035, ring.depth * .34),
    loops: Array.from({ length: 6 }, () => new Float32Array(resolution * 2)),
  }));
  const point = new Float32Array(2);
  let previousPointer;
  let rect;
  let width = 0;
  let height = 0;
  let ratio = 0;
  let zoom = 0;
  let originX = 0;
  let originY = 0;
  let palette = colors.dark;
  let visible = false;
  let phase = .35;
  let frame = 0;
  let lastFrame = 0;

  function resetPointer() {
    horizontal.target = vertical.target = pace.target = 0;
    previousPointer = undefined;
  }

  function nearHero(x, y) {
    return rect && x >= rect.left - 72 && x <= rect.right + 72 &&
      y >= rect.top - 72 && y <= rect.bottom + 72;
  }

  function measureHero() {
    rect = hero.getBoundingClientRect();
    if (previousPointer && !nearHero(previousPointer.x, previousPointer.y)) resetPointer();
  }

  function aim(event) {
    if (!visible || reducedMotion.matches || event.pointerType === "touch") return;
    const { clientX: x, clientY: y, timeStamp: time } = event;
    if (!nearHero(x, y)) {
      resetPointer();
      return;
    }
    horizontal.target = clamp((x - rect.left) / rect.width * 2 - 1, -1, 1);
    vertical.target = clamp((y - rect.top) / rect.height * 2 - 1, -1, 1);
    if (previousPointer) {
      const elapsed = time - previousPointer.time;
      if (elapsed > 0 && elapsed < 180) {
        const speed = Math.hypot(x - previousPointer.x, y - previousPointer.y) / elapsed;
        pace.target = Math.max(pace.target * .58, clamp(speed / 2.3, 0, 1));
      }
    }
    previousPointer = { x, y, time };
  }

  function spring(axis, stiffness, damping, dt) {
    axis.velocity += ((axis.target - axis.value) * stiffness - axis.velocity * damping) * dt;
    axis.value += axis.velocity * dt;
  }

  function step(dt) {
    pace.target *= Math.exp(-3.9 * dt);
    spring(horizontal, 71, 15, dt);
    spring(vertical, 71, 15, dt);
    spring(pace, 57, 14, dt);
    phase = (phase + (.135 + pace.value * .78) * dt) % turn;
  }

  // Project the machined ring profile from three dimensions onto the transparent canvas.
  function project(pose, radius, depth, cos, sin, output, offset = 0) {
    const x = radius * cos, y = radius * sin;
    const [ux, uy, uz] = pose.x;
    const [vx, vy, vz] = pose.y;
    const [wx, wy, wz] = pose.z;
    const [tx, ty, tz] = pose.center;
    const distance = 6.9;
    const worldZ = tz + uz * x + vz * y + wz * depth;
    const scale = zoom * distance / (distance - worldZ);
    output[offset] = originX + (tx + ux * x + vx * y + wx * depth) * scale;
    output[offset + 1] = originY + (ty + uy * x + vy * y + wy * depth) * scale;
  }

  function profile(loop, pose, radius, depth) {
    for (let index = 0; index < resolution; index++) {
      const [cos, sin] = circle[index];
      project(pose, radius, depth, cos, sin, loop, index * 2);
    }
  }

  function trace(loop) {
    ctx.moveTo(loop[0], loop[1]);
    for (let index = 2; index < loop.length; index += 2) ctx.lineTo(loop[index], loop[index + 1]);
    ctx.closePath();
  }

  function line(loop, channels, opacity, weight) {
    ctx.beginPath();
    trace(loop);
    ctx.strokeStyle = rgba(channels, opacity);
    ctx.lineWidth = weight;
    ctx.stroke();
  }

  function annulus(outer, inner, fill) {
    ctx.beginPath();
    trace(outer);
    trace(inner);
    ctx.fillStyle = fill;
    ctx.fill("evenodd");
  }

  function arc(pose, radius, depth, start, span) {
    ctx.beginPath();
    const count = Math.max(6, Math.ceil(Math.abs(span) * 17));
    for (let index = 0; index <= count; index++) {
      const angle = start + span * index / count;
      project(pose, radius, depth, Math.cos(angle), Math.sin(angle), point);
      if (!index) ctx.moveTo(point[0], point[1]);
      else ctx.lineTo(point[0], point[1]);
    }
  }

  function stroke(channels, opacity, weight) {
    ctx.strokeStyle = rgba(channels, opacity);
    ctx.lineWidth = weight;
    ctx.stroke();
  }

  function wall(front, back, pose, invert, fill) {
    // Only the outward-facing half of each cylindrical wall is visible.
    const angle = Math.atan2(pose.y[2], pose.x[2]) + (invert ? Math.PI : 0);
    const start = Math.round((angle - Math.PI / 2) / turn * resolution);
    const at = index => ((index + resolution) % resolution + resolution) % resolution * 2;
    ctx.beginPath();
    const first = at(start);
    ctx.moveTo(front[first], front[first + 1]);
    for (let index = 1; index <= resolution / 2; index++) {
      const offset = at(start + index);
      ctx.lineTo(front[offset], front[offset + 1]);
    }
    for (let index = resolution / 2; index >= 0; index--) {
      const offset = at(start + index);
      ctx.lineTo(back[offset], back[offset + 1]);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function drawRing(mesh, pose, lightX, lightY, index) {
    const { depth, bevel, loops, accent } = mesh;
    const separation = 1 - index * pace.value * .016;
    const radius = mesh.radius * separation;
    const bore = mesh.bore * separation;
    const upper = depth * .5;
    const [outerBack, outerHull, outerFace, innerFace, innerHull, innerBack] = loops;
    profile(outerBack, pose, radius, -upper + bevel * .4);
    profile(outerHull, pose, radius, upper - bevel);
    profile(outerFace, pose, radius - bevel, upper);
    profile(innerFace, pose, bore + bevel, upper);
    profile(innerHull, pose, bore, upper - bevel);
    profile(innerBack, pose, bore, -upper + bevel * .4);
    const color = palette[accent];
    const specular = Math.atan2(
      lightX * pose.y[0] + lightY * pose.y[1] + .28 * pose.y[2],
      lightX * pose.x[0] + lightY * pose.x[1] + .28 * pose.x[2],
    );
    const spread = zoom * radius * 1.05;
    const gradient = ctx.createLinearGradient(
      originX + lightX * spread, originY + lightY * spread,
      originX - lightX * spread, originY - lightY * spread,
    );
    gradient.addColorStop(0, rgba(palette.white, .32));
    gradient.addColorStop(.21, rgba(color, .20));
    gradient.addColorStop(.44, rgba(palette.steel, .055));
    gradient.addColorStop(.67, rgba(palette.shadow, .10));
    gradient.addColorStop(.85, rgba(color, .18));
    gradient.addColorStop(1, rgba(palette.silver, .25));

    line(outerBack, palette.steel, .46, .85);
    line(innerBack, color, .26, .7);
    wall(outerHull, outerBack, pose, false, gradient);
    wall(innerHull, innerBack, pose, true, gradient);
    annulus(outerFace, innerFace, gradient);
    annulus(outerHull, outerFace, rgba(palette.silver, .13));
    annulus(innerFace, innerHull, rgba(color, .20));
    line(outerHull, palette.steel, .53, .76);
    line(outerFace, palette.silver, .72 * palette.tint, 1.02);
    line(innerFace, palette.silver, .58, .84);
    line(innerHull, color, .42, .7);

    arc(pose, radius - bevel, upper, specular - .54, 1.04);
    stroke(color, .09, 7.3);
    stroke(color, .30, 2.4);
    const from = [.04, .09, .14, .20][index];
    arc(pose, radius - bevel, upper, specular - .37 + from, .65);
    stroke(palette.silver, .94, 1.55);
    arc(pose, radius - bevel * 1.22, upper, specular - .28 + from, .44);
    stroke(palette.white, .8, .72);

    arc(pose, bore + bevel, upper, specular + 2.22, 1.15);
    stroke(color, .15, 4.0);
    stroke(color, .73, 1.0);
    if (index) {
      arc(pose, radius - bevel, upper, phase * (1 + index * .17) + index * 1.28, .37);
      stroke(color, .66, 1.14);
    }
  }

  function dial(pose, outer) {
    const surface = outer.depth * .52;
    const radius = outer.radius - outer.bevel * 1.8;
    ctx.beginPath();
    for (let index = 0; index < resolution; index += 2) {
      const [cos, sin] = circle[index];
      const length = index % 12 === 0 ? .044 : .019;
      project(pose, radius - length, surface, cos, sin, point);
      ctx.moveTo(point[0], point[1]);
      project(pose, radius, surface, cos, sin, point);
      ctx.lineTo(point[0], point[1]);
    }
    stroke(palette.silver, .62, .77);
  }

  function orbits(pose) {
    arc(pose, 1.355, -.19, 0, turn);
    stroke(palette.rail, .30, .68);
    arc(pose, 1.397, -.19, .12, 1.24);
    stroke(palette.rail, .46, .66);
    arc(pose, 1.397, -.19, 3.28, 1.12);
    stroke(palette.rail, .34, .66);

    arc(pose, 1.355, -.19, phase + .14, .84);
    stroke(palette.cyan, .12, 5.3);
    stroke(palette.cyan, .86, 1.04);
    arc(pose, 1.355, -.19, phase + Math.PI + .08, .51);
    stroke(palette.indigo, .16, 4.1);
    stroke(palette.indigo, .78, 1.02);
  }

  function draw() {
    if (!width || !height) return;
    ctx.clearRect(0, 0, width, height);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    const x = horizontal.value, y = vertical.value;
    const pitch = .89 - y * .29;
    const yaw = -.33 + x * .36;
    const roll = -.30 + x * .095;
    const main = basis(pitch, yaw, roll);
    main.center = [0, 0, 0];
    const lightX = -.61 + x * .91, lightY = -.67 + y * .50;
    orbits(main);

    for (let index = 0; index < meshes.length; index++) {
      const mesh = meshes[index];
      const lift = mesh.lift + index * pace.value * .054;
      const angle = index * phase * .37;
      const pose = basis(
        pitch + mesh.pitch + Math.sin(angle) * .025 * index + y * .013 * index,
        yaw + mesh.yaw + Math.cos(angle) * .017 * index + x * .012 * index,
        roll + index * .012,
      );
      pose.center = main.z.map(axis => axis * lift);
      drawRing(mesh, pose, lightX, lightY, index);
      if (!index) dial(pose, mesh);
    }
  }

  function resize() {
    measureHero();
    const nextWidth = canvas.clientWidth;
    const nextHeight = canvas.clientHeight;
    const nextRatio = Math.min(devicePixelRatio || 1, 2);
    if (!nextWidth || !nextHeight) return;
    if (width === nextWidth && height === nextHeight && ratio === nextRatio) return;
    width = nextWidth;
    height = nextHeight;
    ratio = nextRatio;
    zoom = Math.min(width * .336, height * .375);
    originX = width * .51;
    originY = height * .51;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw();
  }

  function tick(now) {
    frame = 0;
    if (!visible || document.hidden || reducedMotion.matches) return;
    if (lastFrame) {
      const elapsed = Math.min((now - lastFrame) / 1_000, .05);
      const steps = Math.ceil(elapsed / .016);
      for (let count = 0; count < steps; count++) step(elapsed / steps);
    }
    lastFrame = now;
    draw();
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    if (visible && !document.hidden && !reducedMotion.matches) {
      if (!frame) frame = requestAnimationFrame(tick);
    } else {
      cancelAnimationFrame(frame);
      frame = lastFrame = 0;
      resetPointer();
    }
  }

  function setPalette() {
    palette = document.documentElement.dataset.colorMode === "light" ? colors.light : colors.dark;
    draw();
  }

  const intersection = new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    if (visible) measureHero();
    sync();
  });
  const size = new ResizeObserver(resize);
  const theme = new MutationObserver(setPalette);
  intersection.observe(canvas);
  size.observe(hero);
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-color-mode"] });
  listen(window, "resize", resize);
  listen(window, "scroll", measureHero);
  listen(window, "pointermove", aim);
  listen(window, "pointerout", event => { if (!event.relatedTarget) resetPointer(); });
  listen(window, "blur", resetPointer);
  listen(document, "visibilitychange", sync);
  listen(reducedMotion, "change", () => {
    resetPointer();
    for (const axis of axes) axis.value = axis.velocity = 0;
    phase = .35;
    sync();
    draw();
  });

  setPalette();
  resize();

  return () => {
    visible = false;
    sync();
    events.abort();
    intersection.disconnect();
    size.disconnect();
    theme.disconnect();
  };
}
