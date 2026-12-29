// 镜头以中央像素为锚点，所有状态均由时间推导，可直接跳帧。
function drawButton(t) {
  ctx.save();
  ctx.translate(600, 450);
  const zoom = Math.pow(150, 1 - smooth(20.6, 21.53, t));
  const press = Math.sin(Math.PI * smooth(21.87, 22.16, t));
  const kick = Math.sin(Math.PI * smooth(24.06, 24.48, t));
  const scale = zoom * (1 - .06 * press + .08 * kick) * (1 - smooth(24.36, 24.74, t));
  ctx.scale(scale, scale);

  // 按字素单独起飞，保留组合字符。退场宽度跟随各字的实际字宽。
  const text = cfg.action;
  const chars = typeof Intl.Segmenter === 'function'
    ? Array.from(new Intl.Segmenter().segment(text), s => s.segment) : Array.from(text);
  const font = size => `800 ${size}px "Helvetica Neue", Arial, "PingFang SC", sans-serif`;
  ctx.font = font(84);
  const natural = chars.reduce((w, ch) => w + ctx.measureText(ch).width, 0);
  const size = 84 * Math.min(1, 660 / Math.max(1, natural));
  ctx.font = font(size);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const radius = 112;
  let advance = 0;
  const letters = chars.map((ch, i) => {
    const w = ctx.measureText(ch).width;
    const start = 22.03 + .98 * (chars.length - 1 - i) / Math.max(1, chars.length - 1);
    const x = advance + w / 2;
    advance += w;
    return {ch, w, x, start};
  });
  function halfWidth(time) {
    const remaining = letters.reduce((a, l) => a + l.w * (1 - smooth(l.start, l.start + .19, time)), 0);
    return radius + remaining / 2 + 40 * (1 - smooth(23, 23.36, time));
  }
  const half = halfWidth(t);
  const planeX = radius - half;
  const body = new Path2D();
  body.roundRect(-half, -radius, 2 * half, 2 * radius, radius);
  const reveal = smooth(21.02, 21.34, t);
  const fill = smooth(22, 23.36, t);
  const load = smooth(23.46, 24.1, t);
  const mint = cfg.mint;
  const dark = '#101314';
  ctx.save();
  ctx.clip(body);
  ctx.fillStyle = dark;
  ctx.fill(body);

  // 从单个发亮的格子拉远。点阵随发信进度涨起，再向纸飞机旋入。
  const colors = Array.from({length: 48}, (_, i) => blend('#242527', mint, i / 47));
  const macro = 1 - smooth(20.78, 21.16, t);
  const cols = Math.ceil(Math.min(half, 600 / zoom + 20) / 17);
  for (let j = -6; j <= 6; j++) {
    for (let i = -cols; i <= cols; i++) {
      const x = i * 17, y = j * 17;
      const noise = Math.sin(84 * i + 31 * j) * Math.cos(35 * j + 42 * i);
      const d = Math.hypot(x, y) / radius;
      const wave = 12 * Math.sin(i * .53 + t * 8) + 21 * noise;
      const wet = smooth(122, 165, y + 304 * fill + wave);
      const glow = Math.exp(-d * d * .85) * (.44 + .32 * noise + .14 * Math.sin(t * 7 + i));
      const light = mix(glow, .65 + .21 * noise, wet);
      const power = mix(light, Math.exp(-d * d * 3), macro);
      const swirl = smooth(23.39 + .12 * noise, 24.05 + .13 * noise, t);
      const angle = swirl * (1.26 + .62 * noise);
      const u = (x * Math.cos(angle) - y * Math.sin(angle)) * (1 - swirl);
      const v = (x * Math.sin(angle) + y * Math.cos(angle)) * (1 - swirl);
      const a = 7.1 * (1 - swirl);
      if (a <= .05) continue;
      ctx.fillStyle = colors[Math.round(47 * clamp(power))];
      ctx.beginPath();
      ctx.roundRect(u - a, v - a, a * 2, a * 2, a * .27);
      ctx.fill();
      if (zoom > 5) {
        ctx.strokeStyle = 'rgba(255,255,255,.24)';
        ctx.lineWidth = .23;
        ctx.stroke();
      }
    }
  }
  ctx.restore();

  // 字越过按钮边界时换成深墨色，跨越黑白两种底色仍可读。
  function drawText(outside) {
    ctx.save();
    if (!outside) ctx.clip(body);
    ctx.fillStyle = outside ? dark : '#ffffff';
    for (const [i, l] of letters.entries()) {
      const p = clamp((t - l.start) / .54);
      if (p >= 1 || !l.ch.trim()) continue;
      const fromX = 210 - halfWidth(Math.min(t, l.start)) + l.x;
      const x = mix(fromX, planeX, p * p * (2 - p));
      const y = -4 * p * (1 - p) * (186 + (i % 3) * 28);
      const s = 1 - smooth(.57, 1, p);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.sin(Math.PI * p) * (i % 2 ? .34 : -.42));
      ctx.scale(s, s);
      ctx.fillText(l.ch, 0, size * .05);
      ctx.restore();
    }
    ctx.restore();
  }
  ctx.globalAlpha = reveal;
  drawText(true);
  drawText(false);
  const cursor = smooth(21.89, 22.07, t) * (1 - smooth(22.96, 23.2, t));
  if (cursor > 0) {
    ctx.fillStyle = mint;
    ctx.beginPath();
    ctx.roundRect(half - 71, -47 * cursor, 8, 94 * cursor, 4);
    ctx.fill();
  }
  ctx.translate(planeX, 5 * kick);
  ctx.rotate(.09 * Math.sin(t * 13) * fill * (1 - load) - .78 * load + .18 * kick);
  ctx.fillStyle = '#ffffff';
  ctx.fill(new Path2D('M-49 -9 Q-55 -12 -48 -16 L45 -48 Q52 -51 49 -42 L15 48 Q12 55 8 48 L-9 11 L28 -27 L-16 5 Z'));
  ctx.fillStyle = '#bce7e6';
  ctx.fill(new Path2D('M-15 5 L28 -27 L-9 11 L-2 26 L-14 36 Z'));
  ctx.restore();

  if (t > 24.33) {
    const rise = clamp((t - 24.33) / .62);
    for (let i = 0; i < 6; i++) {
      const p = clamp((rise - .044 * i) / .56);
      const w = 13 * Math.sin(p * Math.PI);
      ctx.fillStyle = mint;
      ctx.fillRect(600 + Math.sin(i * 5) * p * 61 - w / 2, 423 - 135 * p, w, w);
    }
    orb(600, 240 + 185 * Math.pow(1 - rise, 2.5), 48 * smooth(0, .42, rise), cfg.accent);
  }
}
