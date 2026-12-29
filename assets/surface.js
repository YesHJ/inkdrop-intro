// 球每次落地时，局部压陷变浅、下一跳变高。所有状态只依赖当前秒数。
function drawSurface(t) {
  const hits = [16.88, 17.56, 18.18, 18.78, 19.38];
  const colors = [cfg.accent, '#fa6763', '#9760fb', '#4985ff', cfg.mint];
  const depth = [56, 41, 27, 15, 5];
  const anchors = hits.map((_, i) => 324 + i * 138);
  const enter = smooth(16.54, 16.88, t);
  const push = smooth(19.68, 20.56, t);
  const zoom = Math.pow(18, push);
  const launch = clamp((t - 16.15) / 0.66);
  let x = mix(600, anchors[0], smooth(0, 1, launch));
  let lift = 123 * launch * (1 - launch) * 4;
  let color = colors[0];
  for (let i = 1; i < hits.length; i++) {
    const p = clamp((t - hits[i - 1] - 0.16) / (hits[i] - hits[i - 1] - 0.24));
    x += 138 * smooth(0, 1, p);
    lift += 4 * p * (1 - p) * (i * 23 - 9);
    color = blend(color, colors[i], smooth(0.1, 0.86, p));
  }

  // 同一组衰减形变驱动球心、绗缝表面及前沿，离开球后稍有回弹。
  const force = hits.map((hit, i) => {
    const dt = t - hit;
    const release = Math.max(0, dt - (i === 4 ? 1.3 : 0.10));
    return depth[i] * smooth(-0.11, 0.015, dt) *
      Math.exp(-release * 8) * Math.cos(release * 9);
  });
  function dent(X) {
    return force.reduce((s, f, i) => s + f * Math.exp(-((X - anchors[i]) ** 2) / 5400), 0);
  }
  const contact = 420 + dent(x);
  const y = mix(450, contact - 55, launch) - lift;
  const sink = Math.max(0, dent(x) - lift);
  const press = smooth(6, 56, sink);
  ctx.save();
  ctx.translate(mix(x, 600, push), mix(y, 450, push));
  ctx.scale(zoom, zoom);
  ctx.translate(-x, -y);

  function haze(cx, cy, rx, ry, tint) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(rx, ry);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, tint);
    g.addColorStop(1, tint.slice(0, 7) + '00');
    ctx.fillStyle = g;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }
  if (enter > 0 && zoom < 13) {
    ctx.save();
    ctx.globalAlpha = enter;
    ctx.translate(600, 561);
    ctx.scale(0.73 + 0.27 * enter, enter);
    ctx.translate(-600, -561);
    haze(611, 569, 534, 99, '#19192952');
    haze(605, 557, 434, 46, '#19192956');
    // 边角、滚边和缝线都走同一投影。u 沿宽度，v 从后到前。
    const top = (u, v) => [600 + u * (64 + v * 10),
      349 + 142 * v + dent(600 + u * 69) * (1 - 3.2 * (v - 0.5) ** 2)];
    const face = new Path2D();
    face.moveTo(...top(-5.04, 0));
    for (let k = -50; k <= 50; k++) face.lineTo(...top(k / 10, 0));
    face.quadraticCurveTo(...top(5.5, 0), ...top(5.5, 0.16));
    face.lineTo(...top(5.5, 0.84));
    const rim = new Path2D();
    rim.moveTo(...top(5.5, 0.84));
    for (const p of [face, rim]) {
      p.quadraticCurveTo(...top(5.5, 1), ...top(5.04, 1));
      for (let k = 50; k >= -50; k--) p.lineTo(...top(k / 10, 1));
      p.quadraticCurveTo(...top(-5.5, 1), ...top(-5.5, 0.84));
    }
    face.lineTo(...top(-5.5, 0.16));
    face.quadraticCurveTo(...top(-5.5, 0), ...top(-5.04, 0));
    face.closePath();
    const side = new Path2D(rim);
    side.bezierCurveTo(199, 521, 199, 564, 226, 564);
    side.lineTo(974, 564);
    side.bezierCurveTo(1001, 564, 1001, 521, ...top(5.5, 0.84));
    side.closePath();
    ctx.fillStyle = stops(ctx.createLinearGradient(0, 470, 0, 566), [
      [0, '#c9c9ce'], [0.21, '#fdfdfd'], [0.34, '#ededf0'], [0.86, '#d8d8db'],
      [0.93, '#d4d4d6'], [0.98, '#eeeeef'], [1, '#c9c9ce']]);
    ctx.fill(side);
    ctx.save();
    ctx.clip(side);
    ctx.fillStyle = stops(ctx.createLinearGradient(196, 0, 1004, 0), [
      [0, '#7877842d'], [0.03, '#ffffff58'], [0.26, '#ffffff00'],
      [0.93, '#ffffff00'], [0.98, '#ffffff47'], [1, '#78778445']]);
    ctx.fill(side);
    ctx.restore();
    ctx.fillStyle = stops(ctx.createLinearGradient(0, 348, 0, 502), [
      [0, '#eeeef1'], [0.1, '#fafafb'], [0.56, '#ffffff'], [0.93, '#f5f5f7'], [1, '#ffffff']]);
    ctx.fill(face);
    ctx.save();
    ctx.clip(face);
    // 绗缝在受力时随布面稍向球心弯折，宽阴影、窄亮边和针脚叠出浅槽。
    for (let u = -4.5; u <= 4.5; u++) {
      const seam = new Path2D();
      const stretch = (dent(600 + 69*u + 15) - dent(600 + 69*u - 15)) * 0.36;
      for (let j = 0; j <= 24; j++) {
        const v = j / 24;
        const [a, b] = top(u, v);
        seam.lineTo(a + stretch * Math.sin(Math.PI * v), b);
      }
      ctx.save();
      for (const [width, tint] of [[24,'#463d5806'], [13,'#423b530b'], [6,'#463e5712'], [2,'#50495b23']]) {
        ctx.lineWidth = width;
        ctx.strokeStyle = tint;
        ctx.stroke(seam);
      }
      ctx.setLineDash([3, 3.6]);
      ctx.strokeStyle = '#57535f85';
      ctx.lineWidth = 1.3;
      ctx.stroke(seam);
      ctx.translate(2, 0);
      ctx.strokeStyle = '#ffffffd9';
      ctx.stroke(seam);
      ctx.restore();
    }
    for (let k = 0; k < hits.length; k++) {
      if (force[k] > 0) haze(anchors[k] - 26, 408 + force[k] / 2, 132, 104,
        '#3a3745' + Math.round(force[k] * 1.65).toString(16).padStart(2, '0'));
    }
    ctx.restore();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = '#c7c7cf66';
    ctx.stroke(face);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#ffffffd9';
    ctx.stroke(rim);
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = enter * (1 - 0.68 * clamp(lift / 110));
    const floor = contact + 8 - press * 20;
    haze(x + 16 + lift * 0.36, floor, 102 + lift * 0.3, 42 + lift * 0.2, '#17142445');
    haze(x + 18, floor, 78, 30, color + '66');
    haze(x + 23, floor, 42, 16, '#ffffffbd');
    ctx.restore();
  }
  const angle = 0.5 + (x - 600) / 66 + 2.3 * push;
  if (press > 0) {
    // 前排软垫形成弧形包边，下陷越深，球体两侧的包覆越明显。
    const lip = y + 66 - press * 22;
    const edge = new Path2D();
    edge.moveTo(x - 76, lip - 36);
    edge.quadraticCurveTo(x, lip + 36, x + 76, lip - 36);
    ctx.save();
    ctx.globalAlpha *= press;
    ctx.lineCap = 'round';
    for (const [width, tint] of [[23, '#ffffff65'], [14, '#ffffffba'], [8, '#e1dfe5aa'], [4, '#71667c70']]) {
      ctx.lineWidth = width;
      ctx.strokeStyle = tint;
      ctx.stroke(edge);
    }
    ctx.restore();
    edge.lineTo(x + 76, y - 76);
    edge.lineTo(x - 76, y - 76);
    edge.closePath();
    ctx.clip(edge);
  }
  orb(x, y, 66, color, smooth(16.15, 16.49, t), angle, enter > 0.5 ? -1 : lift);
  ctx.restore();

  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '500 32px system-ui, sans-serif';
  ctx.fillStyle = '#16161b';
  hits.forEach((hit, i) => {
    const start = hit - 0.26, end = i < 4 ? hits[i + 1] - 0.26 : 19.64;
    const a = smooth(start, start + 0.13, t), b = smooth(end, end + 0.13, t);
    ctx.globalAlpha = a - b;
    ctx.fillText(cfg.surface[i], 600, 662 + (1 - a - b) * 12, 920);
  });
  ctx.globalAlpha = smooth(20.24, 20.54, t);
  ctx.fillStyle = cfg.mint;
  ctx.fillRect(0, 0, 1200, 900);
  ctx.restore();
}
