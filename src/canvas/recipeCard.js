/**
 * 高清美食菜谱卡片 PNG 生成器（900 × 1350）
 * 支持「瓷白小馆（亮色）」与「深夜食堂（暗色）」双版式，内嵌真实美食大图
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

function wrapText(ctx, text, maxWidth, maxLines = 3) {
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
  if (line && lines.length < maxLines) lines.push(line);
  else if (line && lines.length === maxLines) {
    const last = lines[maxLines - 1];
    lines[maxLines - 1] = last.length > 2 ? `${last.slice(0, -1)}…` : last;
  }
  return lines;
}

export async function renderRecipeCardPng(recipe, { theme = 'light', servings = 1 } = {}) {
  const W = 900;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const isDark = theme === 'dark';
  const palette = isDark
    ? {
        bgStart: '#101318',
        bgEnd: '#191E26',
        card: '#1D222C',
        cardSub: '#252B37',
        ink: '#F8FAFC',
        muted: '#94A3B8',
        accent: '#FB6B52',
        accentSoft: 'rgba(251, 107, 82, 0.16)',
        mint: '#34D399',
        mintSoft: 'rgba(52, 211, 153, 0.16)',
        border: 'rgba(255, 255, 255, 0.10)',
      }
    : {
        bgStart: '#EEF3F7',
        bgEnd: '#E7F5EE',
        card: '#FFFFFF',
        cardSub: '#F6F8FA',
        ink: '#111827',
        muted: '#4B5563',
        accent: '#E84A36',
        accentSoft: '#FEECE9',
        mint: '#059669',
        mintSoft: '#DCFCE7',
        border: '#E5E7EB',
      };

  // 背景渐变
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, palette.bgStart);
  bg.addColorStop(1, palette.bgEnd);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 主卡片
  ctx.save();
  ctx.shadowColor = isDark ? 'rgba(0,0,0,0.45)' : 'rgba(17,24,39,0.10)';
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 12;
  roundRect(ctx, 42, 42, W - 84, H - 84, 30);
  ctx.fillStyle = palette.card;
  ctx.fill();
  ctx.restore();

  // 顶栏印记
  ctx.fillStyle = palette.accent;
  roundRect(ctx, 82, 78, 224, 38, 19);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 18px "PingFang SC", "Noto Sans SC", sans-serif';
  ctx.fillText('🍲 一锅治愈所 · 食谱卡', 100, 104);

  ctx.fillStyle = palette.mint;
  ctx.font = '700 19px "PingFang SC", "Noto Sans SC", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`Lv.${recipe.level} · ${recipe.dishCost}`, W - 82, 104);
  ctx.textAlign = 'left';

  // 美食实拍大图
  const coverImg = await loadImage(recipe.cover || 'assets/dish_onepot_rice.jpg');
  ctx.save();
  roundRect(ctx, 82, 138, W - 164, 388, 22);
  ctx.clip();
  if (coverImg) {
    const scale = Math.max((W - 164) / coverImg.width, 388 / coverImg.height);
    const dw = coverImg.width * scale;
    const dh = coverImg.height * scale;
    ctx.drawImage(coverImg, 82 + (W - 164 - dw) / 2, 138 + (388 - dh) / 2, dw, dh);
  } else {
    ctx.fillStyle = palette.accentSoft;
    ctx.fillRect(82, 138, W - 164, 388);
  }
  ctx.restore();

  // 图片左下角耗时标签
  roundRect(ctx, 102, 466, 210, 40, 20);
  ctx.fillStyle = 'rgba(17, 24, 39, 0.80)';
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 18px "PingFang SC", "Noto Sans SC", sans-serif';
  ctx.fillText(`⏱ ${recipe.prepMinutes} 分钟 · ${servings} 人食`, 122, 492);

  // 菜名与副标题
  ctx.fillStyle = palette.ink;
  ctx.font = '800 36px "PingFang SC", "Noto Sans SC", sans-serif';
  const titleLines = wrapText(ctx, recipe.title, W - 164, 2);
  let y = 582;
  for (const line of titleLines) {
    ctx.fillText(line, 82, y);
    y += 46;
  }

  // 情绪治愈引言
  y += 4;
  roundRect(ctx, 82, y - 24, W - 164, 84, 16);
  ctx.fillStyle = palette.accentSoft;
  ctx.fill();
  ctx.fillStyle = palette.accent;
  ctx.font = '600 20px "PingFang SC", "Noto Sans SC", sans-serif';
  const qLines = wrapText(ctx, `“${recipe.healingQuote}”`, W - 204, 2);
  qLines.forEach((l, i) => ctx.fillText(l, 104, y + 10 + i * 30));

  // 食材清单
  y += 96;
  ctx.fillStyle = palette.mint;
  ctx.font = '700 22px "PingFang SC", "Noto Sans SC", sans-serif';
  ctx.fillText('🥬 准备食材', 82, y);
  y += 32;
  ctx.fillStyle = palette.ink;
  ctx.font = '500 19px "PingFang SC", "Noto Sans SC", sans-serif';
  (recipe.ingredientDetails || []).slice(0, 4).forEach((item) => {
    const line = wrapText(ctx, `• ${item}`, W - 180, 1)[0];
    ctx.fillText(line, 90, y);
    y += 29;
  });

  // 黄金酱汁条
  if (recipe.sauceFormula) {
    y += 8;
    roundRect(ctx, 82, y - 22, W - 164, 68, 14);
    ctx.fillStyle = palette.mintSoft;
    ctx.fill();
    ctx.fillStyle = palette.mint;
    ctx.font = '700 18px "PingFang SC", "Noto Sans SC", sans-serif';
    const sLines = wrapText(ctx, `🧪 ${recipe.sauceFormula}`, W - 204, 2);
    sLines.forEach((l, i) => ctx.fillText(l, 102, y + 6 + i * 26));
    y += 74;
  } else {
    y += 14;
  }

  // 核心步骤
  ctx.fillStyle = palette.accent;
  ctx.font = '700 22px "PingFang SC", "Noto Sans SC", sans-serif';
  ctx.fillText('🍳 一锅手顺', 82, y);
  y += 34;

  ctx.fillStyle = palette.ink;
  ctx.font = '500 19px "PingFang SC", "Noto Sans SC", sans-serif';
  (recipe.steps || []).slice(0, 4).forEach((st, idx) => {
    const lines = wrapText(ctx, `${idx + 1}. ${st.text}`, W - 176, 2);
    lines.forEach((l) => {
      if (y < H - 125) {
        ctx.fillText(l, 88, y);
        y += 28;
      }
    });
    y += 4;
  });

  // 底部签名栏
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(82, H - 108);
  ctx.lineTo(W - 82, H - 108);
  ctx.stroke();

  ctx.fillStyle = palette.muted;
  ctx.font = '500 19px "PingFang SC", "Noto Sans SC", sans-serif';
  ctx.fillText('少洗一口锅，多爱自己一点 · Lazy Mood Kitchen', 82, H - 70);

  ctx.fillStyle = palette.accent;
  ctx.font = '700 19px "PingFang SC", "Noto Sans SC", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`可少洗 ${recipe.potsSaved || 2} 口锅`, W - 82, H - 70);
  ctx.textAlign = 'left';

  return canvas.toDataURL('image/png');
}
