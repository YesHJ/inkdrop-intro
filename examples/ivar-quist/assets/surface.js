// 一次触键同时驱动键程、球心、反射、打字。所有位置按绝对秒数计算。
function drawSurface(t) {
  const hits = [16.78, 17.36, 17.92, 18.47, 19.04];
  const colors = [cfg.accent, '#fc6371', '#a16aff', '#4e83ff', cfg.mint];
  const X = i => 600 + (i - 2) * 176;
  const push = smooth(19.72, 20.56, t);
  const zoom = Math.pow(18, push);
  const rise = smooth(16.15, 16.62, t);
  const travel = hits.map(hit => {
    const dt = t - hit;
    const up = Math.max(0, dt - .1);
    return 23 * smooth(0, .068, dt) * Math.exp(-up * 14) * Math.cos(up * 21);
  });
  let x = 600, lift = 0, color = colors[0], contact = 0;
  hits.forEach((hit, i) => {
    const start = i ? hits[i-1] + .17 : 16.15;
    const u = clamp((t - start) / (hit - start));
    const slide = mix(u, smooth(0, 1, u), .39);
    x = mix(x, X(i), slide);
    lift += 4 * u * (1-u) * [169, 97, 109, 88, 109][i];
    color = blend(color, colors[i], smooth(.06, .88, u));
    contact += travel[i] * Math.exp(-((x-X(i))**2)/4800);
  });
  const y = mix(450, 342, rise) + contact - lift;
  const unit = ctx.getTransform().a;
  function haze(cx, cy, rx, ry, tint) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(rx, ry);
    ctx.fillStyle = stops(ctx.createRadialGradient(0,0,0,0,0,1), [
      [0,tint], [.56,tint.slice(0,7)+'24'], [1,tint.slice(0,7)+'00']]);
    ctx.fillRect(-1,-1,2,2);
    ctx.restore();
  }
  function key(i) {
    const enter = smooth(16.29 + i*.039, 16.68 + i*.039, t);
    if (!enter) return;
    const drop = travel[i];
    const tint = colors[i];
    const light = smooth(0,20,drop);
    ctx.save();
    ctx.globalAlpha = enter;
    ctx.translate(X(i), 424 + 84*(1-enter));
    ctx.scale(.87+.13*enter, .74+.26*enter);
    // 下沿的遮蔽阴影固定在桌面，按下时只压缩键帽裙边的可见高度。
    haze(8,104,116,38,'#14193461');
    const skirt = new Path2D();
    skirt.moveTo(-69,-40+drop);
    skirt.quadraticCurveTo(-80,-31+drop,-83,86);
    skirt.quadraticCurveTo(-84,103,-66,105);
    skirt.quadraticCurveTo(0,110,66,105);
    skirt.quadraticCurveTo(84,103,83,86);
    skirt.quadraticCurveTo(80,-31+drop,69,-40+drop);
    skirt.closePath();
    ctx.fillStyle = stops(ctx.createLinearGradient(-83,0,83,0), [
      [0,'#8b8c96'],[.042,'#cbccd3'],[.095,'#eeeff4'],[.24,'#e8e9ee'],
      [.83,'#e1e2e8'],[.935,'#d2d4dd'],[.982,'#b3b6c1'],[1,'#808598']]);
    ctx.save();
    ctx.shadowColor = '#17192b2a';
    ctx.shadowBlur = 16*unit;
    ctx.shadowOffsetY = 12*unit;
    ctx.fill(skirt);
    ctx.restore();
    ctx.fillStyle = stops(ctx.createLinearGradient(0,47+drop,0,109),[
      [0,'#ffffffaa'],[.42,'#ecedf000'],[.83,'#16172b1a'],[.94,'#1c1a312f'],[1,'#ffffff77']]);
    ctx.fill(skirt);
    ctx.translate(0,drop);
    const face = new Path2D();
    face.moveTo(-56,-56);
    face.quadraticCurveTo(0,-59,56,-56);
    face.quadraticCurveTo(71,-56,72,-41);
    face.lineTo(77,39);
    face.quadraticCurveTo(78,57,60,59);
    face.quadraticCurveTo(0,63,-60,59);
    face.quadraticCurveTo(-78,57,-77,39);
    face.lineTo(-72,-41);
    face.quadraticCurveTo(-71,-56,-56,-56);
    face.closePath();
    ctx.fillStyle = stops(ctx.createLinearGradient(0,-57,0,60),[
      [0,'#ffffff'],[.045,'#f3f4f8'],[.19,'#eceef4'],[.91,'#fffffe'],[1,'#f4f4f7']]);
    ctx.fill(face);
    ctx.lineWidth = 2;
    ctx.strokeStyle = stops(ctx.createLinearGradient(0,-58,0,62),[
      [0,'#dadce7'],[.74,'#fafbff'],[1,'#ffffff']]);
    ctx.stroke(face);
    ctx.clip(face);
    ctx.fillStyle = tint + Math.round(40*light).toString(16).padStart(2,'0');
    ctx.fill(face);
    // 球落在键帽后半部，前排刻字始终可见。
    const dx = x - X(i);
    ctx.save();
    ctx.globalAlpha *= .96 - .68*clamp(lift/110);
    haze(dx+10+.15*lift,-16,74+.18*lift,36,'#17152e5e');
    haze(dx+13,-15,54,24,color+'99');
    haze(dx+20,-12,23,9,'#ffffffeb');
    ctx.restore();
    ctx.scale(1,.82);
    ctx.font = '600 47px "Helvetica Neue",Arial,sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(cfg.surface[i],0,47);
    ctx.fillStyle = blend(cfg.ink,'#101328',.31);
    ctx.fillText(cfg.surface[i],0,45);
    ctx.restore();
  }

  ctx.save();
  ctx.translate(mix(x,600,push), mix(y,450,push));
  ctx.scale(zoom,zoom);
  ctx.translate(-x,-y);
  if (zoom < 13) hits.forEach((_,i) => key(i));
  orb(x,y,66,color,smooth(16.15,16.57,t), (x-600)/66 + .5 + push*1.6,
    t < 16.45 ? lift : -1);
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = smooth(16.46,16.82,t) * (1-smooth(19.72,19.92,t));
  ctx.fillStyle = cfg.ink;
  ctx.font = '600 55px "Helvetica Neue",Arial,sans-serif';
  const label = '@' + cfg.name;
  const count = hits.filter(h => t >= h + .034).length;
  const typed = label.slice(0, label.length-hits.length+count);
  const next = ctx.measureText(typed).width;
  const u = count ? smooth(0,.11,t-hits[count-1]-.034) : 1;
  const w = mix(ctx.measureText(typed.slice(0,-1)).width,next,u);
  ctx.fillText(typed,600-w/2,664);
  ctx.fillStyle = count ? colors[count-1] : cfg.accent;
  ctx.globalAlpha *= 1 - smooth(19.24,19.42,t);
  ctx.fillRect(608-w/2+next,620,4,53);
  ctx.globalAlpha = smooth(20.26,20.55,t);
  ctx.fillStyle = cfg.mint;
  ctx.fillRect(0,0,1200,900);
  ctx.restore();
}
