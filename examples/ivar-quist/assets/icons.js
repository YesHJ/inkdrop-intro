// artwork[0..3] 可分别传已解码的 Image，按中心裁方、圆角显示。null 使用下方原创图标。
// 自带作品配套手绘线条；导入图片先勾画相框，避免误配默认图标。
function drawIcons(t) {
  const c = ctx, orange = cfg.accent, tau = Math.PI * 2;
  const tile = 'M0 -94 H50 Q94 -94 94 -50 V50 Q94 94 50 94 H-50 Q-94 94 -94 50 V-50 Q-94 -94 -50 -94 Z';
  const outlines = [
    [tile, 'M-37 -42 L-54 40 M-18 -1 A34 34 0 1 1 -18 -.9 M19 0 L53 46'],
    ['M0 -94 H38 Q44 -94 44 -88 V-45 L66 15 L0 104 L-66 15 L-44 -45 V-88 Q-44 -94 -38 -94 Z',
     'M-44 -45 H44 M0 104 V23 A11 11 0 1 1 .1 23'],
    ['M0 -92 H35 V-50 L60 -68 L119 -33 L32 84 Q0 115 -32 84 L-119 -33 L-60 -68 L-35 -50 V-92 Z',
     'M-35 -50 V72 Q-35 94 0 94 Q35 94 35 72 V-50 M-35 -24 H35 M0 55 A10 10 0 1 1 -.1 55'],
    [tile, 'M-63 -15 L-8 -55 Q0 -61 8 -55 L63 -15 V50 H-63 Z M-63 -15 L0 24 L63 -15'],
  ];
  artwork.forEach((image,i) => {
    if (image) outlines[i] = [tile, 'M-61 45 L-21 3 L9 35 L35 10 L62 45 Z M39 -48 A13 13 0 1 1 38.9 -48'];
  });
  const pulse = (p, a, b) => Math.sin(Math.PI * smooth(a, b, p));
  const split = smooth(12.55, 12.91, t), join = smooth(15.72, 16.15, t);
  const unit = Math.hypot(c.getTransform().a, c.getTransform().b);
  function gradient(x, y, X, Y, ...colors) {
    const g = c.createLinearGradient(x, y, X, Y);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  }
  function paint(path, color, edge, w = 1) {
    if (typeof path === 'string') path = new Path2D(path);
    c.fillStyle = color;
    c.fill(path);
    if (edge) { c.lineWidth = w; c.strokeStyle = edge; c.stroke(path); }
  }
  function box(x, y, w, h, r, ...style) {
    const p = new Path2D(); p.roundRect(x, y, w, h, r); paint(p, ...style);
  }
  function dot(x, y, r, ...style) {
    const p = new Path2D(); p.arc(x, y, r, 0, tau); paint(p, ...style);
  }
  function lift(blur, y, color, draw) {
    c.save();
    c.shadowColor = color; c.shadowBlur = blur * unit; c.shadowOffsetY = y * unit;
    draw(); c.restore();
  }
  const silver = () => gradient(-48, 0, 48, 0, '#716e68', '#fff', '#cdcac5', '#fbfbff', '#817a75');
  function base(dark) {
    const bg = dark ? ['#444452', '#12121b', '#242125'] : ['#ffb36d', orange, '#cf4821'];
    lift(20, 17, dark ? '#382c2d38' : orange + '61', () =>
      box(-94, -92, 188, 190, 46, dark ? '#100e15' : '#b94719'));
    box(-94, -94, 188, 188, 46, gradient(-45, -95, 56, 105, ...bg), '#0002');
    box(-91, -91, 182, 182, 43, '#fff0', gradient(0, -91, 0, 91, '#fffb', '#fff0', '#fff4'), 1.7);
  }
  // 与工作区 IvarQuist 字标相同的 IQ 几何轮廓，动态加上铝质倒角和掠光。
  function monogram(p) {
    base(true);
    c.save();
    c.beginPath();
    c.roundRect(-94,-94,188,188,46);
    c.clip();
    const sheen = pulse(p,.06,.93);
    const wash = c.createRadialGradient(14,88,0,14,88,146);
    wash.addColorStop(0,'#355affc9');
    wash.addColorStop(.6,'#1f32bb50');
    wash.addColorStop(1,'#07125700');
    c.fillStyle = wash;
    c.fillRect(-94,-94,188,188);
    c.translate(-64, -50 - 5*sheen);
    c.scale(2.49,2.49);
    const letterI = new Path2D('M7 3h8L8 36H0z');
    const letterQ = new Path2D();
    letterQ.arc(32,19.5,17.35,0,tau);
    letterQ.moveTo(41.65,19.5);
    letterQ.arc(32,19.5,9.65,0,-tau,true);
    const tail = new Path2D('M28 20h10l14 18H42z');
    const block = (col) => {
      paint(letterI,col); paint(letterQ,col); paint(tail,col);
    };
    c.save();
    c.translate(.2,1.2);
    lift(8,7,'#030624d0',()=>block('#7883ac'));
    c.restore();
    const at = -8 + 77 * smooth(.08,.82,p);
    block(gradient(at-44,-18,at+26,29,'#a8b1ce','#ffffff','#ccd8f2','#fcfcff','#b4c4db'));
    c.restore();
    const dotX = 46 - 8 * sheen;
    lift(12,1,orange,()=>dot(dotX,-53,6+2*sheen,gradient(dotX-3,-59,dotX+3,-47,'#ffc790',orange)));
  }
  function nib(p) {
    c.rotate(.58 + .19 * Math.sin(p * tau * 1.7) * (1 - p));
    lift(13, 11, '#893c2244', () => {
      box(-44, -94, 88, 62, 13, gradient(-44, 0, 44, 0, '#14131c', '#464753', '#10101e', '#38343a'));
      paint('M-42 -44 L-66 15 L0 104 L66 15 L42 -44 Z',
        gradient(-65, 15, 60, -5, '#d0491c', orange, '#ffb355', orange, '#c33b19'), '#be4d22', 1.5);
    });
    paint('M-42 -43 L-66 15 L0 104 L-49 11 Z', '#fff6');
    paint('M42 -43 L66 15 L0 104 L52 11 Z', '#8c230933');
    paint('M-2 10 L0 103 L2 10 Z', '#6b290e');
    dot(0, 10, 11, '#301914', '#ffcb8d', 2);
    box(-48, -54, 96, 14, 5, silver(), '#0003');
    box(-43, -63, 86, 3, 1, silver());
  }
  function swatches(p) {
    c.translate(0, 65);
    const spread = .57 + .18 * pulse(p, 0, .94);
    [ ['#8e2c56','#ed5876','#ffb49e'], ['#e58612','#ffc037','#ffe299'], [orange,'#ff9659','#ffd4b7'] ]
      .forEach((colors, j) => {
        c.save(); c.rotate([-spread, spread, .13 * Math.sin(p * tau)][j]);
        lift(12, 8, '#80402d44', () => box(-36, -156, 72, 185, 13, '#fffdf9', '#c5b6ad', 1.5));
        colors.forEach((color, k) => box(-31, -150 + k * 41, 62, 39, 4,
          gradient(-30, -150, 30, 15, color, color, '#fff7e5')));
        c.restore();
      });
    dot(0, 0, 13, gradient(-10, -10, 10, 10, '#ad9b8a', '#fff', '#8e7d74'), '#948e86');
    dot(0, 0, 6, '#726557');
  }
  function letter(p) {
    base(false);
    lift(9, 8, '#80240566', () => paint('M-64 -13 L-9 -54 Q0 -62 9 -54 L64 -13 V49 H-64 Z', '#ac3e16'));
    c.save(); c.translate(0, -34 * pulse(p, .08, .98));
    box(-51, -43, 102, 82, 7, gradient(0, -43, 0, 27, '#fff', '#ecdcd2'));
    paint('M0 -20 C-15 -39 -34 -17 0 5 C34 -17 15 -39 0 -20', orange);
    c.restore();
    paint('M-64 -13 L0 23 L64 -13 V42 Q64 53 53 53 H-53 Q-64 53 -64 42 Z',
      gradient(-62, 18, 62, 18, '#fff', '#c7afa2', '#fff'));
    paint('M-63 48 L-8 13 Q0 8 8 13 L63 48 Q61 53 53 53 H-53 Q-61 53 -63 48',
      gradient(0, 11, 0, 53, '#fff', '#e5dfda'), '#fff9');
  }
  function sketch(i, u) {
    c.save(); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = orange; c.lineWidth = 5;
    outlines[i].forEach((d, j) => {
      const v = j ? smooth(.52, 1, u) : smooth(0, .52, u);
      if (!v) return;
      // 分笔取样，避免在各个 M 指令之间留下连线。
      const strokes = d.split(/(?=M)/).map(segment => {
        const node = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        node.setAttribute('d', segment);
        return [node, node.getTotalLength()];
      });
      let left = v * strokes.reduce((total, [, length]) => total + length, 0);
      for (const [node, length] of strokes) {
        if (left <= 0) break;
        const end = Math.min(length, left);
        c.beginPath();
        for (let k = 0; k < end; k += 4) {
          const a = node.getPointAtLength(k);
          c.lineTo(a.x + Math.sin(k * .12), a.y + Math.sin(k * .075));
        }
        const tip = node.getPointAtLength(end);
        c.lineTo(tip.x, tip.y); c.stroke();
        if (left < length) dot(tip.x, tip.y, 7, orange);
        left -= length;
      }
    });
    c.restore();
  }
  const render = [monogram, nib, swatches, letter];
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 260, offset = i * .045;
    const u = clamp((t - 12.94 - offset) / .87);
    const fill = smooth(13.84 + offset, 14.26 + offset, t);
    const p = clamp((t - 14.32 - offset) / 1.2);
    const size = (1 + .07 * pulse(fill, .54, 1)) * (1 - smooth(0, .7, join));
    if (u > 0 && size > 0) {
      c.save(); c.translate(600 + x * (1 - join), 450); c.scale(size, size);
      if (fill < 1) {
        c.save(); c.globalAlpha = 1 - fill; if (i === 1 && !artwork[i]) c.rotate(.58); sketch(i, u); c.restore();
        c.beginPath(); c.arc(0, 0, 170 * fill, 0, tau); c.clip();
      }
      if (fill > 0) {
        const image = typeof artwork !== 'undefined' && artwork[i];
        if (image) {
          const s = Math.min(image.naturalWidth, image.naturalHeight);
          c.rotate(.06 * Math.sin(p * tau)); base(false);
          c.beginPath(); c.roundRect(-94, -94, 188, 188, 46); c.clip();
          c.drawImage(image, (image.naturalWidth - s) / 2, (image.naturalHeight - s) / 2, s, s, -94, -94, 188, 188);
        } else render[i](p);
      }
      c.restore();
    }
    if (u < .02 && (i === 0 || split > 0)) {
      c.save(); if (i) c.globalAlpha = smooth(0, .16, split);
      const angle = i === 1 && !artwork[i] ? .58 : 0;
      orb(600 + (x + 94 * Math.sin(angle)) * split,
        450 - 94 * Math.cos(angle) * split - 28 * Math.sin(Math.PI * split),
        mix(66, 13, split) * (1 - smooth(0, .02, u)), orange);
      c.restore();
    }
    if (join > .16 && (i === 0 || join < 1)) {
      c.save(); if (i) c.globalAlpha = 1 - smooth(.88, 1, join);
      orb(600 + x * (1 - join), 450, 66 * smooth(.16, .63, join), orange);
      c.restore();
    }
  }
}
