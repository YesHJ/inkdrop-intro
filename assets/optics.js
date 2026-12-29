// 所有几何以 1200 × 900 为逻辑尺寸。颜色只在调色处转换，支持逐帧定位。
const clamp = x => Math.min(1, Math.max(0, x));
const mix = (a, b, p) => a + (b - a) * p;
function smooth(a, b, t) {
  const p = clamp((t - a) / (b - a));
  return p * p * (3 - 2 * p);
}
function blend(a, b, t) {
  const u = parseInt(a.slice(1), 16), v = parseInt(b.slice(1), 16);
  return '#' + [16, 8, 0].map(i =>
    Math.round(mix((u >> i) & 255, (v >> i) & 255, clamp(t))).toString(16).padStart(2, '0')
  ).join('');
}
function stops(gradient, colors) {
  for (const [p, color] of colors) gradient.addColorStop(p, color);
  return gradient;
}
const TAU = 2 * Math.PI;
const palette = ['#ffda51','#ffac37','#ff763f','#fa5471','#e948a4',
                 '#a255f1','#5a6ff8','#42adff','#31dbce'];

// 玻璃球的内层色带随滚动旋转，外层灯箱反射始终朝向左上方。
// height < 0 时由承载球体的物件单独绘制阴影。
function orb(x, y, r, color, glass = 0, angle = 0, height = 0, spectrum = 0) {
  if (r < .05) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(r, r);
  const circle = new Path2D();
  circle.arc(0, 0, 1, 0, TAU);
  function coat(paint) { ctx.fillStyle = paint; ctx.fill(circle); }
  if (height >= 0) {
    const h = height / r;
    ctx.save();
    ctx.translate(.35 + .14*h, .47 + h);
    ctx.scale(1.55 + h*.22, 1.35 - .61*smooth(0,1,h));
    ctx.globalAlpha *= .86 / (1 + h);
    const shadow = blend('#2c2032', color, .48);
    coat(stops(ctx.createRadialGradient(0,0,0,0,0,1), [
      [0,shadow+'80'],[.42,shadow+'4a'],[.7,shadow+'18'],[1,shadow+'00']]));
    ctx.scale(.71, .62);
    coat(stops(ctx.createRadialGradient(.22,.21,0,.22,.21,.75), [
      [0, color+'b0'],[.5,color+'45'],[1,color+'00']]));
    ctx.restore();
  }

  const cool = parseInt(color.slice(5),16) > parseInt(color.slice(1,3),16);
  const intense = blend(color, cool ? '#213aff' : '#ffbb34', .78);
  const shade = blend(color, '#060322', cool ? .55 : .22);
  if (glass < 1) {
    coat(stops(ctx.createRadialGradient(.41,.98,.04,.25,.71,1.77), [
      [0,intense],[.46,color],[.78,shade],[1,color]]));
  }
  if (glass > 0) {
    ctx.save();
    ctx.clip(circle);
    ctx.globalAlpha *= glass;
    coat(stops(ctx.createRadialGradient(-.18,-.2,0,0,0,1), [
      [0,'#ffffff'],[.65,'#fdfdff'],[.89,'#edf3ff'],[1,'#8390b1']]));
    ctx.rotate(angle);
    // 双曲边缘使内部彩带在靠近球面时变窄。色带背面再次透过玻璃显影。
    const ribbon = new Path2D(
      'M-1 -.36 C-.84 .61 -.28 .15 .06 -.38 C.43 -.96 .97 -.81 1 .18 ' +
      'C.86 -.32 .61 .43 .18 .72 C-.44 1.1 -.97 .42 -1 -.36Z');
    function paintBand(reverse) {
      ctx.save();
      if (reverse) { ctx.rotate(Math.PI); ctx.scale(.99,.99); ctx.globalAlpha *= .33; }
      const band = ctx.createLinearGradient(-.4,-.59,.43,.69);
      const tones = ['#fc7742','#ffce49','#ffac5b','#ff7587','#ec50aa','#975af8','#6389ff','#40ead8','#4bb9f3'];
      const tint = ['#1b244d',color,color,'#ffffff',color,color,color,'#ffe7bb','#401e41'];
      const fraction = [.48,.92,.64,.43,.09,0,.19,.55,.51];
      tones.forEach((tone, i) => {
        const base = blend(color, tint[i], fraction[i]);
        band.addColorStop(i / 8, blend(base, tone, spectrum));
      });
      ctx.fillStyle = band;
      ctx.fill(ribbon);
      ctx.clip(ribbon);
      ctx.strokeStyle = '#ffffff50';
      ctx.lineWidth = .019;
      ctx.stroke(ribbon);
      ctx.fillStyle = stops(ctx.createRadialGradient(.05,.06,.11,.04,.05,1), [
        [0,'#ffffff00'],[.56,'#ffffff00'],[.69,'#ffffff37'],[.91,'#22014e45'],[1,'#211251bb']]);
      ctx.fillRect(-1,-1,2,2);
      ctx.restore();
    }
    paintBand(true);
    paintBand(false);
    ctx.restore();
  }

  coat(stops(ctx.createRadialGradient(0,0,.57,0,0,1), [
    [0,'#ffffff00'],[.63,'#ffffff00'],[.87,glass > .5 ? '#ffffff90' : '#ffffff24'],
    [.98,'#10153f37'],[1,'#14164a80']]));
  ctx.save();
  ctx.clip(circle);
  coat(stops(ctx.createRadialGradient(-.45,-.44,.08,-.45,-.44,.54), [
    [0,'#ffffff40'],[.52,'#ffffff09'],[1,'#ffffff00']]));
  ctx.fillStyle = '#fffffffa';
  ctx.fill(new Path2D('M-.49 -.54 Q-.47 -.59 -.42 -.59 L-.21 -.62 Q-.15 -.63 -.16 -.56 ' +
    'L-.19 -.37 Q-.2 -.33 -.26 -.33 L-.50 -.31 Q-.54 -.31 -.53 -.36 Z'));
  ctx.strokeStyle = '#ffffff5a';
  ctx.lineWidth = .02;
  ctx.beginPath();
  ctx.arc(-.02,-.02,.954,.41,1.38);
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}

// 扇片以同一金属感墨珠为轴。相邻叶片有独立相位，合拢时保持同一个轴心。
function fan(t, x, y) {
  if (t <= 6.48 || t >= 9.22) return;
  const close = smooth(8.46, 9.2, t);
  const blades = new Path2D();
  ctx.save();
  ctx.translate(x,y);
  for (let i = 0; i < palette.length; i++) {
    const delay = (8 - i) * .028;
    const open = smooth(6.48 + delay, 7.16 + delay, t);
    const tilt = smooth(8.55 - i*.018, 9.15, t);
    const bounce = .065 * Math.sin(Math.PI * smooth(7.03+delay,7.58+delay,t));
    const angle = mix(-1.45, (i - 4) * .321, open) * (1 - tilt) - 2.12 * tilt;
    const length = (325 + 7 * Math.sin(i * .82 + t*5.6)) * (open + bounce) * (1 - smooth(8.97,9.22,t));
    if (length < .5) continue;
    const w = 60 * Math.min(1,length/146) * (1-.3 * close);
    const blade = new Path2D();
    blade.moveTo(-8,0);
    blade.quadraticCurveTo(-.65*w,-length*.58,-w,-length);
    blade.arc(0,-length,w,Math.PI,TAU);
    blade.quadraticCurveTo(.68*w,-length*.58,8,0);
    blade.closePath();
    blades.addPath(blade, new DOMMatrix().rotate(angle * 180 / Math.PI));
    ctx.save();
    ctx.rotate(angle);
    const c = palette[i];
    const base = blend(c,'#ffffff',.36), edge = blend(c,'#505678',.18);
    ctx.fillStyle = stops(ctx.createLinearGradient(-w,0,w,0), [
      [0,base+'ba'],[.14,c+'94'],[.7,edge+'79'],[.92,c+'a4'],[1,base+'ce']]);
    const scale = canvas.width / 1200;
    ctx.shadowColor = c+'55';
    ctx.shadowOffsetX = 11*scale;
    ctx.shadowOffsetY = 9*scale;
    ctx.shadowBlur = 21*scale;
    ctx.fill(blade);
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#ffffff8a';
    ctx.lineWidth = 1.8;
    ctx.stroke(blade);
    ctx.fillStyle = stops(ctx.createLinearGradient(0,-length-w,0,0), [
      [0,'#ffffffaa'],[.12,'#ffffff0a'],[.54,c+'22'],[1,edge+'bb']]);
    ctx.fill(blade);
    ctx.restore();
  }
  ctx.clip(blades, 'nonzero');
  const sweep = -520 + 710*smooth(6.9,8.5,t);
  ctx.rotate(-.47);
  ctx.fillStyle = '#ffffff37';
  ctx.fillRect(-620,sweep-11,1240,30);
  ctx.fillRect(-620,sweep+29,1240,5);
  ctx.restore();
}
