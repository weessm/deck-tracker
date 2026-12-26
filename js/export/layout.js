"use strict";

/* ---------- exportação em PNG (formatos para redes sociais) ---------- */
const SHARE_FORMATS = {
  portrait: { w: 1080, h: 1350, rows: 5, chart: 250 },
  square: { w: 1080, h: 1080, rows: 4, chart: 200 },
  story: { w: 1080, h: 1920, rows: 5, chart: 330 },
  full: { w: 1080, h: 0, rows: 999, chart: 280 },
};

function layoutShare(ctx, deck, imgs, theme, F, cfg, draw, H) {
  const W = F.w,
    pad = cfg.pad,
    inner = W - pad * 2,
    gap = cfg.gap,
    s = stats(deck.battles),
    level = s.total ? ratingLevel(s.winRate) : 0;
  const lvlColor = level >= 4 ? theme.win : level === 3 ? theme.draw : theme.loss,
    L = shareLists(deck.battles, cfg.rows),
    m = L.m;
  const rateColor = (r) => (r >= 55 ? theme.win : r >= 45 ? theme.draw : theme.loss),
    rate = (x) => (x.total ? (x.win / x.total) * 100 : 0);
  const recSegs = (g) => [
    [`${g.win}${t("winInitial")}`, theme.win, 700],
    [" / ", theme.muted],
    [`${g.draw}${t("drawInitial")}`, theme.draw, 700],
    [" / ", theme.muted],
    [`${g.loss}${t("lossInitial")}`, theme.loss, 700],
  ];
  const card = (x, yy, w, h, r, fill) => {
    ctx.fillStyle = fill || theme.surface;
    fillRound(ctx, x, yy, w, h, r || 16);
  };
  ctx.textBaseline = "top";
  ctx.textAlign = "left";
  let y = cfg.top,
    blocks = 0;
  const next = (h) => {
    y += h + gap;
    blocks++;
  };
  // cabeçalho
  {
    const hh = cfg.headerH,
      logoH = 58,
      logoW = (logoH * 540) / 140;
    if (draw) {
      if (imgs.logo) ctx.drawImage(imgs.logo, pad - 12, y + (hh - logoH) / 2, logoW, logoH);
      else textAt(ctx, "DECKTRACKER", pad, y + hh / 2 - 12, 24, 800, theme.accent);
      ctx.font = exportFont(700, 17);
      const pw = ctx.measureText(SITE_HOST).width + 36,
        ph = 40,
        px = W - pad - pw,
        py = y + (hh - ph) / 2;
      ctx.strokeStyle = hexA(theme.accent, 0.75);
      ctx.lineWidth = 2;
      roundPath(ctx, px, py, pw, ph, 20);
      ctx.stroke();
      textAt(ctx, SITE_HOST, px + 18, py + 11, 17, 700, theme.accent);
    }
    next(hh);
  }
  // título
  {
    const hasImg = !!imgs.deck,
      imgSize = cfg.compact ? 92 : 108,
      rw = 250,
      fam = familyDecks(deck).length > 1,
      nameSize = cfg.compact ? 38 : 42,
      lineH = Math.round(nameSize * 1.19),
      vtxt = "v" + deck.version;
    ctx.font = exportFont(800, 16);
    const pillW = fam ? ctx.measureText(vtxt).width + 24 : 0;
    const tx = pad + 28 + (hasImg ? imgSize + 24 : 0),
      nameW = W - pad - 28 - rw - 16 - tx - (fam ? pillW + 14 : 0);
    ctx.font = exportFont(800, nameSize);
    let lines = wrapLines(ctx, deck.name, nameW);
    if (lines.length > 2) lines = [lines[0], ellipsize(ctx, lines.slice(1).join(" "), nameW)];
    const nameH = lines.length * lineH,
      textH = nameH + 8 + 22 + 4 + 18,
      rightH = cfg.compact ? 104 : 124,
      hp = cfg.compact ? 18 : 24,
      h = Math.max(textH, rightH, hasImg ? imgSize : 0) + hp * 2;
    if (draw) {
      card(pad, y, inner, h, 20);
      const cy = y + (h - textH) / 2;
      if (hasImg) {
        const ix = pad + 28,
          iy = y + (h - imgSize) / 2,
          im = imgs.deck,
          sc = Math.max(imgSize / im.width, imgSize / im.height);
        ctx.save();
        roundPath(ctx, ix, iy, imgSize, imgSize, 18);
        ctx.clip();
        ctx.drawImage(
          im,
          ix + (imgSize - im.width * sc) / 2,
          iy + (imgSize - im.height * sc) / 2,
          im.width * sc,
          im.height * sc,
        );
        ctx.restore();
      }
      lines.forEach((ln, i) => textAt(ctx, ln, tx, cy + i * lineH, nameSize, 800, theme.text));
      if (fam) {
        ctx.font = exportFont(800, nameSize);
        const lw = ctx.measureText(lines[lines.length - 1]).width,
          py = cy + (lines.length - 1) * lineH + (lineH - 30) / 2 + 2;
        ctx.fillStyle = hexA(theme.accent2, 0.22);
        fillRound(ctx, tx + lw + 14, py, pillW, 30, 15);
        textAt(ctx, vtxt, tx + lw + 14 + 12, py + 6, 16, 800, theme.accent2);
      }
      drawSegments(
        ctx,
        [[`${matchesLabel(s.total)} · `, theme.muted, 500], ...recSegs(s)],
        tx,
        cy + nameH + 8,
        17,
        "left",
      );
      textAt(ctx, dateText(deck.finishedAt), tx, cy + nameH + 8 + 22 + 4, 13, 500, theme.muted);
      const rx = W - pad - 28,
        ry = y + (h - rightH) / 2,
        rs = cfg.compact ? 54 : 64;
      textAt(ctx, s.winRate.toFixed(1) + "%", rx, ry, rs, 800, lvlColor, "right");
      textAt(ctx, t("winRate"), rx, ry + rs + 8, 14, 600, theme.muted, "right");
      if (level) {
        const chip = t("lvl" + level).toUpperCase();
        ctx.font = exportFont(800, 13);
        const cw = ctx.measureText(chip).width + 26,
          cy2 = ry + rs + 32;
        ctx.strokeStyle = lvlColor;
        ctx.lineWidth = 2;
        roundPath(ctx, rx - cw, cy2, cw, 28, 14);
        ctx.stroke();
        textAt(ctx, chip, rx - cw / 2, cy2 + 7, 13, 800, lvlColor, "center");
      }
    }
    next(h);
  }
  // destaques
  const reliable = m.reliable,
    hiBest = reliable[0] || null,
    hiWorst = m.worst.find((x) => !hiBest || normKey(x.name) !== normKey(hiBest.name)) || null;
  if (cfg.hi && s.total && (hiBest || hiWorst)) {
    const hh = 64,
      chips = [
        hiBest && { label: t("shareBest"), x: hiBest, c: theme.win },
        hiWorst && { label: t("shareWorst"), x: hiWorst, c: theme.loss },
      ].filter(Boolean),
      cw = (inner - gap * (chips.length - 1)) / chips.length;
    if (draw)
      chips.forEach((c, i) => {
        const cx = pad + i * (cw + gap);
        ctx.fillStyle = hexA(c.c, 0.12);
        fillRound(ctx, cx, y, cw, hh, 14);
        ctx.strokeStyle = hexA(c.c, 0.55);
        ctx.lineWidth = 1.5;
        roundPath(ctx, cx, y, cw, hh, 14);
        ctx.stroke();
        textAt(ctx, c.label.toUpperCase(), cx + 18, y + 10, 11, 800, c.c);
        textAt(ctx, matchesLabel(c.x.total), cx + cw - 18, y + 10, 11, 600, theme.muted, "right");
        const pct = rate(c.x).toFixed(0) + "%";
        ctx.font = exportFont(800, 22);
        const pw = ctx.measureText(pct).width;
        ctx.font = exportFont(700, 18);
        textAt(
          ctx,
          ellipsize(ctx, c.x.name, cw - 36 - pw - 12),
          cx + 18,
          y + 31,
          18,
          700,
          theme.text,
        );
        textAt(ctx, pct, cx + cw - 18, y + 28, 22, 800, c.c, "right");
      });
    next(hh);
  }
  // indicadores
  {
    const cols = cfg.kpiCols,
      rows = Math.ceil(6 / cols),
      tg = 12,
      tw = (inner - tg * (cols - 1)) / cols,
      th = cfg.kpiH,
      total = rows * th + (rows - 1) * tg;
    const items = [
      [t("total"), String(s.total), theme.text],
      [t("winRate"), s.winRate.toFixed(1) + "%", theme.win],
      [t("drawRate"), s.drawRate.toFixed(1) + "%", theme.draw],
      [t("lossRate"), s.lossRate.toFixed(1) + "%", theme.loss],
      [t("streak"), String(s.maxStreak), theme.accent],
      [t("streakLoss"), String(s.maxLossStreak), theme.loss],
    ];
    if (draw)
      items.forEach(([label, val, color], i) => {
        const cx = pad + (i % cols) * (tw + tg),
          cy = y + Math.floor(i / cols) * (th + tg);
        card(cx, cy, tw, th, 14);
        ctx.font = exportFont(600, 12.5);
        wrapLines(ctx, label, tw - 26)
          .slice(0, 2)
          .forEach((ln, k) => textAt(ctx, ln, cx + 14, cy + 12 + k * 16, 12.5, 600, theme.muted));
        textAt(ctx, val, cx + 14, cy + th - 12 - 30, 30, 800, color);
      });
    next(total);
  }
  // gráficos
  if (s.total >= 1) {
    const ch = cfg.chart,
      balText = (() => {
        let b = 0;
        deck.battles.forEach((x) => {
          b += x.result === "win" ? 1 : x.result === "loss" ? -1 : 0;
        });
        return b;
      })(),
      signed = (n) => (n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : "0");
    const balanceCard = (x, yy, w, h) => {
      card(x, yy, w, h);
      textAt(ctx, t("shareBalance"), x + 20, yy + 16, 15, 700, theme.text);
      ctx.font = exportFont(700, 15);
      textAt(
        ctx,
        "· " + matchesLabel(deck.battles.length),
        x + 20 + ctx.measureText(t("shareBalance")).width + 8,
        yy + 17,
        13,
        500,
        theme.muted,
      );
      textAt(
        ctx,
        `${t("shareFinal")}: ${signed(balText)}`,
        x + w - 20,
        yy + 17,
        13,
        700,
        balText > 0 ? theme.win : balText < 0 ? theme.loss : theme.muted,
        "right",
      );
      drawBalance(ctx, x + 14, yy + 34, w - 28, h - 44, deck.battles, theme);
    };
    const distCard = (x, yy, w, h) => {
      card(x, yy, w, h);
      textAt(ctx, t("shareDist"), x + 20, yy + 16, 15, 700, theme.text);
      const r = Math.min(66, (h - 64) / 2),
        cx = x + 24 + r,
        cy = yy + 46 + (h - 46 - 14) / 2;
      drawDonut(ctx, cx, cy, r, s, theme);
      textAt(ctx, String(s.total), cx, cy - 17, 26, 800, theme.text, "center");
      textAt(
        ctx,
        matchesLabel(s.total).replace(/^\d+\s*/, ""),
        cx,
        cy + 11,
        11,
        600,
        theme.muted,
        "center",
      );
      const lx = cx + r + 30,
        rows = [
          [t("victory"), s.win, theme.win, s.winRate],
          [t("draw"), s.draw, theme.draw, s.drawRate],
          [t("defeat"), s.loss, theme.loss, s.lossRate],
        ],
        ry0 = cy - 48;
      rows.forEach(([label, n, color, pct], i) => {
        const ry = ry0 + i * 34;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(lx + 6, ry + 10, 6, 0, Math.PI * 2);
        ctx.fill();
        textAt(ctx, label, lx + 22, ry + 2, 14, 600, theme.text);
        textAt(ctx, `${n} (${pct.toFixed(0)}%)`, x + w - 20, ry + 2, 14, 700, theme.text, "right");
      });
    };
    if (cfg.chartStack) {
      if (draw) balanceCard(pad, y, inner, ch);
      next(ch);
      if (draw) distCard(pad, y, inner, 190);
      next(190);
    } else {
      const lw = Math.round(inner * 0.6),
        rw2 = inner - lw - gap;
      if (draw) {
        balanceCard(pad, y, lw, ch);
        distCard(pad + lw + gap, y, rw2, ch);
      }
      next(ch);
    }
  }
  // quem começou / mão inicial
  if (cfg.ins) {
    const turn = turnStats(deck.battles),
      hand = handStats(deck.battles),
      groups = [];
    if (turn.first.total || turn.second.total)
      groups.push({
        title: t("turnTitle"),
        boxes: [
          [t("turnBoxFirst"), turn.first],
          [t("turnBoxSecond"), turn.second],
        ],
      });
    if (hand.ok.total || hand.bad.total)
      groups.push({
        title: t("handTitle"),
        boxes: [
          [t("handBoxOk"), hand.ok],
          [t("handBoxBad"), hand.bad],
        ],
      });
    if (groups.length) {
      const n = groups.length,
        cw = (inner - gap * (n - 1)) / n,
        ih = 122;
      if (draw)
        groups.forEach((g, i) => {
          const cx = pad + i * (cw + gap);
          card(cx, y, cw, ih);
          textAt(ctx, g.title, cx + 20, y + 14, 15, 700, theme.text);
          const tw = (cw - 40) / 2;
          g.boxes.forEach(([label, gg], k) => {
            const bx = cx + 20 + k * tw;
            ctx.font = exportFont(600, 12);
            textAt(ctx, ellipsize(ctx, label, tw - 12), bx, y + 44, 12, 600, theme.muted);
            if (gg.total) {
              textAt(ctx, gg.winRate.toFixed(1) + "%", bx, y + 60, 28, 800, rateColor(gg.winRate));
              drawSegments(
                ctx,
                [[`${matchesLabel(gg.total)} · `, theme.muted, 500], ...recSegs(gg)],
                bx,
                y + 96,
                12,
                "left",
              );
            } else {
              textAt(ctx, "—", bx, y + 60, 28, 800, theme.muted);
              textAt(ctx, t("turnNoGames"), bx, y + 96, 12, 500, theme.muted);
            }
          });
        });
      next(ih);
    }
  }
  // matchups
  {
    const lists = L.lists;
    if (lists.length) {
      const rowH = 34;
      const drawRow = (left, right, ry, k, x) => {
        const r = rate(x),
          pctTxt = r.toFixed(0) + "%";
        if (k)
          (ctx.fillStyle = hexA(theme.border, 0.7)), ctx.fillRect(left, ry - 3, right - left, 1);
        ctx.font = exportFont(800, 15);
        const pw = Math.max(ctx.measureText(pctTxt).width, 38),
          segs = recSegs(x),
          rw = segWidth(ctx, segs, 12.5),
          rx = right - pw - 12 - rw;
        textAt(ctx, pctTxt, right, ry + 6, 15, 800, rateColor(r), "right");
        drawSegments(ctx, segs, rx, ry + 8, 12.5, "left");
        ctx.font = exportFont(600, 15);
        textAt(
          ctx,
          ellipsize(ctx, x.name, Math.max(40, rx - left - 10)),
          left,
          ry + 6,
          15,
          600,
          theme.text,
        );
      };
      if (lists[0].key === "all") {
        const items = lists[0].items,
          half = Math.ceil(items.length / 2),
          mh = 18 + 22 + 8 + half * rowH + 14,
          colW = (inner - 36 - 28) / 2;
        if (draw) {
          card(pad, y, inner, mh);
          textAt(ctx, t("allMatchups").toUpperCase(), pad + 18, y + 18, 12.5, 800, theme.muted);
          items.forEach((x, i) => {
            const col = i < half ? 0 : 1,
              k = col ? i - half : i,
              left = pad + 18 + col * (colW + 28);
            drawRow(left, left + colW, y + 18 + 22 + 8 + k * rowH, k, x);
          });
        }
        next(mh);
      } else {
        const n = lists.length,
          cw = (inner - gap * (n - 1)) / n,
          maxItems = Math.max(...lists.map((l) => l.items.length)),
          anyMore = lists.some((l) => l.more > 0),
          mh = 18 + 22 + 8 + maxItems * rowH + (anyMore ? 26 : 0) + 14;
        if (draw)
          lists.forEach((list, i) => {
            const cx = pad + i * (cw + gap);
            card(cx, y, cw, mh);
            ctx.font = exportFont(800, 12.5);
            textAt(
              ctx,
              ellipsize(ctx, t(list.key).toUpperCase(), cw - 36),
              cx + 18,
              y + 18,
              12.5,
              800,
              theme.muted,
            );
            list.items.forEach((x, k) =>
              drawRow(cx + 18, cx + cw - 18, y + 18 + 22 + 8 + k * rowH, k, x),
            );
            if (list.more > 0)
              textAt(
                ctx,
                fmt("shareMore", { n: list.more }),
                cx + 18,
                y + 18 + 22 + 8 + maxItems * rowH + 4,
                12,
                600,
                theme.muted,
              );
          });
        next(mh);
      }
    }
  }
  // chamada para o site
  {
    const ch = cfg.ctaH,
      k = cfg.story ? 1.25 : 1;
    let cy = y;
    if (draw && H) cy = Math.max(y, H - cfg.bottom - ch);
    if (draw) {
      ctx.fillStyle = hexA(theme.accent, 0.16);
      fillRound(ctx, pad, cy, inner, ch, 22);
      ctx.strokeStyle = hexA(theme.accent, 0.65);
      ctx.lineWidth = 2;
      roundPath(ctx, pad, cy, inner, ch, 22);
      ctx.stroke();
      const bs = Math.round(22 * k),
        bh = Math.round(58 * k);
      ctx.font = exportFont(800, bs);
      const label = SITE_HOST + "  →",
        bw = ctx.measureText(label).width + 48,
        bx = pad + inner - 28 - bw,
        by = cy + (ch - bh) / 2;
      ctx.fillStyle = theme.accent;
      fillRound(ctx, bx, by, bw, bh, bh / 2);
      textAt(
        ctx,
        label,
        bx + 24,
        by + (bh - bs * 1.2) / 2,
        bs,
        800,
        document.documentElement.dataset.theme === "light" ? "#fff" : "#132522",
      );
      const tw = bx - (pad + 28) - 24,
        ts = Math.round(28 * k),
        cs = Math.round(15 * k);
      ctx.font = exportFont(800, ts);
      const tl = wrapLines(ctx, t("shareCtaTitle"), tw).slice(0, 2);
      ctx.font = exportFont(500, cs);
      const cl = wrapLines(ctx, t("shareCtaCopy"), tw).slice(0, 3);
      const th = tl.length * Math.round(ts * 1.2) + 8 + cl.length * Math.round(cs * 1.45),
        ty = cy + (ch - th) / 2;
      tl.forEach((ln, i) =>
        textAt(ctx, ln, pad + 28, ty + i * Math.round(ts * 1.2), ts, 800, theme.text),
      );
      cl.forEach((ln, i) =>
        textAt(
          ctx,
          ln,
          pad + 28,
          ty + tl.length * Math.round(ts * 1.2) + 8 + i * Math.round(cs * 1.45),
          cs,
          500,
          theme.muted,
        ),
      );
    }
    y += ch;
  }
  return { end: y, blocks };
}

function chooseShareCfg(ctx, deck, imgs, theme, F, key) {
  const story = key === "story",
    base = {
      pad: 48,
      gap: 16,
      top: 36,
      bottom: 36,
      headerH: story ? 100 : 84,
      kpiCols: story ? 3 : 6,
      kpiH: story ? 104 : 94,
      chartStack: story,
      ctaH: story ? 200 : key === "square" ? 104 : 120,
      story,
      rows: F.rows,
      chart: F.chart,
      ins: true,
      hi: true,
      compact: false,
    };
  if (!F.h) {
    const r = layoutShare(ctx, deck, imgs, theme, F, base, false);
    return { cfg: base, height: Math.ceil(r.end + base.bottom) };
  }
  const mk = (o) => ({
    ...base,
    ...o,
    ...(o.compact ? { headerH: 72, kpiH: story ? 104 : 88, gap: 14 } : {}),
  });
  const R = F.rows,
    attempts = [
      {},
      { compact: true },
      { compact: true, rows: Math.min(R, 4) },
      { compact: true, rows: 3 },
      { compact: true, rows: 3, chart: Math.round(F.chart * 0.85) },
      { compact: true, rows: 3, hi: false },
      { compact: true, rows: 3, hi: false, chart: Math.round(F.chart * 0.85) },
      { compact: true, rows: 3, hi: false, ins: false },
      { compact: true, rows: 2, hi: false, ins: false, chart: Math.round(F.chart * 0.8) },
    ].map(mk);
  let cfg = attempts[attempts.length - 1];
  for (const a of attempts) {
    const r = layoutShare(ctx, deck, imgs, theme, F, a, false);
    if (r.end + a.bottom <= F.h) {
      cfg = a;
      break;
    }
  }
  let r = layoutShare(ctx, deck, imgs, theme, F, cfg, false),
    left = F.h - cfg.bottom - r.end;
  if (left > 0 && r.blocks > 1) {
    const boost = Math.min(Math.floor(left / (r.blocks - 1)), story ? 48 : 32);
    cfg = { ...cfg, gap: cfg.gap + boost };
    r = layoutShare(ctx, deck, imgs, theme, F, cfg, false);
    left = F.h - cfg.bottom - r.end;
  }
  if (left > 0) cfg = { ...cfg, chart: cfg.chart + Math.min(left, story ? 280 : 190) };
  return { cfg, height: F.h };
}

function renderSharePng(deck, imgs, key, scale) {
  const F = SHARE_FORMATS[key],
    theme = exportTheme(),
    scratch = document.createElement("canvas").getContext("2d"),
    { cfg, height } = chooseShareCfg(scratch, deck, imgs, theme, F, key);
  const canvas = document.createElement("canvas");
  canvas.width = F.w * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, F.w, height);
  const g = ctx.createRadialGradient(F.w * 0.85, 0, 0, F.w * 0.85, 0, F.w * 0.95);
  g.addColorStop(0, hexA(theme.accent, 0.16));
  g.addColorStop(1, hexA(theme.accent, 0));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, F.w, height);
  layoutShare(ctx, deck, imgs, theme, F, cfg, true, F.h ? height : 0);
  return canvas.toDataURL("image/png");
}
