const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d', { alpha: false });
const artwork = [null, null, null, null];
const play = document.querySelector('button'), scrub = document.querySelector('input');
const exportMode = new URLSearchParams(location.search).has('render');
const duration = cfg.duration;
const sequence = [[12.55, drawInk], [16.15, drawIcons], [20.6, drawSurface],
                  [24.95, drawButton], [Infinity, drawSignOff]];
const clockText = t => String(Math.floor(t / 60)).padStart(2, '0') + ':' +
  String(Math.floor(t % 60)).padStart(2, '0');
let elapsed = 0, raf = 0, start = 0;
const exposure = document.createElement('canvas');
const accumulator = exposure.getContext('2d',{alpha:false});
window.setWidth = w => {
  canvas.width = w;
  canvas.height = w * .75;
};
function scene(t) {
  ctx.save();
  ctx.setTransform(canvas.width / 1200, 0, 0, canvas.height / 900, 0, 0);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, 1200, 900);
  const draw = sequence.find(([end]) => t < end)[1];
  draw(t);
  ctx.restore();
}
// 快速跟拍和推拉时做短曝光采样。每次从当前时间重算，暂停、回拖和输出无历史残影。
function expose(t) {
  const fast = [[4.3,6.1],[8.6,9.19],[9.86,11.83],[12.54,12.91],
                [15.78,16.12],[19.8,20.31],[20.8,21.4],[25,26.9]];
  if (!fast.some(([a,b]) => t>=a && t<=b)) return scene(t);
  if (exposure.width !== canvas.width) {
    exposure.width = canvas.width;
    exposure.height = canvas.height;
  }
  for (let i=0; i<5; i++) {
    scene(t + (i-2)*.0018);
    accumulator.globalAlpha = 1/(i+1);
    accumulator.drawImage(canvas,0,0);
  }
  ctx.drawImage(exposure,0,0);
}
window.seek = seconds => {
  elapsed = Math.min(duration, Math.max(0, seconds));
  // 预留落版阅读时间。短片优先压缩运动，默认片长下即原时间轴。
  const stop = Math.min(duration * .14, 2.35);
  const t = elapsed < duration - stop ? 28.55 * elapsed / (duration - stop) : 28.55;
  expose(t);
  if (!exportMode) {
    scrub.value = elapsed;
    document.querySelector('output').textContent = clockText(elapsed) + ' / ' + clockText(duration);
  }
};
function pause() {
  cancelAnimationFrame(raf);
  raf = 0;
  play.setAttribute('aria-label', elapsed >= duration ? '重播' : '播放');
  play.querySelector('path').setAttribute('d', 'M5 2L22 12L5 22Z');
}
function step(now) {
  window.seek((now - start) / 1000);
  if (elapsed >= duration) pause();
  else raf = requestAnimationFrame(step);
}
function toggle() {
  if (raf) return pause();
  if (elapsed >= duration) window.seek(0);
  start = performance.now() - elapsed * 1000;
  play.setAttribute('aria-label', '暂停');
  play.querySelector('path').setAttribute('d', 'M4 3H10V21H4Z M14 3H20V21H14Z');
  raf = requestAnimationFrame(step);
}
window.ready = (async () => {
  document.documentElement.style.setProperty('--ink', cfg.ink);
  document.title = cfg.name + ' · 墨滴小传';
  canvas.setAttribute('aria-label', [cfg.greeting, cfg.name, cfg.role].join(' '));
  await Promise.all(cfg.artwork.map(async (url, i) => {
    if (!url) return;
    const img = new Image();
    img.src = url;
    try { await img.decode(); }
    catch { throw new Error('第 ' + (i+1) + ' 张作品图解码失败'); }
    artwork[i] = img;
  }));
  await document.fonts.ready;
  prepareStroke();
  scrub.max = duration;
  window.seek(0);
  if (exportMode) return;
  play.onclick = toggle;
  canvas.onclick = toggle;
  scrub.oninput = () => {
    pause();
    window.seek(Number(scrub.value));
  };
  document.addEventListener('keydown', e => {
    if (e.code === 'Space' && e.target !== play) { e.preventDefault(); toggle(); }
  });
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) toggle();
})();
window.ready.catch(e => {
  const message = document.querySelector('#error');
  message.textContent = e.message;
  message.hidden = false;
});
