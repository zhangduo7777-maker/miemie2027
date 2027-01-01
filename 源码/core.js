const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)],
  app = $('#app'),
  sheet = $('#sheet'),
  notice = $('#notice');
// iOS 15.0–15.3 and older embedded browsers. Only plain journal
// objects and arrays are cloned here (the same schema as a JSON backup).
if(typeof window.structuredClone!=='function')window.structuredClone=value=>
  value===undefined?value:JSON.parse(JSON.stringify(value));
if(!Array.prototype.at)Object.defineProperty(Array.prototype,'at',{
  configurable:true,writable:true,value:function(i){
    i=Math.trunc(Number(i)||0);return this[i<0?this.length+i:i];
  }
});
// Apply the fallback only to our two dialogs, leaving native modal handling intact.
function prepareDialog14(el){
  if(typeof el.showModal==='function'&&typeof el.close==='function')return;
  const shade=document.createElement('div');
  shade.className='modalShade14';
  el.classList.add('fallback14');
  el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
  el.setAttribute('tabindex','-1');
  let prev;
  el.showModal=()=>{
    if(el.hasAttribute('open'))return;
    prev=document.activeElement;
    el.parentNode.insertBefore(shade,el);
    el.setAttribute('open','');el.open=true;
    document.body.classList.add('modalOpen14');
    el.focus({preventScroll:true});
  };
  el.close=()=>{
    if(!el.hasAttribute('open'))return;
    el.removeAttribute('open');el.open=false;shade.remove();
    document.body.classList.toggle('modalOpen14',!!document.querySelector('dialog[open]'));
    if(prev&&prev.isConnected)prev.focus({preventScroll:true});
    setTimeout(()=>el.dispatchEvent(new Event('close')),0);
  };
  el.addEventListener('keydown',e=>{
    if(e.key!=='Escape')return;
    e.preventDefault();
    if(el.dispatchEvent(new Event('cancel',{cancelable:true})))el.close();
  });
}
prepareDialog14(sheet);
const E = (x) =>
  String(x ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 9),
  list = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join(''),
  sum = (a) => a.reduce((n, x) => n + (Number(x) || 0), 0),
  pad = (x) => String(x).padStart(2, '0'),
  minDate = '2026-01-01',
  maxDate = '2027-12-31',
  clamp = (x, l = 0, h = 100) => Math.max(l, Math.min(h, x));
const iso = (d) => d.toISOString().slice(0, 10),
  plus = (d, n) => iso(new Date(Date.parse(d) + n * 86400000)),
  wk = (d) => (new Date(d).getUTCDay() + 6) % 7,
  mon = (d) => d.slice(0, 7),
  week = (d) => plus(d, -wk(d)),
  validDay = (d) =>
    typeof d == 'string' &&
    /^202[67]-\d\d-\d\d$/.test(d) &&
    Number.isFinite(Date.parse(d)) &&
    plus(d, 0) === d,
  md = (d) => Number(d.slice(5, 7)) + '月' + Number(d.slice(8)) + '日',
  wd = '一二三四五六日',
  today = () => {
    if (demo) return '2027-04-18';
    let n = new Date(),
      d = iso(new Date(+n - n.getTimezoneOffset() * 60000));
    return d < minDate ? minDate : d > maxDate ? maxDate : d;
  };
const I = (n, s = 19) =>
    `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${penIcons[n] || ''}</svg>`,
  B = (a, l, c = '', v = '', attr = '') =>
    `<button type="button" class="${c}" data-a="${a}" data-v="${E(v)}" ${attr}>${l}</button>`,
  icon = (a, n, label, v = '', c = 'round') =>
    B(a, I(n), c, v, `aria-label="${label}" title="${label}"`),
  tag = (l) => `<span class="tag">${l}</span>`,
  meter = (p) => `<div class="meter"><b style="width:${clamp(p)}%"></b></div>`,
  tabs = (a, opts, val) =>
    `<div class="tabs">${opts.map((l, i) => B(a, l, i === val ? 'on' : '', i)).join('')}</div>`,
  title = (n, t, right = '') => `<div class="row cap">${I(n)}<h3>${t}</h3>${right}</div>`,
  field = (l, s) => `<label>${l}${s}</label>`,
  input = (name, v = '', ph = '', x = '') =>
    `<input name="${name}" value="${E(v)}" placeholder="${E(ph)}" ${x}>`,
  dateField = (name, v) => input(name, v, '', `type="date" required min="${minDate}" max="${maxDate}"`),
  opts = (a, v) =>
    a
      .map(
        ([k, l]) =>
          `<option value="${E(k)}" ${String(k) === String(v) ? 'selected' : ''}>${E(l)}</option>`,
      )
      .join(''),
  select = (k, o, v) => `<select name="${k}">${opts(o, v)}</select>`,
  submit = (s = '保存') => `<button class="primary wide" type="submit">${s}</button>`,
  empty = (s) => `<div class="empty">${s}</div>`,
  block = (s, c = '') => `<section class="card ${c}">${s}</section>`,
  gap = (a, b) => `<div class="row spread">${a}${b}</div>`;
const key = 'sheep.2027.v14',
  demo = location.hash === '#example',
  actions = {},
  dims = ['身体', '心情', '事业', '财务', '亲密关系', '家人朋友', '学习', '体验'],
  colors = ['#438164', '#ac6848', '#537aa7', '#b57b24', '#bd6980', '#9471a6', '#588e91', '#778e3c'],
  icons = ['Footprints', 'Sun', 'Flag', 'Coins', 'Heart', 'HandHeart', 'BookOpen', 'Trees'];
function fresh() {
  return {
    step: 0,
    name: '',
    pet: '糯米',
    answers: Array(16).fill(0),
    base: [],
    checks: {},
    goals: [],
    tasks: [],
    days: {},
    orders: {},
    notes: {},
    focus: [],
    bank: 0,
    buys: [],
    treats: [],
    redeemed: [],
    origins: {},
    yearVersion: 1,
    joined:today(),prizes:{},edition:14,facts:{},targets:[],reviews:{},rooms:{},warm:true,planner:{},
    wear: {head:'berry'},
    owned: ['berry'],
    place: {},
    room: 0,
    floor: 0,
    wall: 0,
    rug: 0,
    curtain: 0,
  };
}
let S = fresh(),
  corrupt = false,
  storageOK = true,
  lastRaw = null,
  day = today(),
  page = 0,
  filter = 0,
  mode = 1,
  roomTab = 0,
  focusGoal = '',
  editPlace = '',
  radarMonth = mon(day),
  undoAction,
  toastId,
  popSubmit,
  photoCache = new Map(),
  poseIndex = 0,
  renderNo = 0;
const dayData = (d) => S.days[d] || {},
  editDay = (d) => (S.days[d] ??= {}),
  roomState = () => S,
  goal = (id) => S.goals.find((g) => g.id === id),
  task = (id) => S.tasks.find((t) => t.id === id),
  done = (t,d) => t.group14 ? +groupDone14(t,d) : t.log[d]?.amount||0,
  complete = (t, d) => d<=today() && (t.group14 ? groupDone14(t,d) : done(t,d)>=need14(t,d)),
  records = () => rows14(),
  events = (d) => records().filter((r) => r.d === d),
  linked = (g) => rows14(g.id),
  progress = (g) => {
    if (isJourney(g)) return g.stages.filter(z => stageDone(g,z)).length;
    const rs = counted(g);
    if (g.unit !== '天') return rounded(g.start + sum(rs.map((r) => r.value)));
    const perDay = new Map();
    for (const r of rs) if (r.value) perDay.set(r.d, Math.max(perDay.get(r.d) || 0, r.value));
    return g.start + sum([...perDay.values()]);
  },
  percent = (g) => Math.floor(100 * clamp(progress(g) / g.target, 0, 1) + 1e-9),
  xp = () => sum(records().map((r) => (r.legacy ? 0 : r.amount >= r.t.n ? 10 : 0))) + (S.xp || 0),
  level = () => 1 + Math.floor(xp() / 100),
  money = () => S.bank + Math.floor((xp() - (S.xp || 0)) / 5) - sum(S.buys.map((x) => x.cost)) - sum(S.redeemed.map(x => x.cost)),
  minutes = (d) => sum(S.focus.filter((x) => x.d === d).map((x) => x.min));
function due(t, d) {
  return (
    !!t.log[d] ||
    (!t.stopped && !t.paused && !goal(t.g)?.state &&
      d >= t.from &&
      d <= t.until &&
      !t.skip.includes(d) &&
      (t.repeat === 'once' ? d === t.from : t.repeat === 'daily' || t.weekdays.includes(wk(d))))
  );
}
function tasksOn(d) {
  let order = S.orders[d] || [];
  let rank = (t) => (order.includes(t.id) ? order.indexOf(t.id) : 99999);
  return S.tasks
    .filter((t) => due(t, d))
    .sort(
      (a, b) => rank(a) - rank(b) || (a.time || '99').localeCompare(b.time || '99') || b.high - a.high,
    );
}
function toast(s, fn) {
  (sheet.open ? sheet : document.body).appendChild(notice);
  clearTimeout(toastId);
  undoAction = fn;
  notice.innerHTML = E(s) + (fn ? B('undo', '撤销') : '');
  notice.className = 'show';
  toastId = setTimeout(() => {
    notice.className = '';
    undoAction = null;
  }, fn?9000:4200);
}
function save() {
  if(undoAction){undoAction=null;notice.className=''}
  if(!past14())snapshotRoom();
  if (demo) {
    try {
      sessionStorage.setItem(key + '.sample', JSON.stringify(S));
    } catch {
      storageOK = false;
    }
    return;
  }
  try {
    if (corrupt || localStorage.getItem(key) !== lastRaw) throw Error();
    let v = JSON.stringify(S);
    localStorage.setItem(key, v);
    lastRaw = v;queueSafetyCopy(v);
    storageOK = true;
  } catch {
    storageOK = false;
    toast('未能写入本机，请先备份，检查多窗口或存储权限');
  }
  document.body.classList.toggle('unsafe', !storageOK);warning14();
}
function pop(heading, body, fn) {
  document.body.appendChild(notice);
  popSubmit = fn;
  sheet.innerHTML = `<div class="row spread top"><h2>${heading}</h2>${icon('close', 'X', '关闭')}</div><form>${body}</form>`;
  if (!sheet.open) sheet.showModal();
  sheet.scrollTop = 0;
  hydrate();
}
function closePop() {
  document.body.appendChild(notice);
  sheet.close();
  sheet.innerHTML = '';
  popSubmit = null;
}
function ask(t, s, ok, label = '确认') {
  pop(t, `<p>${E(s)}</p>${submit(label)}`, ok);
}
function commit(msg, undo) {
  if(S.step===6) {if(!past14())syncLife13(day);syncWins();unlock();clean14();}
  save();
  closePop();
  render();
  if (msg && storageOK) toast(msg, undo);
}
function go(n) {
  if(S.step===6 && page!==n)scroll14[page+'|'+day]=scrollY;
  if(page===0&&n!==0){arranging=closeup=false}
  away12=false;page = n; if(n===1)radarMonth=mon(day);
  if(n===2)radarMonth=mon(day);
  focusGoal = '';
  editPlace = '';
  closePop();
  render();
  if(S.step===6&&!S.still&&!petMotion.matches&&$('.pet')) {
    const el=$('.pet');
    requestAnimationFrame(()=>{if(el.isConnected&&!sheet.open&&!el.playing)react(['wave','happy','tilt','paint','hug'][n])});
  }
  window.scrollTo(0,scroll14[n+"|"+day]||0);
}
const download = (blob, name) => {
  let a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
};
Object.assign(actions, {
  close: () => requestCloseFinal(),
  undo() {
    let fn = undoAction;
    notice.className = '';
    undoAction = null;
    fn?.();
  },
  nav(v) {
    
    if(page!==+v)tabs14[page]={growTab,mode,exploreTab,roomTab};
    if (+v === 3) mode = 3;
    if (+v === 1) growTab = 0; if(+v===2) exploreTab=0;
    if (+v === 2) radarMonth = mon(day);
    let tab=tabs14[+v];if(tab&&page!==+v){if(+v===1)growTab=tab.growTab;if(+v===2)exploreTab=tab.exploreTab;if(+v===3)mode=tab.mode;if(+v===4)roomTab=tab.roomTab}
    go(+v);
  },
  choose(d) {
    day = d;
    go(0);
  },
  pet() {
    return talk();
  },
  share(v) {
    share(v);
  },
});
