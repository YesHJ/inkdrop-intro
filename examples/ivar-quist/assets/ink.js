// 画一次笔迹。路径按弧长重采样，摄像机、笔锋和玻璃球共用同一组坐标。
let stroke, crest, stepLength;
const samples = 1680;
const releaseAt = .618;
const typeface = '"Helvetica Neue",Arial,"PingFang SC","Microsoft YaHei",sans-serif';
function prepareStroke() {
  const guide = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  guide.setAttribute('d', cfg.signature);
  const length = guide.getTotalLength();
  if (!(length > 0)) throw new Error('手写路径没有长度，请提供有效的 SVG 路径');
  const raw = Array.from({length:samples+1}, (_,i) => guide.getPointAtLength(length*i/samples));
  const xs = raw.map(p => p.x), ys = raw.map(p => p.y);
  const left = Math.min(...xs), top = Math.min(...ys);
  const w = Math.max(...xs)-left, h = Math.max(...ys)-top;
  const k = Math.min(828/w, 308/h);
  stepLength = k * length / samples;
  stroke = raw.map(({x,y},i) => {
    const a = raw[Math.max(0,i-1)], b = raw[Math.min(samples,i+1)];
    const angle = Math.atan2(b.y-a.y,b.x-a.x);
    const pressure = Math.pow((1+Math.sin(angle))*.5, 2);
    const width = (2.1 + 13*pressure) * (.13+.87*smooth(0,56,i)) *
      (.08+.92*smooth(samples,samples-92,i));
    return {x:600+k*(x-left-w/2), y:390+k*(y-top-h/2), angle, width};
  });
  const pressure = stroke.map(pt => pt.width);
  stroke.forEach((pt,i) => {
    const local = pressure.slice(Math.max(0,i-4),i+5);
    pt.width = local.reduce((total,w) => total + w,0) / local.length;
  });
  // 第一处高点用作扇轴，不预设个人笔迹的绝对坐标。
  let highest = Math.floor(samples*.115);
  for (let i=highest+1; i<=samples*.33; i++) if (stroke[i].y < stroke[highest].y) highest = i;
  crest = highest / samples;
}
function point(p) {
  const n = clamp(p)*samples, i = Math.min(samples-1,Math.floor(n));
  const a=stroke[i], b=stroke[i+1];
  return {x:mix(a.x,b.x,n-i), y:mix(a.y,b.y,n-i), angle:a.angle, width:a.width};
}
function drawStroke(p, anchor, x, y, zoom, tipRadius=0, stretch=0) {
  if (p <= 0) return;
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(zoom,zoom);
  ctx.translate(-anchor.x,-anchor.y);
  const end = p*samples;
  // 两条边跟随切线法向，下降笔画加压，收锋处逐渐转细。
  const path = new Path2D();
  function side(v,s,n) {
    // 沿已有曲线逐渐加宽笔根，弯道处不会露出第二条直尾。
    let r = v.width*.5;
    if (stretch) {
      const d = (end-n)*stepLength*zoom/tipRadius;
      const u = clamp(1 - d/2.7);
      r = mix(r, Math.max(r, tipRadius / zoom * Math.min(.8,u*u*1.19)), stretch);
    }
    path.lineTo(v.x - s*r*Math.sin(v.angle), v.y + s*r*Math.cos(v.angle));
  }
  for (let i=0; i<end; i++) side(stroke[i],1,i);
  side(point(p),1,end); side(point(p),-1,end);
  for (let i=Math.ceil(end)-1; i>=0; i--) side(stroke[i],-1,i);
  path.closePath();
  ctx.fillStyle = cfg.ink;
  ctx.fill(path);
  ctx.restore();
}

// 连接球和笔迹末端，尾部半径与笔画粗细相接。高光仍在世界坐标的左上方。
function nib(x,y,r,angle,amount,color,letter=false) {
  if (letter && amount > 0) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(angle);
    const len = r*(.95+.62*amount);
    const tip = 14;
    ctx.beginPath();
    ctx.moveTo(-len,tip);
    ctx.bezierCurveTo(-r*1.1,tip,-r*.88,r*.69,-r*.18,r*.74);
    ctx.lineTo(-r*.18,-r*.74);
    ctx.bezierCurveTo(-r*.88,-r*.69,-r*1.1,-tip,-len,-tip);
    ctx.closePath();
    ctx.fillStyle = stops(ctx.createLinearGradient(-len,0,0,0), [
      [0,cfg.ink],[.68,color],[1,blend(color,'#000020',.35)]]);
    ctx.fill();
    ctx.restore();
  }
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(angle);
  ctx.scale(1+.23*amount,1-.14*amount);
  ctx.rotate(-angle);
  orb(0,0,r,color);
  ctx.restore();
}
function greeting() {
  ctx.font = '500 216px ' + typeface;
  const fontSize = Math.min(216, 216*764/ctx.measureText(cfg.greeting).width);
  ctx.font = '500 ' + fontSize + 'px ' + typeface;
  const m = ctx.measureText(cfg.greeting);
  const x = 600 - (m.width+126)/2;
  const y = 450 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent)/2;
  return {x,y,w:m.width, dotX:x+m.width+76};
}
function drawInk(t) {
  const mark = greeting();
  if (t < 3.82) {
    const grow = smooth(.54,1.19,t);
    const reveal = smooth(1.05,2.91,t);
    const pinch = smooth(2.65,3.12,t);
    const zoom = 1 + .38 * Math.sin(Math.PI*reveal);
    const shrink = smooth(1.1,1.94,t);
    const r = 27 + 158*grow - 115*shrink - 26*pinch;
    const localX = mix(mark.x-9,mark.dotX,reveal);
    // 先把镜头放在墨珠上，再拉开到问候语的完整宽度。
    const x = mix(600,localX,smooth(1.04,2.94,t));
    ctx.save();
    ctx.translate(x,450);
    ctx.scale(zoom,zoom);
    ctx.translate(-localX,-450);
    if (reveal > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(-200,0,localX+200,900);
      ctx.clip();
      ctx.fillStyle = cfg.ink;
      ctx.fillText(cfg.greeting,mark.x,mark.y);
      ctx.restore();
    }
    const stretch = smooth(1.07,1.66,t)*(1-smooth(2.67,3.16,t));
    nib(localX,450,r,0,stretch,cfg.ink,true);
    ctx.restore();
    return;
  }

  const climb = smooth(3.82,6.56,t);
  const roll = smooth(9.08,11.48,t);
  const p = crest*climb + (releaseAt-crest)*roll;
  const anchor = point(p);
  const glide = smooth(3.82,5.94,t);
  const rise = smooth(5.12,6.54,t);
  const spin = smooth(8.66,9.66,t);
  const zoom = 1 + 1.82*glide - .82*rise + 1.01*spin;
  const x = mix(mark.dotX,600,glide) + 42*Math.sin(roll*TAU);
  const y = 450 - 115*glide + 242*rise - 127*spin - 45*Math.sin(roll*TAU);
  const drift = smooth(11.24,11.86,t);
  const ax = x-1020*drift, ay = y+825*drift;
  // 让问候语和第一笔在同一世界坐标系下滑出画面。
  if (t < 6.58) {
    ctx.save();
    ctx.globalAlpha = 1-smooth(5,5.76,t);
    ctx.translate(ax+(stroke[0].x-anchor.x)*zoom,ay+(stroke[0].y-anchor.y)*zoom);
    ctx.scale(zoom,zoom);
    ctx.fillStyle = cfg.ink;
    ctx.fillText(cfg.greeting,mark.x-mark.dotX,mark.y-450);
    ctx.restore();
  }
  const pull = smooth(3.83,4.24,t) * (1-smooth(6.08,6.54,t));
  const glass = smooth(9.1,9.68,t);
  const jump = smooth(11.24,11.71,t);
  const center = smooth(11.65,12.52,t);
  const bx = x + 149*jump*(1-center);
  const by = y - 130*jump*(1-center);
  const radius = 44 + 14*pull - 9*rise + 37*spin +
    161*smooth(11.39,11.96,t) - 167*smooth(12.04,12.55,t);
  const orange = smooth(11.78,12.42,t);
  drawStroke(p,anchor,ax,ay,zoom,radius,pull);
  fan(t,x,y);
  if (t <= 9.1) nib(x,y,radius,anchor.angle,pull,cfg.ink);
  else orb(bx,by,radius,blend(cfg.ink,cfg.accent,orange),
    glass*(1-smooth(12.23,12.55,t)), -.23+(t-9.1)*4.28,
    148*jump*(1-center), 1-orange);
}
function drawSignOff(t) {
  const start = smooth(24.95,25.45,t);
  const progress = smooth(25.39,27.04,t);
  const p = mix(releaseAt,1,progress);
  const anchor = point(p);
  const pullback = smooth(25.63,27.13,t);
  const zoom = mix(3.25,1,pullback);
  const x = mix(600,anchor.x,pullback);
  const y = mix(450,anchor.y,pullback);
  // 墨滴沿账号前进，再落到 Quist 的 i 上，收成一个橙色点。
  const release = smooth(26.75,27.26,t);
  const sign = smooth(27.05,28.06,t);
  const land = smooth(28.04,28.55,t);
  const color = blend(cfg.accent,cfg.ink,start*(1-release));
  const label = '@' + cfg.name;
  ctx.font = '600 65px ' + typeface;
  const measure = text => ctx.measureText(text).width;
  const len = measure(label), baseline = 657;
  const nameX = 600-len/2;
  const beforeI = label.slice(0,label.lastIndexOf('i'));
  const iMid = nameX + measure(beforeI) + measure('i')/2;
  const iTop = baseline - ctx.measureText('i').actualBoundingBoxAscent + .5;
  const px = mix(mix(x,nameX + len*sign + 14,release), iMid,land);
  const py = mix(mix(240,450,start),y,pullback);
  const dy = mix(mix(py,baseline-5,release)-67*Math.sin(Math.PI*sign),iTop,land)
     - 70*Math.sin(Math.PI*land);
  ctx.save();
  ctx.globalAlpha = smooth(26.99,27.17,t);
  ctx.beginPath();
  ctx.rect(nameX-8,baseline-85, 8+(len+7)*sign,116);
  ctx.clip();
  ctx.fillStyle = cfg.ink;
  ctx.fillText(label,nameX,baseline);
  // 以当前字体实际字高清除原生 i 的点，保留竖笔。
  ctx.fillStyle = '#fff';
  const iBar = baseline - ctx.measureText('x').actualBoundingBoxAscent - 1;
  ctx.fillRect(iMid-9,iTop-11,18,iBar-iTop+11);
  ctx.restore();
  const r = mix(48 + 39*Math.sin(Math.PI*start),8,smooth(25.41,27.2,t));
  const pressure = smooth(25.22,25.64,t)*(1-release);
  if (start > 0) drawStroke(p,anchor,x,y+(1-start)*965,zoom,r,pressure);
  nib(px,dy,r,anchor.angle,pressure,color);
}
