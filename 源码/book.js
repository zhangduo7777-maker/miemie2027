const moods = ['happy', 'hug', 'neutral', 'tilt', 'sad', 'mad'],
  weathers = ['晴', '多云', '雨', '雪', '风'],
  stickers = [
    'paint',
    'wave',
    'happy',
    'read',
    'cake',
    'drink',
    'hug',
    'run',
    'travel',
    'tired',
    'kitty',
    'sip',
  ];
function weekStrip() {
  return `<div class="week">${list(7, (i) => {
    let d = plus(week(day), i);
    return validDay(d)
      ? B(
          'choose',
          `<span>${wd[i]}</span><b>${+d.slice(-2)}</b><i>${face(dayData(d).mood) || (finished(d).length ? '•' : '')}</i>`,
          d === day ? 'on' : '',
          d,
        )
      : '<span></span>';
  })}</div>`;
}

const faceNames = ['开心', '被爱', '平静', '迷茫', '难过', '生气'],
  faceKeys = moods,
  decalKeys = stickers;
function face(m, st = false, c = 'stamp') {
  return m ? pic((st ? decalKeys : faceKeys)[(st ? stickers : moods).indexOf(m)], c) : '';
}
function taskRows(items) {
  return items
    .map((t) => {
      let n = done(t, day),
        ok = complete(t,day),
        h = t.repeat !== 'once',
        g = goal(t.g),
        title = t.log[day]?.title || t.name;
      if(t.group14)return groupRow14(t);
      let raw=t,N=need14(t,day);if(N!==t.n)t={...t,n:N};
      return `<div class="task row ${ok ? 'done' : ''}" data-id="${t.id}">
 ${day>today()?icon('edit','CalendarDays','调整计划',t.id,'plain futureDate'):B(t.n > 1 && ok ? 'quantity' : 'tick', ok ? I('Check', 16) : t.n > 1 ? I('Plus', 18) : '<span class="tickWord">打卡</span>', 'tick', t.id, `aria-label="${ok ? '修改完成记录' : '打卡'} ${E(title)}"`)}
 <div class="grow">${B(t.stopped || t.manual || t.result || t.spareOf?'detail' : 'edit', `<b><span class="taskI" style="color:${colors[t.dim]||'#65826b'}">${I(icons[t.dim]||'Star',15)}</span>${E(title)}</b>`, 'bare full', t.id)}
 <small>${[t.time, t.noCredit12&&g?.unit==='次'?'仅练习':null,h ? freq(t) : t.spareOf?'仅今天减量':'', !ok&&day<=today()?'＋2 币':'', g && !ok ? B('goal',I('Flag',12)+' '+E(g.name)+(goalStage(t)?' · '+E(goalStage(t).s):''),'linkedGoal',g.id) : ''].filter(Boolean).join(' · ')}</small>
 <small>${E(info14(raw,day))}</small>
 ${ok ? compactEarn(t) : lifeButton13(t)}
 ${ok?'':t.n>1&&day>today()?'<small>计划 '+t.n+' '+E(t.unit)+'</small>':t.n > 1 ? `<div class="row amount">${B('minus', '−', 'minus', t.id, 'aria-label="减少一次"')}${B('quantity', `${n} / ${t.n} ${E(t.unit || '次')}　✎` + meter((100 * n) / t.n), 'bare grow', t.id)}</div>` : ''}
 </div>
 ${!ok&&day<=today()&&!t.stopped?icon('timer','Timer','计时',t.id,'plain startWatch'):''}
 ${B('options','•••','taskOptions',t.id,'aria-label="更多操作，修改或取消"')}
 ${items.length > 1 ? B('reorder', '⠿', 'grip', t.id, 'aria-label="拖动或点击排序"') : ''}</div>`;
    })
    .join('');
}
function schedule() {
  let a = tasksOn(day),
    n = a.filter((t) => complete(t, day)).length,
    over = S.tasks.filter(
      (t) => t.repeat === 'once' && !t.stopped && !goal(t.g)?.state && t.from < day && !complete(t, t.from),
    );
  return block(
    title(
      'ListChecks',
      day === today() ? '今日计划' : '当天计划',
      tag(`${n} / ${a.length}`) + (day<=today()?icon('timer', 'Timer', '自由计时'):''),
    ) +
      `<form id="quick"><div class="row add">${I('Plus')}<input name="name" value="${E(drafts[day])}" maxlength="80" required aria-label="写下计划" placeholder="想做什么？写在这里"><button class="primary">添加</button></div>${quickLinks()}</form>` +
      `<div class="row tools">${B('new', I('Clock3', 15) + ' 定时间', 'plain')}${B('habit', '＋ 每天做', 'plain')}${a.length > 1 ? B('sortTime', '按时间排', 'plain') : ''}</div>` +
      dueFlags(day)+taskRows(a.filter(t=>!complete(t,day)))+
      (n?'<details class="doneList" '+(n===a.length||n<=2||a.some(t=>complete(t,day)&&manualUnits(goal(t.g))&&!t.log[day].value)?'open':'')+'><summary>已完成 '+n+' 件 · 补记或撤销</summary>'+taskRows(a.filter(t=>complete(t,day)))+'</details>':'')+lightPrompt() +
      (day<=today()&&a.length && n === a.length
        ? gap(
            B('dayNote', dayData(day).note ? '看看今天的手账 ›' : '写下今天想留住的一刻 ›', 'plain'),
            B('share', '成长周报', 'soft', 'week'),
          )
        : '') +
      (!a.length
        ? `<div class="starter"><small>从一个习惯开始，每天自动出现</small><div class="choices">${['喝水', '跑步', '阅读', '早睡'].map((l, i) => B('preset', pic(['drink', 'run', 'read', 'tired'][i]) + l, '', l)).join('')}</div></div>`
        : '') +
      `${over.length || S.tasks.some((t) => !t.stopped && t.repeat !== 'once') ? gap(over.length ? B('overdue', '待重新安排 ' + over.length, 'plain') : '<span></span>', B('habitManage', '管理重复习惯', 'plain')) : ''}`,
    'schedule',
  );
}
actions.overdue = () =>
  pop(
    '之前没做完的事情',
    S.tasks
      .filter((t) => t.repeat === 'once' && !t.stopped && !goal(t.g)?.state && t.from < day && !complete(t, t.from))
      .map((t) =>
        gap(
          `<b>${E(t.name)}</b>`,
          B('reschedule', '移到 ' + md(day), 'soft', t.id) + B('cancel', '取消', 'plain danger', t.id),
        ),
      )
      .join(''),
  );
function diary(full) {
  if(day>today())return block(title('CalendarDays','提前安排')+'<p>计划已同步到生活手账。当天再来打卡、写心情。</p>'+B('choose','回到今天','soft',today()));
  let o = dayData(day),
    a = o.stickers || [];
  return block(
    `${title('NotebookPen', full ? '这一天的心情' : '今天过得怎么样？', full ? select('weather', [['', '天气'], ...weathers.map((x) => [x, x])], o.weather) : B('journal', '写手账 ›', 'plain', day))}
 <div class="moods">${moods.map((m, i) => B('mood', face(m) + faceNames[i], o.mood === m ? 'on' : '', m)).join('')}</div>
 ${full?journalExtras():''}<div class="pagePaper paper${o.paper12||0}">${full?journalPrompt13(o):""}<div class="pasted">${a.map((m) => B('sticker', face(m, true), '', m, 'aria-label="移除贴纸"')).join('')}</div>
 <textarea class="paper ${full ? 'long' : ''}" data-save="day" placeholder="${['今天有哪一刻，想再过一次？', '今天，我想谢谢…', '留下一件很小的开心事吧。', '如果给今天取个名字…'][+day.slice(-2) % 4]}" maxlength="6000">${E(o.note)}</textarea>
 <div class="photos">${(o.photos || []).map((id) => `<div><button data-a="zoom" data-v="${id}"><img data-photo="${id}" alt="生活照片"></button>${icon('dropPhoto', 'X', '移除照片', id)}</div>`).join('')}</div></div>
 <div class="row spread">${B('photo', I('Camera', 17) + ' 照片', 'plain')}${B('decal', '＋ 小羊贴纸', 'plain')}${B('share', I('Image', 17) + ' 晒手账', 'plain', 'journal')}</div>`,
    'journal',
  );
}
actions.decal = () =>
  pop(
    '把小羊贴在这一天',
    `<div class="decals">${stickers.map((m) => B('sticker', face(m, true), (dayData(day).stickers || []).includes(m) ? 'on' : '', m)).join('')}</div>`,
  );
function todayPage() {
  return `<div class="layout daily"><div class="dailyTop"><div class="hero">${stage()}${conversation()}${heroGoal()}</div>${todayGoals()}</div><div class="dailyTasks">${block(gap(B('pickDay', `<b>${day.slice(0, 4)} 年 ${md(day)}　周${wd[wk(day)]}</b>` + I('CalendarDays', 15), 'plain'), day !== today() ? B('choose', '回到今天', 'soft', today()) : B('nav', '看月历 ›', 'plain', 3)) + B('expandDates','本周日期','plain dateToggle')+weekStrip(), 'datecard')}${schedule()}</div><div class="dailyNote">${diary(false)}</div></div>`;
}
actions.expandDates=(_,b)=>{b.textContent=b.closest('.datecard').classList.toggle('showDates')?'收起':'本周日期'};
actions.pickDay = () =>
  pop('选一天', dateField('d', day) + submit('打开这一天'), (f) => actions.choose(f.d));
function banner() {
  let i = Math.floor((+day.slice(5, 7) - 1) / 3),
    k = mode === 1 ? mon(day) : null,
    days = Object.keys(S.days).filter(
      (d) =>
        (k ? mon(d) === k : week(d) === week(day)) &&
        (hasPage12(dayData(d)) || dayData(d).mood || dayData(d).photos?.length || dayData(d).stickers?.length),
    ),
    j = days.sort().reverse()[0];
  return `<div class="post" style="background-image:linear-gradient(100deg,${['#f9dfda', '#dbeddf', '#ffe6bc', '#dae7f4'][i]},#fffaf0)">${pic(['paint', 'travel', 'read', 'sip'][i])}<div><small>${mode === 1 ? '本月' : '本周'} · 手账 ${days.length} 天</small><h3>${j && dayData(j).note ? E(dayData(j).note.slice(0, 20)) : ['给日子添点颜色', '出门吹吹风', '收藏一点秋天', '一起暖暖手'][i]}</h3>${B('journal', (day>today()?'安排 ':'写 ') + md(day) + ' ›', 'plain', day) + B('weekView', '成长周报 ›', 'plain')}</div></div>`;
}
function nextMonth(d, i) {
  let x = new Date(d);
  x.setUTCMonth(x.getUTCMonth() + i, 1);
  return iso(x);
}
const monthNames = 'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ');
function monthGrid() {
  let h=earnHistory(),dates=new Set([...S.redeemed,...keepsakeList(),...h.wins,...stampData(h,day.slice(0,4))].map(o=>o.d));
  let s = mon(day) + '-01',
    n = +plus(nextMonth(s, 1), -1).slice(-2);
  return `<div class="month">${[...wd].map((l) => `<small>${l}</small>`).join('')}${list(wk(s), () => '<span></span>')}${list(
    n,
    (i) => {
      let d = plus(s, i),
        a = tasksOn(d),
        o = dayData(d),
        k = a.filter((t) => complete(t, d)).length,
        mins = minutes(d),
        mark = face(o.mood) || face(o.stickers?.[0], true) || (hasPage12(o) ? '✎' : mins ? '◷' : '');
      return B(
        'journal',
        `<b>${i + 1}</b>${activeGoals().some(g=>g.end===d&&percent(g)<100)?'<span class="deadline">'+I("Flag",11)+'</span>':''}${dates.has(d)?'<span class="giftDay">'+I('Gift',11)+'</span>':''}${o.photos?.length ? `<img data-photo="${o.photos[0]}" alt="">` : ''}<i>${mark}</i><small>${E((o.entries12?.[0]?.text||o.note||a.find(t=>!repeat12(t))?.name||'').slice(0,4))|| (mins?mins+'′':'')}</small>`,
        [day === d ? 'on' : '', d === today() ? 'real' : '', k || mark ? 'traced' : ''].join(' '),
        d,
        `aria-label="${md(d)} ${k}件已完成"`,
      );
    },
  )}</div>`;
}
function recap(k, l) {
  let r = S.notes[k] || {},
    rs = records().filter((x) => (k.startsWith('W') ? week(x.d) === k.slice(1) : x.d.startsWith(k))),
    count = new Set(rs.filter(r=>r.amount>=r.t.n).map((r) => r.d)).size;
  return (k.startsWith('W')?B('weekHub14','这周的重点与日程 ›','soft wide',k.slice(1)):'')+periodGoalRows(k)+block(
    title('Feather', l + '计划与回顾') +
      `<p>行动 ${count} 天　·　完成 ${rs.filter((x) => x.amount >= x.t.n).length} 件　·　专注 ${sum(S.focus.filter((x) => (k.startsWith('W') ? week(x.d) === k.slice(1) : x.d.startsWith(k))).map((x) => x.min))} 分钟</p>` +
      [
        ['plan', l + '想做的事 · 每行一件'],
        ['review', '做到了什么，下次想调整什么？'],
      ]
        .map(([f, h]) =>
          field(
            h,
            `<textarea class="paper" data-save="${f}" data-key="${k}" maxlength="2500" placeholder="写在这里，自动保存">${E(r[f])}</textarea>`,
          ),
        )
        .join('') +
      '<div id="planRows11">'+periodTasks(k)+'</div>'+B('new', '＋ 安排到 ' + md(day), 'plain'),
  );
}
function book() {
  let period =
    mode === 0
      ? day.slice(0, 4) + ' 年'
      : mode === 1
        ? `${day.slice(0, 4)} 年 ${+mon(day).slice(-2)} 月`
        : mode === 2
          ? weekData().period
          : day.slice(0, 4) + ' 年 ' + md(day) + '　周' + wd[wk(day)];
  let header =
      tabs('mode', ['年历', '月历', '周历', '日记'], mode) +
      `<div class="row spread browse">${icon('previous', 'ArrowLeft', '上一个')}<h3>${period}</h3>${icon('next', 'ArrowRight', '下一个')}</div>`,
    a = dayData(day);
  if (mode === 0)
    return (
      header +
      `${B('story13','翻开我的年度回忆册 ›','primary wide')}<div class="months">${list(12, (i) => {
        let k = day.slice(0, 5) + pad(i + 1),
          n = new Set(
            [
              ...records().map((x) => x.d),...S.redeemed.map(x=>x.d),...S.buys.map(x=>x.d).filter(Boolean),
              ...S.focus.map((x) => x.d),
              ...Object.keys(S.days).filter(
                (d) =>
                  hasPage12(S.days[d]) ||
                  S.days[d].stickers?.length ||
                  S.days[d].mood ||
                  S.days[d].photos?.length,
              ),
            ].filter((d) => d.startsWith(k)),
          ).size;
        return B(
          'month',
          ` ${pic(['wool', 'hug', 'clip', 'paint', 'berry', 'sailor', 'drink', 'travel', 'read', 'pumpkin', 'sip', 'winter'][i])}<span>${monthNames[i]}</span><h2>${i + 1}月</h2><b>记录 ${n} 天</b>`,
          'season',
          k,
          `style="background:linear-gradient(130deg,#fff9ea,${['#d3e5f3', '#f7d5d3', '#d4ebda', '#ffdeaa'][Math.floor(((i + 1) % 12) / 3)]})"`,
        );
      })}</div>` +
      roomFilm(day.slice(0,4))+recap(day.slice(0, 4), '年度')
    );
  if (mode === 3)
    return (
      header +
      `<div class="layout"><div>${diary(true)}${onThisDay12()}</div><div>${timeline12()}${journalGifts()}</div></div>`
    );
  let left =
    mode === 1
      ? block(monthButton()+monthGrid() + `<p>格内显示当天的短事件。小旗表示目标到期。点日期打开手账。</p>`)
      : block(
          list(7, (i) => {
            let d = plus(week(day), i);
            if (!validDay(d)) return '';
            let t = tasksOn(d),
              o = dayData(d);
            return B(
              'journal',
              `<b>周${wd[i]} · ${md(d)}　${face(o.mood)}</b><small>${E(t.map((x) => (complete(x, d) ? '✓ ' : '○ ') + (x.log[d]?.title||x.name)).join('　') || o.note?.slice(0, 26) || (d>today()?'＋ 计划这一天':'＋ 写点什么'))}</small>`,
              'line full',
              d,
            );
          }),
        );
  return (
    header +
    (mode === 2 ? weekIntro() : banner()) +
    `<div class="layout"><div>${mode===2?'<details class="compareFinal"><summary>展开七天的安排与完成明细</summary>'+left+'</details>':left}</div><div>${recap(mode === 1 ? mon(day) : 'W' + week(day), mode === 1 ? '本月' : '本周')}${block(
      title('NotebookTabs', '翻翻这几天') +
        Object.keys(S.days)
          .filter(
            (d) =>
              (mode === 1 ? mon(d) === mon(day) : week(d) === week(day)) &&
              (hasPage12(S.days[d]) ||
                S.days[d].mood ||
                S.days[d].photos?.length ||
                S.days[d].stickers?.length),
          )
          .sort()
          .reverse()
          .map((d) => {
            let a = S.days[d];
            return B(
              'journal',
              (a.photos?.length
                ? '<img data-photo="' + a.photos[0] + '">'
                : pic(a.mood || a.stickers?.[0] || 'read')) +
                '<div><small>' +
                md(d) +
                ' · ' +
                finished(d).length +
                ' 件完成</small><b>' +
                E((a.note||a.entries12?.[0]?.text)?.slice(0, 32) || faceNames[moods.indexOf(a.mood)] || '留下一张纪念') +
                '</b></div>',
              'memory line row full',
              d,
            );
          })
          .join('') +
        B('journal', day>today()?'＋ 安排这一天':'＋ 写一篇手账', 'plain wide', day),
    )}</div></div>`
  );
}
function shift(n) {
  let t =
    mode === 0
      ? nextMonth(day, 12 * n)
      : mode === 1
        ? nextMonth(day, n)
        : plus(day, n * (mode === 2 ? 7 : 1));
  if (!validDay(t)) return toast('已经到 2026 至 2027 年的边界了');
  day = t;
  render();
}
function focusLog(d) {
  return (
    S.focus
      .filter((x) => !d || x.d === d)
      .slice()
      .reverse()
      .map((x) =>
        B(
          'journal',
          gap(`<b>${E(x.name)}</b>`, `${x.min} 分钟`) + `<small>${md(x.d)} · ${x.at}</small>`,
          'line full',
          x.d,
        ),
      )
      .join('') || empty('结束计时后会自动记在这里。')
  );
}
function elapsed() {
  let t = S.timer;
  return t ? t.past + (t.since ? Date.now() - t.since : 0) : 0;
}
function timer(v) {
  if(!S.timer&&day>today())return toast('未来日期只能安排计划');
  let t = S.timer;
  if (t) {
    pop(
      '正在专注',
      `<div class="preview">${sprite('read', S.wear)}</div><h3 class="center">${E(t.name)}</h3><h1 class="clock center" id="digits"></h1><div class="two">${B('pause', t.since ? '暂停' : '继续', 'outline')}${B('endTimer', '结束并记录', 'primary')}</div>${B('discard', '放弃本次', 'danger plain wide')}`,
    );
    tickTime();
    return;
  }
  let suggestion=minutesFor(task(v));
  pop(
    '专注时光',
    `<div class="preview">${sprite('read', S.wear)}</div>${field('专注内容', input('name', task(v)?.name || '自由专注', '', 'required maxlength="80"'))}${field(
      '计时方式',
      select(
        'duration',
        [
          ...([5,15,25,45,60].includes(suggestion)?[]:[[suggestion,suggestion+' 分钟 · 跟随任务']]),[25, '25 分钟 · 番茄钟'],
          [5, '5 分钟'],
          [15, '15 分钟'],
          [45, '45 分钟'],
          [60, '60 分钟'],
          [0, '正计时'],
          [-1, '自定义时长'],
        ],
        suggestion,
      ),
    )}<div id="customTime" hidden>${field('自定义分钟数', numberInput('customMin', 30, 1, 1440))}</div><p>记入 ${md(day)} 的手账。收起页面仍会继续计时。</p>${submit('开始专注')}`,
    (f) => {
      S.timer = {
        taskId: task(v)?.id || '',
        name: f.name,
        d: day,
        at: new Date().toTimeString().slice(0, 5),
        past: 0,
        since: Date.now(),
        limit: (+f.duration === -1 ? +f.customMin : +f.duration) * 60000,
      };
      commit();
      timer();
    },
  );
  $('#sheet select[name=duration]').onchange = (e) => {
    $('#customTime').hidden = e.target.value !== '-1';
  };
}
function tickTime() {
  if (!S.timer) return;
  let t = S.timer,
    x = Math.max(0, elapsed()),
    s = Math.ceil((t.limit ? Math.max(0, t.limit - x) : x) / 1000),
    str = pad(Math.floor(s / 60)) + ':' + pad(s % 60);
  if ($('#digits')) $('#digits').textContent = str;
  if ($('#running')) $('#running').textContent = (t.since ? '专注中 ' : '已暂停 ') + str;
  if (t.limit && x >= t.limit) endTimer(true);
}
function endTimer(auto = false) {
  let t = S.timer;
  if (!t) return;
  let min = Math.max(0, Math.round((auto ? t.limit : elapsed()) / 60000));
  if (!min && !auto) return toast('不足半分钟，继续专注或放弃本次');
  const rec = { d: t.d, at: t.at, name: t.name, min, taskId: t.taskId || '' };
  S.focus.push(rec);
  S.timer = null;
  save();
  if ($('#digits')) closePop();
  if (!sheet.open) render();
  else $('#running')?.remove();
  if (!storageOK) return;
  if (!settleFocus(rec) || afterFocus) toast(`已记入手账 · ${min} 分钟`);
}
Object.assign(actions, {
  journal(v) {
    day = v;
    mode = 3;
    go(3);
  },
  mode(v) {
    mode = +v;
    render();
  },
  month(v) {
    day = v + '-01';
    mode = 1;
    go(3);
  },
  previous: () => shift(-1),
  next: () => shift(1),
  mood(v) {
    let o = editDay(day);
    let clear=o.mood===v;
    change14(()=>{editDay(day).mood=clear?'':v;syncLife13(day)},clear?'取消心情，保留文字':'已记下心情',clear);
    if(clear)return;
    if (!sheet.open)
      react(
        faceKeys[moods.indexOf(v)],
        [
          '开心得想蹦两下！',
          '喜欢你，也喜欢今天。',
          '靠在窗边，听听风吧。',
          '还没想清楚也没关系。',
          '给你一个软乎乎的抱抱。',
          '我陪你生一小会儿气。',
        ][moods.indexOf(v)],
      );
  },
  sticker(v) {
    let o = editDay(day),
      a = o.stickers || [];
    o.stickers = a.includes(v) ? a.filter((x) => x !== v) : [...a, v];
    commit();
  },
  preset(v) {
    let t = newTask(v, day);
    t.repeat = 'daily';
    t.dim = { 喝水: 0, 早睡: 0, 散步: 0, 阅读: 6 }[v];
    [t.n, t.unit] = habitList[v] || [1, '次'];
    t.dim = detectDim(v);
    enterTask(t);
  },
  timer,
  pause() {
    let t = S.timer;
    t.past = elapsed();
    t.since = t.since ? 0 : Date.now();
    save();
    timer();
  },
  discard() {
    ask('放弃本次专注？', '本次时长不会计入手账。', () => {
      S.timer = null;
      commit();
    });
  },
  endTimer: () => endTimer(),
});
