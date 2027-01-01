const imgLoad = (url) =>
  new Promise((resolve, reject) => {
    let i = new Image();
    i.onload = () => resolve(i);
    i.onerror = reject;
    i.src = url;
  });
function album(op, id, v) {
  return new Promise((resolve, reject) => {
    let q = indexedDB.open(demo?'littleYear14sample':'littleYear14', 1);
    q.onupgradeneeded = () => q.result.createObjectStore('pictures');
    q.onerror = reject;
    q.onsuccess = () => {
      let db = q.result,
        tr = db.transaction('pictures', op === 'get' ? 'readonly' : 'readwrite'),
        tbl = tr.objectStore('pictures'),
        r = op === 'get' ? tbl.get(id) : op === 'delete' ? tbl.delete(id) : tbl.put(v, id);
      tr.oncomplete = () => {
        resolve(r.result);
        db.close();
      };
      tr.onabort = reject;
    };
  });
}
async function photo(id) {
  if (!photoCache.has(id)) photoCache.set(id, await album('get', id));
  return photoCache.get(id);
}
function hydrate() {
  for (let i of $$('img[data-photo]'))
    photo(i.dataset.photo)
      .then((url) => {
        if (url) i.src = url;
      })
      .catch(() => toast('无法读取本地照片'));
}
let uploadDay;
actions.photo = () => {
  uploadDay = day;
  $('#upload').click();
};
$('#upload').onchange = async (e) => {
  let file = e.target.files[0];
  if (!file) return;
  e.target.value = '';
  let url = URL.createObjectURL(file);
  try {
    let a = await imgLoad(url),
      c = document.createElement('canvas'),
      z = Math.min(1, 1280 / Math.max(a.width, a.height));
    c.width = a.width * z;
    c.height = a.height * z;
    c.getContext('2d').drawImage(a, 0, 0, c.width, c.height);
    let v = c.toDataURL('image/jpeg', 0.83),
      id = uid();
    await album('put', id, v);
    photoCache.set(id, v);
    (editDay(uploadDay || day).photos ??= []).push(id);
    save();
    render();
  } catch {
    toast('添加失败，请检查图片格式和本地空间');
  } finally {
    URL.revokeObjectURL(url);
  }
};
actions.zoom = (id) => pop('生活照片', `<img class="full" data-photo="${id}" alt="手账照片">`);
actions.dropPhoto = (id) =>
  ask('移除照片？', '这张照片将从手账中移除。', async () => {
    let o = editDay(day);
    o.photos = o.photos.filter((x) => x !== id);
    commit();
    if (storageOK && !demo) {
      photoCache.delete(id);
      // Recovery points retain the original image.
    }
  });
async function backup(native=false) {
  try {
    let data = structuredClone(S),
      photos = {};
    for (let a of Object.values(data.days))
      for (let id of a.photos || []) {
        photos[id] = await photo(id);
        if (!photos[id]) throw Error();
      }
    const result=await (native===true?sendFile:download)(
      new Blob([JSON.stringify({ product: 'little-year', v: 14, revision: 0, data, photos })], {
        type: 'application/json',
      }),
      '2027小羊存档-' + day + '.json',
    );
    if(result===false)return;
    try{if(!demo)localStorage.setItem(key+'.export',today())}catch{}
    toast('已生成包含照片的备份');
  } catch {
    toast('照片读取失败，备份未完成，请检查空间');
  }
}

function migrate8(s) {
  let oldM = ['😊', '🥰', '😌', '😐', '😔', '😢'],
    oldD = ['🌷', '🐑', '🌈', '📚', '🎂', '🍞', '💌', '🎧', '🏕️', '🌙', '🌸', '☕'];
  for (let o of Object.values(s.days)) {
    if (o.mood) o.mood = moods[[0, 1, 2, 3, 4, 4][oldM.indexOf(o.mood)]] || o.mood;
    if (o.stickers) o.stickers = o.stickers.map((k) => stickers[oldD.indexOf(k)] || k);
  }
  for (let t of s.tasks) {
    t.unit = t.name === '喝水' ? '杯' : '次';
    if (t.dim === -1) t.dim = classify(t.name);
  }
  s.owned = [
    ...new Set([...s.owned, 'berry', 'clip', ...s.owned.map((i) => replacement[i]).filter(Boolean)]),
  ];
  return s;
}
function validate(s) {
  const safe = (x) =>
      typeof x === 'string' && /^[a-zA-Z0-9_-]{1,80}$/.test(x) && !(x in Object.prototype),
    check = (b) => {
      if (!b) throw Error('格式错误');
    },
    num = (x) => typeof x === 'number' && Number.isFinite(x);
  check(
    s && (!s.edition||s.edition<=14) &&
      Number.isInteger(s.step) &&
      s.step >= 0 &&
      s.step <= 6 &&
      s.answers.length === 16 &&
      s.answers.every(num) &&
      s.base.every(num) &&
      (s.step < 2 || s.base.length === 8),
  );
  check(
    (!s.layouts ||
      (typeof s.layouts === 'object' &&
        !Array.isArray(s.layouts) &&
        Object.entries(s.layouts).every(
          ([k, a]) =>
            /^[0-7]$/.test(k) &&
            a &&
            typeof a === 'object' &&
            !Array.isArray(a) &&
            Object.entries(a).every(
              ([id, p]) =>
                safe(id) &&
                ROOM_ITEMS[id]?.kind === 'furniture' &&
                Array.isArray(p) &&
                p.length === 4 &&
                p.every(num),
            ),
        ))) &&
      s.owned.every((i) => safe(i) && ROOM_ITEMS[i]) &&
      Object.entries(s.wear).every(([k, i]) => safe(i) && ROOM_ITEMS[i]?.slot === k) &&
      Object.entries(s.place).every(
        ([id, p]) => safe(id) && ROOM_ITEMS[id] && p.length === 4 && p.every(num),
      ),
  );
  check(
    s.buys.every((b) => safe(b.id) && ROOM_ITEMS[b.id] && num(b.cost)) &&
      num(s.bank) &&
      s.focus.every(
        (x) =>
          (!x.taskId || safe(x.taskId)) &&
          validDay(x.d) &&
          num(x.min) &&
          typeof x.at === 'string' &&
          /^[\d: ]*$/.test(x.at),
      ),
  );
  check(
    s.goals.every(
      (g) =>
        safe(g.id) &&
        Number.isInteger(g.dim) &&
        dims[g.dim] &&
        validDay(g.end) &&
        num(g.target) &&
        g.target > 0 &&
        num(g.start) &&
        Array.isArray(g.stages) &&
        g.stages.every((z) => z && typeof z.s === 'string'),
    ),
  );
  check(
    s.tasks.every(
      (t) =>
        safe(t.id) &&
        (!t.g || safe(t.g)) &&
        validDay(t.from) &&
        validDay(t.until) &&
        Number.isInteger(t.n) &&
        typeof t.name === 'string' &&
        t.n > 0 &&
        Array.isArray(t.skip) &&
        Array.isArray(t.weekdays) &&
        t.weekdays.every((i) => Number.isInteger(i) && i >= 0 && i < 7) &&
        typeof t.time === 'string' &&
        /^[\d:]*$/.test(t.time) &&
        Object.entries(t.log).every(([d, o]) => validDay(d) && num(o.amount) && num(o.value)),
    ),
  );
  check(
    Object.entries(s.days).every(
      ([d, a]) =>
        validDay(d) &&
        (a.note == null || typeof a.note === 'string') &&
        (!a.mood || moods.includes(a.mood)) &&
        (!a.stickers || a.stickers.every((x) => stickers.includes(x))) &&
        (!a.photos || a.photos.every(safe)),
    ),
  );
  check(
    Object.values(s.orders).every(Array.isArray) &&
      s.notes &&
      Object.values(s.notes).every((x) => x && typeof x === 'object') &&
      s.checks &&
      Object.values(s.checks).every((x) => Array.isArray(x) && x.every((n) => n == null || num(n))) &&
      Number.isInteger(s.room) &&
      backgrounds[s.room] &&
      (s.xp == null || num(s.xp)) &&
      [s.floor, s.wall, s.curtain, s.rug].every((i) => Number.isInteger(i) && i >= 0 && i < 4),
  );
  check(
    !s.timer ||
      ((!s.timer.taskId || safe(s.timer.taskId)) &&
        validDay(s.timer.d) &&
        num(s.timer.limit) &&
        num(s.timer.past) &&
        num(s.timer.since)),
  );
  if (![...pinIDs, ...outfits].includes(s.wish) || s.owned.includes(s.wish)) delete s.wish;
  // V9.5 and earlier awarded whole sets. Don't revoke any previously earned furniture.
  if(!s.yearVersion){
    s.origins={};
    for(let i=0;i<furniture.length;i++){
      let ids=collections.map(a=>a[i]);
      if(!ids.some(id=>s.owned.includes(id)||s.place[id]||Object.values(s.layouts||{}).some(x=>x[id])))continue;
      s.origins[furniture[i]]={legacy:true};
      for(let id of ids)if(!s.owned.includes(id))s.owned.push(id);
    }
    s.yearVersion=1;
  }
  s.treats??=[];
  s.redeemed??=[];
  check(Array.isArray(s.treats)&&Array.isArray(s.redeemed));
  for(let t of [...s.treats,...s.redeemed])check(safe(t.id)&&typeof t.name==='string'&&Number.isSafeInteger(t.cost)&&(t.cost>0||t.cost===0&&t.g&&s.edition>=10)&&(!t.g||safe(t.g)));
  check(s.redeemed.every(t=>validDay(t.d)));
  check(s.origins&&!Array.isArray(s.origins)&&Object.entries(s.origins).every(([k,o])=>furniture.includes(k)&&(o.legacy||validDay(o.d))));
  for(let g of s.goals){
    check(!g.type||['days','amount','route','care'].includes(g.type));
    for(let z of g.stages){
      z.id??=uid();
      check(safe(z.id)&&(!z.at||validDay(z.at)));
    }
    check(new Set(g.stages.map(z=>z.id)).size===g.stages.length);
    if(isJourney(g))check(g.stages.length>0&&g.target===g.stages.length);
  }
  check(s.tasks.every(t=>!t.stageId||safe(t.stageId)&&t.repeat==='once'&&s.goals.find(g=>g.id===t.g)?.stages.some(z=>z.id===t.stageId)));
  check(s.goals.every(g=>(!g.fund13||Number.isFinite(g.fund13))&&(!g.first13||typeof g.first13==='string')));
  check(s.tasks.every(t=>Object.values(t.log).every(r=>!r.minutes13||Number.isFinite(r.minutes13))));
  check(Object.values(s.days).every(o=>!o.mute13||typeof o.mute13==='object'));
  return migrateTen(s,safe,check);
}
function legacy(o, photos) {
  let s = fresh(),
    l = o.life,
    h = l.spring || {},
    r = l.room || {};
  if (!o.ready) throw Error();
  s.name = '我';
  s.pet = l.nick || '糯米';
  s.bank = sum(l.credits.map((x) => x.points)) - sum(l.redemptions.map((x) => x.cost));
  s.xp = sum(l.credits.map((x) => x.xp));
  s.owned = [
    ...new Set([...s.owned, ...Object.keys(pieces), ...(r.owned || []).filter((x) => ROOM_ITEMS[x])]),
  ];
  s.wear = Object.fromEntries(
    Object.entries(r.wear || {}).filter(([k, x]) => x && ROOM_ITEMS[x]?.slot === k),
  );
  let links = {};
  for (let g of o.directions.filter((g) => g.goal)) {
    let dim = { work: 2, health: 0, self: 1, money: 3, relations: 5, growth: 6 }[g.base] ?? 7,
      a = makeGoal(g.goal, dim);
    a.type='amount';
    a.target = 1;
    a.unit = '项';
    a.start = +!!g.done;
    a.stages = g.quarters.filter((z) => z.text).map((z) => ({ s: z.text, done: z.done }));
    s.goals.push(a);
    links[g.id] = a;
  }
  for (let a of o.tasks) {
    let d = [a.completedDay, a.day].find(validDay) || today(),
      t = newTask(a.text, d, links[a.dir]);
    t.high = +!!a.important;
    if (a.done) t.log[d] = { amount: 1, title: t.name, dim: t.dim, value: 0, legacy: true };
    s.tasks.push(t);
  }
  for (let a of h.habits || []) {
    let t = newTask(a.name, validDay(a.history[0].from) ? a.history[0].from : minDate);
    t.repeat = 'daily';
    t.n = a.mode === 'cup' ? a.history.at(-1).target || 1 : 1;
    t.stopped = !a.history.at(-1).target;
    for (let [d, b] of Object.entries(h.marks || {}))
      if (validDay(d) && b[a.id])
        t.log[d] = { title: t.name, amount: b[a.id], value: 0, dim: -1, legacy: true };
    s.tasks.push(t);
  }
  for (let [d, b] of Object.entries(o.days))
    if (validDay(d)) {
      s.days[d] = { note: [b.note, b.label].filter(Boolean).join('\n') };
      if (/^data:image\/(png|jpeg|webp);base64,/.test(b.photo)) {
        let id = uid();
        s.days[d].photos = [id];
        photos[id] = b.photo;
      }
    }
  s.focus = l.focuses
    .filter((x) => validDay(x.day))
    .map((x) => ({ name: x.note || '专注', min: Math.round(x.seconds / 60), at: '', d: x.day }));
  s.step = 1;
  delete s.edition;
  return s;
}
$('#restore').onchange = async (e) => {
  let f = e.target.files[0];
  if (!f) return;
  e.target.value = '';
  try {
    let x = JSON.parse(await f.text()),
      old = x.product === 'sheep-workbench-2027',
      photos = old ? {} : x.photos,
      data = validate(
        old
          ? legacy(x.data, photos)
          : x.product === 'little-year' &&
              [8, 9, 10, 11, 12, 13, 14].includes(x.v) &&
              (x.v === 8 ? migrate8(x.data) : x.data),
      );
    for (let o of Object.values(data.days))
      for (let id of o.photos || [])
        if (!/^data:image\/(png|jpeg|webp);base64,/.test(photos[id])) throw Error(); else await imgLoad(photos[id]);
    pop(
      '恢复备份',
      `<p>V${x.v||"旧版"} · ${Object.values(data.days).reduce((n,o)=>n+(o.photos?.length||0),0)} 张照片，${data.goals.length} 个目标，${data.tasks.length} 项计划。恢复会替换本机当前存档。${x.v === 8 ? '旧版服饰、家具和表情会匹配到相近的新插画，八维图可重新复测。' : ''}</p>${old ? '<p>旧版仅迁移主要目标、任务、习惯、日记、专注和余额等。每周习惯转为每日可选，请重新检查频率并补填 2026 复盘。请保留原文件。</p>' : ''}${B('backup', '先备份当前记录', 'plain wide')}${submit('确认替换')}`,
      async () => {
        let priorState=S;
        try {
          if($('#sheet [type=submit]'))$('#sheet [type=submit]').disabled=true;
          for (let o of Object.values(data.days))
            if (o.photos) {
              let ids = [];
              for (let id of o.photos) {
                let n = uid();
                if(o.captions14?.[id]){o.captions14[n]=o.captions14[id];delete o.captions14[id]}
                await album('put', n, photos[id]);
                ids.push(n);
              }
              o.photos = ids;
            }
          if(localStorage.getItem(key)!==lastRaw)return toast('其他窗口已更新，请先刷新');
          let prior=S;
          if(lastRaw){queueSafetyCopy(lastRaw);await flushCopy()}
          S = data;afterFocus=null;
          day=today();roomTab=0;collection=-1;editPlace='';drafts={};
          syncWins();unlock();clean14();
          corrupt = false;
          qPage = 0;
          save();
          if(!storageOK){S=prior;closePop();return toast('恢复未写入，已保留原记录')}
          go(0);
          if (storageOK) toast('已恢复');
        } catch {
          S=priorState;closePop();toast('文件异常或空间不足，恢复失败，保留原档');
        }
      },
    );
  } catch {
    toast('无法识别或文件不完整，请选择原始备份');
  }
};
function share(kind = 'journal',year=day.slice(0,4)) {
  if (kind === 'base'&&S.pendingBase)return toast('先在「养成 → 成长档案」补上 2026 复盘');
  if (kind === 'week') return openWeek();
  if(kind==='journal')return actions.poster14();
  pop(
    '保存分享图',
    shareChoices(kind)+`<div class="previewCard"></div><label class="row"><input type="checkbox" id="personal">显示昵称和${kind === 'plan'||kind.startsWith('win-') ? '目标名称和进度明细' : kind === 'month'?'日记摘录或愿望、首张照片':kind === 'journal' ? '日记摘录及首张照片' : '小羊名字'}</label><p>默认隐藏私人文字和照片。分享前请检查预览。</p>${B('png', '保存 PNG 图片', 'primary wide')}${navigator.share?B('sendCard','分享图片','soft wide'):''}`,
  );
  let flag = $('#personal');
  flag.onchange = () => paint(kind, flag.checked,year);
  paint(kind, false,year);
}
let paintNo = 0;
async function paint(kind, personal,year) {
  let n = ++paintNo,
    dest = $('.previewCard'),
    cv = document.createElement('canvas'),
    c = cv.getContext('2d'),
    o = dayData(day),
    a = kind === 'month' ? records().filter((x) => mon(x.d) === mon(day)) : events(day);
  dest.replaceChildren();
  cv.width = 1080;
  cv.height = 1440;
  let txt = (s, y, size = 42, color = '#2a503c', x = 75, w = 930) => {
    c.font = `bold ${size}px "Microsoft YaHei", sans-serif`;
    c.fillStyle = color;
    c.fillText(String(s), x, y, w);
  };
  c.fillStyle = '#fff9e9';
  c.fillRect(0, 0, 1080, 1440);
  txt(
    'MY LITTLE YEAR     /     ' +
      (kind==='year'?year:kind === 'base' ? '2026' : kind === 'plan' ? '2027' : day.slice(0, 4)),
    92,
    32,
    '#b7793c',
  );
  let heading = {
    journal: md(day) + ' · 生活手账',
    plan: '我的 2027 人生蓝图',
    year: '我和'+(personal?S.pet:'小羊')+'的 '+year,
    radar: '我与想成为的我',
    base: '2026 年的我',
    room: collectionNames[activeRoom()] + ' · 小羊之家',
    month: +mon(day).slice(-2) + ' 月 · 小羊纪念册',
    company: '把自己重新养一遍',
  }[kind];
  txt(heading||(kind==='before'?'一点一点，住成了家':'愿望实现纪念日'), 215, 79);
  let img = async (url, x, y, w, h) => {
    let i = await imgLoad(url);
    let z = Math.min(i.width / w, i.height / h);
    c.drawImage(i, (i.width - w * z) / 2, (i.height - h * z) / 2, w * z, h * z, x, y, w, h);
  };
  let svg = async (s, x, y, w, h) => {
    let i = await imgLoad(artURI(s.replace('<svg ', `<svg width="${w}" height="${h}" `)));
    c.drawImage(i, x, y, w, h);
  };
  try {
    if(kind==='before'||kind.startsWith('win-'))await milestonePrint(c,img,txt,kind,personal);
    else if(kind==='month') await printMonth(c,img,txt,personal);
    else if (kind === 'radar' || kind === 'base') {
      await svg(
        radar(radarMonth, kind === 'base').replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" `),
        36,
        270,
        1008,
        840,
      );
      txt(
        kind === 'base' ? '我的生活八维 · 年末回顾' : chartLegend(radarMonth),
        1190,
        42,
      );
    } else if (kind === 'year') {
      let h=earnHistory(),months=stampData(h,year),inYear=r=>r.d.startsWith(year);
      let count=h.days.filter(inYear).length, goals=h.wins.filter(inYear).length;
      const round=(x,y,w,h,r,fill)=>{
        c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();
      };
      await paintNest(c,img,70,270,940,400);
      txt('行动 '+count+' 天   ·   实现 '+goals+' 个目标   ·   点亮 '+months.filter(x=>x.d).length+' 个月',744,43);
      for(let [i,s] of months.entries()){
        let x=70+(i%4)*239,y=792+Math.floor(i/4)*166;
        round(x,y,222,149,21,s.d?['#f7e1d7','#e8ecd3','#dcebe5','#fae6bd'][Math.floor(i/3)]:'#f1eddd');
        c.save();
        if(!s.d)c.globalAlpha=.27;
        await img(atlas[stampIcons[i]],x+53,y+1,116,116);
        c.restore();
        c.save();c.textAlign='center';
        txt((i+1)+' 月'+(s.n?'  ·  '+s.n+' 天':''),y+134,25,s.d?'#355643':'#837c68',x+111,200);
        c.restore();
      }
    } else if (kind === 'room') {
      await paintNest(c,img,0,350,1080,720);
      txt(
        `一起攒下 ${allFurniture.filter((id) => S.owned.includes(id)).length} 件家具 · ${outfits.filter((id) => S.owned.includes(id)).length} 套衣服 · ${pinIDs.filter((id) => S.owned.includes(id)).length} 枚发夹`,
        1205,
      );
    } else if (kind === 'plan') {
      let rows = personal
        ? S.goals
        : dims.map((l, i) => ({
            name: l + ' · ' + S.goals.filter((g) => g.dim === i).length + ' 个目标',
            p: Math.round(
              sum(S.goals.filter((g) => g.dim === i).map(percent)) /
                Math.max(1, S.goals.filter((g) => g.dim === i).length),
            ),
          }));
      rows.slice(0, 10).forEach((g, i) => {
        let y = 345 + i * 93,
          p = g.p ?? percent(g);
        txt(g.name, y, 39, '#35533e', 75, 740);
        txt(p + '%', y, 37, '#538461', 887);
        c.fillStyle = '#e5e3cb';
        c.fillRect(75, y + 15, 930, 15);
        c.fillStyle = '#639877';
        c.fillRect(75, y + 15, 9.3 * p, 15);
      });
      if (rows.length > 10) txt('另有 ' + (rows.length - 10) + ' 个目标', 1293, 30);
    } else {
      let pic =
        kind === 'journal' && personal && o.photos?.length ? await photo(o.photos[0]) : roomImg();
      if(pic===roomImg())await paintNest(c,img,65,305,950,585);else await img(pic,65,305,950,585);
      if (kind === 'journal') {
        let list = [
          faceKeys[moods.indexOf(o.mood)],
          ...(o.stickers || []).map((m) => decalKeys[stickers.indexOf(m)]),
        ].filter(Boolean);
        for (let [i, id] of list.entries()) {
          let w = Math.min(115, 920 / list.length);
          await img(atlas[id], 75 + w * i, 710, w, w);
        }
      }
      let stats =
        kind === 'company'
          ? `一起行动了 ${earnHistory().days.length} 天　 ·　 完成 ${totalDone()} 件`
          : `完成 ${a.filter((r) => r.amount >= r.t.n).length} 件　 ·　 专注 ${kind === 'month' ? sum(S.focus.filter((x) => mon(x.d) === mon(day)).map((x) => x.min)) : minutes(day)} 分钟`;
      txt(stats, 1000, 52);
      let lines =
        kind === 'journal' && personal && (o.note||o.entries12?.length)
          ? Array.from((o.note||o.entries12[0].text).replace(/\s/g, ' '))
              .slice(0, 66)
              .join('')
              .match(/.{1,22}/gu)
          : kind === 'month'
            ? [
                `行动 ${new Set(a.filter(x=>x.amount>=x.t.n).map((x) => x.d)).size} 天，写下 ${Object.keys(S.days).filter((d) => mon(day) === mon(d) && dayData(d).note).length} 篇日记`,
              ]
            : kind === 'company'
              ? ['一起收到了 ' + allFurniture.filter((x) => S.owned.includes(x)).length + ' 件家具。']
              : ['把这一天，轻轻夹进手账里。'];
      lines.forEach((s, i) => txt(s, 1110 + i * 64, 40));
    }
    txt(
      (personal ? S.name + ' 与 ' + S.pet : '小羊手账') + '　 /　 把自己重新养一遍',
      1362,
      34,
      '#817860',
    );
    if (n === paintNo) dest.replaceChildren(cv);
  } catch {
    dest.textContent = '图片生成失败，请检查照片或切换模板';
  }
}
Object.assign(actions, {
  png() {
    let c = $('.previewCard canvas');
    if (c)
      c.toBlob((b) =>
        download(b, ($('#weekOptions') ? '成长周报-' + week(day) : '小羊手账-' + day) + '.png'),
      );
  },
  backup,
  import() {
    if (!demo) $('#restore').click();
    else toast('请先退出示例');
  },
  settings() {
    pop(
      '我的设置',
      (demo?'':B('teach14',glyph(3,24)+' 新手教学','soft wide')+(hosted?B('desktop14','添加到桌面 ›','outline wide'):''))+profileFields()+(demo?'':B('demo','先逛逛独立示例','plain wide'))+B('scheme14','我的养成方案','plain wide') + (S.pendingBase?B('resumeBase','补上我的 2026 复盘','soft wide'):'')+
        `<label class="row"><input type="checkbox" name="still" ${S.still ? 'checked' : ''}>小羊保持静止，轻点仍能聊天</label>` +
        submit() +warmChoice()+devicePanel()+
        `<hr><p>V14.0 最终版 · 数据保存在当前浏览器和文件路径下。更换设备或移动文件前，请先备份。</p>${demo ? B('exit', '退出示例', 'primary wide') : B('backup', '备份全部记录', 'soft wide') + B('import', '恢复已有存档', 'plain wide')}`,
      (f) => {
        S.name = f.name.trim() || '我';
        S.pet = f.pet.trim() || '糯米';
        S.still = f.still === 'on';
        commit();
      },
    );
  },
  exit() {
    sessionStorage.removeItem(key + '.sample');
    location.hash = '';
    location.reload();
  },
});
