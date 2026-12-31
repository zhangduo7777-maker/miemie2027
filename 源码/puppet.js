const petMotion = matchMedia('(prefers-reduced-motion: reduce)');
// A stroke works with a finger or a mouse. Never track gaze or re-draw the animal.
document.addEventListener('pointerdown', (e) => {
  const el = e.target.closest('.pet');
  if (el) el.strokeStart = { x: e.clientX, y: e.clientY, id: e.pointerId };
});
document.addEventListener('pointermove', (e) => {
  const el = e.target.closest('.pet'),
    s = el?.strokeStart;
  if (!s || s.id !== e.pointerId || !e.buttons || el.playing) return;
  const r = el.getBoundingClientRect();
  if (s.y > r.top + 0.45 * r.height || Math.abs(e.clientX - s.x) < 12 || Math.abs(e.clientY - s.y) > 15)
    return;
  el.strokeStart = null;
  el.rubbed = performance.now();remember13(0);
  react('stroke', '好暖和呀。', s.x < r.left + 0.5 * r.width ? -1 : 1);
});
function touchPet(e, el) {
  el.strokeStart = null;
  if (!e.detail) return talk();
  if (performance.now() - el.rubbed < 800) return;
  const r = el.getBoundingClientRect(),
    x = (e.clientX - r.left) / r.width,
    y = (e.clientY - r.top) / r.height,
    side = x < 0.5 ? -1 : 1;
  const key =
    y < 0.29
      ? 'stroke'
      : y > 0.8
        ? 'kick'
        : Math.abs(x - 0.5) > 0.25
          ? 'tickle'
          : y > 0.65
            ? 'wave'
            : '';
  if (!key || (el.lastTouchKey === key && Date.now() - el.lastTap < 5200)) {
    el.lastTouchKey = '';
    return talk();
  }
  remember13(({stroke:0,wave:1,tickle:5,kick:6})[key]);
  el.lastTouchKey = key;
  el.lastTap = Date.now();
  const lines = {
    stroke: ['分你一朵软乎乎的云。', '今天也辛苦啦。', '在这里歇一会儿吧。'],
    kick: ['小小一步，也算数。', '等你忙完，一起去散步吧。'],
    tickle: ['听见啦。', '有件小事想和你说。'],
    wave: ['碰个蹄！', '给你一个小小的击掌。'],
  }[key];
  const index = el[key + 'Count'] || 0;
  el[key + 'Count'] = index + 1;
  react(key, lines[index % lines.length], side);
}

for (const event of ['pointercancel', 'pointerup'])
  document.addEventListener(event, () => {
    const el = $('.pet');
    if (el) el.strokeStart = null;
  });
