/* ============================================================
   互动科普 · 共享动画库
   - AnimBase：响应式画布基类（DPR 适配、自适应尺寸、动画循环）
   - 控件助手：makeSlider / makeBtn
   - 绘图辅助：grid / axes / pill / roundRect / lerp / ease
   - 主题切换、通用初始化
   ============================================================ */
"use strict";

/* ---------------- 数学工具 ---------------- */
const TAU = Math.PI * 2;
function lerp(a, b, t) { return a + (b - a) * t; }
function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
function fmt(v, digits = 2) {
  return (Math.round(v * 10 ** digits) / 10 ** digits).toFixed(digits);
}

/* ---------------- 绘图辅助 ---------------- */
function drawGrid(ctx, w, h, step, color = "rgba(255,255,255,0.055)") {
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = step; x < w; x += step) { ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, h); }
  for (let y = step; y < h; y += step) { ctx.moveTo(0, y + 0.5); ctx.lineTo(w, y + 0.5); }
  ctx.stroke();
}

function drawAxes(ctx, cx, cy, color = "rgba(255,255,255,0.28)") {
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(0, cy); ctx.lineTo(ctx.canvas.clientWidth, cy);
  ctx.moveTo(cx, 0); ctx.lineTo(cx, ctx.canvas.clientHeight);
  ctx.stroke();
}

/* 圆角矩形 */
function roundRect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/* 悬浮信息胶囊 */
function drawPill(ctx, x, y, text, opts = {}) {
  const {
    size = 13,
    padX = 10, padY = 6,
    bg = "rgba(10,14,28,0.75)",
    color = "#e8ecf8",
    border = "rgba(255,255,255,0.14)",
    font = "PingFang SC, Microsoft YaHei, sans-serif",
  } = opts;
  ctx.font = `600 ${size}px ${font}`;
  const tw = ctx.measureText(text).width;
  const w = tw + padX * 2, h = size + padY * 2;
  ctx.fillStyle = bg;
  ctx.strokeStyle = border;
  ctx.lineWidth = 1;
  roundRect(ctx, x - w / 2, y - h / 2, w, h, h / 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y + 1);
}

/* 右上角小标签（opts.right=true 时靠右对齐） */
function drawTag(ctx, x, y, text, color, opts = {}) {
  ctx.save();
  ctx.font = "600 12px PingFang SC, Microsoft YaHei, sans-serif";
  const tw = ctx.measureText(text).width;
  const w = tw + 18, h = 22;
  if (opts.right) x -= w;
  ctx.fillStyle = color;
  roundRect(ctx, x, y, w, h, 11);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x + w / 2, y + h / 2 + 0.5);
  ctx.restore();
}

/* 箭头（从 (x1,y1) 指向 (x2,y2)） */
function drawArrow(ctx, x1, y1, x2, y2, { width = 2, head = 9, color = "#fff" } = {}) {
  const ang = Math.atan2(y2 - y1, x2 - x1);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - head * Math.cos(ang - 0.42), y2 - head * Math.sin(ang - 0.42));
  ctx.lineTo(x2 - head * Math.cos(ang + 0.42), y2 - head * Math.sin(ang + 0.42));
  ctx.closePath();
  ctx.fill();
}

/* ---------------- AnimBase：响应式动画基类 ---------------- */
class AnimBase {
  /**
   * @param {HTMLCanvasElement|string} canvas 画布元素或 id
   * @param {object} opts
   *   - autoStart: 是否自动开始（默认 true）
   *   - timeScale: 全局时间倍速（默认 1）
   */
  constructor(canvas, opts = {}) {
    this.canvas = typeof canvas === "string" ? document.getElementById(canvas) : canvas;
    this.ctx = this.canvas.getContext("2d");
    this.timeScale = opts.timeScale ?? 1;
    this.t = 0;            // 场景累计时间（秒）
    this.running = opts.autoStart ?? true;
    this._last = performance.now();
    this._raf = 0;
    this._bound = false;

    this.resize();
    this._resizeObserver = new ResizeObserver(() => this.resize());
    this._resizeObserver.observe(this.canvas);

    this._loop = this._loop.bind(this);
    this._raf = requestAnimationFrame(this._loop);
  }

  /* 根据 CSS 尺寸 + DPR 设定画布实际像素 */
  resize() {
    const cssW = this.canvas.clientWidth || this.canvas.parentElement.clientWidth;
    const ar = getComputedStyle(this.canvas).aspectRatio; // 形如 "16 / 9"
    const [aw, ah] = String(ar).split("/").map(s => parseFloat(s));
    const ratio = aw && ah ? aw / ah : 16 / 9;
    const cssH = cssW / ratio;
    this.w = cssW;
    this.h = cssH;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.dpr = dpr;
    this.canvas.width = Math.round(cssW * dpr);
    this.canvas.height = Math.round(cssH * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.canvas.style.height = cssH + "px";
    if (typeof this.onResize === "function") this.onResize();
  }

  _loop(now) {
    const dt = Math.min((now - this._last) / 1000, 0.05);
    this._last = now;
    if (this.running) this.t += dt * this.timeScale;
    this.update(dt * this.timeScale);
    this.draw(this.ctx, dt);
    this._raf = requestAnimationFrame(this._loop);
  }

  update(_dt) {}   // 子类覆写：随时间更新状态
  draw(_ctx) {}    // 子类覆写：绘制一帧

  play() { this.running = true; }
  pause() { this.running = false; }
  toggle() { this.running = !this.running; return this.running; }
  reset() { this.t = 0; if (typeof this.onReset === "function") this.onReset(); }

  /* 销毁 */
  destroy() {
    cancelAnimationFrame(this._raf);
    this._resizeObserver.disconnect();
  }
}

/* ---------------- DOM 控件助手 ---------------- */
/**
 * 生成一个滑块行
 * @returns {{row: HTMLElement, input: HTMLInputElement, output: HTMLOutputElement, get: ()=>number}}
 */
function makeSlider(opts) {
  const { label, min, max, step, value, format, onInput, id } = opts;
  const row = document.createElement("div");
  row.className = "slider-row";
  const lab = document.createElement("label");
  lab.textContent = label;
  lab.htmlFor = id;
  const input = document.createElement("input");
  input.type = "range";
  input.id = id;
  input.min = min; input.max = max; input.step = step; input.value = value;
  const output = document.createElement("output");
  output.htmlFor = id;
  const fmtFn = format || ((v) => fmt(Number(v)));
  output.textContent = fmtFn(value);
  input.addEventListener("input", () => {
    output.textContent = fmtFn(Number(input.value));
    if (onInput) onInput(Number(input.value));
  });
  row.append(lab, input, output);
  return {
    row, input, output,
    get: () => Number(input.value),
    set: (v) => { input.value = v; output.textContent = fmtFn(Number(v)); },
  };
}

/** 生成一个按钮 */
function makeBtn(text, onClick, { primary = false, title = "" } = {}) {
  const b = document.createElement("button");
  b.className = "ctl-btn" + (primary ? " primary" : "");
  b.textContent = text;
  b.title = title;
  b.addEventListener("click", onClick);
  return b;
}

/** 分隔线 */
function makeSep() {
  const s = document.createElement("div");
  s.className = "ctl-sep";
  return s;
}

/* ---------------- 主题切换 ---------------- */
function initTheme() {
  const btn = document.getElementById("themeToggle");
  if (!btn) return;
  const saved = localStorage.getItem("ip-theme");
  if (saved) document.documentElement.setAttribute("data-theme", saved);
  const sync = () => {
    const cur = document.documentElement.getAttribute("data-theme");
    btn.textContent = cur === "light" ? "🌙" : "☀️";
  };
  sync();
  btn.addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", cur);
    localStorage.setItem("ip-theme", cur);
    sync();
  });
}

/* 页面就绪后初始化主题 */
document.addEventListener("DOMContentLoaded", initTheme);
