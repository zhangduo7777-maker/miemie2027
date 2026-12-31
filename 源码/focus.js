// The weekly board points to the same wishes and dated tasks as the five tabs.
// No extra task, fact, payment or diary entry is created by a star.
const startPins14=new Map();
const weekDates14=k=>Array.from({length:7},(_,i)=>plus(k,i)).filter(validDay);
function focusList14(k){
 const a=S.planner.focus14?.[k];
 return Array.isArray(a)?[...new Set(a.filter(x=>typeof x==='string'&&
  (x.startsWith('g:')?goal(x.slice(2)):x.startsWith('t:')&&task(x.slice(2)))))]:[];
}
function setFocus14(k,key,on){
 const a=focusList14(k).filter(x=>x!==key);
 if(on)a.push(key);
 (S.planner.focus14??={})[k]=a;
}
function priority14(t,d=day){
 return !!(repeat12(t)?t.priority14?.[d]??t.high:t.high);
}
function markPriority14(t,d,on){
 if(repeat12(t))(t.priority14??={})[d]=+on;
 else t.high=+on;
}
actions.priority14=id=>{
 const t=task(id);
 if(!t||past14()||!due(t,day))return;
 const on=!priority14(t);
 change14(()=>markPriority14(task(id),day,on),on?'已标为优先':'已取消优先');
};
actions.splitToday=id=>{
 const t=task(id);
 if(t&&!past14()&&campCanChange(t)&&!t.parent14&&!repeat12(t))split14(goal(t.g),t);
};
function organized14(waiting){
 if(!waiting.length)return '';
 const manual=S.orders[day]?.length;
 const groups=[[],[],[],[]];
 for(const t of waiting)groups[priority14(t)?0:manual?1:repeat12(t)?2:t.g?3:1].push(t);
 const labels=[day===today()?'今天优先做':'优先做','工作与生活','日常习惯','心愿行动'];
 const many=groups.filter(g=>g.length).length>1;
 return groups.map((a,i)=>{
  if(!a.length)return '';
  const top=i===1&&manual?B('sortTime','手动排序 · 恢复分类','orderReset'):
   (many||i===0?'<h3 class="listGroup group'+i+'">'+I(['Star','CalendarDays','Sprout','Flag'][i],15)+labels[i]+'<small>'+a.length+'</small></h3>':'');
  return top+a.map(agendaItem).join('');
 }).join('');
}
function weekRows14(k){
 return weekDates14(k).flatMap(d=>tasksOn(d).filter(t=>!t.group14).map(t=>({t,d,ok:complete(t,d)})));
}
function focusInfo14(key,k,rows){
 const g=key.startsWith('g:')?goal(key.slice(2)):null,t=g?null:task(key.slice(2));
 const a=rows.filter(x=>g?x.t.g===g.id:x.t===t||x.t.parent14===t.id);
 const n=a.filter(x=>x.ok).length;
 const name=(g||t).name;
 const actual=g?periodTotal(g,k,plus(k,6)):0;
 const bits=[];
 if(a.length)bits.push('行动 '+n+'/'+a.length);
 if(g){
  const quota=weekQuota14(g,k);
  if(actual||quota)bits.push('成果 '+actual+(quota?' / '+quota:'')+g.unit);
  if(g.state)bits.push(g.state==='paused'?'已暂停':'已归档');
  else if(percent(g)===100)bits.push('心愿已达成');
  else if(g.end<k)bits.push('已过期限');
 }else if(!a.length){
  bits.push(t.stopped?'已取消':t.paused?'已暂停':t.repeat==='once'?'已改到 '+md(t.from):'本周未安排');
 }
 return {key,g,t,name,a,n,detail:bits.join(' · ')||'本周未安排'};
}
function weekRibbon14(){
 const k=week(day),keys=focusList14(k);
 const label=k===week(today())?'本周重点':'这周重点';
 const items=keys.length?weekRows14(k):[];
 const info=keys.slice(0,3).map(x=>focusInfo14(x,k,items));
 return B('weekHub14','<span>'+glyph(2,24)+label+'</span><span class="focusNames">'+
 (info.length?info.map(r=>'<span><b>'+E(r.name)+'</b><small>'+(r.a.length?r.n+'/'+r.a.length:E(r.detail))+'</small></span>').join('')+
 (keys.length>3?'<small>共 '+keys.length+' 项</small>':''):'选重点 · 看一周安排')+'</span>'+I('ChevronRight',16),'weekRibbon'+(keys.length?' picked':''),k);
}
// Latest self-assessment and desired change guide suggestions, never change a user's ranking.
function reflectionHint14(d){
 const m=latestReview(mon(d)),answers=m?S.reviews[m]:S.answers;
 if(!answers?.length||answers.some(x=>!x)||(!m&&S.pendingBase))return '';
 const scores=baseFrom(answers);
 const gap=i=>Math.max(0,(S.targets[i]??scores[i])-scores[i]);
 const i=dims.map((_,i)=>i).sort((i,j)=>gap(j)-gap(i)||scores[i]-scores[j])[0];
 const j=+(answers[2*i+1]<answers[2*i]);
 const g=activeGoals().find(g=>g.dim===i&&g.end>=d&&percent(g)<100);
 const ideas=[['睡前半小时放下手机','散步 5 分钟'],['留五分钟听听窗外的声音','写下今天的一件小确幸'],
 ['完成一项工作并记下结果','写下明天要推进的一小步'],['核对今天的开销','给下周留一笔备用金'],
 ['写下一个自己的需要','安排十分钟独处'],['给挂念的人发个消息','约朋友聊聊天'],
 ['读书 10 分钟','用一句话记下今天学到的东西'],['试一个新做法','给喜欢的事留十分钟']];
 const name=g?next14(g):ideas[i][j];
 const text=(m?m+' 复测':'起点复盘')+' · '+dims[i]+' '+scores[i]+'/10'+(gap(i)?' → 期待 '+S.targets[i]:'');
 const why=approaches[S.reason12]||'选一个适合自己的小行动。';
 return '<details class="reflectionHint"><summary>'+E(text)+'</summary><p>「'+E(questions[i][j])+'」你选了 '+answers[2*i+j]+' 分。'+E(why)+'</p>'+
 (g?B('goal',E(g.name)+' · '+E(name)+' ›','soft wide',g.id):B('hintAction14','试试「'+E(name)+'」','soft wide',d+'|'+i+'|'+name))+'</details>';
}
actions.hintAction14=v=>{
 const [d,i,name]=v.split('|');
 if(past14())return;
 taskForm(null,'',d,false,false,'',name);
 const e=$('#sheet form').elements;
 if(e.dim){e.dim.value=i;e.dim.dispatchEvent(new Event('change',{bubbles:true}))}
 if(S.reason12===4){e.time.value='19:00';e.remind.checked=true}
};
function focusCard14(f,k){
 const g=f.g,t=f.t;
 const first=f.a.find(x=>!x.ok&&x.d>=today())||f.a.find(x=>!x.ok)||f.a.at(-1);
 const available=weekDates14(k).filter(d=>d>=today()&&(!g||(!g.since||d>=g.since)&&d<=g.end));
 const d=available.find(d=>!f.a.some(x=>x.d===d))||available[0];
 const ratio=f.a.length?100*f.n/f.a.length:0;
 return '<div class="focusCard"><b>'+E(f.name)+'</b><small>'+E(f.detail)+'</small>'+
 (f.a.length?meter(ratio):'')+
 '<div class="focusLinks">'+(first?B('choose',md(first.d)+' 清单','plain',first.d):'')+
 (g&&!g.state&&percent(g)<100&&d&&d<=g.end?B('scheduleFocus14','排期','plain',g.id+'|'+d):'')+
 (g?B('goal','看心愿','plain',g.id):'')+(!past14()?B('unpinWeek14','移出重点','plain',k+'|'+f.key):'')+'</div></div>';
}
actions.scheduleFocus14=v=>{
 const [id,d]=v.split('|'),g=goal(id);
 if(past14()||!g||!validDay(d))return;
 taskForm(null,id,d,false,false,'',next14(g));
 const e=$('#sheet form').elements;
 if(g.time14||S.reason12===4){
  e.time.value=g.time14||'19:00';e.remind.checked=g.remind14??true;
 }
};
function weekSave14(k,key,on){
 if(past14())return;
 setFocus14(k,key,on);
 commit(on?'已设为这周重点':'已移出重点，原安排保留');
}
actions.unpinWeek14=v=>{
 const [k,key]=v.split('|');weekSave14(k,key,false);actions.weekHub14(k);
};
actions.pinTask14=id=>{
 const k=week(day),key='t:'+id;
 weekSave14(k,key,!focusList14(k).includes(key));
};
actions.pinGoal14=id=>{
 const k=week(day),key='g:'+id;
 weekSave14(k,key,!focusList14(k).includes(key));
};
function pinGoalButton14(g){
 if(past14()||g.state||percent(g)===100||S.step!==6)return '';
 const pinned=focusList14(week(day)).includes('g:'+g.id);
 return B('pinGoal14',I('Flag',15)+(pinned?' 已是本周重点 · 移出':' 设为本周重点'),'weekPin'+(pinned?' picked':''),g.id);
}
actions.chooseFocus14=k=>{
 const keys=focusList14(k),rows=weekRows14(k),end=plus(k,6);
 const active=activeGoals().filter(g=>percent(g)<100&&g.end>=k&&(!g.since||g.since<=end));
 const eligible=[...new Set([...keys,...active.map(g=>'g:'+g.id),...rows.map(x=>'t:'+x.t.id)])];
 const choices=type=>eligible.filter(x=>x[0]===type).map(key=>{
  const f=focusInfo14(key,k,rows),when=f.t?.repeat==='once'?md(f.t.from)+' · ':'';
  return checked14('focus',when+f.name,keys.includes(key),key);
 }).join('');
 const goals=choices('g'),tasks=choices('t');
 if(past14())return;
 if(!eligible.length)return actions.writeFocus14(k);
 pop('选这周的重点','<p>可以多选，也可以留空。取消勾选会保留原来的安排。</p><div class="focusChecks">'+
 (goals?'<h4>心愿</h4>'+goals:'')+(tasks?'<h4>已经排好的事</h4>'+tasks:'')+'</div>'+submit('保存重点'),(f,fd)=>{
  (S.planner.focus14??={})[k]=fd.getAll('focus');
  commit();actions.weekHub14(k);
 });
};
actions.writeFocus14=k=>{
 if(past14())return;
 const dates=weekDates14(k);
 const d=dates.includes(day)?day:dates.find(d=>d>=today())||dates[0];
 pop('写一件这周的重点',field('想完成什么？',input('name','','例如，交付第一份样稿','required maxlength="80"'))+
 field('排到哪一天',select('d',dates.map(d=>[d,md(d)+' 周'+wd[wk(d)]]),d))+
 field('关联心愿（选填）',select('g',[['','工作或生活'],...activeGoals().map(g=>[g.id,g.name])],''))+
 '<small>会同时出现在所选日期的清单里。</small>'+submit('设为重点并加入清单'),f=>{
  const name=f.name.trim(),g=goal(f.g);
  if(!name)return toast('请写一件想完成的事');
  const t=makeDated14(name,f.d,g);
  t.noSuggest=true;
  enterTask(t,false,true);
 });
};
function makeDated14(name,d,g){
 const t=planned14({name,g,stage:g?nextStage(g):undefined});
 if(t.light14&&day!==d&&t.light14[day]){
  t.light14[d]=t.light14[day];delete t.light14[day];
 }
 t.from=d;
 return t;
}
actions.weekHub14=value=>{
 const reply=$('#sheet textarea[name=reply]');
 if(reply?.dataset.week)keepReply14(reply.dataset.week);
 const k=value||week(day),dates=weekDates14(k),rows=weekRows14(k),keys=focusList14(k);
 const d=dates.includes(day)?day:dates.find(d=>d>=today())||dates[0];
 const prev=plus(k,-7),next=plus(k,7),n=over14().length;
 const focus=keys.map(x=>focusCard14(focusInfo14(x,k,rows),k)).join('');
 const controls='<div class="weekSwitch">'+(validDay(plus(k,-1))?B('weekHub14','‹ 上周','',prev):'<span></span>')+
 '<b>'+md(dates[0])+' – '+md(dates.at(-1))+'</b>'+(validDay(next)?B('weekHub14','下周 ›','',next):'<span></span>')+'</div>';
 const days=dates.map(date=>{
  const a=rows.filter(x=>x.d===date);
  const first=a.find(x=>!x.ok&&priority14(x.t,date))||a.find(x=>!x.ok);
  const text=first?(priority14(first.t,date)?'★ ':'')+first.t.name:a.length?'都完成了':'＋ 安排';
  return B('choose','<span>'+(date===today()?'今天':'周'+wd[wk(date)])+'<small>'+md(date)+'</small></span><span>'+E(text)+'</span><small>'+a.filter(x=>x.ok).length+'/'+a.length+' ›</small>','weekDay'+(date===today()?' current':''),date);
 }).join('');
 pop(k===week(today())?'本周安排':'一周安排',controls+
 '<div class="weekBoard"><h3>'+glyph(2,25)+'这周的重点</h3>'+focus+
 (!past14()?'<div class="campPair">'+campAction('chooseFocus14',keys.length?'调整重点':'选重点','Flag',k)+campAction('writeFocus14','写一件','Plus',k)+'</div>':'')+
 (!keys.length?'<small>任选心愿或日常事项，想先做几件都可以。</small>':'')+
 '</div><h4>点日期查看或添加安排</h4>'+days+
 B('weekLetter14','小羊周信 · 回顾和调整','soft wide',k)+
 (k===week(day)?B('replan14',n?'待调整 '+n+' 件 · 期限与每周节奏':'期限与每周节奏','outline wide'):'')+
 reflectionHint14(d));
};
function weekReview14(k){
 const dates=weekDates14(k),rows=weekRows14(k),keys=focusList14(k),w=weekData(dates[0]),next=plus(k,7);
 const total=fn=>rounded(sum(dates.map(fn)));
 const data=[['完成',w.rows.length,'件'],['阅读',total(studyMinutes),'分钟'],['运动',total(walkMinutes),'分钟'],['专注',w.mins,'分钟']];
 const header='<div class="weekBoard"><h3>'+I('BookOpen',18)+' 这周的足迹</h3><p>'+data.filter((x,i)=>!i||x[1]).map(([l,n,u])=>l+' '+n+' '+u).join(' · ')+'</p>';
 const focus=keys.map(key=>{
  const f=focusInfo14(key,k,rows),g=f.g;
  const canCarry=g&&!g.state&&percent(g)<100&&validDay(next)&&g.end>=next&&!past14();
  return '<div class="focusCard"><b>'+E(f.name)+'</b><small>'+E(f.detail)+'</small>'+
   (canCarry?(focusList14(next).includes(key)?'<small>已列为下周重点</small>':B('carryFocus14','下周继续 ›','plain',next+'|'+key)):'')+'</div>';
 }).join('');
 const left=rows.filter(x=>!x.ok&&x.d<=today()&&x.t.repeat==='once'&&!x.t.manual&&!x.t.result);
 const pending=left.length?'<details><summary>还没做完 · '+left.length+' 件</summary><small>点开可调整、改期或取消。已打卡的部分会保留。</small>'+
 left.map(({t,d})=>B('reviewDay14',md(d)+' · '+E(t.name)+(done(t,d)?'（已有进度）':'')+' ›','plain full',d+'|'+t.id)).join('')+'</details>':'';
 return header+focus+pending+B('weekHub14','查看这周安排','outline wide',k)+'</div>'+
 (validDay(next)?B('weekHub14','安排下一周 ›','soft wide',next):'');
}
// Preserve a reply typed in the letter before opening an adjustment dialog.
function keepReply14(k){
 const el=$('#sheet textarea[name=reply]');
 if(el&&el.value!==(S.replies14?.['W'+k]||'')&&!past14()){
  (S.replies14??={})['W'+k]=el.value;save();
 }
}
actions.carryFocus14=v=>{
 const [k,key]=v.split('|'),last=plus(k,-7);
 if(past14()||!validDay(k))return;
 keepReply14(last);weekSave14(k,key,true);actions.weekLetter14(last);
};
actions.reviewDay14=v=>{
 const [d,id]=v.split('|');keepReply14(week(d));actions.choose(d);
 if(due(task(id),d))actions.adjustToday(id);
};
