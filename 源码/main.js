function example() {
  day = '2027-04-18';
  radarMonth = mon(day);
  Object.assign(S, {
    step: 6,
    joined:'2027-01-01',
    name: '小雨',
    base: [4, 5, 7, 3, 6, 7, 4, 5],
    owned: ['berry', 'clip', 'sunPin'],
    wear: { head: 'berry', pin: 'sunPin' },
    goals: ['规律运动', '读完12本书', '存下第一笔钱', '谈一场恋爱'].map((l, i) =>
      makeGoal(l, [0, 6, 3, 4][i]),
    ),
  });
  S.targets=[8,8,9,8,8,8,9,9];S.reviews['2027-04']=[4,4,3,4,4,4,3,3,4,3,4,4,4,5,3,4];
  let [sport, book, money, love] = S.goals; for(let g of S.goals)g.since=S.joined;
  for (let [name, time, g, days, n, v] of [
    ['整理春游照片', '10:00', null, 1, 1, 0],
    ['去公园慢跑', '16:00', sport, 1, 1, 1],
    ['和朋友看露天电影', '19:30', love, 1, 1, 0],
    ['喝水', '', null, 100, 8, 0],
    ['睡前读书', '22:00', book, 80, 1, 0],
    ['存入旅行基金', '', money, 1, 1, 2800],
    ['读完《小王子》', '', book, 1, 1, 1],
    ['散步 30 分钟', '', sport, 65, 1, 1],
  ]) {
    let i = S.tasks.length,
      from = i > 4 ? '2027-01-01' : days === 1 ? day : plus(day, 1 - days),
      t = newTask(name, from, g);
    Object.assign(t, {
      time,
      n,unit:i===3?'杯':'次',
      value: v,
      repeat: days > 1 ? 'daily' : 'once',
      dim: g?.dim ?? (i === 3 ? 0 : 7),
    });
    S.tasks.push(t);
    if (i > 6) t.stopped = true;
    for (let j = 0; j < days; j++) {
      if ([1, 2].includes(i) || (days > 1 && j % 3 === 1)) continue;
      let d = plus(from, j);
      t.log[d] = { title: name, dim: t.dim, value: v, amount: d === day && n > 1 ? 4 : n };
    }
  }
  // A folded example year, isolated from personal history.
  let firstTrip=makeGoal('去旅行',7);Object.assign(firstTrip,{since:'2027-01-01',name:'和妈妈去看一次海',end:'2027-03-13'});
  S.goals.push(firstTrip);
  firstTrip.stages.forEach((z,i)=>{
    let d=['2027-01-04','2027-02-19','2027-03-01','2027-03-13'][i],t=newTask(z.s,d,firstTrip);
    t.stageId=z.id;t.log[d]={amount:1,value:0,title:t.name,dim:7};S.tasks.push(t);
  });
  S.days['2027-03-13']={note:'风把围巾吹到了妈妈的脸上。她笑了好久。',mood:'hug',stickers:['travel']};
  for(let [name,dim,every] of [['午休晒一会太阳',1,3],['整理作品集',2,2],['记一笔开销',3,3],['约会散步',4,9],['和妈妈打电话',5,5],['给春天拍张照片',7,6]]){
    let t=newTask(name,'2027-01-02');Object.assign(t,{dim,repeat:'daily',stopped:true});
    for(let i=0;i<104;i+=every)t.log[plus(t.from,i)]={amount:1,value:0,title:name,dim};
    S.tasks.push(t);
  }
  S.treats=[{name:'和朋友吃一顿火锅',id:uid(),cost:60,g:''},{name:'给自己买一双跑鞋',id:uid(),cost:0,g:sport.id},{id:uid(),name:'把海边的合影洗出来',cost:0,g:firstTrip.id}];
  S.tasks[2].stageId=love.stages[1].id;
  love.stages[0].done=true;
  love.stages[0].at='2027-03-29';
  let m=newTask(love.stages[0].s,'2027-03-29',love);m.stageId=love.stages[0].id;m.manual=true;m.log[m.from]={title:m.name,amount:1,dim:4,value:0};S.tasks.push(m);
  S.buys=S.owned.map(id=>({id,d:'2027-03-18',cost:ROOM_ITEMS[id].cost}));
  for (let i = 0; i < 16; i += 2)
    S.days[plus(day, -i)] = {
      note: ['阳光很好，傍晚的风里有花香。','又多跑过了一座桥。','下班路上，买了一小束雏菊。','今天很累，睡前只读了两页。','晚饭后给妈妈打了个电话。','给自己煮了一碗热汤面。','路过书店，碰到了好久不见的朋友。','窗台的小苗长出了第三片叶子。'][i/2],
      mood: moods[i % 5],
      stickers: ['paint'],
    };
  for (let i of [1, 2, 4, 6])
    S.focus.push({
      name: '睡前阅读',
      min: i === 1 ? 25 : 20,
      d: plus(day, -i),
      at: '21:15',
      taskId: S.tasks[4].id,
    });
  S.focus.push({ name: '整理照片', min: 25, d: day, at: '10:00' });
}
function render() {
  stopPetClock();
  renderNo++;
  editPlace = S.place[editPlace] ? editPlace : '';
  if (S.step < 6) {
    app.innerHTML = onboarding();
    schedulePet();return;
  }
  begin14();villageRender();finish14();
  if(!demo&&storageOK&&earnHistory().days.length>=7){
    let last;try{last=localStorage.getItem(key+'.export')}catch{}
    if(!last||daysBetween(last,today())>=7)$('main').insertAdjacentHTML('beforeend',B('backup','这周的回忆还没备份 · 保存到文件 ›','soft wide'));
  }
  hydrate();
  schedulePet();
}
let lastCheck = -500,
  lastTask = '',
  drafts = {};
document.addEventListener('click', (e) => {
  let b = e.target.closest('[data-a]');
  if (!b || (performance.now() < dragFence && b.matches('.grip,.piece,.agendaMore'))) return;
  let { a, v } = b.dataset;
  if(past14()&&['priority14','pinTask14','pinGoal14','splitToday','writeFocus14','chooseFocus14','move','sortTime','addToday','campFull','minus','pickPlan','swapToday','pauseToday','campShelf','campArrange','new','habit','batch','selectSeed','pick12','accept12','later14','addResult','pending14','edit','less','skipDay','withdraw14','shrink14','redeem','item','detach13','stamp13','starDay','paper12','dayNote','decal','dropPhoto','entry12','meal13','habitDetail','writeLife13','firstTask','timer','tick','quantity','lifeDrink','logMinutes','addResult','record12','cash12','entry12','mood','photo','sticker','end14','rest14','stage','meal13'].includes(a))return toast('2027 已结束，请先开启历史补记');
  if(a==='undo')lastTask='';
  if (a === 'tick') {
    if (lastTask === v && performance.now() - lastCheck < 275) return;
    lastTask = v;
    lastCheck = performance.now();
  }
  if (!['undo','nav','journal','footprints12','seeFootFinal'].includes(a)) {
    undoAction = null;
    notice.className = '';
  }
  if (a === 'pet') return touchPet(e, b);
  actions[a]?.(v, b);
});
document.addEventListener('submit', (e) => {
  e.preventDefault();
  let fd = new FormData(e.target),
    f = Object.fromEntries(fd);
  if (sheet.contains(e.target)) return popSubmit?.(f, fd);
  if (e.target.id === 'profile') {
    if (!f.name.trim() || !f.pet.trim()) return toast('请填写名字');
    S.name = f.name.trim();
    S.pet = f.pet.trim();
    step(4);
    react("wave","认识你真好！");
  }
  if (e.target.id === 'quick' && f.name.trim()) {
    let g=goal(f.quickGoal), t=newTask(f.name.trim(), day,g);
    t.value=quickCredit(t.name,g,f.quickValue);t.dim=detectDim(t.name,g?.dim);
    if(g?.stages.some(z=>z.id===f.stageId))t.stageId=f.stageId;
    t.noSuggest=!!e.target.elements.quickGoal?.dataset.picked;enterTask(t);
  }
});
document.addEventListener('input', (e) => {
  if (e.target.matches('#quick [name=name]')) drafts[day] = e.target.value;
  let { save: k, key } = e.target.dataset;
  if (!k||past14()) return;
  if(k==='field14'){editDay(day)[key]=e.target.value;save();return}
  if (k === 'day'){editDay(day).note = e.target.value;}
  else (S.notes[key] ??= {})[k] = e.target.value;
  if(k==='plan'&&$('#planRows11'))$('#planRows11').innerHTML=periodTasks(key);
  save();
});
document.addEventListener('change', (e) => {
  if (e.target.name === 'radar') {
    radarMonth = e.target.value;
    render();
  }
  if (e.target.name === 'weather') {
    editDay(day).weather = e.target.value;
    save();
  }
});
function init() {
  initRoom();
  if (demo) {
    example();sample12();
    S.place = {
      plant: [22, 74, 0, 1],
      cat: [79, 81, 0, 1],
      shelf: [15, 43, 0, 1],
      rug: [50, 78, 0, 1],
      clock: [84, 22, 0, 1],
      desk: [80, 58, 0, 1],
    };
    try {
      if (sessionStorage.getItem(key + '.sample'))
        S = validate(JSON.parse(sessionStorage.getItem(key + '.sample')));
    } catch {}
  } else
    try {
      lastRaw = localStorage.getItem(key);
      if (lastRaw) S = validate(JSON.parse(lastRaw));
      else storageOK=true;
    } catch {
      corrupt = true;
      storageOK = false;
      document.body.classList.add('unsafe');
    }
  try {
    migrate14(S);syncWins();unlock();clean14();
    if(demo)for(let id of Object.keys(S.place))if(!S.owned.includes(id))delete S.place[id];
    if(demo&&!S.rooms.first)S.rooms.first={d:S.joined,room:S.room,place:{},wear:{}};
    if(!past14())snapshotRoom();
    render();
  } catch (err) {
    if (!lastRaw) throw err;
    corrupt = true;
    S = fresh();
    initRoom();
    render();
  }
  if (corrupt)
    pop(
      '未能读取本地数据',
      `<p>没有覆盖原存档。可先保存原始文件，再从有效的备份恢复。</p>${B('raw', '导出原始记录', 'soft wide')}${B('recovery','本机恢复点','plain wide')}${B('import', '从备份恢复', 'plain wide')}`,
    );
}
actions.raw = () => download(new Blob([lastRaw || '']), '小羊原始存档.json');
app.innerHTML = '<div class="loading">小羊在开窗…</div>';
loadArt()
  .then(loadFolios)
  .then(init)
  .then(()=>{try{firstVisit14.init()}catch(err){console.warn(err)}})
  .catch((e) => {
    app.innerHTML='<div style="margin:20vh auto;padding:24px;text-align:center"><p>小羊手账暂时没有打开。请保留网站数据，重新加载试试。</p><button class="primary">重新加载</button></div>';
    app.querySelector('button').onclick=()=>location.reload();
    console.error(e);
  });
setInterval(tickTime, 500);
let clockDate = today();
setInterval(() => {
  if (today() !== clockDate && !sheet.open && document.activeElement === document.body) {
    if (day === clockDate) day = today();
    clockDate = today();
    render();
  }
}, 20000);
let reminded = new Set();
function remindDue() {
  let d = new Date();
  if (![2026, 2027].includes(d.getFullYear()) || demo || S.step < 6 || sheet.open || document.hidden)
    return;
  let date = today(),
    h = d.toTimeString().slice(0, 5),
    dueNow = tasksOn(date).filter(
      (t) => t.remind && t.time === h && !complete(t, date) && !reminded.has(t.id + date + h),
    );
  if (dueNow.length) {
    dueNow.forEach((t) => reminded.add(t.id + date + h));
    toast(h + '　' + dueNow.map((t) => t.name).join('、'));
  }
}
setInterval(remindDue, 5000);
document.addEventListener('visibilitychange', remindDue);
sheet.addEventListener('close', () => {
  if (!sheet.open) document.body.appendChild(notice);
});
