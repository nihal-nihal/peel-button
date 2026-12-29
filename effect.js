const host = document.querySelector("main");
host.innerHTML =
  '<button aria-label="Peel to continue">Continue<canvas width="1440" height="960"></canvas></button>';
const b = host.firstChild,
  ctx = b.firstElementChild.getContext("2d");
ctx.setTransform(3, 0, 0, 3, 300, 570);
const sheet = document.createElement("canvas");
sheet.width = 840;
sheet.height = 240;
const ink = sheet.getContext("2d");
ink.scale(3, 3);
await document.fonts.load("600 34px Inter");
ink.beginPath();
ink.roundRect(0, 0, 280, 80, 40);
ink.clip();
ink.fillStyle = "#efeee8";
ink.fillRect(0, 0, 280, 80);
ink.strokeStyle = "#fff";
ink.lineWidth = 5;
ink.stroke();
ink.font = "600 34px Inter";
ink.letterSpacing = "-1.45px";
ink.textAlign = "center";
ink.fillStyle = "#8b8981";
ink.fillText("Continue", 140, 52);
let p = 0,
  v = 0,
  goal = 0,
  start = null,
  frame = 0,
  last = 0,
  flight = 0;
function set(x) {
  goal = x;
  if (!frame) frame = requestAnimationFrame(draw);
}
function draw(now) {
  frame = 0;
  const dt = Math.min(0.03, (now - last) / 1000);
  last = now;
  v = (v + (goal - p) * 415 * dt) * Math.exp(-23 * dt);
  p += v * dt;
  const a = Math.min(1, Math.max(0, p)),
    u = flight ? Math.min(1, (now - flight) / 480) : 0;
  const lift = Math.max(0, (a - 0.82) / 0.18) * 0.31 + u * 0.69,
    edge = 280 * (1 - a),
    bend = Math.sin(a * 2.4) * (1 - lift),
    tension = Math.pow(a, 5) * (1 - Math.min(1, lift * 6));
  b.style.transform = `translate(${-7 * tension}px,${-8 * tension}px) rotate(${3 * tension}deg) scaleX(${1 + 0.04 * tension})`;
  b.style.background = `linear-gradient(115deg,transparent ${85 - a * 110}%,#fff7 ${115 - a * 110}%,transparent ${147 - a * 110}%),linear-gradient(#439dff,#0061de)`;
  ctx.clearRect(-100, -190, 480, 320);
  ctx.save();
  ctx.globalAlpha = Math.min(1, (1 - lift) * 4);
  ctx.translate(0, -lift * 119);
  ctx.translate(140, 40);
  ctx.rotate(-0.26 * lift);
  ctx.translate(-140, -40);
  // Sample the printed sheet in vertical strips along the curled surface.
  for (let i = 0; i < 280; i++) {
    const x = i - edge,
      q = Math.max(0, x),
      free = q / 280;
    const y =
      -Math.min(1, q / 49) * 32 * bend -
      free * 69 * bend +
      free * Math.sin(free * 7 - now * 0.009) * 12 * (bend + lift) +
      Math.sin(i * 0.022 + now * 0.008) * lift * 9;
    const dx = -Math.min(q, 55) * 0.84 * bend + free * 11 * bend;
    ctx.drawImage(sheet, i * 3, 0, 3, 240, i + dx, y, 1.1, 80);
  }
  ctx.globalCompositeOperation = "source-atop";
  const light = ctx.createLinearGradient(edge - 48, 0, edge + 55, 24);
  for (const [f, color] of [
    [0, "#ffffff00"],
    [0.29, "#51433555"],
    [0.45, "#ffffffea"],
    [0.55, "#ffffff88"],
    [0.78, "#77716a44"],
    [1, "#ffffff00"],
  ])
    light.addColorStop(f, color);
  ctx.fillStyle = light;
  ctx.fillRect(-40, -130, 360, 240);
  ctx.restore();
  if (
    u < 1 &&
    (start !== null || flight || Math.abs(v) + Math.abs(goal - p) > 0.0001)
  )
    frame = requestAnimationFrame(draw);
  if (u === 1) {
    ctx.clearRect(-100, -190, 480, 320);
    b.ariaLabel = "Reset Continue sticker";
    detached = true;
  }
}
let detached = false;
function reset() {
  detached = false;
  b.ariaLabel = "Peel to continue";
  flight = 0;
  p = v = 0;
  set(0);
  b.firstElementChild.animate(
    [
      { opacity: 0, translate: "0 -8px" },
      { opacity: 1, translate: "0 0" },
    ],
    { duration: 330 },
  );
}
b.onpointerenter = () => {
  if (!flight) set(0.16);
};
b.onpointerleave = () => {
  if (start === null && !flight) set(0);
};
let originY;
b.onpointerdown = (e) => {
  if (detached) {
    reset();
    return;
  }
  if (flight) return;
  start = e.clientX;
  originY = e.clientY;
  b.setPointerCapture(e.pointerId);
  set(0.16);
};
b.onpointermove = (e) => {
  if (start === null) return;
  const distance = Math.hypot(
    Math.max(0, start - e.clientX),
    Math.max(0, originY - e.clientY),
  );
  set(Math.min(1, 0.16 + distance / (b.offsetWidth * 0.77)));
  if (goal >= 0.98) {
    start = null;
    launch();
  }
};
function launch() {
  if (!flight) {
    flight = performance.now();
    set(1);
  }
}
b.onpointerup = (e) => {
  if (start === null) return;
  if (Math.hypot(e.clientX - start, e.clientY - originY) < 5 || goal > 0.55)
    launch();
  else set(0);
  start = null;
};
b.onpointercancel = () => {
  if (flight) return;
  start = null;
  set(0);
};
b.onclick = (e) => {
  if (!e.detail) {
    if (detached) reset();
    else launch();
  }
};
set(0);
