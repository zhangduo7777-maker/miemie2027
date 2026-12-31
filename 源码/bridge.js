// Every entry point uses the same saved task, date and unit.
const countsOn=(g,d)=>S.warm!==false||!g.end.startsWith('2027')||!d.startsWith('2026');
const counted=g=>linked(g).filter(r=>(r.original14||r.value>0)&&countsOn(g,r.d));
const goalLabel=g=>percent(g)===100?'100%':progress(g)>0&&percent(g)===0?progress(g)+'/'+g.target+E(g.unit):percent(g)+'%';
function lockedReward(g){return g&&S.redeemed.some(r=>r.g===g.id)}
function explainReturn(g){
  pop('先处理已领取的奖励','<p>「'+E(g.name)+'」的奖励已领取。请先在绵绵币记录里退回奖励，再调整完成记录。</p>'+B('wallet','查看领取记录','primary wide'));
}
function upgrade11(s,safe,check){
  if(![11,12,13,14].includes(s.edition)){
    Object.assign(s,{edition:11,warm:true,targets:[],reviews:{},rooms:{},planner:{}});
    for(let g of s.goals)for(let z of g.stages){
      if(!z.done||!validDay(z.at)||s.tasks.some(t=>t.stageId===z.id))continue;
      const t=newTask(z.s,z.at,g);t.stageId=z.id;t.manual=true;
      t.log[z.at]={value:0,title:z.s,amount:1,dim:g.dim,legacy:true};
      s.tasks.push(t);
    }
  }
  check(typeof s.warm==='boolean'&&Array.isArray(s.targets)&&[0,8].includes(s.targets.length)&&s.targets.every(x=>Number.isInteger(x)&&x>=2&&x<=10));
  for(let bag of [s.rooms,s.reviews,s.planner])check(bag&&typeof bag==='object'&&!Array.isArray(bag));
  for(let [m,a] of Object.entries(s.reviews))check(validDay(m+'-01')&&Array.isArray(a)&&a.length===16&&a.every(x=>Number.isInteger(x)&&x>0&&x<=5));
  for(let [m,x] of Object.entries(s.rooms))check((m==='first'||(validDay(m+'-01')&&mon(x.d)===m))&&validDay(x.d)&&(!x.mark||seasonArt.includes(x.mark)||stampIcons.includes(x.mark)||x.mark==='crown')&&Number.isInteger(x.room)&&backgrounds[x.room]&&x.wear&&Object.values(x.wear).every(id=>safe(id)&&ROOM_ITEMS[id])&&x.place&&Object.entries(x.place).every(([id,a])=>allFurniture.includes(id)&&Array.isArray(a)&&a.length===4&&a.every(Number.isFinite)));
  check(new Set(s.tasks.map(t=>t.id)).size===s.tasks.length&&s.tasks.every(t=>t.skip.every(validDay)&&(!t.planKey||validPeriod(t.planKey))&&(!t.periods||Array.isArray(t.periods)&&t.periods.every(validPeriod))&&Object.values(t.log).every(r=>!r.credits||Object.entries(r.credits).every(([id,q])=>safe(id)&&Number.isFinite(q)))));
  check(!s.wallSeason||/^202[67]-Q[1-4]$/.test(s.wallSeason));
  check(!s.wallStamp||validDay(s.wallStamp+"-01"));
  check(!s.displayGoal||safe(s.displayGoal));
  return validateTwelve(s,check);
}
function warmChoice(){
  if(!day.startsWith("2026")&&!S.joined.startsWith("2026")&&!S.tasks.some(t=>t.from.startsWith("2026")))return '';
  return B('warmMode',I('Sprout',15)+' 2026 预热 · '+(S.warm?'关联成果计入 2027':'仅记录生活')+' ›','plain warmMode');
}
actions.warmMode=()=>ask('2026 的行动怎样计算？',S.warm?'切换后，2026 的记录、家具与余额仍保留。2027 年目标只累计新年开始后的成果。':'选择提前开始后，2026 年已关联的成果也计入 2027 目标。手账和行动天数仍按实际日期分年。',()=>{
  if(S.warm&&S.goals.some(g=>g.end.startsWith('2027')&&linked(g).some(r=>r.d.startsWith('2026'))&&lockedReward(g)))return toast('请先到绵绵币记录中退回已领取的跨年奖励');
  S.warm=!S.warm;commit('计入范围已更新');
},S.warm?'只记生活':'提前开始');
function minutesFor(t){
  if(!t)return 25;
  let n=t.unit==='分钟'?Math.ceil(t.n-done(t,day)):Number(t.name.match(/(\d+)\s*(?:分钟|min)/i)?.[1]);
  return n>0&&n<=1440?n:25;
}
function themeOf(n){
  return [/喝.*水|饮水/,/读书|看书|阅[读览]|读完.*书|读.*页/,/运动|锻炼|跑步|慢跑|健身|散步|快走|塑形/,/早睡|关灯/,/存[钱下入]|存款|攒钱/,/记账|记.*开销/,/写作|写.*文章/,/家人|爸妈/].findIndex(x=>x.test(n));
}
function suggestGoal(name){
  if(!name)return;
  if(kind13(name)){let gs=activeGoals().filter(g=>!isJourney(g)&&kind13(g.name)===kind13(name)&&percent(g)<100);if(gs.length===1)return gs[0]}
  let a=activeGoals().filter(g=>percent(g)<100&&!isJourney(g)&&(g.name===name||g.hint===name||themeOf(name)>=0&&themeOf(g.name)===themeOf(name)));
  return a.length===1?a[0]:undefined;
}
const normName=n=>n.replace(/[\s，。！]/g,'').toLowerCase();
function matches(t,u){return t!==u&&!u.result&&!u.spareOf&&normName(t.name)===normName(u.name)}
function enterTask(t,independent=false,pin=false){
  standard13(t,goal(t.g));define14(t);
  const same=u=>matches(t,u)||(!u.manual&&!u.result&&!u.spareOf&&u.repeat!=='once'&&t.repeat!=='once'&&themeOf(t.name)>=0&&themeOf(u.name)===themeOf(t.name)&&[0,1,2,3].includes(themeOf(t.name)));
  const existing=S.tasks.find(u=>same(u)&&!u.manual&&!u.stopped&&(due(u,t.from)||u.paused||u.repeat!=='once'&&u.until>=t.from&&t.repeat!=='once'));
  if(existing&&!independent){
    let canLink=t.g&&!existing.g&&(!t.stageId||existing.repeat==='once');
    pop('清单里已有「'+E(existing.name)+'」','<p>这次想安排「'+E(t.name)+'」。已有安排是 '+freq(existing)+' · '+existing.n+' '+E(existing.unit||'次')+'。沿用已有记录可避免重复打卡。</p>'+
      (t.repeat!=='once'&&existing.repeat==='once'&&!existing.stageId&&t.from===existing.from?'<p>沿用后，从这天开始按新频率重复，保留原来的目标量。</p>':'')+
      (canLink?'<p>已有记录也将关联「'+E(goal(t.g).name)+'」，保留原有数量和日期。</p>':'')+submit(canLink?'沿用并关联目标':'沿用已有安排')+B('separate','确实是两件事，分开安排','plain wide'),()=>{
      if(canLink){relink(existing,goal(t.g),t.stageId);if(t.value>0)existing.value=t.value;}
      if(t.planKey)attachPeriod(existing,t.planKey);
      if(t.repeat!=='once'&&existing.repeat==='once'&&!existing.stageId&&t.from===existing.from){
        existing.repeat=t.repeat;existing.weekdays=t.weekdays;existing.until=t.until;
      }
      if(pin)setFocus14(week(t.from),'t:'+existing.id,true);
      if(priority14(t,t.from))markPriority14(existing,t.from,true);
      existing.paused=false;delete drafts[t.from];commit('已沿用原安排');
      if(S.step===6){day=due(existing,t.from)?t.from:existing.from;go(0)}
    });
    $('#sheet [data-a=separate]').onclick=()=>enterTask(t,true,pin);
    return;
  }
  const suggestion=!independent&&!t.g&&!t.noSuggest&&suggestGoal(t.name);
  if(suggestion){
    pop('这件事也算进年度目标吗？','<p>'+E(t.name)+' → '+E(suggestion.name)+'</p><p>'+E(impact(suggestion))+'</p>'+submit('一起记录')+B('alone','只做日常','plain wide'),()=>{
      relink(t,suggestion);enterTask(t,true,pin);
    });
    $('#sheet [data-a=alone]').onclick=()=>enterTask(t,true,pin);
    return;
  }
  if(t.stageId&&goalStage(t))goalStage(t).review=false;
  S.tasks.push(t);if(pin)setFocus14(week(t.from),'t:'+t.id,true);delete drafts[t.from];
  if(t.time)delete S.orders[t.from];
  if(S.step===6)day=t.from;
  commit('已安排 · '+freq(t));if(S.step===6&&page!==0)go(0);
}
function relink(t,g,z=''){
  let prev=t.g;if(prev===g?.id&&t.stageId===z)return;
  if(t.stageId&&(prev!==g?.id||t.stageId!==z))leaveStage(t);
  t.g=g?.id||'';t.stageId=z||'';t.value=quickCredit(t.name,g);
  for(let r of Object.values(t.log)){
    if(r.fid){r.value=value14(t,S.facts[r.fid],r);continue}
    (r.credits??={});if(prev)r.credits[prev]=r.value;
    r.value=r.amount>=t.n?(r.credits[t.g]??quickCredit(r.title,g)):0;
    r.credit=r.amount>=t.n?r.value:undefined;
  }
}
actions.relink=id=>{
  let t=task(id),g=goal(t.g);
  if(lockedReward(g))return explainReturn(g);
  pop('关联年度目标',field(E(t.name),select('dest',[['','只记日常'],...activeGoals().map(x=>[x.id,x.name])],t.g||suggestGoal(t.name)?.id))+
     '<div id="relStage"></div><p>包括以前的记录。按次、按天自动累计，金额和本数请核对原记录。换目标会移走原目标里的对应进度，不会重复发币。</p>'+submit('更新关联'),f=>{
      let z=f.stageId||'';
      change14(()=>{
        let t=task(id),dest=goal(f.dest);
        if(t.stageId&&t.stageId!==z){let old=goalStage(t);if(old){old.review=true;old.done=false;delete old.at}}
        relink(t,dest,z);
      },'更新关联，保留实际量和日期',!!Object.keys(t.log).length);
  });
  let el=$('#sheet [name=dest]');el.onchange=()=>$('#relStage').innerHTML=t.repeat==='once'?stagePicker(goal(el.value),t,''):'';el.onchange();
};
function duplicates(t){return S.tasks.filter(u=>!u.parent14&&!t.parent14&&!u.group14&&!t.group14&&t.cat14===u.cat14&&t.role14===u.role14&&matches(t,u)&&!u.stopped&&u.n===t.n&&(u.unit||'次')===(t.unit||'次')&&u.repeat===t.repeat&&u.from===t.from&&u.until===t.until&&(t.repeat!=='weekly'||u.weekdays.join()===t.weekdays.join())&&!u.stageId&&!t.stageId&&(!u.g||!t.g||u.g===t.g))}
actions.merge=id=>{
  let t=task(id),a=duplicates(t);
  pop('合并同名安排','<p>保留当前安排和已有目标。每天取两条记录中较高的数量，重复发放的币会扣回。专注时间保留。</p>'+a.map(u=>B('doMerge',E(u.name)+' · '+freq(u)+' · '+E(goal(u.g)?.name||'普通日常')+' ›','line full',id+'|'+u.id)).join(''));
};
actions.doMerge=v=>{
  let [i,j]=v.split('|'),t=task(i),u=task(j);
  if(!duplicates(t).includes(u))return;
  if(lockedReward(goal(t.g||u.g)))return explainReturn(goal(t.g||u.g));
  if(S.timer?.taskId===j)return toast('请先结束这件事的计时');
  change14(()=>{
    let t=task(i),u=task(j);
    if(!t.g&&u.g)relink(t,goal(u.g));
    for(let [d,r] of Object.entries(u.log)){
      let a=t.log[d];
      if(!a){t.log[d]=r;if(r.fid)r.value=value14(t,S.facts[r.fid],r);continue}
      if(a.fid&&a.fid===r.fid)continue;
      let m={...measures14({...a,d,t})};
      for(let [unit,n] of Object.entries(measures14({...r,d,t:u})))m[unit]=Math.max(n,m[unit]||0);
      let id=a.fid||uid(),x={...S.facts[r.fid],...S.facts[id],m,d,id,title:a.title,clock:a.clock12||'',at:a.at||0};
      S.facts[id]=x;
      for(let b of new Set([t,...bindings14(a.fid,d),...bindings14(r.fid,d)]))project14(b,x);
      if(r.fid)delete S.facts[r.fid];
    }
    S.tasks=S.tasks.filter(x=>x!==u);t.skip=t.skip.filter(d=>u.skip.includes(d));for(let k of periodsOf(u))attachPeriod(t,k);
    S.tasks.forEach(x=>{if(x.spareOf===j)x.spareOf=i});
    S.focus.forEach(x=>{if(x.taskId===j)x.taskId=i});
  },'合并同名安排，每天各单位保留较大值，计时段保留',true);
};

function nextScheduled(g){
  let first;
  for(let t of S.tasks.filter(t=>t.g===g.id&&!t.stopped&&!t.paused)){
    for(let d=[t.from,plus(day,1)].sort().at(-1);d<=t.until&&(!first||d<first.d)&&d<=(t.repeat==='once'?t.from:maxDate);d=plus(d,1)){
      if(due(t,d)&&!complete(t,d)){first={d,t};break}
    }
  }return first;
}
function compactEarn(t){
  let r=t.log[day],g=goal(t.g);
  return '<div class="earn11">'+B('trace',(r.legacy?'':bindings14(r.fid,day).length>1?'共用 2 币 · ':'+2 币 · ')+(dims[r.dim]||'行动')+' ›','plain',t.id)+
    (g?B('goal',countsOn(g,day)?E(g.name)+' '+goalLabel(g):'预热 · 仅记录','plain',g.id):'')+
    (manualUnits(g)?B('credit',r.value?r.value+' '+E(g.unit)+' ✎':g.unit==='本'?'读完一本了？':'补记成果','soft',t.id):'')+'</div>';
}
actions.options=id=>{
  let t=task(id),h=t.repeat!=='once',ok=complete(t,day),n=done(t,day);
  let row=(k,label)=>B(k,label+' ›','line full',id);
  pop(E(t.name),'<p>'+freq(t)+' · '+E(t.unit||'次')+' · '+(ok?'已完成':n+' / '+t.n)+'</p>'+
    (ok?row('tick','撤销完成'):'')+(n&&t.n>1?row('quantity','调整已记数量'):'')+
    (t.spareOf?row('restoreAmount','还原原量'):t.stopped||t.result||t.manual?'':row('edit','修改安排')+
    (activeGoals().length?row('relink',t.g?'修改或解除目标关联':'关联年度目标'):'')+
    (!ok&&!n?row('move','改到另一天'):'')+
    (h?(!ok?row('less',t.n===1?'仅跳过这一天':'当天减量或跳过'):'')+row('pauseHabit',t.paused?'恢复重复':'暂停重复')+row('replace','换一个习惯'):'')+
    (duplicates(t).length?row('merge','合并重复安排'):'')+
    (h||!ok?B(h?'stopHabit':'cancel',h?'结束重复':'取消安排','plain danger wide',id):''))+
    (tasksOn(day).filter(x=>complete(x,day)===ok).length>1?row('reorder','调整顺序'):''));
};
const validPeriod=k=>typeof k==='string'&&(/^(2026|2027)(-\d{2})?$/.test(k)||/^W202[567]-\d\d-\d\d$/.test(k));
const periodsOf=t=>[...new Set([t.planKey,...(t.periods||[])].filter(Boolean))];
function attachPeriod(t,k){t.periods=[...new Set([...periodsOf(t),k])];t.planKey=k}
function periodTasks(k){
  let plan=S.notes[k]?.plan||'',lines=plan.split('\n').map(x=>x.trim()).filter(Boolean),a=S.tasks.filter(t=>periodsOf(t).includes(k)&&(!t.stopped||Object.keys(t.log).length));
  return '<div class="periodActions">'+a.map(t=>B('choose',(complete(t,t.from)?'✓ ':'○ ')+E(t.name)+' · '+md(t.from)+' ›','line full',t.from)).join('')+
    (lines.length?B('breakdown','从计划中选一行安排到日 ›','soft wide',k):'')+'</div>';
}
actions.breakdown=k=>{
  let lines=S.notes[k].plan.split('\n').map(x=>x.trim()).filter(Boolean);
  pop('选一行安排到日',lines.map((x,i)=>B('planLine',E(x)+' ›','line full',i)).join(''));
  $$('#sheet [data-a=planLine]').forEach(b=>b.onclick=()=>{
    let n=lines[b.dataset.v].slice(0,80),g=suggestGoal(n),existing=S.tasks.find(t=>periodsOf(t).includes(k)&&t.name===n&&!t.stopped);
    if(existing)return actions.choose(existing.from);
    let now=today(),here=k[0]==='W'?week(now)===k.slice(1):now.startsWith(k);
    taskForm(null,g?.id||'',here?now:day,false,false,'',n,k);
  });
};
