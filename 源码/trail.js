// Keep practice, actual outcomes, and stage sign-off separate.
const blockers=['想做的事太多','总没有整块时间','目标太大，无从下手','累了就不想动','总忘记','暂时说不上来'];
const approaches=['标出想优先做的事，其他安排也会留在清单里。','先试短一点的版本，再决定要不要继续。','把心愿拆到只需要一个动作。','给自己留一个低负担的选项。','把行动放进固定时段，打开页面时提醒你。','先试一次，再找适合自己的节奏。'];
function orderedDims(){return dims.map((_,i)=>i).sort((a,b)=>(S.base[a]||0)-(S.base[b]||0))}
function lookBack(){
 let i=orderedDims()[0],j=S.answers[i*2]>S.answers[i*2+1]?1:0;
 return block('<b>先从「'+dims[i]+'」看看？</b><p>“'+questions[i][j]+'” 你给了 '+S.answers[i*2+j]+' 分。</p><h3>去年最常卡在哪里？</h3><div class="choices">'+blockers.map((x,k)=>B('blocker',x,S.reason12===k?'on':'',k)).join('')+'</div><p>'+(approaches[S.reason12]||'选填。下一页会优先推荐你想改善的方向。')+'</p>');
}
actions.blocker=v=>{S.reason12=+v;save();render()};
function pickIntro(){return '<p>按上次复盘的分数排列，点开一个方向挑心愿。先选一两件就好。</p>'+(approaches[S.reason12]?'<div class="explain">'+approaches[S.reason12]+'</div>':'')}
const ideasByDim=[
 ['去窗边伸个懒腰','散步 5 分钟','给明天准备一份早餐'],
 ['到窗边看两分钟天空','写下一件今天做得好的事','关掉一条不需要的通知'],
 ['把明天最重要的事写在纸上','整理一份工作文件','记下一个想尝试的副业'],
 ['看一眼今天的账单','找一笔可以取消的订阅','写下一项能带来收入的技能'],
 ['写下我希望被怎样对待','留十分钟给自己','对重要的人说声谢谢'],
 ['给挂念的人发个消息','给家人打个电话','约朋友一起散步'],
 ['翻开一本书，读两页','练习 5 分钟','写下一句刚学到的话'],
 ['拍一张窗外的照片','走一条没走过的小路','收藏一个想去的地方']
];
const recipes=[
 [/运动|塑形|减肥|散步|健身|跑步/,['出门散步 5 分钟','晚饭后散步 15 分钟','拉伸 5 分钟','记下今天的一餐','准备明天的运动鞋']],
 [/存钱|存下|攒钱|积蓄|基金|存款/,['看一眼上周花销','记下一笔想省的开销','列一个可以接的副业','存一笔钱','核对本周结余']],
 [/读书|阅读|读完/,['读两页书','睡前阅读 15 分钟','选出下一本想读的书','写一句读书笔记']],
 [/喝水/,['喝一杯水','在桌边放好水杯']],
 [/早睡|作息/,['睡前把手机放到客厅','提前 10 分钟关灯','记下今晚的入睡时间']],
 [/副业|开店|小店/,['列出三件擅长的事','看看一位潜在客户的需求','做一份样品','给样品定个价']],
 [/旅行|旅游|看海/,['查一趟去程车票','选一个出发日期','列出大概预算','标出想去的地方']],
 [/英语|外语|考试|考研/,['练习 5 分钟','找一份学习材料','复习昨天的内容','做一道练习题']]
];
function pieces12(g){
 return suggestions13(g);
}
function task12({name,g,stage,dim}){
 let t=newTask(name.slice(0,80),day,g);
 t.value=quickCredit(name,g);if(g?.unit==='次'&&/准备|记下今天的一餐|放好|写下第一步/.test(name))t.value=0;
 t.dim=dim??g?.dim??detectDim(name);
 if(stage)t.stageId=stage.id;
 if(g&&(isPrep13(g,name)||nameIsPrep14(g,name))){t.value=0;t.prep13=true}if(g?.unit==='次'&&t.value===0)t.noCredit12=true;
 if(S.reason12===4){t.time='19:00';t.remind=true}
 return define14(standard13(t,g));
}
function breakPanel(g){
 if(percent(g)===100)return '';
 return (g.condition14?block('<b>完成条件</b><p>'+E(g.condition14)+'</p>'+[g.prep14,g.routine14].filter(Boolean).map((s,i)=>B('plannedStep14',E(s)+' ›','plain full',g.id+'|'+i)).join('')):'')+plan13(g)+block(title('Sprout','下一步做什么')+weeklyGoal12(g)+'<p>'+E(next14(g))+'</p><div class="two">'+B('smaller','再拆小一点','primary',g.id)+B('rhythm12','安排每周节奏','soft',g.id)+'</div>'+
 (g.unit==='元'?'<small>开源和节流都能安排行动，只有实际存入才增加金额。</small>':''));
}
actions.routine12=id=>{
 let g=goal(id);
 taskForm(null,id,day,true,false,'',next14(g));
 let e=$('#sheet form').elements;e.repeat.value='weekly';let first=wk(day),days=[0,2,4,6,1,3,5].slice(0,["次","天"].includes(g.unit)?Math.min(7,quota14(g).q||1):1).map(x=>(x+first)%7);
 for(let x of $$('#weekdays input'))x.checked=days.includes(+x.value);
 e.repeat.dispatchEvent(new Event('change',{bubbles:true}));
};
const sideList=['去菜场买一枝花','给远方的朋友寄张明信片','拍一张今天的天空','在公园找三种叶子','试一家没去过的小店','用五句话写个故事','把一段路走成散步','整理手机里的十张照片','看一次完整的日落','跟着喜欢的歌哼一段','给未来的自己留一句话','给自己做一顿早餐'];
let sideIndex=0;
actions.nextSide=()=>{sideIndex=(sideIndex+4)%sideList.length;render()};
actions.side12=v=>{let t=task12({name:sideList[v],dim:7});t.side12=true;enterTask(t)};
function sides12(){
 let a=S.tasks.filter(t=>t.side12&&!t.stopped);
 return block(title('Sun','今天想试点什么',B('nextSide','换一批','plain'))+sideList.slice(sideIndex,sideIndex+4).map((s,i)=>{
  let t=a.find(t=>t.name===s&&t.from===day);
  return gap('<span class="row grow">'+glyph([2,12,18,23][i],36)+E(s)+'</span>',t?B('choose',complete(t,day)?'已体验':'在营地','plain',day):B('side12','领取','soft',sideIndex+i));
 }).join('')+B('mySide','＋ 自己写一件想体验的事','plain wide'),'side12')+
 (a.length?block(title('Flag','我的支线')+a.slice().reverse().map(t=>B('choose',(complete(t,t.from)?'✓ ':'○ ')+E(t.name)+' · '+md(t.from),'line full',t.from)).join('')):'');
}
actions.mySide=()=>pop('新体验',field('想做什么',input('name','','例如，自己去看电影','required maxlength="80"'))+submit('领取到营地'),f=>{if(f.name.trim()){let t=task12({name:f.name.trim(),dim:7});t.side12=true;enterTask(t)}});
function explorePage(){
 let k=[day.slice(0,4),mon(day),'W'+week(day)][period12];
 let a=activeGoals().filter(g=>exploreTab===2?isJourney(g):g.rank14).sort((a,b)=>a.rank14-b.rank14),projects=activeGoals().filter(isJourney);
 let body=exploreTab===1?sides12():exploreTab===3?challengePage():
 '<div class="layout"><div>'+(exploreTab===2?gap('<h2>分阶段的项目</h2>',B('project12','＋ 新增项目','primary')):'')+
 (a.length?a.map(g=>block(B('goal',gap(dimTag(g.dim),'<strong>'+goalLabel(g)+' ›</strong>')+'<h3>'+E(g.name)+'</h3>'+meter(percent(g))+gap('<small>'+progress(g)+' / '+g.target+' '+E(g.unit)+'</small>','<small>至 '+md(g.end)+'</small>'),'full bare',g.id)+stepButton(g)+pinGoalButton14(g)+'<details class="manageFinal"><summary>管理'+(g.rank14?'主线 '+g.rank14:'项目')+' · 拆解、节奏与排序</summary>'+rankControls14(g)+weeklyGoal12(g)+(percent(g)<100?gap(B('smaller','拆成小事 ›','plain',g.id),B('rhythm12','每周节奏 ›','plain',g.id)):'')+'</details>')).join(''):
 block('<p>'+(exploreTab===2?'把复杂心愿分成几个阶段，每个阶段都能继续拆小。':'想改变哪件事？小羊准备了一些起点。')+'</p><div class="choices">'+(exploreTab===2?['去旅行','开始副业','换份工作']:['规律运动','读完12本书','存下第一笔钱']).map(s=>B('chooseGoal12',s,'',s)).join('')+'</div>'))+
 (exploreTab===0?B('weekHub14','查看本周重点与排期 ›','soft wide')+wishList14():'')+(!exploreTab&&projects.length?B('exploreTab','分阶段项目 · '+projects.length+' 个 ›','soft wide',2):'')+shelved()+'</div><div><details class="compareFinal"><summary>查看全年、本月和本周安排</summary>'+tabs('period12',['全年','本月','本周'],period12)+
 (periodGoalRows(k)||block('给 '+md(day)+' 安排第一步，进度会出现在这里。'))+'</details>'+warmChoice()+B('share','保存年度蓝图','outline wide','plan')+'</div></div>';
 return tabs('exploreTab',['主线','支线','项目','挑战'],exploreTab)+body;
}
actions.chooseGoal12=name=>{let i=choices.findIndex(a=>a.includes(name));actions.oneGoal(i+'|'+choices[i].indexOf(name))};
actions.project12=()=>{goalForm();let e=$('#sheet form').elements;e.kind.value='route';e.kind.dispatchEvent(new Event('change'))};
actions.exploreTab=v=>{exploreTab=+v;go(2)};
actions.period12=v=>{period12=+v;render();$('.compareFinal').open=true};


// Challenge progress is always read from completed original actions. No separate rewards ledger.
const outings=[
 ['风车山谷','散步','雏菊鞋',6,21,/散步|快走|步行|走路|慢跑|跑步|运动|健走/,'散步 15 分钟'],
 ['林间书屋','阅读','故事书',7,10,/阅读|读书|看书|读完|读.*页/,'阅读 10 分钟'],
 ['露珠小径','喝水','露珠杯',5,7,/喝.*水|饮水/,'喝水'],
 ['暖灯小巷','联系亲友','暖心信',12,5,/朋友|联系家人|家人|爸爸|妈妈|爸妈|伴侣/,'和朋友聊聊天'],
 ['向阳花田','完成任意行动','向日葵',2,3,/./,'给自己留五分钟']
];
function outdoor(i){
 let o=outings[i],a=records().filter(r=>r.original14&&isActive13(r)&&(i==4||r.t.cat14===['walk','read','water','family'][i]||!r.t.cat14&&o[5].test(r.title))).sort(byDate);
 let n=new Set(a.map(r=>r.d)).size;
 return {o,n,got:n>=o[4],a};
}
function trailRow(i){
 let {o,n,got}=outdoor(i);
 return B('trail12',glyph(o[3],52)+'<span class="grow">'+gap('<b>'+o[0]+'</b>','<small>'+Math.min(n,o[4])+' / '+o[4]+' 天</small>')+meter(100*n/o[4])+'<small>'+o[1]+' · '+(got?'已解锁 '+o[2]:'再行动 '+(o[4]-n)+' 天，获得'+o[2]+'章')+'</small></span>'+I('ChevronRight',16),'row full trail12',i);
}
function trailCurrent(){return S.trail12??0}
function challengePage(){return block(title('Flag','小羊旅行地图',tag(outings.filter((x,i)=>outdoor(i).got).length+' / 5'))+'<p>每条路每天前进一步，已有记录也算。休息一天，进度还在。</p>'+outings.map((o,i)=>trailRow(i)).join(''))}
function challengeSummary(){return block(title('Flag','旅行挑战',B('exploreTab','全地图 ›','plain',3))+trailRow(trailCurrent()))}
function badge12(){
 if(S.badge12==null||!outdoor(S.badge12).got)return '';
 return B('trail12',glyph(outings[S.badge12][3],34),'badge12',S.badge12,'aria-label="查看旅行纪念章"');
}
function homeRewards(){return '<div class="rewards12">'+gap(B('exploreTab',glyph(13,28)+' 旅行纪念章 ›','plain',3),'<small>'+outings.filter((x,i)=>outdoor(i).got).length+' / 5</small>')+(saveFor()?heroGoal():trailRow(trailCurrent()))+'</div>'}
actions.trail12=v=>{
 let {o,n,a,got}=outdoor(v),t=tasksOn(day).find(t=>isActive13({t,title:t.name})&&o[5].test(t.name)&&!complete(t,day)),has=a.some(r=>r.d===day);
 pop(o[0],'<div class="hint12">'+glyph(o[3],70)+'<b>'+o[2]+'纪念章 · '+n+' 天</b></div>'+meter(n*100/o[4])+'<p>'+o[1]+'累计 '+o[4]+' 天即可佩戴。一天只记一次，同一件事不会重复发币。</p>'+
 (got?B('wearBadge',S.badge12===+v?'摘下纪念章':'佩戴纪念章','primary wide',v):has?B('journal','这天已点亮 · 看手账','soft wide',day):B('claim12',t?'已安排 · 去营地':'领取到营地 · '+o[6],'primary wide',v))+
 (S.trail12!==+v?B('watchTrail','在小家追踪这条路','plain wide',v):'')+recordList(a));
};
actions.wearBadge=v=>{S.badge12=S.badge12===+v?null:+v;commit(S.badge12==null?'已摘下':'已戴好！五个场景都会跟着你');react('happy','一起出发！')};
actions.watchTrail=v=>{S.trail12=+v;commit('追踪已更新')};
actions.claim12=v=>{
 let o=outings[v];S.trail12=+v;
 if(tasksOn(day).some(t=>isActive13({t,title:t.name})&&o[5].test(t.name))){save();return go(0)}
 let g=suggestGoal(o[6]);enterTask(task12({name:o[6],g,dim:[0,6,0,5,1][v]}));
};
function sample12(){
 let [sport,book,cash]=S.goals;
 Object.assign(sport,{name:'沿河散步 90 次',target:90,hint:'河边散步 15 分钟',weekly12:3});
 Object.assign(cash,{name:'攒钱去看海',target:1200});
 S.tasks[5].log['2027-01-01'].value=S.tasks[5].value=600;S.tasks[5].log['2027-01-01'].title=S.tasks[5].name='存入旅行基金 600 元';
 let walk=S.tasks[7]; walk.log={};walk.name='河边散步 15 分钟';walk.from='2027-03-20';
 for(let i of [0,3,7,10,12,15,20,23])walk.log[plus(day,-i)]={title:walk.name,amount:1,dim:0,value:1,clock12:'18:10'};
 S.tasks[1].name='查一下去海边的车票';S.tasks[1].g=cash.id;for(let t of S.tasks)if(t.name==='约会散步'){t.name='约会看展';for(let r of Object.values(t.log))r.title=t.name}S.tasks[2].from='2027-04-20';S.tasks[0].log[day].clock12='10:00';S.tasks[0].name=S.tasks[0].log[day].title='整理春游照片';S.tasks[1].value=0;S.tasks[1].dim=7;
 S.tasks[4].name='睡前阅读';S.tasks[4].log[day]={title:'睡前阅读',amount:1,value:0,dim:6,clock12:'09:20'};
 S.tasks[3].log[day]={title:'喝水',amount:3,value:0,dim:0};
 S.days[day].note='绕了点远路，刚好赶上晚霞。';S.days[day].weather='晴';
 S.focus.at(-1).taskId=S.tasks[4].id;S.focus.at(-1).name='睡前阅读';
 for(const [name,time,dim] of [['发本周项目进度给客户','10:30',2],['下班取快递','18:00',7]]){S.tasks.push(define14(Object.assign(newTask(name,day),{time,dim})))}
 setFocus14(week(day),'g:'+sport.id,true);
 S.tasks.at(-2).high=1;
 for(let name of ['拉伸','早睡']){
  let t=newTask(name,day);Object.assign(t,{repeat:'daily',dim:0});if(name==='拉伸')t.log[day]={amount:1,value:0,title:name,dim:0};S.tasks.push(t);
 }
}


function weeklyGoal12(g){
 if(isJourney(g))return '';if(!g.weekly12||!quota14(g).left||!quota14(g).weeks)return '<p>'+E(cadence14(g))+'</p>';
 let n=periodTotal(g,week(day),plus(week(day),6));
 return '<div class="weekly12">'+gap('<b>本周 '+n+' / '+g.weekly12+' '+E(g.unit)+'</b>',n>=g.weekly12?'✓ 达成':'还差 '+rounded(g.weekly12-n)+' '+E(g.unit))+meter(n/g.weekly12*100)+'</div>';
}
actions.dropWeekly=id=>{rememberQuota14(goal(id),0);delete goal(id).weekly12;commit('已取消每周目标，保留已有安排')};
