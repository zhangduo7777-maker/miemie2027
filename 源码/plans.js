function goalCards() {
  return (
    activeGoals()
      .map((g) =>
        block(
          `<button class="bare full" data-a="goal" data-v="${g.id}">${gap(dimTag(g.dim), `<strong>${goalLabel(g)} ${I('ChevronRight', 16)}</strong>`)}<h3>${E(g.name)}</h3>${meter(percent(g))}${gap(`<small>${progress(g)} / ${g.target} ${E(g.unit)}</small>`, `<small>截至 ${md(g.end)}</small>`)}</button>${
            S.step === 5
              ? S.tasks
                  .filter((t) => !t.stopped && t.g === g.id)
                  .map((t) =>
                    B('edit', I('Check', 15) + ' ' + E(t.name) + ' · ' + freq(t), 'line full', t.id),
                  )
                  .join('')
              : ''
          }${stepButton(g)}`,
        ),
      )
      .join('') || empty('从一个想实现的愿望开始。')
  );
}
function recordList(rs) {
  return (
    rs
      .sort((a, b) => b.d.localeCompare(a.d))
      .map((r) =>
        B(
          'journal',
          gap(`<span>${md(r.d)}　${E(r.title)}</span>`, I('ChevronRight', 16)),
          'line full',
          r.d,
        ),
      )
      .join('') || empty('相关行动完成后会留在这里。')
  );
}
function blueprint() {
  if (!focusGoal) return explorePage();
  let g = goal(focusGoal);
  if(g?.state)return statusPanel(g)+block(recordList(linked(g).filter(r=>r.amount>=r.t.n)));
  if (g)
    return `<div class="layout"><div>${block(`${gap(B('allGoals', '‹ 返回探索', 'plain'), icon('editGoal', 'PencilLine', '修改目标', g.id))}${dimTag(g.dim)}<h2>${E(g.name)}</h2>${gap(`<strong>${progress(g)} / ${g.target} ${E(g.unit)}</strong>`, tag(goalLabel(g)))}${meter(percent(g))}<p>到 ${md(g.end)} · 已记录 ${counted(g).length} 次有效行动</p><div class="two">${B('fromGoal', '＋ 安排行动', 'primary', g.id)}${isJourney(g)?B('choose','查看清单','soft',day):B('addResult', '记实际成果', 'soft', g.id)}</div>`, 'tint')}${rankControls14(g)}${breakPanel(g)}${g.stages.length?stageSection(g):''}${statusPanel(g)}</div><div>${goalGifts(g)}${periodGoalRows(mon(day),g)}${S.tasks.some(t=>t.g===g.id&&!t.stopped&&!t.stageId&&!t.result)?block(title('ListChecks','其他关联计划')+planRows(S.tasks.filter(t=>t.g===g.id&&!t.stopped&&!t.stageId&&!t.result))):''}${block(title('Footprints', '做过的事情') + recordList(linked(g).filter(r=>r.amount>=r.t.n)))}</div></div>`;
}
function overview() {
  const rs = records().filter((r) => r.amount >= r.t.n && inRadar(r.d,radarMonth)),
    byDim = (i) => new Set(rs.filter((r) => r.dim === i).map((x) => x.d)).size;
  return block(    title(
      'Sprout',
      '成长八维图',
      select(
        'radar',
        Array.from({ length: 24 }, (_, i) => {
          let k = (i < 12 ? '2026' : '2027') + '-' + pad((i % 12) + 1);
          return [k, k];
        }),
        radarMonth,
      ),
    ) +
      (S.pendingBase?B('resumeBase','补上 2026 复盘 · 生成我的起点','soft wide'):'')+
      radar(radarMonth) +
      reviewPanel()+`<div class="two">${dims.map((d, i) => B('evidence', gap(dimTag(i), byDim(i) + ' 天'), 'line', i)).join('')}</div>${B('share', '保存成长对比图', 'soft wide', 'radar')}`,
    'growth',
  );
}
const numberInput = (k, n, min = 1, max = 99999999) =>
  input(k, n, '', `type="number" required min="${min}" max="${max}"`);
Object.assign(actions, {
  allGoals() {
    go(2);
  },
  goal(v) {
    if (S.step === 5) return goalForm(goal(v));
    exploreTab=isJourney(goal(v))?2:0;go(2);
    focusGoal = v;
    render();
  },
  editGoal: (v) => goalForm(goal(v)),
  removeGoal(v) {
    if(lockedReward(goal(v)))return explainReturn(goal(v));
    ask('移除这个目标？', '保留已安排的任务和历史记录。关联心愿改为普通心愿，免费奖励改为 10 币，未满足其他条件的纪念家具将重新锁定。', () => {
      S.goals = S.goals.filter((g) => g.id !== v);
      delete S.prizes[v];for(let item of S.treats)if(item.g===v){item.g='';item.cost||=10}
      for (let t of S.tasks)
        if (t.g === v) {
          delete t.stageId;
          t.g = '';
          t.value = 0;
        }
      focusGoal = '';
      commit();
    });
  },
  stage(v) {
    let g=goal(focusGoal),z=g.stages[v],a=stageTasks(g,z).filter(t=>countsOn(g,t.from)),before=percent(g);
    if(day>today())return toast('未来的阶段可以安排，到那天再完成');
    if(a.length===1&&a[0].manual&&stageDone(g,z))return mark(a[0],a[0].from,0);
    if(!countsOn(g,day))return actions.warmMode();
    if(a.length&&!z.review)return toast('点下方关联任务，去当天调整完成状态');
    if(a.some(t=>!complete(t,t.from)))return toast('还有关联任务没完成');
    function flip(){
      if(!a.length&&!stageDone(g,z)){
        let t=newTask(z.s,day,g);t.stageId=z.id;t.manual=true;z.review=false;S.tasks.push(t);return mark(t,day,1);
      }
      z.done=!stageDone(g,z);z.review=false;
      if(z.done){z.at=day;z.confirmed=day}else{delete z.at;delete z.confirmed}
      finishUpdate(g,day,before,g.name+' · '+percent(g)+'%',null,z.done);
    }
    if(z.review)return ask('确认这一步已经完成？','有任务已取消或移出。请确认实际完成了「'+z.s+'」。',flip,'确认完成');
    flip();
  },
  addResult(v) {
    let g=goal(v);
    resultEntry(g);
  },
  fromGoal: (v) => taskForm(null,v,day,false,false,'',next14(goal(v))),
  evidence(i) {
    pop(
      dims[i] + ' · 行动记录',
      recordList(records().filter((r) => r.amount >= r.t.n && r.dim === +i && inRadar(r.d,radarMonth))),
    );
  },
});
function newTask(name, from, g) {
  return {
    id: uid(),
    name,
    from,
    until: maxDate,
    high: 0,
    time: '',
    repeat: 'once',
    weekdays: [],
    skip: [],
    n: 1,
    log: {},
    g: g?.id || '',
    dim: detectDim(name,g?.dim),
    value: 0,
  };
}
function freq(t) {
  return t.repeat === 'once'
    ? md(t.from)
    : t.repeat === 'daily'
      ? '每天'
      : '每周' + t.weekdays.map((i) => wd[i]).join('、');
}

function classify(name) {
  let a = [
    /跑|水|运动|瑜伽|锻炼|健身|睡|散步|骑车|减肥|体检|拉伸/,
    /休息|冥想|心情|手账|日记|放松/,
    /工作|报告|简历|论文|项目|会议|客户|方案|面试/,
    /钱|账|存款|理财|消费|支出/,
    /约会|恋爱|伴侣|对象|爱人/,
    /家人|爸|妈|朋友|同学|孩子/,
    /阅读|书|学习|单词|背诵|复习|课程|练习|写作|考试/,
  ];
  let i = a.findIndex((r) => r.test(name));
  return i < 0 ? 7 : i;
}
const habitList = {
  喝水: [8, '杯'],
  跑步: [3, '公里'],
  阅读: [10, '页'],
  早睡: [1, '次'],
  散步: [20, '分钟'],
  拉伸: [5, '分钟'],
};
function taskForm(old, gid = '', dt = day, habit = false, replace = false, requested = '',idea='',period='') {
  let g = goal(old?.g || gid),
    z=g?.stages.find(x=>x.id===requested)||nextStage(g),
    t = old || newTask(idea||(!gid&&page!==2&&S.step===6&&drafts[dt]?drafts[dt]:(requested||isJourney(g)?z?.s||'':g?.hint || z?.s || '')), dt, g);
  let repeat = replace || habit || (!old && g && ['天', '本'].includes(g.unit)) ? 'daily' : t.repeat;
  if(idea||requested||(!old&&!habit&&drafts[dt]&&page===0))repeat='once';
  if(!old)measurePlan14(t);
  let n = old ? t.n : habitList[t.name]?.[0] || t.n || 1,
    u = t.unit || habitList[t.name]?.[1] || '次';
  let lock = old && Object.keys(t.log).length && !replace;
  pop(
    replace ? '换个习惯' : old ? '修改安排' : habit ? '每天都做' : '安排行动',
    `${g && !replace && lock ? `<div class="explain">为了「${E(g.name)}」<br>${E(impact(g))}</div>` : ''}
 ${
   habit || replace
     ? `<div class="choices">${Object.keys(habitList)
         .map((l) => B('fillHabit', l, '', l))
         .join('')}</div>`
     : ''
 }

 ${field('做什么', input('name', replace ? '' : t.name, '例如，睡前阅读', 'required maxlength="80"'))}
 <div class="two">${field('从哪天开始', dateField('from', replace ? dt : t.from))}${field('几点做（选填）', input('time', t.time, '', 'type="time"'))}</div>
 ${!old?'<div class="focusFlags">'+checked14('high','优先做')+checked14('weekly','当周重点')+'</div>':''}
 <details class="optionsFinal" ${habit||replace||old||gid?'open':''}><summary>重复与提醒</summary>${field(
   '重复安排',
   select(
     'repeat',
     [
       ['once', '只做这一次'],
       ['daily', '每天'],
       ['weekly', '每周选几天'],
     ],
     repeat,
   ),
 )}
 <div id="weekdays">${list(7, (i) => `<label><input name="weekday" type="checkbox" value="${i}" ${(t.weekdays.length ? t.weekdays.includes(i) : wk(dt) === i) ? 'checked' : ''}><span>${wd[i]}</span></label>`)}</div>
 <details class="advanced" ${habit||replace||old?'open':''}><summary id="moreOptions">数量与提醒</summary><div id="until">${field('重复到', dateField('until', replace ? maxDate : g && !old && g.end >= dt ? g.end : t.until))}</div>
 <div class="two">${field('当天目标量', numberInput('n', replace ? 1 : n, 1, 99999))}${field('单位', input('unit', replace ? '次' : u, '杯、公里、页', 'required maxlength="6"'))}</div>
 <small>填 1 就能直接打勾。填 8 杯，就能每喝一杯记一次。</small>
 ${lock && repeat !== 'once' ? B('replace', '已有记录，换习惯可调整次数和单位', 'plain wide', old.id) : ''}
 <label class="row"><input type="checkbox" name="remind" ${t.remind ? 'checked' : ''}> 打开页面时，到点提醒我</label></details>
 </details><details class="linkFinal" ${old||gid?'open':''}><summary>分类与关联<span id="taskSummary"></span></summary>${!lock?semantic14(t,replace):''}
 ${!lock&&!replace&&activeGoals().length?field('关联年度目标（选填）',select('g',[['','普通日常'],...activeGoals().map(x=>[x.id,x.name])],g?.id||''))+'<small id="why"></small><div id="stagePick"></div><div id="credits"></div>':''}
 ${!lock || replace ? `<details id="cat"><summary>记在哪一类 · <span id="dimText"></span></summary>${dimSelect(t.dim < 0 ? 7 : t.dim)}</details>` : ''}
 ${lock&&!t.result?B('relink','调整目标关联 ›','plain wide',t.id):''}
 </details>${submit(old ? '保存修改' : '放进清单')}`,
    (f, fd) => {
      let days = fd.getAll('weekday').map(Number);
      if (!f.name.trim() || !f.unit.trim()) return toast('请填写名称和单位');
      if (f.remind && !f.time) return toast('请先设置时间');
      if (f.repeat === 'weekly' && !days.length) return toast('请选星期');
      if (f.repeat !== 'once' && f.from > f.until) return toast('结束日期早于开始日期');
      let link = replace ? null : lock?g:goal(f.g),
        item = replace ? newTask(f.name.trim(), f.from) : t;
      if (replace) {
        if(f.from<dt)return toast('请选择本次调整日期或以后');
        if (f.from <= t.from) t.stopped = true;
        else t.until = plus(f.from, -1);
      }
      if(old&&!lock&&!replace&&t.stageId&&(f.repeat!=='once'||t.stageId!==f.stageId))leaveStage(t);
      Object.assign(item, {
        name: f.name.trim(),
        from: f.from,
        time: f.time,
        remind: !!f.remind,
        repeat: f.repeat,
        weekdays: days,
        until: f.repeat === 'once' ? maxDate : f.until,
        n: +f.n,
        unit: f.unit.trim(),
        dim: +(f.dim??t.dim),
        stageId:lock?t.stageId:f.repeat==='once'&&link?.stages.some(z=>z.id===f.stageId)?f.stageId:'',
        g: link?.id || '',
        value: lock?t.value:old&&old.g===link?.id&&old.noCredit12?0:quickCredit(f.name,link,f.credit),
      });
      if(!lock){item.explicit14=true;item.cat14=f.cat14||category14(item);item.role14=f.role14||'act';item.required14=!!f.required14;define14(item)}if(period)item.planKey=period;
      if (!old){markPriority14(item,item.from,!!f.high);item.noSuggest=!!e.g?.dataset.picked;return enterTask(item,false,!!f.weekly)}
      if(replace)S.tasks.push(item);
      if(item.stageId&&!lock&&goalStage(item))goalStage(item).review=false;
      if (!old && !habit && page!==2) delete drafts[dt];
      if (item.time) delete S.orders[item.from];
      if(S.step===6)syncWins();
      let msg = '已安排 · ' + freq(item);
      if ((page === 2||page===3||page===0&&item.from!==day&&!old) && S.step === 6) {
        day = item.from;
        unlock();
        save();
        go(0);
        if (storageOK) toast(msg);
      } else commit(msg);
    },
  );
  let form = $('#sheet form'),
    e = form.elements;
  form.classList.add('taskFinal');
  if (lock)
    for (let key of ['n', 'unit', 'repeat', 'from']) {
      let el = e.namedItem(key);
      el.disabled = true;
      el.after(
        Object.assign(document.createElement('input'), { type: 'hidden', name: key, value: el.value }),
      );
    }
  function refresh() {
    let r = form.querySelector('[name=repeat]').value;
    $('#weekdays').hidden = r !== 'weekly';
    $('#until').hidden = r === 'once';
    $('#moreOptions').textContent='目标量 '+(form.querySelector('[name=n]').value||1)+' '+form.querySelector('[name=unit]').value+' · 提醒'+(r==='once'?'':'与结束日期');
    if($('#stagePick')){
      let link=goal(e.g.value),key=link?.id||'';
      if($('#stagePick').dataset.goal!==key){
        $('#stagePick').innerHTML=stagePicker(link,t,link===g?requested:'');
        $('#stagePick').dataset.goal=key;
        $('#credits').innerHTML=creditField(link,e.namedItem('name').value,old&&link===g?t.value:undefined,'credit');
      }
      $('#stagePick').hidden=r!=='once';
      $('#why').textContent=link?impact(link):'';
      if($('#stageHelp'))$('#stageHelp').hidden=!e.stageId?.value;
    }
    const picked=goal(e.g?.value||gid);
    if(e.required14)e.required14.closest('label').hidden=!(picked?.stages?.length&&r==='once');
    $('#taskSummary').textContent=' · '+(picked?.name||categories14.find(a=>a[0]===e.cat14?.value)?.[1]||dims[t.dim]);
    form.querySelector('.optionsFinal summary').textContent=(r==='once'?'单次':r==='daily'?'每天':'每周')+' · '+(e.namedItem('n').value||form.querySelector('[name=n]').value)+' '+form.querySelector('[name=unit]').value+' · 设置重复与提醒';
    if ($('#cat')) {
      let link = goal(e.g?.value);
      $('#cat').hidden = false;
      if ($('#why')) $('#why').textContent = link ? impact(link) : '';
      $('#dimText').textContent = dims[e.dim.value];
    }
  }
  let categorySet=!!old&&!replace,quantitySet=!!old&&!replace;
  form.oninput = (ev) => {
    let k=ev.target.name;
    if(k==='n'||k==='unit')e.n.dataset.manual='1';
    if(k==='name'&&!old&&!e.n.dataset.manual){
      let a=measurePlan14({name:ev.target.value,n:1,unit:'次'});
      if(a.n>1||e.n.dataset.auto){e.n.value=a.n;e.unit.value=a.unit;e.n.dataset.auto='1'}
    }
    if(k==='role14')e.role14.dataset.picked='1';if(k==='cat14')e.cat14.dataset.picked='1';if(k==='name'&&e.cat14&&!old&&!e.cat14.dataset.picked){e.cat14.value=category14({name:ev.target.value});if(!e.role14.dataset.picked)e.role14.value=practice13(ev.target.value)?'prep':'act'}
    if(k==='g')e.g.dataset.picked='1';
    if(k==='name'&&!old&&e.g&&!e.g.dataset.picked&&!gid)e.g.value=suggestGoal(ev.target.value)?.id||'';
    if(k==='dim')categorySet=true;
    if(k==='credit')quantitySet=true;
    let link=goal(e.g?.value);
    if((k==='name'||k==='g')&&e.dim&&!categorySet)e.dim.value=detectDim(e.namedItem('name').value,link?.dim);
    if(k==='name'&&e.credit&&!quantitySet)e.credit.value=quickCredit(ev.target.value,link);
    refresh();
  };
  form.onchange = refresh;
  refresh();
}
function impact(g) {
  if(isJourney(g))return '单次行动可以推进某一步，重复习惯只留行动记录。';
  if (g.unit === '天') return '完成就点亮这一天，同一目标每天最多记 1 天。';
  return g.unit === '次'
    ? `做完就给目标加 1 ${g.unit}。`
    : `打勾后留下行动记录。${g.unit === '本' ? '读完整本书' : g.unit === '元' ? '存好钱' : '有了成果'}，在原任务补记${g.unit === '元' ? '金额' : '数量'}。`;
}
Object.assign(actions, {
  fillHabit(name) {
    let e = $('#sheet form').elements;
    e.namedItem('name').value = name;if(e.cat14)e.cat14.value=category14({name});
    [e.n.value, e.unit.value] = habitList[name];
    e.repeat.value = 'daily';
    if(e.g&&!e.g.dataset.picked)e.g.value=suggestGoal(name)?.id||'';
    if (e.dim) e.dim.value = classify(name);
    e.repeat.dispatchEvent(new Event('change', { bubbles: true }));
  },
  replace(v) {
    taskForm(task(v), '', day, true, true);
  },
  cancel(v) {
    let t = task(v);
    if (t.repeat === 'once') {
      if(t.spareOf)return actions.restoreAmount(v);
      if(done(t,t.from))return toast('已有进度，请先把这次打卡调回 0');
      let z=goalStage(t),prior=z&&{...z};
      leaveStage(t);t.stopped = true;
      commit('已取消安排', () => {
        t.stopped = false;
        if(z)Object.assign(z,{review:false},prior);
        commit();
      });
      return;
    }
    pop(
      '调整「' + E(t.name) + '」',
      `<p>以前的记录都会保留。</p>${!done(t, day) ? B('skipDay', '只跳过 ' + md(day), 'outline wide', v) : ''}${B('pauseHabit',t.paused?'恢复重复':'暂停重复','outline wide',v)}${B('replace', '换一个新习惯', 'soft wide', v)}${B('stopHabit', '结束这个习惯', 'danger plain wide', v)}`,
    );
  },
  stopHabit(v) {
    let t = task(v);
    t.stopped = true;
    commit('已结束习惯', () => {
      t.stopped = false;
      commit();
    });
  },
  skipDay(v) {
    let t = task(v);
    t.skip.push(day);
    commit('已跳过当天', () => {
      t.skip.pop();
      commit();
    });
  },
  quantity(v) {
    let t = task(v);
    pop(
      E(t.name) + ' · 已完成多少' + E(t.unit || '次'),
      field(
        '累计数量',
        input('num', done(t, day), '', `type="number" min="0" max="${t.n}" step="0.01" required`),
      ) + submit(),
      (f) => {
        closePop();
        mark(t, day, +f.num);
      },
    );
  },
  habitManage() {
    pop(
      '重复中的习惯',
      S.tasks
        .filter((t) => !t.stopped && t.repeat !== 'once' && t.until >= day)
        .map((t) =>
          gap(
            `<b>${E(t.name)}</b>`,
            B('edit', '修改', 'plain', t.id) +
              B('pauseHabit',t.paused?'恢复':'暂停','plain',t.id)+B('replace', '换习惯', 'plain', t.id) +
              B('stopHabit', '结束', 'plain danger', t.id),
          ),
        )
        .join('') + B('habit', '＋ 添加习惯', 'primary wide'),
    );
  },
});
function planRows(a) {
  return (
    a
      .map((t) =>
        B(
          'detail',
          `<div class="grow"><b>${t.high ? '★ ' : ''}${E(t.name)}</b><small>${freq(t)} ${t.time}　${E(goal(t.g)?.name || '')}</small></div>${t.stopped ? '已结束' : t.repeat === 'once' && complete(t, t.from) ? tag('完成') : I('ChevronRight', 16)}`,
          'row line full',
          t.id,
        ),
      )
      .join('') || empty('暂无计划')
  );
}
function detail(v) {
  let t = task(v),
    g = goal(t.g),
    here = due(t, day);
  pop(
    '计划详情',
    `${g ? B('goal', E(g.name) + ' ›', 'soft', t.g) : ''}<h2>${E(t.name)}</h2><p>${freq(t)} ${t.time} ${t.repeat === 'once' ? '' : ' · 至 ' + md(t.until)}</p>${!t.stopped&&!t.spareOf&&!t.manual ? `<div class="two">${B('timer', I('Timer') + ' 专注', 'primary', v)}${B('edit', '编辑计划', 'soft', v)}</div>` : ''}${here && !t.spareOf && !complete(t, day) ? B('move', '改到其他日期', 'plain wide', v) : ''}${!here && !t.stopped ? B('choose', '查看 ' + md(t.from), 'plain wide', t.from) : ''}${recordList(records().filter((r) => r.t === t))}`,
  );
}
Object.assign(actions, {
  filter(v) {
    filter = +v;
    render();
  },
  detail,
  new: () => taskForm(null,$('[name=quickGoal]')?.value||'',day,false,false,$('#quickStage [name=stageId]')?.value||''),
  habit: () => taskForm(null, '', day, true),
  edit: (v) => taskForm(task(v)),
  remove(v) {
    let t = task(v);
    ask('结束计划？', '已完成的记录会留在手账，未完成的安排将移除。', () => {
      leaveStage(t);t.stopped = true;
      commit('计划已结束');
    });
  },
  reschedule(v) {
    if(done(task(v),task(v).from))return toast('已有进度，请先调整记录');
    task(v).from = day;
    commit('已移到 ' + md(day));
  },
  move(v) {
    let t = task(v);
    pop(
      '调整这一天',
      field('移到', dateField('when', day === maxDate ? day : plus(day, 1))) + submit(),
      (f) => {
        if(done(t,day))return toast('已有进度，请先撤销打卡');
        if (t.repeat === 'once') {
          if(week(day)!==week(f.when)&&focusList14(week(day)).includes('t:'+v))setFocus14(week(f.when),'t:'+v,true);
          t.from=f.when;delete t.auto14;
        }
        else if (f.when !== day) {
          if (done(t, day)) return toast('已有打卡，请先撤销');
          if (due(t, f.when)) return toast('所选日期已有该习惯');
          t.skip.push(day);
          S.tasks.push({
            ...t,
            id: uid(),
            high:+priority14(t),priority14:undefined,
            repeat: 'once',
            from: f.when,
            until: maxDate,
            skip: [],
            log: {},
          });
        }
        commit('已移到 ' + md(f.when));
      },
    );
  },
  tick(v) {
    let t = task(v);
    mark(t, day, complete(t, day) ? 0 : Math.min(t.n, done(t, day) + 1));
  },
  minus(v) {
    let t = task(v);
    mark(t, day, Math.max(0, done(t, day) - 1));
  },
  sortTime() {
    delete S.orders[day];
    commit('已按时间排列');
  },
});

function stepButton(g) {
  let a = S.tasks.find((t) => !t.group14 && !t.result && t.g === g.id && due(t, day) && !complete(t, day)),
    n = next14(g);
  if(!a&&S.step===6&&percent(g)<100&&g.end<day)return B('editGoal','期限已过 · 调整目标 ›','outline wide',g.id);
    if(!a&&S.step===6&&percent(g)<100){
    let later=nextScheduled(g);
    if(later)return B('choose',E(later.t.name)+' · '+md(later.d)+' 已安排 ›','soft wide',later.d);
  }
  if(percent(g)===100)return '<div class="goalWin">'+I('Star',17)+' 已实现 · '+E(g.name)+'</div>'+(S.step===6?B('share','保存达成纪念卡','plain wide','win-'+g.id):'');
  return (
    `<div class="nextStep"><small>${a ? '已安排在 ' + md(day) : '建议下一步'}</small><b>${E(a?.name || n)}</b></div>` +
    (a && S.step === 6
      ? B('choose', '去当天清单 ›', 'soft wide', day)
      : B('fromGoal', a ? '再加一件' : '＋ 安排这一步', 'soft wide', g.id)) +
    (S.step === 6 && !isJourney(g) && !['天', '次'].includes(g.unit)
      ? B(
          'addResult',
          g.unit === '本' ? '读完了，记一本' : g.unit === '元' ? '记下存款' : '记录成果',
          'plain wide',
          g.id,
        )
      : '')
  );
}
