// Ranked wishes and one concrete invitation for the selected day.
const mains14=()=>activeGoals().filter(g=>g.rank14).sort((a,b)=>a.rank14-b.rank14);
function rank14(){
 let a=[...mains14(),...activeGoals().filter(g=>!g.rank14)];
 a.forEach((g,i)=>{g.rank14=i<3?i+1:0});S.ranked14=true;
}
function rankControls14(g){
 return gap(B('main14',g.rank14?'主线 '+g.rank14+' · 收回清单':'设为主线','plain',g.id),
 (g.rank14>1?B('pin14','置顶','soft',g.id):'')+B('customize14','行动方案','plain',g.id));
}
actions.main14=id=>{
 let a=mains14().filter(g=>g.id!==id);
 if(!goal(id).rank14){
  if(a.length>=3)return pop('换下哪条主线？',a.map(g=>B('swap14',E(g.name)+' ›','line full',g.id+'|'+id)).join('')+'<small>保留已有安排与历史。</small>');
  a.push(goal(id))
 }
 goal(id).rank14=0;a.forEach((g,i)=>g.rank14=i+1);commit('已调整，保留原排期');
};
actions.swap14=v=>{let [i,j]=v.split('|');goal(j).rank14=goal(i).rank14;goal(i).rank14=0;commit()};
actions.pin14=id=>{[goal(id),...mains14().filter(g=>g.id!==id)].forEach((g,i)=>g.rank14=i+1);commit('已置顶')};
function wishList14(){
 let a=activeGoals().filter(g=>!g.rank14);
 return '<details class="card" '+(!mains14().length&&a.length?'open':'')+'><summary>心愿清单 · '+a.length+'</summary><p>先挑 1～3 条主线。清单里的愿望只在你主动排期时出现。</p>'+a.map(g=>gap(B('goal',E(g.name),'plain',g.id),B('main14','设为主线','soft',g.id))).join('')+B('guide14','一步步拆一个新心愿','plain wide')+'</details>';
}
function tiny14(g,name=''){
 if(g?.tiny14)return g.tiny14;
 let s=name||g?.hint||g?.name||'';
 if(/存钱|存一笔|存下|财务|开销/.test(s))return '花 5 分钟核对一项订阅';
 if(/运动|跑|散步|塑形/.test(s))return '出门散步 5 分钟';
 if(/阅读|读书|读完/.test(s))return '翻开书阅读 5 分钟';
 if(/拒绝/.test(s))return '练习说一次「让我先想一想」';
 if(/旅行|目的地/.test(s))return '用 5 分钟标出一个想去的地方';
 return '用 5 分钟列出「'+s.slice(0,20)+'」需要的第一样东西';
}
function next14(g){
 let step=nextStage(g),name=(step?.first14||(!isJourney(g)||step===g.stages[0])&&g.first13)||step?.s||g.hint||pieces12(g).find(n=>n!==g.name)||tiny14(g);
 if(!g.first13&&[1,3].includes(S.reason12)&&!kind13(name)&&!/喝水/.test(name))name=tiny14(g,name);
 if(!g.first13&&S.reason12===2&&g.unit!=='元')name=pieces12(g).find(s=>s!==g.name&&s!==step?.s)||name;
 return name;
}
function quota14(g){
 let left=Math.max(0,rounded(g.target-progress(g))),first=[day,g.since||day].sort().at(-1),weeks=first>g.end?0:Math.ceil(daysBetween(week(first),g.end)/7),
 done=periodTotal(g,week(day),plus(week(day),6)),sparse=!!weeks&&left>0&&left<weeks&&g.unit!=='元',suggest=weeks?(sparse?0:Math.ceil(left/weeks)):0,q=g.weekly12||suggest;
 return {left,weeks,done,suggest,sparse,q,gap:Math.max(0,Math.min(left,rounded(q-done)))};
}
function cadence14(g){
 const q=quota14(g);
 if(!q.left)return '已经达成';
 if(!q.weeks)return '期限已过，请调整日期';
 if(g.weekly12)return '每周 '+g.weekly12+' '+g.unit+'（已设置）';
 if(q.sparse){
  const months=Math.max(1,Math.round(daysBetween([day,g.since||day].sort().at(-1),g.end)/30.44));
  if(q.left>=months&&months>1)return '每月约 '+rounded(q.left/months)+' '+g.unit;
  return '约每 '+Math.max(2,Math.round(q.weeks/q.left))+' 周完成 1 '+g.unit;
 }
 return '每周约 '+q.suggest+' '+g.unit;
}
function scheme14(){
 return block(title('Sun','这段时间，先照顾好一件事')+'<p>'+E(approaches[S.reason12]||'没有固定答案，先试一件你选的小事。')+'</p>'+mains14().map((g,i)=>'<div class="pace">'+rankControls14(g)+B('goal',E(g.name)+' · '+g.target+E(g.unit)+' ›','bare full',g.id)+'<p>'+E(cadence14(g))+' · '+E(next14(g))+'</p><small>精力少时，'+E(tiny14(g))+'</small></div>').join('')+'<p>完成第一件，收下'+collectionTitles[activeRoom()][0]+'、10 经验和 2 绵绵币。入住地毯与书橱已另备好。</p>')+wishList14()+warmChoice()+B('skip14','只收藏心愿，稍后再排','plain wide');
}
actions.skip14=()=>{if(S.step===6)return closePop();starterHome13();step(6);go(0)};
actions.customize14=id=>{
 let g=goal(id);
 pop('调整行动方案',field('怎样算完成',input('condition',g.condition14||nextStage(g)?.s||('累计 '+g.target+g.unit),'','required maxlength="100"'))+
 field('下一次具体行动',input('first',next14(g),'','maxlength="80" required'))+field('精力少时',input('tiny',tiny14(g),'','maxlength="80" required'))+
 field('每周目标（'+E(g.unit)+'） · 0 表示自动建议',numberInput('q',g.weekly12||0,0,g.unit==='天'?7:99999999))+
 (g.dim===0&&g.unit==='次'?field('每次合格运动分钟数（0 为按行动标准）',numberInput('min',g.min14||0,0,1440)):'')+
 field('可选时段',input('time',g.time14||(S.reason12===4?'19:00':''),'','type="time"'))+checked14('remind','仅在网页打开时提醒',g.remind14??S.reason12===4)+submit('保存方案'),f=>{
  rememberQuota14(g,+f.q);Object.assign(g,{condition14:f.condition,first13:f.first,tiny14:f.tiny,weekly12:+f.q,min14:+f.min||0,time14:f.time,remind14:!!f.remind});
  if(isJourney(g)&&nextStage(g))nextStage(g).first14=f.first;
  commit('已更新之后的建议');
 });
};
function guideDefaults14(s){
 let type=/录|音频|播客|声音|视频/.test(s)?['试录 30 秒，听一遍音量','写下开场的两句话','录一份初稿','剪掉停顿并试听','确认成品可播放']:/册|照片|图集|画集|作品集/.test(s)?['先选三张照片','按年代或主题分组','为每组补一段故事','试排一页再完成排版','校对并确认成册']:['用 5 分钟找一个成品范例','列出所需材料','做出一个最小样本','请一人试用并修改','对照完成条件检查成果'];
 return type;
}
actions.guide14=()=>{
 let s=$('#sheet [name=name]')?.value||'';
 const draw=(name)=>{
  let a=guideDefaults14(name);
  pop('把心愿拆到五分钟',field('我的心愿',input('name',name,'想完成什么？','required maxlength="50"'))+field('怎样算完成',input('endMark',a[4],'','maxlength="90"'))+
  field('要准备什么',input('prep',a[0],'','maxlength="80"'))+field('分几步 · 每行一个阶段','<textarea name="steps" rows="5">'+E(a.slice(1).join('\n'))+'</textarea>')+
  field('什么需要重复（选填）',input('routine','','可留空','maxlength="80"'))+field('今天五分钟能做什么',input('first',a[0],'','maxlength="80"'))+
  field('方向',dimSelect(detectDim(name)))+field('期限',dateField('end',maxDate))+submit('保存可修改的项目')+B('writeGoal','跳过拆解 · 选择其他成果形式','plain wide'),f=>{
   if(!f.name.trim())return toast('请写下心愿');
   let g=makeGoal(f.name.trim(),+f.dim),steps=f.steps.split('\n').map(x=>x.trim()).filter(Boolean);
   if(!steps.length)steps=[f.endMark||a[4]];
   if(steps.length>40||steps.some(x=>x.length>100))return toast('请精简阶段描述');
   Object.assign(g,{custom:true,type:'route',unit:'步',target:steps.length,rank14:mains14().length<3?mains14().length+1:0,end:f.end,condition14:f.endMark,prep14:f.prep,first13:f.first||a[0],tiny14:f.first||a[0],routine14:f.routine,stages:steps.map(s=>({id:uid(),s,mode14:'manual'}))});
   S.goals.push(g);commit('项目已保存');if(S.step===6)actions.goal(g.id);
  });
  let e=$('#sheet form').elements;
  e.namedItem('name').onchange=ev=>{let b=guideDefaults14(ev.target.value);if(e.steps.value===a.slice(1).join('\n')){e.steps.value=b.slice(1).join('\n');e.prep.value=e.first.value=b[0];e.endMark.value=b[4];e.dim.value=detectDim(ev.target.value);a=b}};
 };draw(s);
};
actions.fundStep14=v=>{let [id,i]=v.split('|');taskForm(null,id,day,false,false,'',+i?'核对一项订阅并决定是否取消':'为一件闲置物品拍照并上架')};
let turn14=0,limit14=0;
function candidates14(){
 let a=tasksOn(day).filter(t=>{let g=goal(t.g);return !t.group14&&!complete(t,day)&&!g?.state&&!t.paused&&!t.stopped&&(!g||g.end>=day&&percent(g)<100)});
 let rank=t=>(goal(t.g)?.end||maxDate);
 if(!S.orders[day])a.sort((a,b)=>(a.time||'99').localeCompare(b.time||'99')||rank(a).localeCompare(rank(b))||b.high-a.high||+!!done(b,day)-+!!done(a,day));
 let options=a.map(t=>({t,g:goal(t.g),name:t.name,why:done(t,day)?'接着上次的进度':t.time?'已排在 '+t.time:repeat12(t)?(day===today()?'今天的习惯':md(day)+' 的习惯'):'已在清单'}));
 let choices=mains14().filter(g=>(!g.since||g.since<=day)&&g.end>=day&&percent(g)<100&&!tasksOn(day).some(t=>t.g===g.id)&&!nextScheduled(g));
 choices.sort((a,b)=>Number(b.end===day)-Number(a.end===day)||(a.rank14===1?-1:b.rank14===1?1:0)||(linked(a).sort(byDate).at(-1)?.d||a.since||'').localeCompare(linked(b).sort(byDate).at(-1)?.d||b.since||''));
 for(let g of choices){
  let q=quota14(g),last=linked(g).sort(byDate).at(-1)?.d,low=limit14===5||['mad','sad','tilt'].includes(dayData(day).mood);
  if(q.q&&q.done>=q.q)continue;
  if(S.tasks.some(t=>t.g===g.id&&t.skip.includes(day)))continue;
  let name=low?tiny14(g):next14(g);
  if(tasksOn(day).some(t=>t.name===name)||options.some(x=>x.name===name))continue;
  options.push({g,name,stage:nextStage(g),why:low?'五分钟轻量版':g.end===day?md(day)+' 到期':last&&daysBetween(last,day)>7?'上次在 '+md(last):q.q?'本周还差 '+q.gap+g.unit:q.sparse?cadence14(g):approaches[S.reason12]||'当前主线'});
 }
 if(options.length<2)for(let i of orderedDims()){let name=ideasByDim[i].find(s=>!tasksOn(day).some(t=>t.name===s));if(name&&!options.some(x=>x.name===name))options.push({dim:i,name,why:'自选小事'})}
 return options;
}
function idea12(index=turn14){let a=candidates14();return a[index%a.length]||{dim:1,name:'望向窗外，休息两分钟',why:'自由选择'}}
function nameIsPrep14(g,s){return (/^用 5 分钟列出|^花 5 分钟核对|^准备/.test(s)||g.unit==='元'&&category14({name:s})!=='deposit')}
function planned14(o){
 if(o.t)return o.t;
 let t=task12(o),g=o.g;
 if(g?.time14){t.time=g.time14;t.remind=g.remind14}
 if(g&&nameIsPrep14(g,t.name))t.role14='prep';
 if(g?.min14&&t.cat14==='walk'&&t.n<g.min14){(t.light14??={})[day]=t.n;t.n=g.min14;t.unit='分钟'}
 if(o.stage)t.required14=false;
 return t;
}
function setFirstStep(){

 let o=idea12(0);if(!o.t&&o.g&&!tasksOn(day).length)S.tasks.push(planned14(o));syncLife13(day);
}
function amount14(t){
 return t.cat14==='deposit'?'填实际金额':(done(t,day)?done(t,day)+'/':'')+need14(t,day)+(t.unit||'次');
}
function info14(t,d){
 let n=done(t,d),q=need14(t,d),u=t.unit||'次';
 return [t.role14==='prep'?'准备':t.role14==='check'?'验收':'',t.pending14?.[d]?'待补金额':'',q!==t.n?'轻量 · 原计划 '+t.n+u:'',n&&q>1&&n<q?Math.round(n/q*100)+'% · 还差 '+rounded(q-n)+u:'',t.log[d]?factsText14({...t.log[d],t,d}):''].filter(Boolean).join(' · ');
}
function over14(){return S.tasks.filter(t=>t.repeat==='once'&&!t.group14&&!t.paused&&!t.stopped&&!goal(t.g)?.state&&t.from<day&&!t.skip.includes(t.from)&&!complete(t,t.from))}
function invite14(){
 let o=idea12(),t=planned14(o),g=o.g,rows=tasksOn(day).filter(t=>!t.group14),last=records().filter(r=>r.d<day).sort(byDate).at(-1),back=last&&day===today()&&daysBetween(last.d,day)>=4&&!dayData(day).return14&&!events(day).length,
 doneAll=rows.length&&rows.every(t=>complete(t,day)),closed=dayData(day).end14;
 if(S.timer)return B('timer','专注中 · '+E(S.timer.name)+' ›','primary wide');
 if(closed&&!closed.open)return B('end14','已收工 · '+E(summary14(day))+' ›','soft wide')+B('reopen14',day===today()?'重新打开今天':'重新打开 '+md(day),'plain wide');
 if(doneAll&&!turn14&&!closed?.open)return '<p>清单完成了，想留下一句什么？</p>'+B('end14',day===today()?'收工，看看今天的变化':'收工，回顾 '+md(day),'primary wide')+B('rotate14','再选一件','plain wide');
 if(dayData(day).return14==='look')return B('resume14','只看看也很好 · 展开建议','soft wide');
 return (back?'<p>上次在 '+md(last.d)+' 做了「'+E(safeTitle14(last))+'」。从这里继续吧。</p>'+gap((over14().length?B('replan14','重新安排 '+over14().length+' 件','plain'):''),B('look14','只来看看','outline')):'')+
 '<div class="idea14"><small>'+E((g?.name||dims[t.dim])+' · '+o.why)+'</small><b>'+E(t.name)+(t.name.replace(/\s/g,'').includes(amount14(t))?'':'　<span>'+E(amount14(t))+'</span>')+'</b><small>'+E(gift())+' · 行动达标 ＋2 币</small></div>'+
 gap(B('pick12',o.t?day>today()?'查看安排':'继续这件':back?'从今天开始':'加入前看看','primary'),B('rotate14','换一件','outline')+B('shrink14','缩小一点','outline'))+
 (day<=today()?gap(B('later14','改天','plain'),B('rest14',day===today()?'今天休息':'这天休息','plain')):'');
}
actions.look14=()=>{editDay(day).return14='look';commit()};
actions.resume14=()=>{editDay(day).return14='go';commit()};
actions.rotate14=()=>{turn14++;render()};
actions.shrink14=()=>{let o=idea12();if(o.t)return actions.low13(o.t.id);limit14=5;o.name=tiny14(o.g,o.name);preview14(o)};
actions.later14=()=>{let o=idea12();if(o.t)return actions.move(o.t.id);taskForm(null,o.g?.id,day<maxDate?plus(day,1):day,false,false,'',o.name)};
function preview14(o){
 let t=planned14(o);
 pop(E(t.name),'<p>'+md(day)+' · '+E(amount14(t))+' · '+E(o.g?.name||dims[t.dim])+'</p><p>'+E(o.why)+'。'+(o.t?'沿用已有安排。':'确认后放进当天清单。')+'达标一次获得 10 经验和 2 币。</p>'+
 (o.t?(day>today()?B('edit','调整安排','primary wide',t.id):lifeButton13(t,true)+(t.n===1&&category14(t)==='other'&&!manualUnits(g)?B('tick','完成打卡','primary wide',t.id):B('quantity','记录实际量','primary wide',t.id))+B('timer','陪我专注','soft wide',t.id)):submit('确认加入 '+md(day)))+B('nextIdea14','换一件','plain wide')+(o.t?B('low13','减量或改天','plain wide',t.id):''),()=>{if(!o.t){editDay(day).return14='go';turn14=0;enterTask(t)}});
}
actions.pick12=actions.accept12=()=>preview14(idea12());
actions.nextIdea14=()=>{turn14++;render();actions.pick12()};
function camp12(){
 let a=tasksOn(day),tasks=a.filter(t=>!repeat12(t)),habits=a.filter(repeat12),count=tasks.filter(t=>complete(t,day)).length;
 let taskBox=block(title('ListChecks',day===today()?'今天的安排':md(day)+' 的安排',B('new','＋ 加安排','soft'))+dueFlags(day)+taskRows(tasks.filter(t=>!complete(t,day)))+
 (count?'<details class="doneList"><summary>完成 '+count+' 项 · 查看或修正</summary>'+taskRows(tasks.filter(t=>complete(t,day)))+'</details>':'')+
 gap(B('replan14',over14().length?'待调整 '+over14().length+' 件 ›':'看本周安排 ›','plain'),B('calendar12','日历 ›','outline')),'schedule');
 let habitBox=block(title('Sprout','日常习惯',B('batch','＋ 多选添加','soft'))+(habits.length?habitStrip(habits):'<div class="choices">'+habits12.slice(0,4).map(([n],j)=>B('selectSeed',n+' ＋','',j)).join('')+'</div>')+B('habitsJump','管理全部习惯 ›','outline wide'));
 return '<div class="campGrid mainCamp"><div>'+taskBox+'</div><div>'+habitBox+'</div><div>'+block('<div class="quickFinal">'+B('timer',glyph(6,24)+'专注','soft')+B(day>today()?'calendar12':'entry12',glyph(3,24)+(day>today()?'看排期':'随手记'),'soft')+B('end14',glyph(8,24)+(day===today()?'收工':md(day)+' 收工'),'soft',day)+'</div><details><summary>更多工具</summary>'+B('letters13','信箱','plain')+B('growth12','庄园与成长','plain')+B('wallet','绵绵币记录','plain')+B('time14','可用时间','plain')+'</details>','toolsFinal')+'</div></div>';
}
actions.time14=()=>pop(md(day)+' 有多少时间',select('q',[[0,'按计划'],[5,'约五分钟']],limit14)+submit('更新建议'),f=>{limit14=+f.q;turn14=0;closePop();render()});
function summary14(d){
 let a=finished(d),rs=events(d),gains=S.goals.map(g=>[g,periodTotal(g,d,d)]).filter(([,n])=>n);
 return (a.length?'完成 '+a.length+' 件 · '+[...new Set(a.map(x=>dims[x.dim]))].join('、')+' 各成长 1 天 · 陪羊行动 1 天':rs.length?'做了一部分，也有足迹':'认真休息了')+(gains.length?' · '+gains.map(([g,n])=>g.name+' ＋'+n+g.unit).join('、'):'');
}
actions.rest14=actions.end14=()=>{
 if(day>today())return toast('未来只能排期');
 pop(md(day)+' · 收工回顾','<p>'+E(summary14(day))+'</p>'+events(day).map(r=>'<small>'+E(r.title+' · '+factsText14(r))+'</small>').join('')+field('给这一天留一句话',input('note',dayData(day).end14?.note||'','','maxlength="160"'))+submit('收进当天手账')+B('play12','陪羊歇一会','plain wide')+B('close','暂时离开','plain wide'),f=>{editDay(day).end14={note:f.note};commit('已收工 · 手账里随时能看')});
};
actions.reopen14=()=>{editDay(day).end14.open=true;commit('已重开，收工时更新原卡')};
actions.replan14=()=>{
 let a=over14(),hard=activeGoals().filter(g=>g.end<=plus(day,6)&&percent(g)<100);
 pop('从今天接着来','<h4>近期及已过期限</h4>'+hard.map(g=>B('goal',E(g.end+' · '+g.name),'line full',g.id)).join('')+mains14().map(g=>B('rhythm12',E(g.name)+' · 调整本周','plain wide',g.id)).join('')+
 '<h4>之前的单次安排</h4>'+a.map(t=>done(t,t.from)?B('choose',E(t.name)+' · 已有进度，回原日','plain wide',t.from):checked14('pick',md(t.from)+' · '+t.name+(goal(t.g)?' · 期限 '+goal(t.g).end:''),false,t.id)).join('')+
 (a.length?dateField('to',day)+submit('预览移动'):'<p>没有积压，原来的安排都保留。</p>'),(f,fd)=>{
 let selected=fd.getAll('pick').map(task);
 if(!selected.length)return toast('先选要移动的安排');
 ask('确认移动这几件？',selected.map(t=>t.name+' → '+f.to+(goal(t.g)?.end<f.to?'（晚于期限）':'')).join('，'),()=>{selected.forEach(t=>t.from=f.to);editDay(day).return14='go';commit('只移动了选中的安排')});
 });
};


actions.rhythm12=id=>{
 let g=goal(id),q=quota14(g),days=Array.from({length:7},(_,i)=>plus(week(day),i)).filter(d=>d>=day&&d>=g.since&&d<=g.end);
 let hand=days.filter(d=>tasksOn(d).some(t=>t.g===id&&!t.auto14)),suggested=days.filter(d=>!hand.includes(d));
 let short=!q.weeks||g.unit==='天'&&q.left>daysBetween(day,g.end)||['次','步'].includes(g.unit)&&q.gap>days.length;
 pop('每周节奏 · '+E(g.name),'<p>还差 '+q.left+E(g.unit)+' · 剩 '+q.weeks+' 个自然周 · '+E(cadence14(g))+'。本周已完成 '+q.done+E(g.unit)+(q.q?'，还差 '+q.gap+E(g.unit):'，暂不设每周硬指标')+'。</p>'+
 (short&&q.left?'<p>可用日期不足，请调整目标或期限。</p>':'')+B('editGoal','修改目标或期限','plain wide',id)+
 field('每周目标（'+E(g.unit)+'） · 0 表示自动建议',numberInput('q',g.weekly12||0,0,g.unit==='天'?7:99999999))+
 '<p>保留手排 '+(hand.map(md).join('、')||'· 无')+'。下面仅调整本周自动安排，已有记录不动。</p>'+
 suggested.map(d=>{let t=tasksOn(d).find(t=>t.auto14&&t.g===id);return t?.log[d]?'<small>'+md(d)+' 已记录</small>':checked14('dates',md(d)+' 周'+wd[wk(d)]+(t?' · 已排':''),!!t,d)}).join('')+
 B('routine12','设置长期重复频率','plain wide',id)+submit('预览本周变动')+B('dropWeekly','取消周标，保留排期','plain wide',id),(f,fd)=>{
 let dates=fd.getAll('dates'),old=suggested.flatMap(d=>tasksOn(d).filter(t=>t.auto14&&t.g===id&&!t.log[d])),del=old.filter(t=>!dates.includes(t.from)),add=dates.filter(d=>!old.some(t=>t.from===d));
 let name=next14(g);
 ask('本周调整预览',(+f.q?'每周 '+f.q+g.unit:'自动建议')+'。新增 '+(add.map(md).join('、')||'无')+'「'+name+'」，取消自动安排 '+(del.map(t=>md(t.from)).join('、')||'无')+'。手排不变。',()=>{
 rememberQuota14(g,+f.q);g.weekly12=+f.q;del.forEach(t=>t.stopped=true);
 for(let d of add){let t=planned14({g,name,stage:nextStage(g)});t.from=d;t.auto14=true;S.tasks.push(t)}
 commit('节奏已调整');
 });
 });
};
function groupRow14(t){
 let a=children14(t);
 return block(gap('<b>'+E(t.name)+'</b>',tag(groupDone14(t,day)?'已达标':'待达标'))+
 a.map(u=>B('choose',(complete(u,u.from)?'✓ ':'○ ')+E(u.name)+' · '+md(u.from),'plain full',u.from)).join('')+B('branch14','继续拆解 ›','plain',t.id),'group14');
}
actions.branch14=id=>split14(goal(task(id).g),task(id));
actions.smaller=id=>{
 let g=goal(id),t=tasksOn(day).find(t=>t.g===id&&!t.log[day]&&!repeat12(t)&&!t.parent14&&!t.result&&!t.manual);
 split14(g,t);
};
function split14(g,t){
 let z=t?goalStage(t):nextStage(g),a=g?pieces12(g):['准备材料','试做 5 分钟','检查结果'];
 pop('拆成子行动','<b>'+E(t?.name||g?.name)+'</b><div class="choices">'+a.map((n,i)=>B('line14','＋ '+E(n),'',i)).join('')+'</div>'+
 field('每行一件，可以继续拆小','<textarea rows="4" required name="lines"></textarea>')+
 (g?.stages.length?field('关联阶段',select('stage',[['','不关联'],...g.stages.map(z=>[z.id,z.s])],z?.id)):'')+
 '<small>原安排只汇总实做条件，准备不会计入成果。下一页核对角色和计量。</small>'+submit('核对每一项'),f=>{
 let lines=f.lines.split('\n').map(s=>s.trim()).filter(Boolean);
 if(!lines.length||lines.some(s=>s.length>80)||lines.length>25)return toast('请写 1～25 件，每件不超过 80 字');
 let batch=lines.map(name=>task12({name,g,stage:g?.stages.find(z=>z.id===f.stage)}));
 let same=batch.map(u=>tasksOn(day).find(x=>normName(x.name)===normName(u.name)));
 pop('确认 '+md(day)+' 的行动',batch.map((u,i)=>'<fieldset><legend>'+E(u.name)+'</legend>'+
 (same[i]?field('已有同名安排',select('dup'+i,[['use','沿用已有'],['separate','单独安排'],['skip','跳过这一行']],'use')):'')+
 '<div class="two">'+select('role'+i,roles14,u.role14)+select('cat'+i,categories14,u.cat14)+numberInput('n'+i,u.n)+input('u'+i,u.unit,'单位','required maxlength="6"')+'</div>'+
 (f.stage?checked14('must'+i,'阶段必要条件'):'')+'</fieldset>').join('')+
 '<small>相互独立的实做分别计次。同一行动可在记录实际量时勾选其他安排，共用一次事实和奖励。</small>'+submit('确认放进清单'),v=>{
 let added=[];
 for(let [i,u] of batch.entries()){
  if(same[i]&&v['dup'+i]!=='separate')continue;
  if(!v['u'+i]?.trim())return toast('请填单位');
  Object.assign(u,{parent14:t?.id||'',role14:v['role'+i],cat14:v['cat'+i],n:+v['n'+i],unit:v['u'+i].trim(),required14:!!v['must'+i]});define14(u);added.push(u);
 }
 if(!added.length)return toast('已经在清单里了');
 if(t)t.group14=true;
 for(let u of added){if(u.required14&&goalStage(u))goalStage(u).review=false}
 S.tasks.push(...added);commit('新增 '+added.length+' 项，其余沿用或跳过');go(0);
 });
 });
 for(let b of $$('#sheet [data-a=line14]'))b.onclick=()=>{let el=$('#sheet textarea');el.value=[el.value,a[b.dataset.v]].filter(Boolean).join('\n')};
}
actions.stageRule14=v=>{
 let [id,j]=v.split('|'),g=goal(id),z=g.stages[j],a=S.tasks.filter(t=>t.g===id&&t.stageId===z.id&&!t.group14&&!t.stopped&&t.role14!=='prep'&&!t.manual);
 pop('阶段验收',field('完成条件',input('name',z.s,'','required maxlength="100"'))+field('阶段期限',dateField('end',z.until14||g.end))+select('mode',[['manual','由我确认'],['auto','所有必要条件达成']],z.mode14||(!a.length?'manual':'auto'))+a.map(t=>checked14('must',t.name,t.required14!==false,t.id)).join('')+submit('保存条件'),(f,fd)=>{
 let ids=fd.getAll('must');if(!f.name.trim()||f.mode==='auto'&&!ids.length)return toast('请指定完成条件或改为本人验收');
 change14(()=>{let z=goal(id).stages[j];Object.assign(z,{s:f.name,mode14:f.mode,until14:f.end,review:false});for(let t of a)task(t.id).required14=ids.includes(t.id)},'修改阶段验收',true);
 });
};
actions.stage=v=>{
 let g=goal(focusGoal),z=g.stages[+v];
 if(day>today()||!countsOn(g,day))return toast('请在有效日期确认');
 if(z.mode14!=='manual'&&stageTasks(g,z).length&&!z.review)return actions.stageRule14(g.id+'|'+v);
 let ok=stageDone(g,z);
 change14(()=>{let stage=goal(g.id).stages[v];stage.mode14='manual';stage.review=false;stage.done=!ok;stage.at=stage.confirmed=ok?undefined:day},(ok?'撤回':'我确认已完成')+'「'+z.s+'」',true);
};
actions.enjoy14=id=>{let x=S.redeemed.find(r=>r.id===id);if(x){x.enjoy14=!x.enjoy14;save();actions.wallet()}};


function rememberQuota14(g,q){
 g.quotas14??={'2025-12-29':g.weekly12||0};g.quotas14[week(day)]=q;
}
function weekQuota14(g,k){
 let start=Object.keys(g.quotas14||{}).filter(v=>v<=k).sort().at(-1);
 return start?g.quotas14[start]:g.weekly12;
}

