/* ===== Dynamic background: particle network ===== */
const canvas = document.createElement("canvas");
const ctx = canvas.getContext("2d");
canvas.style.cssText = "position:fixed;top:0;left:0;z-index:-1;pointer-events:none";
document.body.appendChild(canvas);

const colors = ["#00e5ff", "#ff2d95", "#ffffff", "#b388ff"];
const mouse = { x: -999, y: -999 };
const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let dots = [], sparks = [];

const rand = (min, max) => Math.random() * (max - min) + min;
const pick = () => colors[Math.floor(Math.random() * colors.length)];

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const count = Math.min(90, Math.floor(canvas.width * canvas.height / 12000));
  dots = Array.from({ length: count }, () => ({
    x: rand(0, canvas.width), y: rand(0, canvas.height),
    vx: rand(-0.6, 0.6), vy: rand(-0.6, 0.6),
    r: rand(1, 3), color: pick()
  }));
}

function circle(x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function line(a, b, limit) {
  const d = Math.hypot(a.x - b.x, a.y - b.y);
  if (d >= limit) return;
  ctx.strokeStyle = `rgba(255,255,255,${(1 - d / limit) * 0.5})`;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  dots.forEach((p, i) => {
    p.x += p.vx;
    p.y += p.vy;
    if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
    if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
    circle(p.x, p.y, p.r, p.color);
    for (let j = i + 1; j < dots.length; j++) line(p, dots[j], 110);
    line(p, mouse, 160);
  });

  sparks = sparks.filter(s => s.life > 0);
  sparks.forEach(s => {
    s.x += s.vx;
    s.y += s.vy;
    s.vy += 0.08;              // gravity
    s.life -= 0.015;
    ctx.globalAlpha = Math.max(s.life, 0);
    circle(s.x, s.y, 3, s.color);
  });
  ctx.globalAlpha = 1;

  if (!still) requestAnimationFrame(draw);
}

/* Firework burst */
function burst(x, y) {
  if (still) return;
  for (let i = 0; i < 60; i++) {
    sparks.push({ x, y, vx: rand(-4, 4), vy: rand(-6, 2), life: 1, color: pick() });
  }
}

window.addEventListener("resize", () => { resize(); if (still) draw(); });
window.addEventListener("mousemove", e => { mouse.x = e.clientX; mouse.y = e.clientY; });
window.addEventListener("click", e => burst(e.clientX, e.clientY));

/* ===== ID card: live preview ===== */
const $ = id => document.getElementById(id);
const fields = { n: "on", r: "or", c: "oc", p: "op", b: "ob" };

function make() {
  for (const [input, output] of Object.entries(fields)) {
    $(output).textContent = $(input).value || (input === "n" ? "Name" : "");
  }
}

Object.keys(fields).forEach(id => $(id).addEventListener("input", make));

$("f").addEventListener("change", e => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => { $("pic").src = ev.target.result; };
  reader.readAsDataURL(file);
});

/* ===== 3D tilt that follows the mouse ===== */
const card = $("card");
card.addEventListener("mousemove", e => {
  if (still) return;
  const box = card.getBoundingClientRect();
  const x = (e.clientX - box.left) / box.width - 0.5;
  const y = (e.clientY - box.top) / box.height - 0.5;
  card.style.transform =
    `perspective(800px) rotateY(${x * 20}deg) rotateX(${-y * 20}deg) scale(1.04)`;
});
card.addEventListener("mouseleave", () => { card.style.transform = ""; });

/* Print only the card */
window.addEventListener("beforeprint", () => {
  canvas.style.display = "none";
  card.style.transform = "";
});
window.addEventListener("afterprint", () => { canvas.style.display = ""; });

resize();
draw();
make();