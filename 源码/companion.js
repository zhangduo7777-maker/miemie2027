const tokens = {
  heart: `<path d="M50 90C-34 42 24-13 50 26C76-13 134 42 50 90" fill="url(#rose)"/><path d="M20 39Q22 24 35 26" fill="none" stroke="#ffe7d4" stroke-width="7"/>`,
  gleam: `<path fill="url(#gold)" stroke="#fff4c3" stroke-width="5" d="M50 4Q57 43 93 50Q57 57 50 96Q42 56 5 50Q43 43 50 4Z"/>`,
  drop: `<path fill="url(#blue)" stroke="#fff" d="M50 7C42 26 20 40 20 60C20 103 80 103 80 60C80 40 58 25 50 7Z"/><path d="M31 64Q29 55 37 49" stroke="#fff" stroke-width="6" fill="none"/>`,
  note: `<path fill="url(#jade)" stroke="#fff8da" d="M32 24L85 9V69C88 88 55 94 55 76Q55 62 73 62V33L43 42V79C40 99 9 98 10 81Q11 68 32 69Z"/>`,
  tea: `<path d="M70 34C110 25 98 77 70 65" fill="none" stroke="#fff9de" stroke-width="10"/><path fill="url(#jade)" d="M11 32H78Q83 89 45 89T11 32Z"/><ellipse cx="44" cy="32" rx="34" ry="11" fill="#945431" stroke="#fff4d5" stroke-width="5"/><path stroke="#fff" d="M33 23q-9-7 0-16m18 16q-9-8 0-16" stroke-width="5" fill="none"/>`,
  book: `<path fill="url(#blush)" d="M3 23Q30 17 50 31Q70 17 97 23V83Q73 76 50 90Q27 76 3 83Z"/><path fill="url(#milk)" d="M8 15Q30 9 50 23Q70 9 92 15V75Q73 68 50 82Q27 68 8 75ZM50 23V82"/><path stroke="#be8860" d="M17 32l21 5M17 46l21 5M61 37l21-5M61 51l21-5"/><path fill="#cf6a50" d="M68 14v20l6-8 6 5V12"/>`,
  sleep: `<path d="M19 22L77 16L27 81L84 74" fill="none" stroke="#fff" stroke-width="20"/><path d="M19 22L77 16L27 81L84 74" fill="none" stroke="#8f80ae" stroke-width="11"/>`,
  wonder: `<path d="M23 29C24-4 87 6 73 38Q69 47 51 55V61M51 83V84" fill="none" stroke="#fff" stroke-width="23"/><path d="M23 29C24-4 87 6 73 38Q69 47 51 55V61M51 83V84" fill="none" stroke="#af6139" stroke-width="14"/>`,
};
for (let [id, shape] of Object.entries(tokens)) atlas['fx' + id] = miniature(shape);
const gestureSets = {
  stroke: ['rest', 'heart'],
  kick: ['bounce', 'note'],
  tickle: ['hello', 'heart'],
  wave: ['hello', 'gleam', 'note'],
  hug: ['cuddle', 'heart', 'heart'],
  happy: ['bounce', 'gleam', 'starPin'],
  tilt: ['listen', 'wonder'],
  neutral: ['rest', 'budPin'],
  sad: ['cuddle', 'drop', 'heart'],
  mad: ['shake', 'drop'],
  sip: ['rest', 'tea'],
  drink: ['rest', 'drop', 'drop'],
  read: ['rest', 'book', 'gleam'],
  tired: ['rest', 'sleep', 'sleep'],
  kitty: ['cuddle', 'heart', 'sunPin'],
  run: ['bounce', 'note', 'note'],
  paint: ['listen', 'wingPin', 'gleam'],
  cake: ['bounce', 'starPin', 'heart'],
  travel: ['hello', 'wingPin', 'sunPin'],
};

// Fallback for costumes without a matching set of drawings. The painted face, fleece, hooves
// and clothing are kept intact throughout a reaction.
function motionFrames(type, side) {
  const steps = {
    rest: [
      [0, 0],
      [0.8, 0.8],
      [0, 0],
    ],
    shake: [
      [0, 0],
      [0, -1],
      [0, 1],
      [0, 0],
    ],
    hello: [
      [0, 0],
      [-1.3, 2.8],
      [-0.3, -1.4],
      [0, 0],
    ],
    listen: [
      [0, 0],
      [0, 3.7],
      [0, 3.7],
      [0, 0],
    ],
    cuddle: [
      [0, 0],
      [0.6, 2.5],
      [0.2, 1.9],
      [0, 0],
    ],
    bounce: [
      [0, 0],
      [0.8, 0],
      [-4, 1.5],
      [0.3, 0.2],
      [0, 0],
    ],
  }[type];
  return steps.map(([y, r]) => ({
    transform: `translateY(${y}%) rotate(${r * side}deg)`,
    easing: 'ease-in-out',
  }));
}
function react(p = 'happy', line = '', side = -1) {
  const el = $('.pet'),
    body = el?.querySelector('.doll');
  if (!body) return;
  if (el.playing) {
    if (line) el.pending = [p, line, side];
    return;
  }
  const label = $('.speech');
  if (label && line) {
    label.textContent = line;
    clearTimeout(el.wait);
    el.wait = setTimeout(() => {
      if (label.isConnected) label.textContent = page===0?hello14():page===4?greeting():sheepLine();
    }, 5200);
  }
  if (!body.animate || petMotion.matches || S.still || document.hidden) return;
  const lead = wakeFrames(body);
  if (activeInk) stopPetClock();
  const cue = folios[body.dataset.look] ? cueFor(p) : null;
  const [type, detail] = gestureSets[p] || gestureSets.happy,
    span = cue
      ? [...lead, ...inkCues[cue]].reduce((n, [, hold]) => n + hold, 0)
      : type === 'bounce'
        ? 850
        : 1050;
  el.playing = true;
  el.dataset.gesture = p;petMoment13(p,side);

  if (
    detail &&
    ['hug', 'happy', 'stroke', 'wave', 'run', 'cake', 'kitty', 'kick', 'travel','drink','sip','read','tired','paint','tilt','sad'].includes(p)
  ) {
    const item = new Image();
    item.className = 'petToken';
    item.alt = '';
    item.src = atlas['fx' + detail] || atlas[detail];
    if (side === 1) item.style.cssText = 'left:84%;top:32%';
    el.append(item);
    const fly = item.animate(
      [
        { opacity: 0, transform: 'translateY(12%)' },
        { opacity: 0.96, transform: 'translateY(-26%)', offset: 0.38 },
        { opacity: 0, transform: 'translateY(-110%)' },
      ],
      { duration: span, easing: 'ease-out' },
    );
    fly.onfinish = fly.oncancel = () => item.remove();
  }
  const finish = () => {
    el.playing = false;
    delete el.dataset.gesture;
    const next = el.pending;
    el.pending = null;
    if (el.isConnected && next) react(...next);
  };
  if (cue) return playInk(body, cue, finish, lead);
  const ride = body.animate(motionFrames(type, side), { duration: span });
  ride.onfinish = ride.oncancel = finish;
}
