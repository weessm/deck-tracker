"use strict";

function loadImg(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("image"));
    img.src = src;
  });
}

function roundPath(ctx, x, y, w, h, r) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function fillRound(ctx, x, y, w, h, r) {
  roundPath(ctx, x, y, w, h, r);
  ctx.fill();
}

function wrapLines(ctx, text, maxWidth) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let line = "";
  const pushWord = (word) => {
    if (ctx.measureText(word).width <= maxWidth) {
      const next = line ? line + " " + word : word;
      if (ctx.measureText(next).width <= maxWidth) line = next;
      else {
        if (line) lines.push(line);
        line = word;
      }
      return;
    }
    if (line) {
      lines.push(line);
      line = "";
    }
    let buf = "";
    for (const ch of word) {
      if (ctx.measureText(buf + ch).width > maxWidth && buf) {
        lines.push(buf);
        buf = ch;
      } else buf += ch;
    }
    line = buf;
  };
  words.forEach(pushWord);
  if (line) lines.push(line);
  return lines.length ? lines : [""];
}

function drawLines(ctx, lines, x, y, lineHeight) {
  lines.forEach((line, i) => ctx.fillText(line, x, y + i * lineHeight));
  return lines.length * lineHeight;
}

function exportFont(weight, size) {
  return `${weight} ${size}px Inter, "Segoe UI", sans-serif`;
}

function drawSegments(ctx, segs, x, y, size, align) {
  const widths = segs.map((s) => {
    ctx.font = exportFont(s[2] || 500, size);
    return ctx.measureText(s[0]).width;
  });
  const total = widths.reduce((a, b) => a + b, 0),
    prev = ctx.textAlign;
  let cx = align === "center" ? x - total / 2 : x;
  ctx.textAlign = "left";
  segs.forEach((s, i) => {
    if (s[0]) {
      ctx.font = exportFont(s[2] || 500, size);
      ctx.fillStyle = s[1];
      ctx.fillText(s[0], cx, y);
    }
    cx += widths[i];
  });
  ctx.textAlign = prev;
}

function exportTheme() {
  const css = getComputedStyle(document.documentElement),
    v = (n) => css.getPropertyValue(n).trim();
  return {
    bg: v("--bg"),
    surface: v("--surface"),
    surface2: v("--surface-2"),
    accent2: v("--accent-2"),
    text: v("--text"),
    muted: v("--muted"),
    border: v("--border"),
    accent: v("--accent"),
    win: v("--win"),
    draw: v("--draw"),
    loss: v("--loss"),
  };
}

function hexA(hex, a) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex).trim());
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

function ellipsize(ctx, text, maxW) {
  text = String(text);
  if (ctx.measureText(text).width <= maxW) return text;
  let s = text;
  while (s.length > 1 && ctx.measureText(s + "…").width > maxW) s = s.slice(0, -1);
  return s.trimEnd() + "…";
}

function textAt(ctx, str, x, y, size, weight, color, align) {
  ctx.font = exportFont(weight, size);
  ctx.fillStyle = color;
  ctx.textAlign = align || "left";
  ctx.textBaseline = "top";
  ctx.fillText(str, x, y);
  ctx.textAlign = "left";
}

function segWidth(ctx, segs, size) {
  return segs.reduce((n, s) => {
    ctx.font = exportFont(s[2] || 500, size);
    return n + ctx.measureText(s[0]).width;
  }, 0);
}

function shareLists(battles, rows) {
  const m = matchupData(battles),
    all = m.best,
    used = new Set(),
    k = (x) => normKey(x.name),
    lists = [];
  if (rows >= 900)
    return {
      lists: all.length
        ? [
            {
              key: "all",
              items: all
                .slice()
                .sort((a, b) => b.win / b.total - a.win / a.total || b.total - a.total),
              more: 0,
            },
          ]
        : [],
      m,
    };
  const make = (key, pool) => {
    const free = pool.filter((x) => !used.has(k(x))),
      shown = free.slice(0, rows);
    shown.forEach((x) => used.add(k(x)));
    lists.push({ key, items: shown, more: free.length - shown.length });
  };
  make(
    "best",
    all
      .filter((x) => x.total >= 2)
      .slice()
      .sort((a, b) => b.win / b.total - a.win / a.total || b.total - a.total),
  );
  make(
    "worst",
    all
      .filter((x) => x.total >= 2)
      .slice()
      .sort(
        (a, b) => (b.loss + 1) / (b.total + 2) - (a.loss + 1) / (a.total + 2) || b.total - a.total,
      ),
  );
  make("reliable", m.reliable);
  const order = ["best", "reliable", "worst"];
  return {
    lists: lists
      .filter((l) => l.items.length)
      .sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key)),
    m,
  };
}

function drawBalance(ctx, x, y, w, h, battles, theme) {
  const bal = [0];
  battles.forEach((b) =>
    bal.push(bal[bal.length - 1] + (b.result === "win" ? 1 : b.result === "loss" ? -1 : 0)),
  );
  const N = bal.length - 1,
    mx = Math.max(...bal),
    mn = Math.min(...bal);
  let top = mx,
    low = mn;
  if (top - low < 2) top = low + 2;
  const padT = 26,
    padB = 22,
    padX = 8,
    cw = w - padX * 2,
    chh = h - padT - padB,
    X = (i) => x + padX + (N ? (i / N) * cw : cw / 2),
    Y = (v) => y + padT + ((top - v) / (top - low)) * chh;
  ctx.save();
  ctx.strokeStyle = hexA(theme.muted, 0.55);
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(x + padX, Y(0));
  ctx.lineTo(x + w - padX, Y(0));
  ctx.stroke();
  ctx.restore();
  ctx.lineWidth = 4;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  for (let i = 1; i <= N; i++) {
    const d = bal[i] - bal[i - 1];
    ctx.strokeStyle = d > 0 ? theme.win : d < 0 ? theme.loss : theme.draw;
    ctx.beginPath();
    ctx.moveTo(X(i - 1), Y(bal[i - 1]));
    ctx.lineTo(X(i), Y(bal[i]));
    ctx.stroke();
  }
  if (N <= 40)
    for (let i = 1; i <= N; i++) {
      const d = bal[i] - bal[i - 1];
      ctx.fillStyle = d > 0 ? theme.win : d < 0 ? theme.loss : theme.draw;
      ctx.beginPath();
      ctx.arc(X(i), Y(bal[i]), 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  const signed = (n) => (n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : "0"),
    mark = (i, v, above, color) => {
      ctx.fillStyle = theme.surface;
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(X(i), Y(v), 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.font = exportFont(800, 13);
      const lw = ctx.measureText(signed(v)).width;
      if (above) {
        const lx = Math.min(Math.max(X(i), x + padX + lw / 2), x + w - padX - lw / 2);
        textAt(ctx, signed(v), lx, Y(v) - 24, 13, 800, color, "center");
      } else {
        const lx = Math.min(Math.max(X(i), x + padX + lw / 2), x + w - padX - lw / 2);
        textAt(ctx, signed(v), lx, Y(v) + 9, 13, 800, color, "center");
      }
    };
  if (mx > 0) mark(bal.indexOf(mx), mx, true, theme.win);
  if (mn < 0) mark(bal.indexOf(mn), mn, false, theme.loss);
}

function drawDonut(ctx, cx, cy, r, s, theme) {
  const parts = [
    [s.win, theme.win],
    [s.draw, theme.draw],
    [s.loss, theme.loss],
  ];
  let a = -Math.PI / 2;
  ctx.lineWidth = r * 0.36;
  ctx.lineCap = "butt";
  parts.forEach(([n, color]) => {
    if (!n) return;
    const ang = (n / s.total) * Math.PI * 2;
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.82, a, a + ang);
    ctx.stroke();
    a += ang;
  });
}
