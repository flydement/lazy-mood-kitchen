/**
 * 高清美食菜谱卡片 PNG 生成器（900 × 自适应高度，最低 1350px）
 * - 支持「瓷白小馆（亮色）」「深夜食堂（暗色）」「暖纸手账（复古）」三版式，内嵌真实美食大图
 * - 两阶段自适应排版：完整展示 6 项食材、热量估算、个人星级、黄金酱汁与全部烹饪步骤
 * - 同时输出 dataUrl 与 Blob（支持下载 PNG 与一键复制图片到剪贴板）
 */

function loadImage(src) {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    if (/^https?:\/\//i.test(src)) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function roundRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth, maxLines = 4) {
  const chars = Array.from(String(text || ''));
  const lines = [];
  let line = '';
  for (const ch of chars) {
    if (ch === '\n') {
      lines.push(line);
      line = '';
      if (lines.length >= maxLines) break;
      continue;
    }
    const test = line + ch;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = ch;
      if (lines.length >= maxLines) break;
    } else {
      line = test;
    }
  }
  if (line && lines.length < maxLines) {
    lines.push(line);
  } else if (line && lines.length === maxLines) {
    const last = lines[maxLines - 1];
    lines[maxLines - 1] = last.length > 2 ? `${last.slice(0, -1)}…` : last;
  }
  return lines;
}

const FONT_STACK = '"Plus Jakarta Sans", "PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif';

export async function renderRecipeCardAsset(recipe, { theme = 'light', servings = 1, nutrition = null, rating = 0 } = {}) {
  const W = 900;
  const PAD_X = 82;
  const INNER_W = W - PAD_X * 2; // 736

  // 第一阶段：使用离屏 context 预先测量各区块排版行数，精准计算画布高度（绝不截断）
  const measureCanvas = document.createElement('canvas');
  const mctx = measureCanvas.getContext('2d');

  mctx.font = `800 35px ${FONT_STACK}`;
  const titleLines = wrapText(mctx, recipe.title, INNER_W, 2);

  mctx.font = `600 19px ${FONT_STACK}`;
  const quoteLines = wrapText(mctx, `“${recipe.healingQuote || ''}”`, INNER_W - 44, 3);
  const quoteBoxH = Math.max(72, quoteLines.length * 28 + 30);

  const ingredients = (recipe.ingredientDetails || []).slice(0, 6);
  const colGap = 14;
  const colW = (INNER_W - colGap) / 2;
  mctx.font = `500 17px ${FONT_STACK}`;
  const ingRows = [];
  for (let i = 0; i < ingredients.length; i += 2) {
    const leftLines = wrapText(mctx, ingredients[i], colW - 26, 2);
    const rightLines = ingredients[i + 1] ? wrapText(mctx, ingredients[i + 1], colW - 26, 2) : [];
    const maxL = Math.max(leftLines.length, rightLines.length, 1);
    const rowH = maxL * 23 + 18;
    ingRows.push({ leftLines, rightLines, rowH });
  }
  const ingSectionH = 38 + ingRows.reduce((acc, r) => acc + r.rowH + 10, 0);

  let sauceLines = [];
  let sauceBoxH = 0;
  if (recipe.sauceFormula) {
    mctx.font = `700 17px ${FONT_STACK}`;
    sauceLines = wrapText(mctx, `灵魂酱汁 · ${recipe.sauceFormula}`, INNER_W - 36, 3);
    sauceBoxH = Math.max(54, sauceLines.length * 25 + 24);
  }

  mctx.font = `500 18px ${FONT_STACK}`;
  const stepBlocks = (recipe.steps || []).slice(0, 5).map((st, idx) => {
    const lines = wrapText(mctx, st.text, INNER_W - 44, 3);
    return { idx: idx + 1, lines, height: lines.length * 27 + 12 };
  });
  const stepsSectionH = 40 + stepBlocks.reduce((acc, b) => acc + b.height, 0);

  // 垂直高度预算
  let estY = 138 + 382 + 44; // 顶栏 + 封面图 + 间距 = 564
  estY += titleLines.length * 46 + 10;
  estY += quoteBoxH + 28;
  estY += ingSectionH + 10;
  if (sauceBoxH > 0) estY += sauceBoxH + 22;
  estY += stepsSectionH + 26;
  estY += 108; // 底部签名栏 + 卡片底边距

  const H = Math.max(1350, Math.ceil(estY));

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const isDark = theme === 'dark';
  const isWarm = theme === 'warm';
  const palette = isDark
    ? {
        bgStart: '#0E1117',
        bgEnd: '#171C26',
        card: '#1B212C',
        cardSub: '#232A38',
        ink: '#F8FAFC',
        muted: '#94A3B8',
        accent: '#FB6B52',
        accentSoft: 'rgba(251, 107, 82, 0.16)',
        mint: '#34D399',
        mintSoft: 'rgba(52, 211, 153, 0.15)',
        border: 'rgba(255, 255, 255, 0.10)',
      }
    : isWarm
      ? {
          bgStart: '#F6EFE2',
          bgEnd: '#EDE2CE',
          card: '#FFFDF8',
          cardSub: '#F7F1E5',
          ink: '#2C221B',
          muted: '#6D5B4E',
          accent: '#C85A32',
          accentSoft: '#FBEAE2',
          mint: '#3B7A57',
          mintSoft: '#E5F2EA',
          border: '#E5D8C5',
        }
      : {
          bgStart: '#EEF3F7',
          bgEnd: '#E7F5EE',
          card: '#FFFFFF',
          cardSub: '#F6F8FB',
          ink: '#111827',
          muted: '#4B5563',
          accent: '#E84A36',
          accentSoft: '#FEECE9',
          mint: '#059669',
          mintSoft: '#DCFCE7',
          border: '#E5EAF0',
        };

  // 背景渐变
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, palette.bgStart);
  bg.addColorStop(1, palette.bgEnd);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 主卡片
  ctx.save();
  ctx.shadowColor = isDark ? 'rgba(0,0,0,0.48)' : 'rgba(17,24,39,0.09)';
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 12;
  roundRect(ctx, 42, 42, W - 84, H - 84, 30);
  ctx.fillStyle = palette.card;
  ctx.fill();
  ctx.restore();

  // 细描边增加瓷器/铸铁质感
  ctx.save();
  roundRect(ctx, 42, 42, W - 84, H - 84, 30);
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();

  // 顶栏印记（动态宽度）
  const brandLabel = '一锅治愈所 · 食谱卡';
  ctx.font = `700 18px ${FONT_STACK}`;
  const brandW = Math.ceil(ctx.measureText(brandLabel).width) + 40;
  ctx.fillStyle = palette.accent;
  roundRect(ctx, PAD_X, 78, brandW, 38, 19);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(brandLabel, PAD_X + 20, 103);

  ctx.fillStyle = palette.mint;
  ctx.font = `700 19px ${FONT_STACK}`;
  ctx.textAlign = 'right';
  const topMeta = rating > 0
    ? `★ ${rating}.0 · Lv.${recipe.level} · ${recipe.dishCost}`
    : `Lv.${recipe.level} · ${recipe.dishCost}`;
  ctx.fillText(topMeta, W - PAD_X, 103);
  ctx.textAlign = 'left';

  // 美食实拍大图
  const coverImg = await loadImage(recipe.cover || 'assets/dish_onepot_rice.jpg');
  const heroH = 382;
  ctx.save();
  roundRect(ctx, PAD_X, 138, INNER_W, heroH, 22);
  ctx.clip();
  if (coverImg) {
    const scale = Math.max(INNER_W / coverImg.width, heroH / coverImg.height);
    const dw = coverImg.width * scale;
    const dh = coverImg.height * scale;
    ctx.drawImage(coverImg, PAD_X + (INNER_W - dw) / 2, 138 + (heroH - dh) / 2, dw, dh);
    // 轻微底部压暗让标签更清晰
    const scrim = ctx.createLinearGradient(0, 138 + heroH - 110, 0, 138 + heroH);
    scrim.addColorStop(0, 'rgba(15, 23, 42, 0)');
    scrim.addColorStop(1, 'rgba(15, 23, 42, 0.58)');
    ctx.fillStyle = scrim;
    ctx.fillRect(PAD_X, 138 + heroH - 110, INNER_W, 110);
  } else {
    ctx.fillStyle = palette.accentSoft;
    ctx.fillRect(PAD_X, 138, INNER_W, heroH);
  }
  ctx.restore();

  // 图片左下角耗时与热量标签（动态测宽，绝不溢出）
  const kcalPart = nutrition?.kcal ? ` · 约 ${nutrition.kcal} kcal` : '';
  const timeBadgeText = `${recipe.prepMinutes} 分钟出锅 · ${servings} 人食${kcalPart}`;
  ctx.font = `700 18px ${FONT_STACK}`;
  const pillW = Math.ceil(ctx.measureText(timeBadgeText).width) + 40;
  roundRect(ctx, PAD_X + 20, 138 + heroH - 58, pillW, 40, 20);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.80)';
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(timeBadgeText, PAD_X + 40, 138 + heroH - 32);

  // 菜名
  ctx.fillStyle = palette.ink;
  ctx.font = `800 35px ${FONT_STACK}`;
  let y = 138 + heroH + 54;
  for (const line of titleLines) {
    ctx.fillText(line, PAD_X, y);
    y += 46;
  }

  // 情绪治愈引言块
  y += 4;
  roundRect(ctx, PAD_X, y - 22, INNER_W, quoteBoxH, 16);
  ctx.fillStyle = palette.accentSoft;
  ctx.fill();
  // 左侧珊瑚红强调条
  roundRect(ctx, PAD_X, y - 22, 6, quoteBoxH, 3);
  ctx.fillStyle = palette.accent;
  ctx.fill();

  ctx.fillStyle = palette.ink;
  ctx.font = `600 19px ${FONT_STACK}`;
  quoteLines.forEach((l, i) => ctx.fillText(l, PAD_X + 24, y + 10 + i * 28));
  y += quoteBoxH + 14;

  // 准备食材（2 列胶囊网格，完整展示 6 项）
  ctx.fillStyle = palette.mint;
  ctx.font = `800 21px ${FONT_STACK}`;
  ctx.fillText(`准备食材（${servings} 人份）`, PAD_X, y);
  y += 18;

  ctx.font = `500 17px ${FONT_STACK}`;
  for (const row of ingRows) {
    // 左列
    roundRect(ctx, PAD_X, y, colW, row.rowH, 12);
    ctx.fillStyle = palette.cardSub;
    ctx.fill();
    ctx.fillStyle = palette.ink;
    row.leftLines.forEach((l, i) => {
      ctx.fillText(l, PAD_X + 14, y + 25 + i * 23);
    });

    // 右列
    if (row.rightLines.length > 0) {
      const rx = PAD_X + colW + colGap;
      roundRect(ctx, rx, y, colW, row.rowH, 12);
      ctx.fillStyle = palette.cardSub;
      ctx.fill();
      ctx.fillStyle = palette.ink;
      row.rightLines.forEach((l, i) => {
        ctx.fillText(l, rx + 14, y + 25 + i * 23);
      });
    }
    y += row.rowH + 10;
  }

  // 黄金酱汁条
  if (sauceBoxH > 0) {
    y += 4;
    roundRect(ctx, PAD_X, y, INNER_W, sauceBoxH, 14);
    ctx.fillStyle = palette.mintSoft;
    ctx.fill();
    ctx.fillStyle = palette.mint;
    ctx.font = `700 17px ${FONT_STACK}`;
    sauceLines.forEach((l, i) => ctx.fillText(l, PAD_X + 18, y + 28 + i * 25));
    y += sauceBoxH + 28;
  } else {
    y += 18;
  }

  // 一锅手顺
  ctx.fillStyle = palette.accent;
  ctx.font = `800 21px ${FONT_STACK}`;
  ctx.fillText('一锅手顺', PAD_X, y);
  y += 28;

  for (const blk of stepBlocks) {
    // 圆形序号章
    ctx.beginPath();
    ctx.arc(PAD_X + 12, y - 6, 12, 0, Math.PI * 2);
    ctx.fillStyle = palette.accentSoft;
    ctx.fill();
    ctx.fillStyle = palette.accent;
    ctx.font = `800 14px ${FONT_STACK}`;
    ctx.textAlign = 'center';
    ctx.fillText(String(blk.idx), PAD_X + 12, y - 1);
    ctx.textAlign = 'left';

    ctx.fillStyle = palette.ink;
    ctx.font = `500 18px ${FONT_STACK}`;
    blk.lines.forEach((l) => {
      ctx.fillText(l, PAD_X + 34, y);
      y += 27;
    });
    y += 10;
  }

  // 底部签名栏
  const footerLineY = H - 106;
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(PAD_X, footerLineY);
  ctx.lineTo(W - PAD_X, footerLineY);
  ctx.stroke();

  ctx.fillStyle = palette.muted;
  ctx.font = `500 18px ${FONT_STACK}`;
  ctx.fillText('少洗一口锅，多爱自己一点 · Lazy Mood Kitchen', PAD_X, H - 68);

  ctx.fillStyle = palette.accent;
  ctx.font = `800 18px ${FONT_STACK}`;
  ctx.textAlign = 'right';
  ctx.fillText(`可少洗 ${recipe.potsSaved || 2} 口锅`, W - PAD_X, H - 68);
  ctx.textAlign = 'left';

  const dataUrl = canvas.toDataURL('image/png');
  const blob = await new Promise((resolve) => canvas.toBlob((b) => resolve(b), 'image/png'));

  return { dataUrl, blob, width: W, height: H };
}

export async function renderRecipeCardPng(recipe, options = {}) {
  const { dataUrl } = await renderRecipeCardAsset(recipe, options);
  return dataUrl;
}
