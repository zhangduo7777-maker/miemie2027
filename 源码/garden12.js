// Views derived from the dated ledger and optional diary entries.
function validateTwelve(s,check){
 migrate14(s,check);check(!s.friend13||Array.isArray(s.friend13)&&s.friend13.every(x=>validDay(x.d)&&Number.isInteger(x.i)&&x.i>=0&&x.i<7&&Number.isSafeInteger(x.n)&&x.n>0));check(s.goals.every(g=>g.weekly12==null||Number.isFinite(g.weekly12)&&g.weekly12>=0));
 for(let k of ['trail12','badge12'])check(s[k]==null||Number.isInteger(s[k])&&!!outings[s[k]]);
 check(s.reason12==null||Number.isInteger(s.reason12)&&!!blockers[s.reason12]);
 check(s.tasks.every(t=>(!t.unit||typeof t.unit==='string')&&Object.values(t.log).every(r=>typeof r.title==='string'&&(!r.clock12||/^\d\d:\d\d$/.test(r.clock12)))));
 for(let o of Object.values(s.days)){
  check(!o.seal13||typeof o.seal13.name==="string"&&Number.isInteger(o.seal13.i)&&o.seal13.i>=0&&o.seal13.i<16);check(!o.paper12||[1,2,3,4].includes(o.paper12));
  check(!o.entries12||Array.isArray(o.entries12)&&o.entries12.every(e=>typeof e.text==='string'&&/^\d\d:\d\d$/.test(e.at)));
  check(!o.cash12||Array.isArray(o.cash12)&&o.cash12.every(e=>typeof e.name==='string'&&Number.isFinite(e.amount)));
  check(!o.sleep12||/^\d\d:\d\d$/.test(o.sleep12));
  check(!o.weight12||Number.isFinite(o.weight12));
 }
 return s;
}
function garden12(){
 let a=tasksOn(day).filter(repeat12);
 let bar=tabs('growTab',['生活记录','习惯养成','成长档案'],growTab);
 if(growTab===2)return bar+archives12();
 if(growTab===1)return bar+'<div class="layout"><div>'+block(title('Sprout',md(day)+' 的习惯',B('batch','＋ 多选添加','soft'))+(a.length?taskRows(a):'<p>可以一起挑几件，每天在营地打卡。</p>')+B('habit','自定义习惯和每周频率','primary wide')+B('habitManage','管理全部重复安排 ›','plain wide'))+'</div><div>'+habitHistory()+'</div></div>';
 let stats=weekStats(),saved=activeGoals().filter(g=>g.unit==='元'),o=dayData(day),drink=water13(day),cash=rounded(sum((o.cash12||[]).map(x=>x.amount)));
 return bar+'<div class="layout"><div>'+block(title('Footprints',md(day)+' 所在周',B('weekView','周报 ›','plain'))+
 weekStrip12()+stats+B('garden13','逛逛我的成长花园 ›','primary wide')+ B('exploreTab','看看我走到了哪一站 ›','soft wide',3))+
 '<div class="tiles12">'+tile12('lifeDrink','喝水',drink?done(drink,day)+' / '+drink.n+' '+(drink.unit||'次'):'设置杯数',5)+
 tile12('lifeTool','阅读',studyMinutes(day)+' 分钟',7,1)+tile12('lifeTool','运动',walkMinutes(day)+' 分钟',6,0)+
 tile12('record12','睡眠',o.sleep12||'记入睡时间',8,'sleep')+
 tile12('record12','体重',o.weight12?o.weight12+' 公斤':'看变化',17,'weight')+tile12('cash12','收支',(o.cash12?.length?'净额 '+cash+' 元':'记录每笔钱'),9)+'</div></div><div>'+
 block(title('Coins','我的存钱罐',B('chooseGoal12','＋ 设目标','plain','存下第一笔钱'))+
 (saved.length?saved.map(g=>gap(B('goal',E(g.name)+' ›','plain',g.id),'<b>'+progress(g)+' / '+g.target+' 元</b>')+meter(percent(g))+B('addResult','记实际金额','soft wide',g.id)).join(''):'<p>存款目标单独记，收支流水不会变成存款。</p>'))+block(title('Sun','饮食与身体感受')+B('meal13','记录一餐','soft')+B('entry12','记身体感受','plain')+(o.entries12||[]).map((x,i)=>B('entry12',E(x.text.slice(0,48)),'line full',i)).join(''))+habitHistory()+'</div></div>';
}
const hasPage12=o=>!!(o.end14||o.note||o.entries12?.length||o.cash12?.length||o.weight12||o.sleep12||o.star12);
actions.growTab=v=>{growTab=+v;radarMonth=mon(day);render()};
function weekStrip12(){return weekStrip().replaceAll('data-a="choose"','data-a="gardenDay"')}
actions.gardenDay=d=>{day=d;render()};
function duration12(d,pattern){
 return rounded(sum(events(d).filter(r=>activity13(r,pattern)).map(r=>measures14(r)['分钟']||0))+sum(S.focus.filter(x=>x.d===d&&!x.fold14&&activity13({title:x.name,t:task(x.taskId)},pattern)&&!task(x.taskId)?.log[d]).map(x=>x.min)));
}
const walkPattern=/运动|跑步|拉伸|锻炼|快走|步行|健身|慢跑|散步|骑行|瑜伽|游泳|健走/;
const readPattern=/阅读|读书|看书|读.*页|读完/;
const walkMinutes=d=>duration12(d,walkPattern),studyMinutes=d=>duration12(d,readPattern);
function weekStats(){
 let days=Array.from({length:7},(_,i)=>plus(week(day),i)).filter(validDay);
 return [['运动',walkMinutes,walkPattern,6],['阅读',studyMinutes,readPattern,7]].map(([l,fn,re,icon],i)=>{
 let n=sum(days.map(d=>finished(d).filter(r=>activity13(r,re)).length)),total=sum(days.map(fn));
 return B('lifeTool',glyph(icon,42)+'<span class="grow"><b>本周'+l+'</b><small>完成 '+n+' 次 · '+total+' 分钟</small></span>'+I('ChevronRight'),'row line full',i);
 }).join('')+'<small>阅读另计 '+sum(days.flatMap(d=>events(d).map(r=>measures14(r)['页'])))+' 页 · '+sum(days.flatMap(d=>events(d).map(r=>measures14(r)['本'])))+' 本。时长以实际记录为准。</small>';
}
function habitHistory(){
 let a=S.tasks.filter(t=>t.repeat!=='once'&&!t.stopped&&t.until>=day);
 if(!a.length)return block(title('Sprout','我的习惯')+B('batch','选几个习惯一起养','soft wide'));
 return block(title('Sprout','本周的习惯',B('habitsJump','去打卡 ›','plain'))+'<div class="dots12"><small>打开记录</small>'+list(7,i=>'<small>'+wd[i]+'</small>')+a.map(t=>B('options',E(t.name),'plain',t.id)+list(7,i=>{
 let d=plus(week(day),i),hit=complete(t,d);
 return validDay(d)?B('habitDay',hit?'✓':done(t,d)?'◐':due(t,d)?'○':'·',hit?'hit':'',d,'aria-label="'+md(d)+' '+E(t.name)+'"'):'<span></span>';
 })).join('')+'</div>');
}
actions.habitDay=d=>{day=d;growTab=1;go(1)};
actions.lifeDrink=()=>{
 let t=water13(day);
 if(!t)return actions.selectSeed(0);
 if(day>today())return actions.options(t.id);
 actions.quantity(t.id);
};
actions.lifeTool=v=>{
 let i=+v,re=i?readPattern:walkPattern,targets=tasksOn(day).filter(t=>activity13({t,title:t.name},re)),a=records().filter(r=>activity13(r,re)&&week(r.d)===week(day));
 pop((i?'阅读':'运动')+' · '+md(day),(targets.length?taskRows(targets):'<p>这天还没有安排。</p>')+
 B('logMinutes','＋ '+(day<=today()?'记一段时长':'安排一次'),'primary wide',i)+
 '<h4>本周记录</h4>'+recordList(a)+B('timer','自由专注','plain wide'));
};
actions.logMinutes=v=>{
 let i=+v;
 pop(i?'阅读时光':'运动时光',field('内容',input('name',i?'阅读':'散步','','required maxlength="52"'))+field('分钟',numberInput('n',15,1,1440))+
 field('关联心愿',select('goal',[['','不关联'],...activeGoals().filter(g=>!isJourney(g)).map(g=>[g.id,g.name])],suggestGoal(i?'阅读':'散步')?.id))+
 '<small>已安排的行动请在原记录打卡，避免重复。</small>'+submit(day<=today()?'记为已完成':'放进营地'),f=>{
 if(!f.name.trim())return;
 let name=f.name.trim(),g=goal(f.goal),t=task12({name,dim:i?6:0,g});
 if(!(i?readPattern:walkPattern).test(name))t.name=(i?'阅读 · ':'运动 · ')+name;
 t.unit='分钟';t.n=+f.n;t.value=g?.unit==='分钟'?t.n:autoValue(g);
 if(day>today())return enterTask(t);
 return recordDuration13(t,i);
 });
};
actions.record12=v=>{
 if(day>today())return toast('请选择今天或更早的一天');
 let k=v+'12',sleep=v==='sleep',o=dayData(day),a=Object.keys(S.days).filter(d=>S.days[d][k]&&d<=day).sort().reverse(),vs=a.slice(0,10).map(d=>S.days[d][k]),lo=Math.min(...vs),hi=Math.max(...vs);
 pop((sleep?'入睡时间':'体重变化')+' · '+md(day),field(sleep?'几点入睡':'公斤',input('value',o[k]||'','',sleep?'type="time" required':'type="number" min="1" max="999" step="0.1" required'))+submit('保存到手账')+(o[k]?B('dropMeasure','删除当天这条记录','plain wide',k):'')+
 a.slice(0,30).map(d=>gap(B('journal',md(d)+' ›','plain',d),'<div class="grow">'+(sleep?'':meter(10+90*clamp((S.days[d][k]-lo)/(hi-lo||1),0,1)))+'</div><b>'+E(S.days[d][k])+(sleep?'':' 公斤')+'</b>')).join(''),f=>{
 editDay(day)[k]=sleep?f.value:+f.value;commit('已记进手账');react(sleep?'tired':'hug',sleep?'晚安，明天见。':'谢谢你照顾自己。');
 });
};
actions.dropMeasure=k=>{if(['sleep12','weight12'].includes(k)){change14(()=>{delete editDay(day)[k];syncLife13(day)},'删除记录',true)}};
actions.cash12=()=>{
 if(day>today())return toast('请选择今天或更早的一天');
 let a=dayData(day).cash12||[],all=Object.entries(S.days).filter(([d])=>mon(d)===mon(day)).flatMap(([,o])=>o.cash12||[]);
 const totals=xs=>'收入 '+rounded(sum(xs.map(x=>Math.max(0,x.amount))))+' 元 · 支出 '+rounded(-sum(xs.map(x=>Math.min(0,x.amount))))+' 元';
 pop(md(day)+' 的收支','<p>本月 '+totals(all)+'</p>'+a.map((x,i)=>gap('<b>'+E(x.name)+'　'+x.amount+' 元</b>',B('dropCash','删除','plain',i))).join('')+
 '<div class="two">'+field('收支',select('type',[[-1,'支出'],[1,'收入']],-1))+field('金额（元）',input('amount','','','type="number" step="0.01" required min="0.01" max="99999999"'))+'</div>'+field('用途',input('what','','例如，午餐','required maxlength="40"'))+'<small>流水只作记录，实际存款在存钱罐里填。</small>'+submit('记一笔'),f=>{
 if(!f.what.trim())return toast('写下用途');
 (editDay(day).cash12??=[]).push({name:f.what.trim(),amount:f.amount*f.type});commit('已记进手账');
 });
};
actions.dropCash=i=>change14(()=>{editDay(day).cash12.splice(+i,1);syncLife13(day)},'删除流水，最后一笔会撤回自动记账，保留手动打卡',true);
function archives12(){
 const h=earnHistory(),rs=h.rs.filter(r=>inRadar(r.d,radarMonth));
 let frame=overview();
 return '<div class="layout"><div>'+field13()+block(title('Flag','一路走来')+gap('<b>Lv.'+level()+' · '+xp()+' 经验</b>','<b>'+h.days.length+' 行动日</b>')+meter(xp()%100)+
 '<p>每完成一件事收获 10 经验和 2 绵绵币。兑换不会降低等级。</p>'+heroGoal()+B('share','保存我的成长周报','soft wide','week'))+'</div><div>'+frame+'</div></div>';
}
function journalExtras(){
 let a=dayData(day);
 return gap(B('paper12',I('NotebookTabs',16)+' 换纸','plain'),B('starDay',a.star12?'★ 已收藏':'☆ 收藏这天','plain')+B('entry12','＋ 追加带时间的随记','soft'));
}
actions.starDay=()=>{let o=editDay(day);o.star12=!o.star12;commit(o.star12?'收进收藏了':'已取消收藏')};
actions.memories12=()=>pop('收藏的日子',Object.keys(S.days).filter(d=>S.days[d].star12).sort().reverse().map(d=>B('journal',d+' · '+E(S.days[d].note?.slice(0,22)||S.days[d].entries12?.[0]?.text?.slice(0,15)||'我的一天')+' ›','line full',d)).join('')||empty('在日记里点「收藏这天」，就能随时翻回来。'));
actions.paper12=()=>pop('挑一张信纸',['奶油横线','粉色格子','薄荷点阵','淡紫信纸'].map((s,i)=>B('pickPaper',s,'line full paper'+i,i)).join(''));
actions.pickPaper=v=>{editDay(day).paper12=+v;commit()};
actions.entry12=(v='',kind='')=>{
 if(day>today())return;
 let a=dayData(day).entries12||[],x=a[v];
 pop(md(day)+(x?' · 改一改':' · 记一个瞬间'),field('时间',input('at',x?.at||new Date().toTimeString().slice(0,5),'','type="time" required'))+
 (kind==='meal'||x?.meal13?'':checked14('emotion14','这是情绪日记，联动心情习惯',x?.emotion14))+field('发生了什么','<textarea name="text" maxlength="600" required rows="4" placeholder="刚才路过了…">'+E(x?.text)+'</textarea>')+submit('夹进手账')+(x?B('dropEntry','删除这条','plain wide',v):''),f=>{
 if(!f.text.trim())return toast('写点什么吧');let r={at:f.at,text:f.text.trim(),emotion14:!!f.emotion14};if(kind==='meal'||x?.meal13)r.meal13=true;if(x)return change14(()=>{editDay(day).entries12[v]=r;syncLife13(day)},'更新这一条瞬间',true);
 (editDay(day).entries12??=[]).push(r);commit('已收进这一天');react('paint','我给这一页盖了个小蹄印。');
 });
};
actions.dropEntry=v=>change14(()=>{editDay(day).entries12.splice(+v,1);syncLife13(day)},'删除这条瞬间',true);
const timeOf12=r=>r.clock12||(!r.at||r.d!==today()?'':new Date(r.at).toTimeString().slice(0,5));
function timeline12(){
 let o=dayData(day),rows=[];
 let push=(at,title,act,v,i)=>rows.push({at,html:B(act,glyph(i,30)+'<small>'+E(at||'当天')+'</small><span class="grow">'+E(title)+'</span>'+I('ChevronRight',15),'row line full',v)});
 for(let r of events(day))push(timeOf12(r),(r.amount>=r.t.n?'达标 · ':'部分 · ')+(r.fid?r.title+' · '+factsText14(r):r.title+(r.t.n>1?' · '+r.amount+' '+(r.t.unit||'次'):'')+(r.value&&manualUnits(goal(r.t.g))?' · '+r.value+goal(r.t.g).unit:'')),'options',r.t.id,habitIcon(r.t));
 for(let x of S.focus.filter(x=>x.d===day))push(x.at,'专注 · '+x.name+' '+x.min+' 分钟','focusDetail12',S.focus.indexOf(x),10);
 (o.entries12||[]).forEach((x,i)=>push(x.at,x.text,'entry12',i,11));
 if(o.sleep12)push(o.sleep12,'入睡','record12','sleep',8);
 if(o.weight12)push('',o.weight12+' 公斤','record12','weight',17);
 if(o.cash12?.length)push('','收支 '+o.cash12.length+' 笔 · 净额 '+rounded(sum(o.cash12.map(x=>x.amount)))+' 元','cash12','',9);
 return block(title('Footprints','这一天的足迹',B('choose','看清单 ›','plain',day))+(rows.sort((a,b)=>(a.at||'99').localeCompare(b.at||'99')).map(x=>x.html).join('')||empty('完成的小事、专注和随笔都会留在这页。'))+(day<=today()?B('entry12','＋ 追加带时间的随记','soft wide'):''));
}
actions.focusDetail12=i=>{let x=S.focus[i];pop('专注时光','<p>'+E(x.name)+' · '+x.min+' 分钟</p>'+B('choose','看当天的安排','soft wide',x.d))};

actions.changeDate12=()=>pop('选一天',dateField('d',day)+submit('查看这天')+B('backToday12','回到今天','plain wide'),f=>{day=f.d;go(page)});
actions.backToday12=()=>{day=today();go(page)};
function onThisDay12(){
 let a=finished(day),o=dayData(day);
 if(!a.length&&!minutes(day)&&!o.entries12?.length)return '';
 return B('footprints12',glyph(11,33)+'<span class="grow"><b>'+countFinal(day)+'</b><small>'+E((o.entries12?.at(-1)?.text||a.at(-1)?.title||'回看这一天').slice(0,24))+'</small></span>'+I('ChevronRight',16),'row full snippet12');
}
actions.footprints12=()=>document.querySelector('.p3 .layout>div:nth-child(2)')?.scrollIntoView({block:'start',behavior:petMotion.matches?'instant':'smooth'});

