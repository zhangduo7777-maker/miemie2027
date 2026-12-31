// One fact per activity. task.log stores projections for compatibility with the old calendar.
const categories14=[['other','普通行动'],['walk','运动'],['read','阅读'],['water','喝水'],['deposit','实际存款'],['cash','记账'],['mood','心情'],['sleep','记录睡眠'],['weight','记录体重'],['meal','饮食记录'],['family','亲友']];
const roles14=[['act','实际行动'],['prep','准备工作'],['check','验收']];
const tabs14={},scroll14={}, checked14=(k,l,on=false,v="1")=>'<label class="row"><input type="checkbox" name="'+k+'" value="'+E(v)+'" '+(on?'checked':'')+'>'+E(l)+'</label>';
function category14(t){
 const s=t.name;
 return t.cat14||kind13(s)||(/运动鞋|读书会准备|装备|准备|清单/.test(s)?'other':/记录饮食|记录一餐|记下今天的一餐/.test(s)?'meal':/喝.*水|饮水/.test(s)?'water':/存一笔|存入|存下|存钱|存款|储蓄/.test(s)?'deposit':readPattern.test(s)?'read':/靠墙站立|练习换气/.test(s)||walkPattern.test(s)?'walk':/朋友|家人|爸妈|爸爸|妈妈|伴侣/.test(s)?'family':'other');
}
function semantic14(t,reset=false){
 return '<div class="two">'+field('类别',select('cat14',categories14,reset?'other':category14(t)))+field('作用',select('role14',roles14,t.role14||(practice13(t.name)?'prep':'act')))+'</div>'+checked14('required14','关联阶段时，列为必要条件',!!t.required14);
}
function measurePlan14(t){
 let m=t.name.match(/(\d+)\s*(分钟|页|杯|公里)/);
 if(m&&+m[1]&&t.n===1&&(!t.unit||t.unit==='次')&&['walk','read','water'].includes(category14(t))){t.n=+m[1];t.unit=m[2]}
 return t;
}
function define14(t){
 if(!Object.keys(t.log).length&&!t.explicit14)measurePlan14(t);t.explicit14=true;
 t.cat14=category14(t);t.role14??=t.prep13||practice13(t.name)||/读书会准备/.test(t.name)?'prep':'act';
 t.life13=['cash','mood','sleep','weight','meal'].includes(t.cat14)?t.cat14:'';
 t.prep13=t.role14==='prep';t.noCredit12=t.prep13;t.unit||='次';
 return t;
}
function migrate14(s,check=b=>{if(!b)throw Error('数据不完整')}){
 const old=s.edition<14;s.facts??={};s.edition=14;
 check(s.facts&&typeof s.facts==='object'&&!Array.isArray(s.facts));
 const pins=s.planner?.focus14;
 if(pins!=null){
  check(typeof pins==='object'&&!Array.isArray(pins));
  for(const [k,a] of Object.entries(pins))check((validDay(k)||k===week(minDate))&&week(k)===k&&Array.isArray(a)&&a.every(x=>typeof x==='string'&&/^[gt]:[\w-]{1,80}$/.test(x)));
 }
 let ids=new Set(s.tasks.map(t=>t.id));
 for(let [id,x] of Object.entries(s.facts)){
  check(/^[\w-]+$/.test(id)&&x.id===id&&validDay(x.d)&&typeof x.title==='string'&&x.m&&Object.values(x.m).every(n=>Number.isFinite(n)&&n>=0));
 }
 for(let t of s.tasks){
  if(t.priority14!=null)check(typeof t.priority14==='object'&&!Array.isArray(t.priority14)&&Object.entries(t.priority14).every(([d,v])=>validDay(d)&&(v===1||v===0)));
  if(old)t.explicit14=true;
  define14(t);
  check(categories14.some(a=>a[0]===t.cat14)&&roles14.some(a=>a[0]===t.role14)&&(!t.parent14||ids.has(t.parent14)));
  for(let [d,r] of Object.entries(t.log)){
   check(!r.fid||s.facts[r.fid]?.d===d);
   if(!r.fid)r.import14??=t.id+'-'+d;
   if(r.fid)check(typeof r.fid==='string'&&Number.isFinite(r.norm14)&&r.norm14>0);
  }
  let a=t,seen=new Set();while(a?.parent14){check(!seen.has(a.id));seen.add(a.id);a=s.tasks.find(b=>b.id===a.parent14)}
 }
 for(let g of s.goals)check(typeof g.name==='string'&&typeof g.unit==='string'&&(!g.rank14||Number.isFinite(g.rank14)));
 check(new Set(s.goals.map(g=>g.id)).size===s.goals.length);
 for(let g of s.goals){for(let z of g.stages)check(!z.until14||validDay(z.until14));check(!g.time14||/^\d\d:\d\d$/.test(g.time14))}
 for(let o of Object.values(s.days))check(!o.end14||typeof o.end14.note==='string');
 if(old)for(let o of Object.values(s.origins))o.saved=true;
 if(!s.ranked14){s.goals.slice(0,3).forEach((g,i)=>g.rank14=i+1);s.ranked14=true}
}
const need14=(t,d)=>t.light14?.[d]||t.log[d]?.norm14||t.n;
const children14=t=>S.tasks.filter(a=>a.parent14===t.id&&!a.stopped);
function groupDone14(t,d){
 let a=children14(t).filter(u=>u.role14!=='prep');return !!a.length&&a.every(u=>complete(u,u.from)&& (u.group14||done(u,u.from)>=u.n));
}
function rows14(gid){
 if(cache14?.has(gid))return cache14.get(gid).slice();
 let map=new Map(),now=today();
 for(let t of S.tasks){
  if(gid&&gid!==t.g)continue;
  for(let [d,r] of Object.entries(t.log)){
   if(d>now)continue;
   let id=r.fid||t.id+d,old=map.get(id),n=need14(t,d),original14=r.amount>=(r.norm14||t.n),ok=r.amount>=n;
   let score=(gid&&r.value?8:0)+(original14?4:0)+(ok?2:0)+(t.role14!=='prep'?1:0);
   if(old&&old.score>=score)continue;
   map.set(id,{...r,d,t:n===t.n?t:{...t,n},original14,score});
  }
 }
 let a=[...map.values()];cache14?.set(gid,a);return a.slice();
}
function measures14(r){
 if(!r)return {};
 if(r.fid)return S.facts[r.fid]?.m||{};
 const m={[r.t.unit||'次']:r.amount},g=goal(r.t.g);
 if(g&&manualUnits(g))m[g.unit]=r.value;
 m['分钟']=r.minutes13||m['分钟']||sum(S.focus.filter(f=>f.taskId===r.t.id&&f.d===r.d).map(f=>f.min))||+(r.title.match(/(\d+)\s*分钟/)?.[1]||0);
 return m;
}
const factsText14=r=>Object.entries(measures14(r)).filter(([,n])=>n>0).map(([u,n])=>n+u).join(' · ');
function value14(t,x,r){
 let g=goal(t.g);
 if(!g||isJourney(g)||t.role14==='prep')return 0;
 if(g.unit==='次'&&g.dim===0&&/运动|减肥|塑形|体态|游泳/.test(g.name)&&t.cat14!=='walk')return 0;
 if(g.unit==='元'&&t.cat14!=='deposit'||g.unit==='本'&&t.cat14!=='read')return 0;
 if(g.unit==='天'||g.unit==='次')return +(r.amount>=r.norm14&&(!g.min14||x.m['分钟']>=g.min14));
 return x.m[g.unit]||0;
}
function bindings14(id,d){return id?S.tasks.filter(t=>t.log[d]?.fid===id):[]}
function project14(t,x){
 let d=x.d,u=t.unit||'次',prev=t.log[d],n=prev?.norm14||t.n;
 let amount=t.cat14==='deposit'&&u!=='元'?+(x.m['元']>0):x.m[u]??(u==='次'?+!!Object.values(x.m).some(Boolean):0);
 let r={fid:x.id,amount,norm14:n,dim:t.dim,title:x.title,at:x.at,clock12:x.clock,value:0};
 if(x.source)r.source13=x.source;
 r.value=value14(t,x,r);t.log[d]=r;
}
function clean14(){
 let a=Object.values(S.days).filter(o=>o.seal13);
 if(a.length){
  let seals=trophies13();
  for(let o of a){
   let s=o.seal13,hit=seals.find(([d,l,i,k])=>s.key14?k===s.key14:l===s.name&&i===s.i&&(d===s.d||l.includes('初见')||l.includes('第一片叶')));
   if(!hit)delete o.seal13;else [s.d,s.name,s.i,s.key14]=hit;
  }
 }
 if(S.badge12!=null&&!outdoor(S.badge12).got)delete S.badge12;
}
function warning14(){
 let el=$('#unsafe14');if(!storageOK&&!el)document.body.insertAdjacentHTML('beforeend',B('backup','未保存 · 立即备份','primary wide','','id="unsafe14"'));else if(storageOK)el?.remove();
}
function guard14(old){
 const bad=S.goals.find(g=>lockedReward(g)&&percent(g)<100&&old.prizes[g.id]);
 if(money()>=0&&!bad)return false;
 const cost=-money();S=old;
 pop('先退回受影响的奖励','<p>'+E(bad?'已领取「'+bad.name+'」的达成礼。':'会少 '+cost+' 币，请先退回兑换。')+'</p>'+[...S.redeemed,...S.buys].map(x=>'<p>'+E(x.name||ROOM_ITEMS[x.id]?.name)+' · '+x.cost+' 币</p>').join('')+B('wallet','查看与退回','primary wide'));return true;
}
// Compute an edit on a private draft. No persistent write until confirmation.
function change14(fn,label,preview=false,detail=''){
 const before=S,balance=money(),points=xp(),prev=structuredClone(S);
 S=prev;
 try{fn();syncWins();unlock();clean14()}catch(e){S=before;throw e}
 if(guard14(before))return;
 let delta=money()-balance,dx=xp()-points,next=S;
 let changes=S.goals.map(g=>[g,progress(g)]);
 let giftId=Object.keys(S.origins).find(k=>!before.origins[k]),item=giftId&&S.origins[giftId].variant;
 let revoked=Object.keys(before.origins).filter(k=>!S.origins[k]).map(k=>ROOM_ITEMS[k].name);
 S=before;
 let diff=changes.filter(([g,n])=>goal(g.id)&&progress(goal(g.id))!==n).map(([g,n])=>g.name+' → '+n+g.unit);
 const apply=()=>{
  if(S!==before)return;
  S=next;save();closePop();render();if(!storageOK)return;
  let text=(day===today()?'':md(day)+' · ')+label.slice(0,36)+(delta?' · '+(delta>0?'＋':'')+delta+' 币':'')+(dx?' · '+(dx>0?'＋':'')+dx+' 经验':'')+(diff.length?' · '+diff[0]:'');
  toast(text,()=>{S=before;save();render();toast('已还原')});
  if(item)notice.insertAdjacentHTML('beforeend',B('openBox13','看'+E(ROOM_ITEMS[item].name)+' ›','',item));
  else notice.insertAdjacentHTML('beforeend',B('seeFootFinal','足迹 ›','',day));
  if(delta>0)react('happy',item?'收到了'+ROOM_ITEMS[item].name+'，去小家看看吧。':diff[0]||'这一步，我替你记下啦。');
 };
 if(preview||delta<0)return ask('确认这次调整',detail+' '+label+'。经验变化 '+dx+'，绵绵币变化 '+delta+'。'+diff.join('，')+(revoked.length?'。收回 '+revoked.join('、'):'')+' 相关挑战、庄园、印章同步重算。',apply,'确认更新');
 apply();
}
function write14(ids,d,m,opt={}){
 if(past14()||!validDay(d)||d>today())return toast('未来只能排期');
 let t=task(ids[0])||opt.newTask,prev=t.log[d],id=prev?.fid||uid();
 if(!t||t.group14)return;
 if(Object.values(m).some(n=>!Number.isFinite(n)||n<0||n>99999999))return toast('请核对实际量');
 let remove=!Object.values(m).some(Boolean),x0=S.facts[id],text=opt.title||prev?.title||t.name;
 let existing=bindings14(id,d);
 let preview=opt.preview||remove||!!prev&&!prev.fid||existing.some(a=>!ids.includes(a.id))||!!x0&&Object.entries(x0.m).some(([u,n])=>n>(m[u]||0));
 if(opt.merge)preview=true;
 change14(()=>{
  if(opt.newTask)S.tasks.push(define14(structuredClone(opt.newTask)));
  let x={id,d,m,book:opt.book||"",title:text,at:x0?.at||Date.now(),clock:x0?.clock||(d===today()?new Date().toTimeString().slice(0,5):''),source:x0?.source||prev?.source13};
  if(opt.merge)x.merged=[id,opt.merge];
  for(let a of S.tasks){
   let r=a.log[d];
   if(r&&(r.fid===id||opt.merge&&r.fid===opt.merge||ids.includes(a.id))){
    if(r.source13&&remove)(editDay(d).mute13??={})[r.source13]=true;
    if(r.fid&&r.fid!==id)delete S.facts[r.fid];
    delete a.log[d];
    if(remove&&(a.result||a.manual))a.stopped=true;
   }
  }
  if(!remove){
   S.facts[id]=x;
   for(let i of ids){let a=task(i);define14(a);delete a.pending14;project14(a,x)}
  }else delete S.facts[id];
  for(let f of S.focus)if(f.d===d&&ids.includes(f.taskId))f.fold14=!remove;
 },remove?'撤回这次记录':opt.merge?'合并为一次行动':text+' · '+Object.entries(m).filter(([,n])=>n).map(([u,n])=>n+u).join('、'),preview, opt.merge?'各单位保留较大值。':ids.length>1?'同步更新 '+ids.length+' 项安排。':'');
}
function mark(t,d,n){
 if(!t||t.group14||!Number.isFinite(n)||n<0)return;
 define14(t);
 if(n&&t.cat14==='deposit')return editFact14(t,d);
 let r=t.log[d],m=n?{...measures14(r&&{...r,t,d}),[t.unit]:n}:{};
 if(n&&t.result&&manualUnits(goal(t.g)))m[goal(t.g).unit]=t.value;
 let a=bindings14(r?.fid,d);
 write14(a.length?a.map(x=>x.id):[t.id],d,m);
}
function live14(o){return {cash:!!o.cash12?.length,mood:!!(o.mood||o.entries12?.some(e=>e.emotion14)),meal:!!o.entries12?.some(e=>e.meal13),sleep:!!o.sleep12,weight:!!o.weight12}}
function syncLife13(d){
 if(S.step!==6||d>today())return;
 let o=dayData(d);
 for(let [k,on] of Object.entries(live14(o))){
  let a=tasksOn(d).filter(t=>!t.group14&&t.role14!=='prep'&&(t.life13||kind13(t.name))===k&&t.n===1&&!t.manual&&!t.result&&!t.stageId);
  if(!on){
   if(o.mute13)delete o.mute13[k];
   for(let t of a)if(t.log[d]?.source13===k&&!t.log[d].import14){delete S.facts[t.log[d].fid];delete t.log[d]}
   continue;
  }
  if(S.unlink13||o.mute13?.[k]||a.some(t=>complete(t,d)))continue;
  let t=a.find(t=>t.g)||a[0];
  if(!t){
   let gs=activeGoals().filter(g=>g.rank14&&kind13(g.name)===k&&g.unit==='天'&&g.end>=d&&(!g.since||g.since<=d)&&percent(g)<100&&!S.tasks.some(t=>t.g===g.id&&repeat12(t)&&!t.stopped));
   if(gs.length!==1)continue;
   t=define14(newTask(gs[0].name,d,gs[0]));t.dim=gs[0].dim;S.tasks.push(t);
  }
  let x={id:uid(),title:t.name,m:{[t.unit||'次']:1},source:k,d,at:Date.now(),clock:d===today()?new Date().toTimeString().slice(0,5):''};
  S.facts[x.id]=x;project14(t,x);
 }
}

// Never suggest merging unrelated tasks solely because their category is "other".
function compatible14(a,b,d){
 if(!a||!b||a===b||a.id===b.id)return false;
 const same=a.log[d]?.fid;
 if(same&&same===b.log[d]?.fid)return true;
 if(a.manual||b.manual||a.group14||b.group14||[a,b].some(x=>x.role14==='prep'||x.role14==='check'||x.prep13))return false;
 const cat=category14(a);
 if(category14(b)!==cat)return false;
 if(a.stageId!==b.stageId&&(a.stageId||b.stageId))return false;
 if(cat==='read'){
  const book=t=>S.facts[t.log[d]?.fid]?.book||t.name.match(/《([^》]+)》/)?.[1];
  return !(book(a)&&book(b)&&book(a)!==book(b));
 }
 if(cat==='walk'){
  const kind=t=>t.name.match(/散步|跑步|慢跑|瑜伽|骑行|游泳|跳绳|拉伸|健身/)?.[0]?.replace('慢跑','跑步');
  return !kind(a)||!kind(b)||kind(a)===kind(b);
 }
 if(cat==='water')return a.unit===b.unit;
 return a.name.trim()===b.name.trim()&&a.unit===b.unit&&(a.g||'')===(b.g||'');
}
function editFact14(t,d=day,initial={},isNew=false){
 if(d>today())return actions.edit(t.id);
 define14(t);
 const r=t.log[d],g=goal(t.g),id=r?.fid,cat=t.cat14,read=cat==='read',saveMoney=cat==='deposit';
 const related=tasksOn(d).filter(a=>compatible14(t,a,d)&&(!a.log[d]||id&&a.log[d].fid===id));
 const timed=sum(S.focus.filter(f=>f.d===d&&f.taskId===t.id&&!f.fold14).map(f=>f.min));
 const m={...measures14(r&&{t,d,...r}),...initial};
 if(timed&&!initial['分钟'])m['分钟']=(r?.fid?m['分钟']||0:0)+timed;
 let units=[...new Set([...(saveMoney?['元']:read?['分钟','页','本']:[t.unit]),...(cat==='walk'?['分钟']:[]),...related.map(a=>a.unit||'次'),...(manualUnits(g)&&t.role14!=='prep'&&(!['本','元'].includes(g.unit)||g.unit==='本'&&read||g.unit==='元'&&saveMoney)?[g.unit]:[])])].filter(u=>u&&u!=='次'||!read&&!saveMoney&&u==='次');
 const oldBook=records().filter(r=>r.d<=d&&S.facts[r.fid]?.book&&!measures14(r)['本']).sort(byDate).at(-1);
 const book=S.facts[id]?.book||S.facts[oldBook?.fid]?.book||'';
 const others=tasksOn(d).filter(a=>a.log[d]&&compatible14(t,a,d)&&(!id||a.log[d].fid!==id));
 pop(saveMoney?md(d)+' · 实际存入多少？':md(d)+' · '+E(t.name),
 '<small>'+E(g?.name||'日常')+' · '+(saveMoney?'只确认实际到账的金额':('计划 '+need14(t,d)+' '+E(t.unit)))+'。输入累计总量，已包含计时。'+(timed?'本次计时 '+timed+' 分钟。':'')+'</small>'+
 (read?field('书名（可后补）',input('book',book,'继续上次的书','maxlength="64"')):'')+
 '<div class="two">'+units.map((u,i)=>field(u==='本'?'确认读完（本）':u==='元'?'累计存款（元）':'累计（'+E(u)+'）',input(i?'measure'+i:'num',m[u]||'','0','type="number" min="0" max="99999999" step="'+(u==='本'?1:0.01)+'"'))).join('')+'</div>'+
 (r?checked14('append','这次填的是新增量，追加到原记录'):'')+
 (related.length?'<h4>同一次行动也用于</h4>'+related.map(a=>checked14('refs',a.name+' · '+a.n+(a.unit||'次'),!!a.log[d],a.id)).join(''):'')+
 (related.length?'<small>只勾选同一次行动。合计一份奖励，取消勾选可解除关联。</small>':'')+
 submit(r?'更新已有记录':others.length?'确实另做了一次':'保存实际量')+
 (saveMoney&&!r&&!isNew?B('pending14','稍后补金额 · 暂不结算','plain wide',t.id):'')+
 (r?B('withdraw14','撤回整次行动','plain wide',t.id):'')+
 (others.length?'<h4>当天还有相关记录</h4>'+others.map(a=>B('match14',E(a.name)+' · '+E(factsText14({...a.log[d],t:a,d}))+(r?' · 合并预览':' · 更新已有'),'line full',a.id)).join(''):''),
 (f,fd)=>{
  let q={};units.forEach((u,i)=>{let a=+(f[i?'measure'+i:'num']||0);q[u]=rounded(a+(f.append?m[u]||0:0))});
  if(isNew&&read&&!q['分钟']&&(q['页']||q['本']))t.unit=q['页']?'页':'本';
  if(!Object.values(q).some(Boolean)&&!r)return toast('请填写实际量');
  if(saveMoney&&!q['元']&&!r)return toast('请填写实际金额或选择稍后补');
  if(read&&t.unit==='次')q['次']=+!!Object.values(q).some(Boolean);
  if(cat==='walk'&&t.unit==='次'&&q['分钟']&&!q['次'])q['次']=1;
  let ids=[t.id,...fd.getAll('refs')];
  write14(ids,d,q,{title:read&&f.book?.trim()?'阅读《'+f.book.trim()+'》':t.name,book:f.book?.trim(),newTask:isNew?t:null,preview:!!r&&!!f.append===false&&!!saveMoney});
 });
 for(let b of $$('#sheet [data-a=match14]'))b.onclick=()=>{
  let a=task(b.dataset.v),other=a.log[d],prior=measures14({...other,t:a,d});
  if(!r){
   editFact14(a,d,initial);
   let c=$('#sheet [name=refs][value="'+t.id+'"]');if(c)c.checked=true;return;
  }
  let all=[...new Set([a,t,...bindings14(id,d),...bindings14(other.fid,d)].map(u=>u.id))];
  let q={...m};for(let [u,n] of Object.entries(prior))q[u]=Math.max(n,q[u]||0);
  write14(all,d,q,{merge:other.fid||'legacy',book,title:r.title});
 };
}
actions.pending14=id=>{(task(id).pending14??={})[day]=true;commit('待补金额 · 未发币')};
actions.withdraw14=id=>mark(task(id),day,0);
actions.quantity=id=>editFact14(task(id));
actions.credit=actions.quantity;
actions.creditHere=v=>{let [id,d]=v.split('|');day=d;editFact14(task(id),d)};
actions.tick=id=>{
 let t=task(id);if(!t||t.group14||day>today())return;
 if(complete(t,day))return actions.withdraw14(id);
 if(!t.log[day]&&tasksOn(day).some(a=>a.log[day]&&compatible14(t,a,day)))return editFact14(t);
 if(category14(t)==='water')return mark(t,day,done(t,day)+1);
 if(['read','deposit','walk'].includes(category14(t))||t.n>1||manualUnits(goal(t.g))&&!['本','元'].includes(goal(t.g).unit)&&t.role14!=='prep')return editFact14(t);
 mark(t,day,1);
};
actions.logMinutes=v=>{
 const read=+v===1,cat=read?'read':'walk',name=read?'阅读':'运动';
 if(day>today())return taskForm(null,'',day,false,false,'',name+' 15 分钟');
 let a=tasksOn(day).filter(t=>category14(t)===cat&&t.role14!=='prep'&&!t.group14);
 pop(md(day)+' · '+name,(a.length?'<p>沿用当天安排，填写累计量</p>'+a.map(t=>B('quantity',E(t.name)+' · '+done(t,day)+' / '+need14(t,day)+E(t.unit||'次')+' ›','line full',t.id)).join(''):'')+
 field('新行动',input('name',name,'','required maxlength="65"'))+field('关联心愿',select('goal',[['','独立记录'],...activeGoals().filter(g=>!isJourney(g)).map(g=>[g.id,g.name])],suggestGoal(read?'阅读':'散步')?.id))+submit(a.length?'确实另做了一次':'填写实际量'),f=>{
  let t=newTask(f.name,day,goal(f.goal));Object.assign(t,{cat14:cat,unit:'分钟',result:true,dim:read?6:0});editFact14(t,day,{},true);
 });
};
actions.addResult=id=>{
 let g=goal(id);if(day>today())return toast('请先选实际发生日');
 let a=tasksOn(day).filter(t=>t.g===id&&!t.group14&&t.role14!=='prep');
 pop(E(g.name)+' · 记录成果',dateField('date',day)+a.map(t=>B('quantity',E(t.name)+' · '+(t.log[day]?E(factsText14({...t.log[day],t,d:day})):'待记录')+' ›','line full',t.id)).join('')+submit(a.length?'另记独立行动':'填写实际量'),f=>{
  if(f.date>today())return toast('请选择今天或以前');
  day=f.date;let t=newTask(g.unit==='元'?'实际存入':g.unit==='本'?'阅读':g.name,day,g);
  t.unit=['次','天'].includes(g.unit)?'次':g.unit;t.result=true;t.dim=g.dim;
  if(g.min14){t.n=g.min14;t.unit='分钟';t.cat14='walk'}
  editFact14(t,day,{},true);
 });$('#sheet [name=date]').onchange=e=>{if(validDay(e.target.value)&&e.target.value<=today()){day=e.target.value;render();actions.addResult(id)}};
};
const options13=actions.options;
actions.options=id=>{
 let t=task(id);if(t.group14)return actions.branch14(id);
 options13(id);
 $('#sheet form').insertAdjacentHTML('afterbegin',(day<=today()?B('quantity',t.log[day]?'修改实际量、关联或合并':'记录实际量','primary wide',id):'')+
 (t.repeat==='once'&&!t.log[day]&&!t.result&&!t.manual?B('branch14','拆成子行动','soft wide',id):'')+
 (t.n>1&&!complete(t,day)?B('less','只改今天的要求','plain wide',id):''));
};
actions.less=id=>{
 let t=task(id),n=done(t,day);
 if(t.n===1)return actions.low13(id);
 pop('只改 '+md(day)+' 的要求','<p>原计划 '+t.n+E(t.unit)+'，已做 '+n+'。按轻量要求结算一次基础奖，未达原标准不计原目标次数和挑战。</p>'+field('今天做多少',numberInput('q',Math.min(t.n-1,Math.max(1,Math.ceil(n)||Math.min(5,t.n-1))),1,t.n-1))+submit('确认今天减量')+(!n?B('skipDay','仅跳过这一天','plain wide',id):''),f=>change14(()=>{(task(id).light14??={})[day]=+f.q},'今天减到 '+f.q+t.unit));
};
actions.low13=id=>{
 let t=task(id);pop('给自己留点余地', (t.n>1?B('less','减少今天的量','primary wide',id):B('tiny14',E(tiny14(goal(t.g),t.name))+' · 另做准备','soft wide',id))+B('move','改到另一天','plain wide',id)+(!done(t,day)?B('skipDay','跳过这一天','plain wide',id):'')+B('rest14','认真休息','plain wide'));
};
actions.tiny14=id=>{let t=task(id),u=newTask(tiny14(goal(t.g),t.name),day,goal(t.g));u.role14='prep';enterTask(u)};
function settle14(rec){
 if(sheet.open||document.activeElement?.matches('input,textarea')){afterFocus=rec;return true}
 let t=task(rec.taskId);
 pop('专注 '+rec.min+' 分钟','<p>从 '+rec.d+' '+rec.at+' 开始，时长已收进手账。</p>'+field('归属日',dateField('d',rec.d))+submit('只存时长')+(t?B('useTime14','确认行动并核对累计量','soft wide'):'')+B('discardTime14','删除这一段','plain wide'),f=>{
  if(f.d>today())return toast('不能记入未来');rec.d=f.d;commit('已保存时长');
 });
 let b=$('#sheet [data-a=useTime14]');if(b)b.onclick=()=>{
  let d=$('#sheet [name=d]').value;if(past14()||!validDay(d)||d>today())return toast('请核对日期');
  rec.d=d;day=d;save();render();
  if(!due(t,d)){let u=structuredClone(t);Object.assign(u,{from:d,id:uid(),repeat:'once',log:{},result:true});delete u.stageId;editFact14(u,d,{'分钟':rec.min},true)}
  else editFact14(t,d,{'分钟':rounded((measures14(t.log[d]&&{...t.log[d],t,d})['分钟']||0)+sum(S.focus.filter(f=>f.taskId===t.id&&f.d===d&&!f.fold14).map(f=>f.min)))});
 };
 $('#sheet [data-a=discardTime14]').onclick=()=>{S.focus=S.focus.filter(f=>f!==rec);commit('已删除本段计时')};
 return true;
}
