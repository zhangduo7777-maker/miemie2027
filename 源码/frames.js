// One complete WebP drawing per frame. Only decode the current outfit.
// Each entry is [pin offset x, pin offset y, offline image URL].
const folios = Object.create(null);
function loadFolios() {
  for (const key of ['hug', ...outfits]) {
    const entry = FLIPS[key], remote = !Array.isArray(entry);
    const frames = remote ? entry.frames : entry;
    if (!frames || frames.length !== 16) continue;
    atlas[key] = frames[0][2];
    folios[key] = frames.map(([dx, dy, url], index) => {
      let cached;
      return {
        dx,
        dy,
        get image() {
          if (!cached) {
            cached = new Image();
            cached.alt = '';
            cached.draggable = false;
            cached.className = 'inkFrame';
            cached.src = url || frames[index][2];
          }
          return cached;
        },
      };
    });
    if(remote)folios[key].pack=entry.pack;
  }
}
async function decodeSet14(key,set){
  if(set.pack){
    const response=await fetch(set.pack);
    if(!response.ok)throw Error('Animation unavailable');
    const rest=await response.json();
    if(rest.length!==15)throw Error('Incomplete animation');
    rest.forEach((src,i)=>FLIPS[key].frames[i+1][2]=src);
    set.pack=null;
  }
  return Promise.all(set.map(frame=>frame.image.decode()));
}
function warmCostume(body) {
  const key = body?.dataset.look,
    set = folios[key];
  if (!set || set.decoding) return set?.decoding;
  set.decoding = decodeSet14(key,set)
    .then(() => {
      set.warm = true;
      return true;
    })
    .catch(() => {
      set.decoding=null; // A temporary network failure can be retried.
      return false;
    });
  return set.decoding;
}
// Milliseconds per drawing. Hold the expressive pose longer, then settle.
// Frame zero is shared between actions and is also the export portrait.
const inkCues = {
  snuggle: [
    [1, 120],
    [2, 146],
    [3, 390],
    [2, 154],
    [1, 145],
  ],
  listen: [
    [5, 118],
    [6, 190],
    [7, 425],
    [6, 198],
    [5, 130],
  ],
  greet: [
    [9, 118],
    [10, 126],
    [11, 275],
    [10, 113],
    [11, 183],
    [10, 123],
    [9, 136],
  ],
  nod: [
    [1, 90],
    [2, 123],
    [3, 210],
    [2, 107],
    [1, 115],
  ],
  nap: [
    [13, 140],
    [14, 190],
    [15, 800],
    [14, 236],
    [13, 122],
  ],
  peek: [
    [5, 114],
    [6, 590],
    [5, 128],
  ],
  blink: [[1, 160]],
  settle: [
    [1, 165],
    [2, 350],
    [1, 182],
  ],
};
function cueFor(gesture) {
  if (['tired', 'read'].includes(gesture)) return 'nap';
  if (['tilt', 'tickle', 'paint'].includes(gesture)) return 'listen';
  if (['wave', 'travel', 'happy', 'cake'].includes(gesture)) return 'greet';
  if (['run', 'kick', 'drink', 'sip'].includes(gesture)) return 'nod';
  return 'snuggle';
}
let inkTimer,
  idleTimer,
  activeInk,
  idleIndex = 0;
function showInk(body, index) {
  const frame = folios[body.dataset.look]?.[index];
  if (!frame) return;
  const prev = body.querySelector('.inkFrame');
  if (prev) prev.remove();
  if (index) body.querySelector('.actualPet').after(frame.image);
  body.classList.toggle('inMotion', !!index);
  const pin = body.querySelector('.sheepPin');
  if (pin)
    pin.style.transform = index
      ? 'translate(' + (frame.dx / 66) * 100 + '%,' + (frame.dy / 66) * 100 + '%)'
      : '';
  body.dataset.frame = String(index);
}
function stopPetClock() {
  clearTimeout(idleTimer);
  clearTimeout(inkTimer);
  if (activeInk) {
    const { body, el } = activeInk;
    activeInk = null;
    showInk(body, 0);
    el.playing = false;
    el.pending = null;
    delete el.dataset.gesture;
    for (const item of el.querySelectorAll('.petToken')) item.remove();
  }
}
// Ease out of a quiet pose before responding to a touch.
function wakeFrames(body) {
  const current = Number(body.dataset.frame);
  if (!current || !activeInk || activeInk.body !== body) return [];
  const base = current - (current % 4);
  const steps = [];
  for (let i = current - 1; i > base; i--) steps.push([i, 62]);
  steps.push([0, 58]);
  return steps;
}
function playInk(body, cue, done, lead = []) {
  const el = body.closest('.pet'),
    source = [...lead, ...inkCues[cue]];
  clearTimeout(idleTimer);
  let step = 0;
  const session = (activeInk = { body, el });
  function nextFrame() {
    if (activeInk !== session) return;
    if (!body.isConnected || document.hidden || S.still || petMotion.matches) {
      stopPetClock();
      return;
    }
    if (step === source.length) {
      showInk(body, 0);
      activeInk = null;
      schedulePet();
      if (done) done();
      return;
    }
    const [index, hold] = source[step++];
    showInk(body, index);
    inkTimer = setTimeout(nextFrame, hold);
  }
  if (folios[body.dataset.look].warm) nextFrame();
  else
    warmCostume(body).then((ok) => {
      if (activeInk !== session) return;
      if (ok) nextFrame();
      else {
        activeInk = null;
        if (done) done();
      }
    });
}
function idlePet() {
  const el = $('.pet'),
    body = el?.querySelector('.doll');
  if (!body || !folios[body.dataset.look] || document.hidden || S.still || petMotion.matches) return;
  const rect = el.getBoundingClientRect();
  if (el.playing || sheet.open || rect.bottom < 0 || rect.top > innerHeight || el.strokeStart)
    return schedulePet();
  let hour=new Date().getHours();
  const cues =S.timer?['settle','blink']:hour>=22||hour<6?['settle','nap','blink']:
    body.dataset.look !== 'hug'
      ? ['blink', 'settle', 'blink', 'nap']
      : ['peek', 'settle', 'peek', 'nap'];
  if(el.classList.contains('berry13')){
  let alternate=S.timer?'read':hour>=22||hour<6?'tired':['wave','tilt','travel','paint','stroke'][[0,3,4,1,2][idleIndex++%5]];
  petMoment13(alternate,1);
 }
 playInk(body, cues[idleIndex++ % cues.length]);
}
function schedulePet() {
  clearTimeout(idleTimer);
  const body = $('.pet .doll');
  if (!body || !folios[body.dataset.look] || document.hidden || S.still || petMotion.matches) return;
  queueMicrotask(() => {
    if (body.isConnected) warmCostume(body);
  });
  idleTimer = setTimeout(idlePet, 11000 + Math.random() * 13000);
}
function resetPetClock() {
  stopPetClock();
  schedulePet();
}
document.addEventListener('visibilitychange', resetPetClock);
petMotion.addEventListener?.('change', resetPetClock);
