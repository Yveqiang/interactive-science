/* ============================================================
   互动科普 · 首页逻辑
   - 课程数据（含每张卡片的微缩动画绘制函数）
   - 卡片渲染 + 分类筛选 + 关键词搜索
   - Hero 粒子背景（可见时才渲染，节能）
   ============================================================ */
"use strict";

/* ---------------- 课程数据 ---------------- */
const COURSES = [
  {
    id: "count", cat: "base", grade: "一年级", emoji: "🍎", title: "10 以内数数",
    desc: "按顺序数、不重复不漏数；认识 0 的两个身份——一个都没有，和尺子上的起点。",
    tags: ["数数", "一年级"],
    thumb: (c, w, h, t) => {
      const n = 6, sp = 30;
      const x0 = (w - (n - 1) * sp) / 2;
      for (let i = 0; i < n; i++) {
        c.fillStyle = i < 3 ? "rgba(251,191,36,0.95)" : "rgba(255,255,255,0.15)";
        c.beginPath(); c.arc(x0 + i * sp, h * 0.4, 12, 0, TAU); c.fill();
      }
      c.strokeStyle = "rgba(255,255,255,0.5)"; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(w * 0.1, h * 0.7); c.lineTo(w * 0.9, h * 0.7); c.stroke();
      c.fillStyle = "rgba(255,255,255,0.4)";
      for (let i = 0; i <= 5; i++) { c.beginPath(); c.arc(w * 0.1 + (i / 5) * w * 0.8, h * 0.7, 2, 0, TAU); c.fill(); }
    },
  },
  {
    id: "ordinal", cat: "base", grade: "一年级", emoji: "🐰", title: "基数与序数",
    desc: "“有几个”是基数，“第几个”是序数。排队问题里的 +1、−1 陷阱，点一点就明白。",
    tags: ["序数", "一年级"],
    thumb: (c, w, h, t) => {
      const n = 6, sp = w * 0.11;
      const x0 = (w - (n - 1) * sp) / 2;
      for (let i = 0; i < n; i++) {
        c.fillStyle = i === 3 ? "#f87171" : ["#22d3ee", "#f472b6", "#fbbf24", "#34d399", "#a78bfa", "#fb923c"][i];
        c.beginPath(); c.arc(x0 + i * sp, h * 0.45, 13, 0, TAU); c.fill();
        if (i === 3) { c.strokeStyle = "#fff"; c.lineWidth = 2; c.beginPath(); c.arc(x0 + i * sp, h * 0.45, 13, 0, TAU); c.stroke(); }
      }
    },
  },
  {
    id: "digit", cat: "base", grade: "一年级", emoji: "🥢", title: "数位与 11-20",
    desc: "10 个一是 1 个十。17 = 1 个十 + 7 个一，个位十位从此不搞混，满十还能进一。",
    tags: ["数位", "一年级"],
    thumb: (c, w, h, t) => {
      const y = h * 0.55;
      c.strokeStyle = "rgba(251,191,36,0.9)"; c.lineWidth = 3;
      for (let i = 0; i < 10; i++) { const x = w * 0.12 + (i % 5) * 9 + 4, yy = y - Math.floor(i / 5) * 14; c.beginPath(); c.moveTo(x, yy + 12); c.lineTo(x, yy); c.stroke(); }
      c.fillStyle = "rgba(248,113,113,0.8)";
      c.fillRect(w * 0.1, y + 14, 54, 7);
      c.strokeStyle = "rgba(34,211,238,0.9)"; c.lineWidth = 3;
      for (let i = 0; i < 3; i++) { const x = w * 0.6 + i * 12; c.beginPath(); c.moveTo(x, y + 12); c.lineTo(x, y); c.stroke(); }
    },
  },
  {
    id: "compare", cat: "base", grade: "一年级", emoji: "⚖️", title: "数的大小比较",
    desc: "开口朝大数、尖角对小数；多一些、少一些、多得多、少得多，差距看得见。",
    tags: ["比较", "一年级"],
    thumb: (c, w, h, t) => {
      const dots = (n, x0, color) => { for (let i = 0; i < n; i++) { c.fillStyle = color; c.beginPath(); c.arc(x0 + (i % 3) * 24, h * 0.4 + Math.floor(i / 3) * 24, 9, 0, TAU); c.fill(); } };
      dots(5, w * 0.12, "rgba(108,140,255,0.85)");
      dots(3, w * 0.55, "rgba(244,114,182,0.85)");
      c.fillStyle = "#fbbf24";
      c.font = "800 26px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText(">", w * 0.46, h * 0.45);
    },
  },
  {
    id: "addsub", cat: "base", grade: "一年级", emoji: "➕", title: "加减法含义",
    desc: "合起来用加、去掉用减。大括号问号在下求总数、在旁求部分，一图四式全看懂。",
    tags: ["加减法", "一年级"],
    thumb: (c, w, h, t) => {
      const cy = h * 0.4;
      for (let i = 0; i < 3; i++) { c.fillStyle = "rgba(108,140,255,0.85)"; c.beginPath(); c.arc(w * 0.16 + i * 28, cy, 11, 0, TAU); c.fill(); }
      for (let i = 0; i < 4; i++) { c.fillStyle = "rgba(244,114,182,0.85)"; c.beginPath(); c.arc(w * 0.52 + i * 28, cy, 11, 0, TAU); c.fill(); }
      c.strokeStyle = "rgba(251,191,36,0.9)"; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(w * 0.12, cy + 30); c.quadraticCurveTo(w * 0.45, cy + 46, w * 0.85, cy + 30); c.stroke();
      c.fillStyle = "#fbbf24"; c.font = "700 18px sans-serif"; c.textAlign = "center";
      c.fillText("?", w * 0.5, cy + 52);
    },
  },
  {
    id: "make10", cat: "base", grade: "一年级", emoji: "🔟", title: "凑十法",
    desc: "拆小数、凑大数、凑成十再加剩下的——8+5 三步变 10+3，进位加法不再难。",
    tags: ["凑十", "一年级"],
    thumb: (c, w, h, t) => {
      const cell = Math.min(w * 0.07, h * 0.12);
      c.strokeStyle = "rgba(255,255,255,0.5)"; c.lineWidth = 1.5;
      c.strokeRect(w * 0.14, h * 0.25, cell * 5, cell * 2);
      for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(w * 0.14 + i * cell, h * 0.25); c.lineTo(w * 0.14 + i * cell, h * 0.25 + cell * 2); c.stroke(); }
      for (let i = 0; i < 8; i++) { c.fillStyle = "rgba(108,140,255,0.9)"; c.beginPath(); c.arc(w * 0.14 + (i % 5) * cell + cell / 2, h * 0.25 + Math.floor(i / 5) * cell + cell / 2, cell * 0.3, 0, TAU); c.fill(); }
      c.fillStyle = "rgba(244,114,182,0.9)";
      for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(w * 0.6 + i * 22, h * 0.7, cell * 0.26, 0, TAU); c.fill(); }
    },
  },
  {
    id: "shapes3d", cat: "base", grade: "一年级", emoji: "🧊", title: "认识立体图形",
    desc: "正方体、长方体、圆柱、球——它们是“体”不是“面”。数方块时，藏起来的别漏数！",
    tags: ["立体", "一年级"],
    thumb: (c, w, h, t) => {
      const s = Math.min(w * 0.07, h * 0.14);
      const cx = w * 0.5, cy = h * 0.55;
      // 简单方块堆
      const cube = (i, j, z) => {
        const x = cx + (i - j) * s * 0.87, y = cy + (i + j) * s * 0.5 - z * s;
        c.fillStyle = "#8fb8ff";
        c.beginPath(); c.moveTo(x, y - s); c.lineTo(x + s * 0.87, y - s * 0.5); c.lineTo(x, y); c.lineTo(x - s * 0.87, y - s * 0.5); c.closePath(); c.fill();
        c.fillStyle = "#5d83d6";
        c.beginPath(); c.moveTo(x - s * 0.87, y - s * 0.5); c.lineTo(x, y); c.lineTo(x, y + s); c.lineTo(x - s * 0.87, y - s * 0.5 + s); c.closePath(); c.fill();
        c.fillStyle = "#3f5fb8";
        c.beginPath(); c.moveTo(x + s * 0.87, y - s * 0.5); c.lineTo(x, y); c.lineTo(x, y + s); c.lineTo(x + s * 0.87, y - s * 0.5 + s); c.closePath(); c.fill();
      };
      cube(0, 0, 1); cube(1, 0, 1); cube(0, 1, 1); cube(1, 1, 1); cube(0, 0, 2);
    },
  },
  {
    id: "shapes2d", cat: "base", grade: "一年级", emoji: "🔷", title: "认识平面图形",
    desc: "长方形、正方形、三角形、圆、平行四边形——斜着放、转个身，你还认识它吗？",
    tags: ["平面", "一年级"],
    thumb: (c, w, h, t) => {
      c.save(); c.translate(w * 0.4, h * 0.5); c.rotate(0.55);
      c.fillStyle = "rgba(34,211,238,0.7)"; c.fillRect(-w * 0.13, -h * 0.09, w * 0.26, h * 0.18);
      c.restore();
      c.fillStyle = "rgba(251,191,36,0.8)";
      c.beginPath(); c.arc(w * 0.72, h * 0.5, w * 0.09, 0, TAU); c.fill();
      c.fillStyle = "rgba(244,114,182,0.8)";
      c.beginPath(); c.moveTo(w * 0.3, h * 0.16); c.lineTo(w * 0.42, h * 0.16); c.lineTo(w * 0.36, h * 0.3); c.closePath(); c.fill();
    },
  },
  {
    id: "pos", cat: "base", grade: "一年级", emoji: "🧭", title: "位置与左右",
    desc: "上、下、前、后、左、右——找好参照物再说方向。面对面的两个人，左右是相反的！",
    tags: ["位置", "一年级"],
    thumb: (c, w, h, t) => {
      c.font = "26px serif"; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText("🐱", w * 0.5, h * 0.5);
      c.fillText("🐦", w * 0.5, h * 0.22);
      c.fillText("🐟", w * 0.5, h * 0.8);
      c.fillText("🌳", w * 0.18, h * 0.5);
      c.fillText("🏠", w * 0.82, h * 0.5);
    },
  },
  {
    id: "clock", cat: "base", grade: "一年级", emoji: "🕐", title: "认识钟表",
    desc: "长针是分针、短针是时针。分针指 12 是整时；快到几时和刚过几时，别搞混。",
    tags: ["钟表", "一年级"],
    thumb: (c, w, h, t) => {
      const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.32;
      c.strokeStyle = "rgba(255,255,255,0.7)"; c.lineWidth = 2;
      c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.stroke();
      const ang = (t * 0.7) % TAU;
      c.strokeStyle = "#fbbf24"; c.lineWidth = 4;
      c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(ang - Math.PI / 2) * R * 0.5, cy + Math.sin(ang - Math.PI / 2) * R * 0.5); c.stroke();
      c.strokeStyle = "#22d3ee"; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(ang * 12 - Math.PI / 2) * R * 0.8, cy + Math.sin(ang * 12 - Math.PI / 2) * R * 0.8); c.stroke();
    },
  },
  {
    id: "pattern", cat: "base", grade: "一年级", emoji: "🔁", title: "找规律",
    desc: "图形循环、数字规律——找到循环单元，下一个是什么立刻知道。",
    tags: ["规律", "一年级"],
    thumb: (c, w, h, t) => {
      const y = h * 0.5, sp = w * 0.14;
      const x0 = (w - 4 * sp) / 2;
      const kinds = ["circle", "triangle", "square", "circle"];
      const colors = ["#22d3ee", "#f472b6", "#fbbf24", "#22d3ee"];
      kinds.forEach((k, i) => {
        c.fillStyle = colors[i];
        c.beginPath();
        if (k === "circle") c.arc(x0 + i * sp, y, 14, 0, TAU);
        else if (k === "triangle") { c.moveTo(x0 + i * sp, y - 14); c.lineTo(x0 + i * sp + 12, y + 10); c.lineTo(x0 + i * sp - 12, y + 10); c.closePath(); }
        else c.rect(x0 + i * sp - 12, y - 12, 24, 24);
        c.fill();
      });
      c.fillStyle = "#fff"; c.font = "800 22px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText("?", x0 + 4 * sp + 24, y);
    },
  },
  {
    id: "thinking", cat: "base", grade: "一年级", emoji: "🧠", title: "思维拓展",
    desc: "排队要数自己、移多补少移一半、符号能当数字、年龄差永不变——奥数入门四模型。",
    tags: ["奥数", "一年级"],
    thumb: (c, w, h, t) => {
      const y = h * 0.4, sp = w * 0.09;
      const x0 = (w - 7 * sp) / 2;
      for (let i = 0; i < 8; i++) {
        c.fillStyle = i === 3 ? "#f87171" : "rgba(108,140,255,0.8)";
        c.beginPath(); c.arc(x0 + i * sp, y, 10, 0, TAU); c.fill();
      }
      c.fillStyle = "#fbbf24"; c.font = "700 15px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText("3+4+1=8", w / 2, h * 0.75);
    },
  },
  {
    id: "fraction", cat: "base", grade: "三年级", emoji: "🍕", title: "分数入门",
    desc: "把披萨平均切成几份、取走几份——分母、分子从此不再抽象，分数的大小一看便知。",
    tags: ["分数", "小学"],
    thumb: (c, w, h, t) => {
      const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.36;
      const rot = t * 0.5, n = 8;
      c.strokeStyle = "rgba(255,255,255,0.35)"; c.lineWidth = 1.5;
      c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.stroke();
      c.fillStyle = "rgba(251,191,36,0.9)";
      c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, R, rot, rot + TAU / n); c.closePath(); c.fill();
      c.strokeStyle = "rgba(255,255,255,0.3)"; c.lineWidth = 1;
      c.beginPath();
      for (let i = 0; i < n; i++) {
        const a = rot + (i / n) * TAU;
        c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
      }
      c.stroke();
    },
  },
  {
    id: "eqfraction", cat: "base", grade: "三年级", emoji: "➗", title: "等值分数",
    desc: "1/2 = 2/4 = 3/6？分子分母同时乘或除以同一个数，分数的大小不变——切细一点，还是那么多。",
    tags: ["分数", "小学"],
    thumb: (c, w, h, t) => {
      const bw = w * 0.72, bx = (w - bw) / 2;
      const y1 = h * 0.28, y2 = h * 0.64, bh = h * 0.16;
      const pulse = 0.5 + 0.3 * Math.sin(t * 2);
      c.fillStyle = "rgba(255,255,255,0.1)"; c.fillRect(bx, y1, bw, bh);
      c.fillStyle = "rgba(34,211,238,0.85)"; c.fillRect(bx + 1, y1 + 1, bw / 2 - 2, bh - 2);
      c.strokeStyle = "rgba(255,255,255,0.45)"; c.lineWidth = 1.2;
      c.strokeRect(bx, y1, bw, bh);
      c.beginPath(); c.moveTo(bx + bw / 2, y1); c.lineTo(bx + bw / 2, y1 + bh); c.stroke();
      c.fillStyle = "rgba(255,255,255,0.1)"; c.fillRect(bx, y2, bw, bh);
      c.fillStyle = `rgba(244,114,182,${0.4 + pulse})`; c.fillRect(bx + 1, y2 + 1, bw / 2 - 2, bh - 2);
      c.strokeRect(bx, y2, bw, bh);
      for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(bx + bw * i / 4, y2); c.lineTo(bx + bw * i / 4, y2 + bh); c.stroke(); }
    },
  },
  {
    id: "balance", cat: "base", grade: "初中", emoji: "⚖️", title: "解方程天平",
    desc: "方程就是天平：两边同时拿走或平分，天平依旧平衡。跟着提示一步步解出 x，等式性质了然于心。",
    tags: ["方程", "初中"],
    thumb: (c, w, h, t) => {
      const cx = w / 2, cy = h * 0.42;
      const tilt = Math.sin(t * 1.6) * 0.3, span = w * 0.32;
      c.strokeStyle = "rgba(255,255,255,0.5)"; c.lineWidth = 3;
      c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx, h - 4); c.stroke();
      const x1 = cx - span, x2 = cx + span;
      const y1 = cy - Math.sin(tilt) * span * 0.3, y2 = cy + Math.sin(tilt) * span * 0.3;
      c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
      c.fillStyle = "rgba(108,140,255,0.9)"; c.fillRect(x1 - 8, y1 + 4, 16, 15);
      c.fillStyle = "rgba(251,191,36,0.9)"; c.fillRect(x2 - 8, y2 + 4, 16, 15);
    },
  },
  {
    id: "primes", cat: "base", grade: "五年级", emoji: "🔢", title: "质数与筛法",
    desc: "把合数一个个划掉，剩下的就是质数。埃拉托斯特尼筛法，两千年了依然是最优雅的找质数方法。",
    tags: ["质数", "小学"],
    thumb: (c, w, h, t) => {
      const cell = Math.min(w, h) / 5.2;
      const gx = (w - cell * 5) / 2, gy = (h - cell * 5) / 2;
      const primes = [2, 3, 5, 7, 11, 13, 17, 19];
      for (let i = 0; i < 25; i++) {
        const n = i + 1;
        const x = gx + (i % 5) * cell, y = gy + Math.floor(i / 5) * cell;
        if (primes.includes(n)) {
          c.strokeStyle = "rgba(52,211,153,0.9)"; c.lineWidth = 1.6;
          c.beginPath(); c.arc(x + cell / 2, y + cell / 2, cell * 0.32, 0, TAU); c.stroke();
          c.fillStyle = "#e8ecf8";
        } else {
          c.fillStyle = "rgba(255,255,255,0.28)";
        }
        c.font = `${Math.max(8, cell * 0.34)}px sans-serif`;
        c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText(n, x + cell / 2, y + cell / 2 + 1);
      }
    },
  },
  {
    id: "triarea", cat: "base", grade: "五年级", emoji: "📏", title: "三角形面积",
    desc: "两个完全相同的三角形翻一翻、拼一拼，正好凑成一个平行四边形——面积公式自己会说话。",
    tags: ["面积", "小学"],
    thumb: (c, w, h, t) => {
      const u = (Math.sin(t * 0.9) + 1) / 2;
      const b = w * 0.34, hh = h * 0.4, s = w * 0.12;
      const scale = Math.min(w / (b + s + 16), h / (hh + 12));
      const ox = (w - (b + s) * scale) / 2, oy = h * 0.86;
      const P = (x, y) => [ox + x * scale, oy - y * scale];
      const A = [0, 0], B = [b, 0], C = [s, hh];
      const M = [(b + s) / 2, hh / 2];
      const rot = Math.PI * u;
      const vx = A[0] - M[0], vy = A[1] - M[1];
      const Ap = [M[0] + vx * Math.cos(rot) - vy * Math.sin(rot), M[1] + vx * Math.sin(rot) + vy * Math.cos(rot)];
      const tri = (pts, color) => {
        c.fillStyle = color;
        c.beginPath();
        pts.forEach((p, i) => { const [px, py] = P(...p); i === 0 ? c.moveTo(px, py) : c.lineTo(px, py); });
        c.closePath(); c.fill();
      };
      tri([A, B, C], "rgba(108,140,255,0.85)");
      if (u > 0.05) { c.globalAlpha = u; tri([C, Ap, B], "rgba(244,114,182,0.8)"); c.globalAlpha = 1; }
    },
  },
  {
    id: "circarea", cat: "base", grade: "六年级", emoji: "⭕", title: "圆的周长与面积",
    desc: "把圆周滚成一条直线、把圆切成扇形拼成长方形——C = 2πr 和 S = πr² 是怎么来的，看得见摸得着。",
    tags: ["圆", "小学"],
    thumb: (c, w, h, t) => {
      const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.34;
      c.strokeStyle = "rgba(255,255,255,0.45)"; c.lineWidth = 1.6;
      c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.stroke();
      const a0 = -Math.PI / 2 + t * 0.6, a1 = a0 + TAU / 12;
      c.fillStyle = "rgba(251,191,36,0.9)";
      c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, R, a0, a1); c.closePath(); c.fill();
      c.strokeStyle = "rgba(34,211,238,0.5)"; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + R, cy); c.stroke();
    },
  },
  {
    id: "numberline", cat: "base", grade: "初中", emoji: "🐸", title: "负数与数轴",
    desc: "数轴就是一条马路：加正数往右跳，加负数往左跳。3 + (−5) = −2，跳一跳就明白。",
    tags: ["负数", "初中"],
    thumb: (c, w, h, t) => {
      const y = h * 0.62;
      c.strokeStyle = "rgba(255,255,255,0.5)"; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke();
      c.strokeStyle = "rgba(255,255,255,0.3)"; c.lineWidth = 1;
      for (let i = 0; i <= 8; i++) {
        const tx = w * 0.1 + (i / 8) * w * 0.8;
        c.beginPath(); c.moveTo(tx, y - 3); c.lineTo(tx, y + 3); c.stroke();
      }
      const p = (t * 0.5) % 1;
      const x = lerp(w * 0.15, w * 0.85, p);
      const hop = Math.sin(p * Math.PI) * h * 0.22;
      c.fillStyle = "#34d399";
      c.beginPath(); c.arc(x, y - hop, 6, 0, TAU); c.fill();
      c.strokeStyle = "#fff"; c.lineWidth = 1.5;
      c.beginPath(); c.arc(x, y - hop, 6, 0, TAU); c.stroke();
    },
  },
  {
    id: "mean", cat: "base", grade: "四年级", emoji: "📊", title: "平均数",
    desc: "把高的柱子削平、补到矮的柱子上，大家一样高——这个高度就是平均数，移多补少最直观。",
    tags: ["统计", "小学"],
    thumb: (c, w, h, t) => {
      const u = (Math.sin(t * 0.9) + 1) / 2;
      const data = [7, 3, 9, 5, 6];
      const mean = data.reduce((a, b) => a + b, 0) / data.length;
      const n = data.length;
      const bw = w * 0.13, gap = w * 0.035;
      const baseY = h * 0.9, maxH = h * 0.72;
      for (let i = 0; i < n; i++) {
        const disp = lerp(data[i], mean, u);
        const x = (w - n * bw - (n - 1) * gap) / 2 + i * (bw + gap);
        const bh = (disp / 10) * maxH;
        c.fillStyle = "rgba(34,211,238,0.75)";
        c.fillRect(x, baseY - bh, bw, bh);
        c.strokeStyle = "rgba(34,211,238,0.9)";
        c.strokeRect(x, baseY - bh, bw, bh);
      }
      const meanY = baseY - (mean / 10) * maxH;
      c.strokeStyle = "rgba(52,211,153,0.9)";
      c.setLineDash([4, 3]);
      c.beginPath(); c.moveTo(0, meanY); c.lineTo(w, meanY); c.stroke();
    },
  },
  {
    id: "line", cat: "base", grade: "四年级", emoji: "📏", title: "线段·射线·直线",
    desc: "线段有头有尾能量长度，射线只有一头、直线两头都没有——“无限延伸”到底是多长？",
    tags: ["图形", "四年级"],
    thumb: (c, w, h, t) => {
      const y = h * 0.5, focus = Math.floor(t * 0.5) % 3;
      c.lineWidth = 2.5;
      for (let i = 0; i < 3; i++) {
        c.strokeStyle = i === focus ? "rgba(34,211,238,0.95)" : "rgba(255,255,255,0.22)";
        const y0 = h * 0.2 + i * h * 0.3;
        c.beginPath();
        if (i === 0) { c.moveTo(w * 0.15, y0); c.lineTo(w * 0.85, y0); }
        else if (i === 1) { c.moveTo(w * 0.15, y0); c.lineTo(w * 1.1, y0); }
        else { c.moveTo(-w * 0.1, y0); c.lineTo(w * 1.1, y0); }
        c.stroke();
        if (i === 0) { c.fillStyle = "#f87171"; [w * 0.15, w * 0.85].forEach(x => { c.beginPath(); c.arc(x, y0, 4, 0, TAU); c.fill(); }); }
        else if (i === 1) { c.fillStyle = "#f87171"; c.beginPath(); c.arc(w * 0.15, y0, 4, 0, TAU); c.fill(); }
      }
    },
  },
  {
    id: "angle", cat: "base", grade: "四年级", emoji: "📐", title: "角的认识",
    desc: "角的大小只跟两条边张开的程度有关，跟边画多长没关系！锐角、直角、钝角、平角、周角一次分清。",
    tags: ["角", "四年级"],
    thumb: (c, w, h, t) => {
      const cx = w * 0.35, cy = h * 0.7;
      const th = (Math.sin(t * 0.7) + 1) * 0.55 * Math.PI;
      const L = Math.min(w, h) * 0.5;
      c.strokeStyle = "rgba(255,255,255,0.5)"; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + L, cy); c.stroke();
      c.strokeStyle = "#22d3ee";
      c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(th) * L, cy - Math.sin(th) * L); c.stroke();
      c.strokeStyle = "rgba(251,191,36,0.9)"; c.lineWidth = 2;
      c.beginPath(); c.arc(cx, cy, L * 0.25, -th, 0); c.stroke();
    },
  },
  {
    id: "quads", cat: "base", grade: "四年级", emoji: "🔷", title: "四边形家族",
    desc: "长方形、正方形、平行四边形、梯形……它们什么关系？斜着放的平行四边形还是平行四边形吗？",
    tags: ["四边形", "四年级"],
    thumb: (c, w, h, t) => {
      const cx = w / 2, cy = h / 2, s = Math.min(w, h) * 0.32;
      const skew = Math.sin(t * 0.8) * 0.35;
      const pts = [[cx - s, cy + s * 0.4], [cx + s, cy + s * 0.4], [cx + s * 0.6, cy - s * 0.4], [cx - s * 0.6, cy - s * 0.4]];
      c.fillStyle = "rgba(108,140,255,0.4)";
      c.beginPath();
      pts.forEach((p, i) => i === 0 ? c.moveTo(p[0], p[1]) : c.lineTo(p[0], p[1]));
      c.closePath(); c.fill();
      c.strokeStyle = "#6c8cff"; c.lineWidth = 2.5;
      c.stroke();
    },
  },
  {
    id: "symm", cat: "base", grade: "四年级", emoji: "🪞", title: "图形的运动",
    desc: "轴对称、平移、旋转——图形换个位置、翻个面，还是不是原来那个它？",
    tags: ["对称", "四年级"],
    thumb: (c, w, h, t) => {
      const cx = w / 2, cy = h / 2, r = Math.min(w, h) * 0.22;
      c.strokeStyle = "rgba(255,255,255,0.4)"; c.lineWidth = 2;
      c.setLineDash([4, 4]);
      c.beginPath(); c.moveTo(cx, cy - r * 1.6); c.lineTo(cx, cy + r * 1.6); c.stroke();
      c.setLineDash([]);
      const draw = (x) => {
        c.fillStyle = "#f472b6";
        c.beginPath(); c.arc(x, cy, r * 0.7, 0, TAU); c.fill();
        c.beginPath(); c.moveTo(x, cy - r * 0.4); c.lineTo(x, cy + r * 1.1); c.lineTo(x + r * 0.7, cy + r * 0.2); c.closePath(); c.fill();
      };
      draw(cx - r * 0.6);
      c.globalAlpha = 0.55; draw(cx + r * 0.6); c.globalAlpha = 1;
    },
  },
  {
    id: "tristick", cat: "base", grade: "五年级", emoji: "🥢", title: "三角形三边关系",
    desc: "任意的三根小棒都能围成三角形吗？任意两边之和大于第三边——差一点都不行。",
    tags: ["三角形", "五年级"],
    thumb: (c, w, h, t) => {
      const y = h * 0.75;
      c.lineWidth = 8; c.lineCap = "round";
      const drawStick = (x, len, color) => { c.strokeStyle = color; c.beginPath(); c.moveTo(x, y); c.lineTo(x + len, y); c.stroke(); };
      drawStick(w * 0.1, w * 0.22, "#22d3ee");
      drawStick(w * 0.1 + w * 0.22, w * 0.2, "#f472b6");
      drawStick(w * 0.58, w * 0.48, "#fbbf24");
      c.fillStyle = "rgba(255,255,255,0.6)";
      c.font = "11px sans-serif"; c.textAlign = "center";
      c.fillText("2+3 < 6 → 围不成", w * 0.52, h * 0.35);
    },
  },
  {
    id: "trisum", cat: "base", grade: "五年级", emoji: "🔺", title: "三角形内角和 180°",
    desc: "把三角形的三个角撕下来拼到一起，正好是一条直线——任何三角形都是 180°。",
    tags: ["三角形", "五年级"],
    thumb: (c, w, h, t) => {
      const u = (Math.sin(t * 0.7) + 1) / 2;
      const cx = w / 2, cy = h * 0.62, s = Math.min(w, h) * 0.3;
      const A = [cx, cy - s], B = [cx - s * 1.1, cy + s * 0.5], C = [cx + s * 1.1, cy + s * 0.5];
      c.fillStyle = "rgba(108,140,255,0.5)";
      c.beginPath(); [A, B, C].forEach((p, i) => i === 0 ? c.moveTo(p[0], p[1]) : c.lineTo(p[0], p[1])); c.closePath(); c.fill();
      const pts = [B, C, A];
      const colors = ["#22d3ee", "#f472b6", "#fbbf24"];
      const target = [w * 0.3, w * 0.5, w * 0.7].map(x => [x, h * 0.22]);
      pts.forEach((p, i) => {
        const q = [lerp(p[0], target[i][0], u), lerp(p[1], target[i][1], u)];
        c.fillStyle = colors[i];
        c.beginPath(); c.arc(q[0], q[1], 4, 0, TAU); c.fill();
      });
    },
  },
  {
    id: "paraarea", cat: "base", grade: "五年级", emoji: "✂️", title: "平行四边形面积",
    desc: "沿着高剪一刀，把三角形挪到另一边——平行四边形就变成了长方形，面积 = 底 × 高。",
    tags: ["面积", "五年级"],
    thumb: (c, w, h, t) => {
      const u = (Math.sin(t * 0.8) + 1) / 2;
      const y0 = h * 0.8, top = h * 0.3;
      const skew = w * 0.16 * (1 - u);
      c.fillStyle = "rgba(108,140,255,0.5)";
      c.beginPath();
      c.moveTo(w * 0.1, y0); c.lineTo(w * 0.9, y0);
      c.lineTo(w * 0.9 - skew, top); c.lineTo(w * 0.1 - skew, top);
      c.closePath(); c.fill();
      c.strokeStyle = "#6c8cff"; c.lineWidth = 2;
      c.stroke();
    },
  },
  {
    id: "measure", cat: "base", grade: "五年级", emoji: "📦", title: "周长·面积·体积",
    desc: "周长是一条线的长度，面积是一块面的大小，体积是一坨空间——三种单位别再用混啦！",
    tags: ["概念", "五年级"],
    thumb: (c, w, h, t) => {
      const s = Math.min(w, h) * 0.42, cx = w * 0.5, cy = h * 0.5;
      const mode = Math.floor(t * 0.5) % 3;
      if (mode === 0) { // 周长：描边
        c.strokeStyle = "#fbbf24"; c.lineWidth = 3;
        const ang = (t * 1.2) % TAU;
        const per = 4 * s;
        const d = (ang / TAU) * per;
        c.beginPath();
        c.rect(cx - s / 2, cy - s / 2, Math.min(d, s), s * 0);
        c.stroke();
      } else if (mode === 1) { // 面积：填充
        c.fillStyle = "rgba(34,211,238,0.7)";
        c.fillRect(cx - s / 2, cy - s / 2, s, s);
      } else { // 体积：立方体
        c.strokeStyle = "rgba(244,114,182,0.9)"; c.lineWidth = 2;
        const z = s * 0.4;
        c.strokeRect(cx - s / 2, cy - s / 2, s, s);
        c.beginPath();
        c.moveTo(cx - s / 2, cy - s / 2 - z); c.lineTo(cx + s / 2, cy - s / 2 - z); c.lineTo(cx + s / 2, cy - s / 2); c.stroke();
        c.beginPath(); c.moveTo(cx + s / 2, cy - s / 2); c.lineTo(cx + s / 2, cy - s / 2 - z); c.stroke();
      }
    },
  },
  {
    id: "cuboid", cat: "base", grade: "五年级", emoji: "🧊", title: "长方体与表面积",
    desc: "把长方体展开成一张平面图，6 个面清清楚楚。无盖鱼缸、通风管要少算几个面？展开一看全明白。",
    tags: ["立体图形", "五年级"],
    thumb: (c, w, h, t) => {
      const u = (Math.sin(t * 0.7) + 1) / 2;
      const cx = w / 2, cy = h / 2;
      const lw = w * 0.3, lh = h * 0.22, d = h * 0.12;
      const off = u * 40;
      // 前
      c.fillStyle = "rgba(108,140,255,0.6)";
      c.fillRect(cx - lw / 2, cy - lh / 2, lw, lh);
      // 上（展开后上移）
      c.fillStyle = "rgba(34,211,238,0.5)";
      c.beginPath();
      c.moveTo(cx - lw / 2, cy - lh / 2);
      c.lineTo(cx - lw / 2 + d, cy - lh / 2 - d);
      c.lineTo(cx + lw / 2 + d, cy - lh / 2 - d);
      c.lineTo(cx + lw / 2, cy - lh / 2);
      c.closePath(); c.fill();
      c.strokeStyle = "rgba(255,255,255,0.6)"; c.lineWidth = 1.5;
      c.stroke();
      c.strokeRect(cx - lw / 2, cy - lh / 2, lw, lh);
    },
  },
  {
    id: "cylcone", cat: "base", grade: "六年级", emoji: "🧻", title: "圆柱与圆锥",
    desc: "圆柱的侧面展开是一个长方形；等底等高的圆柱体积是圆锥的 3 倍——1/3 别再忘了！",
    tags: ["立体图形", "六年级"],
    thumb: (c, w, h, t) => {
      const u = (Math.sin(t * 0.7) + 1) / 2;
      const cx = w / 2, cy = h * 0.62, r = Math.min(w, h) * 0.24, hh = h * 0.36;
      // 圆柱（展开侧面）
      c.fillStyle = "rgba(108,140,255,0.55)";
      c.beginPath();
      c.moveTo(cx - r, cy - hh); c.lineTo(cx + r, cy - hh);
      c.lineTo(cx + r + u * r * 3.14, cy); c.lineTo(cx - r + u * r * 3.14, cy);
      c.closePath(); c.fill();
      c.strokeStyle = "rgba(255,255,255,0.6)"; c.lineWidth = 1.5;
      c.stroke();
      // 顶圆
      c.strokeStyle = "rgba(34,211,238,0.9)";
      c.beginPath(); c.ellipse(cx, cy - hh, r, r * 0.3, 0, 0, TAU); c.stroke();
    },
  },
  {
    id: "sine", cat: "math", emoji: "🌊", title: "单位圆与正弦波",
    desc: "一个点沿圆周匀速转动，它的高度随时间划出的曲线，就是正弦波。三角函数从此不再只是背公式。",
    tags: ["三角函数", "入门"],
    thumb: (c, w, h, t) => {
      c.strokeStyle = "#22d3ee"; c.lineWidth = 2;
      c.beginPath();
      for (let x = 0; x <= w; x++) {
        const y = h / 2 + Math.sin((x / w) * TAU * 2 - t * 2.4) * h * 0.32;
        x === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
      }
      c.stroke();
      const bx = ((t * 1.6) % 1) * w;
      const by = h / 2 + Math.sin((bx / w) * TAU * 2 - t * 2.4) * h * 0.32;
      c.fillStyle = "#fff";
      c.beginPath(); c.arc(bx, by, 4, 0, TAU); c.fill();
    },
  },
  {
    id: "pythagoras", cat: "math", emoji: "📐", title: "勾股定理的直观证明",
    desc: "直角三角形两条直角边上的正方形，面积加起来，恰好等于斜边上的正方形。图形会动，定理自然就懂了。",
    tags: ["几何", "入门"],
    thumb: (c, w, h, t) => {
      const s = Math.min(w, h) * 0.4;
      const cx = w / 2, cy = h / 2;
      const p = ((t * 0.5) % 1);
      const a = lerp(0.5, 0.9, Math.abs(Math.sin(t * 0.7)));
      const x1 = cx - s * a, y1 = cy + s * a * 0.6;
      const x2 = cx + s * (1 - a), y2 = cy + s * a * 0.6;
      const x3 = cx, y3 = cy - s * 0.55;
      c.fillStyle = "rgba(108,140,255,0.85)"; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath(); c.fill();
      c.fillStyle = "rgba(34,211,238,0.5)";
      c.fillRect(x1 - (x2 - x1) * 0.5, y1, x2 - x1, (x2 - x1) * 0.5);
      c.fillStyle = "rgba(244,114,182,0.5)";
      c.fillRect(x2, y2, (y1 - y3), (x2 - x1) * 0.3);
    },
  },
  {
    id: "pi", cat: "math", emoji: "🥧", title: "圆周率 π 从何而来",
    desc: "把圆不断用正多边形逼近，边数越多周长越接近圆。π 就是这样被古人一点点“量”出来的。",
    tags: ["常数", "入门"],
    thumb: (c, w, h, t) => {
      const cx = w / 2, cy = h / 2, r = Math.min(w, h) * 0.36;
      c.strokeStyle = "rgba(255,255,255,0.25)"; c.lineWidth = 1.5;
      c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.stroke();
      const n = 6 + Math.floor((Math.sin(t * 0.5) + 1) * 3);
      c.strokeStyle = "#fbbf24"; c.lineWidth = 2;
      c.beginPath();
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * TAU - Math.PI / 2;
        const px = cx + r * Math.cos(a), py = cy + r * Math.sin(a);
        i === 0 ? c.moveTo(px, py) : c.lineTo(px, py);
      }
      c.stroke();
      c.fillStyle = "#fff";
      c.beginPath(); c.arc(cx, cy, 3.5, 0, TAU); c.fill();
    },
  },
  {
    id: "integral", cat: "math", emoji: "∫", title: "积分：曲线下的面积",
    desc: "把曲线下的区域切成一条条细长的矩形，切得越细，总面积越接近真实值——这就是积分的灵魂。",
    tags: ["微积分", "进阶"],
    thumb: (c, w, h, t) => {
      const f = (x) => h * 0.72 - Math.sin(x / w * Math.PI * 2 + 0.6) * h * 0.26 - h * 0.08;
      const sweep = ((t * 0.8) % 1.3) - 0.15;
      c.strokeStyle = "rgba(34,211,238,0.5)"; c.lineWidth = 2.5;
      c.beginPath();
      for (let x = 0; x <= w; x++) { const y = f(x); x === 0 ? c.moveTo(x, y) : c.lineTo(x, y); }
      c.stroke();
      const n = 14;
      for (let i = 0; i < n; i++) {
        const x0 = (i / n) * w, x1 = ((i + 1) / n) * w;
        if (x0 > sweep * w) break;
        const hh = h - f(x0);
        c.fillStyle = `rgba(108,140,255,${0.28 + 0.5 * (1 - i / n)})`;
        c.fillRect(x0, f(x0), x1 - x0 + 0.5, hh);
      }
    },
  },
  {
    id: "fractal", cat: "math", emoji: "🌳", title: "分形：无限嵌套的树",
    desc: "一根树枝不断分裂成更小的自己，迭代次数越多细节越丰富。大自然里的树，居然藏着一套递归公式。",
    tags: ["分形", "递归", "进阶"],
    thumb: (c, w, h, t) => {
      const sway = Math.sin(t * 1.2) * 0.06;
      function branch(x, y, ang, len, depth) {
        if (depth <= 0) return;
        const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
        c.strokeStyle = `rgba(${140 + depth * 14}, ${200 - depth * 8}, 120, ${0.9})`;
        c.lineWidth = depth * 0.7;
        c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke();
        branch(x2, y2, ang - 0.5 + sway, len * 0.72, depth - 1);
        branch(x2, y2, ang + 0.5 + sway, len * 0.72, depth - 1);
      }
      branch(w / 2, h + 4, -Math.PI / 2, h * 0.3, 7);
    },
  },
  {
    id: "projectile", cat: "phy", emoji: "🎯", title: "抛体运动",
    desc: "水平匀速、竖直匀加速——看似复杂的斜抛轨迹，不过是两个独立运动叠加的结果。",
    tags: ["运动学", "入门"],
    thumb: (c, w, h, t) => {
      const g = 0.22, vx = w * 0.13, vy = -h * 0.42;
      let prev = null;
      const T = ((t * 1.2) % 1);
      for (let i = 0; i <= 24; i++) {
        const tt = (i / 24);
        if (tt > T) break;
        const x = tt * vx * 1.4;
        const y = h - (tt * vy + 0.5 * g * tt * tt * h);
        if (y > h) break;
        if (prev) { c.strokeStyle = "rgba(251,191,36,0.7)"; c.lineWidth = 2; c.beginPath(); c.moveTo(prev[0], prev[1]); c.lineTo(x, y); c.stroke(); }
        prev = [x, y];
      }
      c.fillStyle = "#fbbf24";
      c.beginPath(); c.arc(prev ? prev[0] : 0, prev ? prev[1] : h, 4, 0, TAU); c.fill();
      c.strokeStyle = "rgba(255,255,255,0.3)"; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(0, h - 2); c.lineTo(w, h - 2); c.stroke();
    },
  },
  {
    id: "pendulum", cat: "phy", emoji: "🕰️", title: "单摆与能量守恒",
    desc: "摆锤在最高点把动能换成势能，在最低点又把势能换回动能——能量从未消失，只是不断搬家。",
    tags: ["能量", "简谐运动"],
    thumb: (c, w, h, t) => {
      const cx = w / 2, cy = h * 0.2, L = h * 0.55;
      const ang = Math.sin(t * 2.2) * 0.85;
      const bx = cx + Math.sin(ang) * L, by = cy + Math.cos(ang) * L;
      c.strokeStyle = "rgba(255,255,255,0.6)"; c.lineWidth = 2;
      c.beginPath(); c.moveTo(cx, cy); c.lineTo(bx, by); c.stroke();
      c.fillStyle = "#34d399";
      c.beginPath(); c.arc(bx, by, 8, 0, TAU); c.fill();
      c.fillStyle = "rgba(255,255,255,0.5)";
      c.beginPath(); c.arc(cx, cy, 4, 0, TAU); c.fill();
    },
  },
  {
    id: "orbit", cat: "phy", emoji: "🪐", title: "万有引力与行星轨道",
    desc: "一颗行星被太阳的引力拉着，又靠惯性向前飞——两种“想逃”与“想留”的力量平衡，就有了椭圆轨道。",
    tags: ["万有引力", "进阶"],
    thumb: (c, w, h, t) => {
      const cx = w / 2, cy = h / 2, a = Math.min(w, h) * 0.36, b = a * 0.62;
      c.strokeStyle = "rgba(255,255,255,0.22)"; c.lineWidth = 1.5;
      c.beginPath(); c.ellipse(cx, cy, a, b, 0, 0, TAU); c.stroke();
      const ang = t * 2;
      const px = cx + Math.cos(ang) * a, py = cy + Math.sin(ang) * b;
      c.fillStyle = "#fbbf24";
      c.beginPath(); c.arc(cx, cy, 5, 0, TAU); c.fill();
      c.fillStyle = "#6c8cff";
      c.beginPath(); c.arc(px, py, 4, 0, TAU); c.fill();
    },
  },
  {
    id: "waves", cat: "phy", emoji: "🌊", title: "波的叠加与干涉",
    desc: "两列波相遇时，位移直接相加：同相变强、反相抵消。干涉条纹背后，就是这条简单的加法。",
    tags: ["波动", "进阶"],
    thumb: (c, w, h, t) => {
      const mid = h / 2;
      const drawWave = (k, color, wd) => {
        c.strokeStyle = color; c.lineWidth = wd;
        c.beginPath();
        for (let x = 0; x <= w; x++) {
          const y = mid + Math.sin((x / w) * TAU * 2 - t * 3) * h * 0.24 * k;
          x === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
        }
        c.stroke();
      };
      drawWave(1, "rgba(34,211,238,0.75)", 1.6);
      drawWave(0.7, "rgba(244,114,182,0.75)", 1.6);
      c.strokeStyle = "rgba(255,255,255,0.95)"; c.lineWidth = 2.2;
      c.beginPath();
      for (let x = 0; x <= w; x++) {
        const y = mid + (Math.sin((x / w) * TAU * 2 - t * 3) + Math.sin((x / w) * TAU * 1.6 + t * 2.2)) * h * 0.16;
        x === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
      }
      c.stroke();
    },
  },
];

/* ---------------- 卡片渲染 ---------------- */
const grid = document.getElementById("courseGrid");
const GRADE_ORDER = ["一年级", "二年级", "三年级", "四年级", "五年级", "六年级", "初中"];

function cardHTML(c) {
  const catMap = { math: ["math", "数学"], phy: ["phy", "物理"], base: ["base", "基础数学"] };
  const [catCls, catName] = catMap[c.cat] || ["", c.cat];
  const gradeTag = c.grade ? `<span class="tag base">${c.grade}</span>` : "";
  return `
    <a class="card" href="lessons/${c.id}.html" data-cat="${c.cat}" data-title="${c.title}" data-tags="${c.tags.join(" ")}">
      <div class="card-thumb">
        <canvas></canvas>
        <span class="thumb-emoji">${c.emoji}</span>
      </div>
      <div class="card-body">
        <h3>${c.title}</h3>
        <p class="desc">${c.desc}</p>
        <div class="card-tags">
          ${c.tags.map(t => `<span class="tag ${t === "入门" ? "adv" : t === "进阶" ? "adv" : ""}">${t}</span>`).join("")}
          ${gradeTag}
          <span class="tag ${catCls}">${catName}</span>
        </div>
        <span class="card-cta">开始探索 →</span>
      </div>
    </a>`;
}

function render(filter = "all", kw = "", grade = "all") {
  kw = kw.trim().toLowerCase();
  const list = COURSES.filter(c =>
    (filter === "all" || c.cat === filter) &&
    (grade === "all" || c.grade === grade) &&
    (!kw || (c.title + c.desc + c.tags.join(" ")).toLowerCase().includes(kw))
  );
  let html, ordered = list;
  if (filter === "base" && grade === "all" && !kw) {
    // 「基础数学」默认按年级分组展示
    const sections = [];
    ordered = [];
    for (const g of GRADE_ORDER) {
      const items = list.filter(c => c.grade === g);
      if (items.length) {
        ordered.push(...items);
        sections.push(
          `<div class="grade-section"><h2 class="grade-title">${g}<small>${items.length} 节</small></h2>` +
          `<div class="course-grid">${items.map(cardHTML).join("")}</div></div>`
        );
      }
    }
    html = sections.length ? sections.join("") : `<div class="empty-tip">该年级的课程还在制作中，敬请期待…</div>`;
  } else {
    html = ordered.length
      ? `<div class="course-grid">${ordered.map(cardHTML).join("")}</div>`
      : `<div class="empty-tip">没有找到相关课程，换个关键词试试 🤔</div>`;
  }
  grid.innerHTML = html;
  thumbManager.restart(ordered);
}

/* ---------------- 卡片微缩动画（单循环，可重建） ---------------- */
const thumbManager = (() => {
  let entries = [], io = null, raf = 0, last = 0, onResize = null,
      visible = new Set(), loopRunning = false;

  function tick(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    for (const e of entries) {
      if (!e.draw || !visible.has(e)) continue;
      e.t += dt;
      e.ctx.clearRect(0, 0, e.w, e.h);
      e.draw(e.ctx, e.w, e.h, e.t);
    }
    raf = requestAnimationFrame(tick);
  }
  function ensureLoop() {
    if (loopRunning) return;
    loopRunning = true;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }
  document.addEventListener("visibilitychange", () => {
    cancelAnimationFrame(raf);
    loopRunning = false;
    if (!document.hidden && entries.length) ensureLoop();
  });

  function stop() {
    if (io) { io.disconnect(); io = null; }
    if (onResize) { window.removeEventListener("resize", onResize); onResize = null; }
    cancelAnimationFrame(raf);
    loopRunning = false;
    visible.clear();
    entries = [];
  }

  function restart(list) {
    stop();
    grid.querySelectorAll(".card").forEach((card, i) => {
      const canvas = card.querySelector("canvas");
      entries.push({ canvas, card, draw: list[i] ? list[i].thumb : null, t: Math.random() * 10 });
    });
    if (!entries.length) return;

    io = new IntersectionObserver((list2) => {
      list2.forEach(en => {
        const e = entries.find(x => x.canvas === en.target);
        if (!e) return;
        if (en.isIntersecting) visible.add(e); else visible.delete(e);
      });
    }, { rootMargin: "80px" });
    entries.forEach(e => io.observe(e.canvas));

    const fit = (e) => {
      const cssW = e.canvas.clientWidth || e.canvas.parentElement.clientWidth;
      const cssH = e.canvas.clientHeight || e.canvas.parentElement.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      e.canvas.width = Math.round(cssW * dpr);
      e.canvas.height = Math.round(cssH * dpr);
      e.ctx = e.canvas.getContext("2d");
      e.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      e.w = cssW; e.h = cssH;
    };
    entries.forEach(fit);
    onResize = () => entries.forEach(fit);
    window.addEventListener("resize", onResize);
    ensureLoop();
  }
  return { restart };
})();

/* ---------------- 筛选 + 搜索 ---------------- */
const filterGroup = document.getElementById("filterGroup");
const searchInput = document.getElementById("searchInput");
const gradeFilterEl = document.getElementById("gradeFilter");
let curFilter = "all";
let curGrade = "all";

// 年级筛选按钮（仅「基础数学」显示）
const gradeBtns = [];
["全部年级", ...GRADE_ORDER].forEach((label, i) => {
  const b = document.createElement("button");
  b.className = "filter-btn" + (i === 0 ? " active" : "");
  b.textContent = label;
  b.dataset.grade = i === 0 ? "all" : label;
  b.addEventListener("click", () => {
    curGrade = b.dataset.grade;
    gradeBtns.forEach(x => x.classList.toggle("active", x === b));
    render(curFilter, searchInput.value, curGrade);
  });
  gradeFilterEl.appendChild(b);
  gradeBtns.push(b);
});

filterGroup.addEventListener("click", (e) => {
  const btn = e.target.closest(".filter-btn");
  if (!btn) return;
  curFilter = btn.dataset.filter;
  filterGroup.querySelectorAll(".filter-btn").forEach(b => b.classList.toggle("active", b === btn));
  const isBase = curFilter === "base";
  gradeFilterEl.style.display = isBase ? "flex" : "none";
  if (!isBase && curGrade !== "all") {
    curGrade = "all";
    gradeBtns.forEach(b => b.classList.toggle("active", b.dataset.grade === "all"));
  }
  render(curFilter, searchInput.value, curGrade);
});

searchInput.addEventListener("input", () => render(curFilter, searchInput.value, curGrade));

/* ---------------- Hero 粒子背景 ---------------- */
(function heroParticles() {
  const canvas = document.getElementById("heroCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let w, h, dpr, parts = [], raf = 0, running = false;

  function fit() {
    const rect = canvas.parentElement.getBoundingClientRect();
    w = rect.width; h = rect.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(70, Math.floor(w * h / 14000));
    parts = Array.from({ length: count }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.8 + 0.6,
      hue: Math.random() > 0.5 ? 222 : 190,
    }));
  }
  fit();
  window.addEventListener("resize", fit);

  const io = new IntersectionObserver(([en]) => {
    if (en.isIntersecting) start(); else stop();
  }, { rootMargin: "100px" });
  io.observe(canvas);

  function stop() { running = false; cancelAnimationFrame(raf); }
  function start() {
    if (running) return;
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }
  let last = 0;
  function tick(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    ctx.clearRect(0, 0, w, h);
    for (const p of parts) {
      p.x += p.vx * dt * 60; p.y += p.vy * dt * 60;
      if (p.x < -10) p.x = w + 10; if (p.x > w + 10) p.x = -10;
      if (p.y < -10) p.y = h + 10; if (p.y > h + 10) p.y = -10;
      ctx.fillStyle = `hsla(${p.hue}, 90%, 75%, 0.55)`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill();
    }
    for (let i = 0; i < parts.length; i++) {
      for (let j = i + 1; j < parts.length; j++) {
        const dx = parts[i].x - parts[j].x, dy = parts[i].y - parts[j].y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 110 * 110) {
          const a = (1 - Math.sqrt(d2) / 110) * 0.16;
          ctx.strokeStyle = `rgba(140, 165, 255, ${a})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(parts[i].x, parts[i].y);
          ctx.lineTo(parts[j].x, parts[j].y);
          ctx.stroke();
        }
      }
    }
    raf = requestAnimationFrame(tick);
  }
  start();
})();

/* ---------------- 初始化 ---------------- */
document.getElementById("statCount").textContent = COURSES.length;
render();
