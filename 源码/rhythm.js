// Schedules and reviews read the same dated events.
function shelved(){
  const a=S.goals.filter(g=>g.state);
  return a.length?'<details class="card"><summary>暂停与归档 · '+a.length+'</summary>'+a.map(g=>B('goal',gap(E(g.name),g.state==='paused'?'暂停 ›':'归档 ›'),'line full',g.id)).join('')+'</details>':'';
}
function statusPanel(g){
  return g.state?block(B('allGoals','‹ 全部目标','plain')+'<h2>'+E(g.name)+'</h2>'+meter(percent(g))+
    '<p>'+(g.state==='paused'?'已暂停':'已归档')+' · '+percent(g)+'%　已完成的记录仍在手账中</p>'+B('goalState','恢复目标和安排','primary wide',g.id+'|')):
    block((S.prizes[g.id]?B('share','保存达成纪念卡','primary wide','win-'+g.id):'')+
      gap(B('goalState','暂时停一停','plain',g.id+'|paused'),B('goalState','归档目标','plain',g.id+'|archive')));
}
actions.goalState=v=>{
  const [id,state]=v.split('|'),g=goal(id);
  ask(!state?'重新开始？':state==='archive'?'归档这个目标？':'暂停这个目标？',
    state?'关联计划会从清单收起。保留进度、奖励和已有记录，可在「暂停与归档」恢复。':'将重新显示未完成的计划，保留原定日期和重复规则。',()=>{
      g.state=state;if(!state&&g.rank14&&mains14().length>3)g.rank14=0;mains14().forEach((x,i)=>x.rank14=i+1);focusGoal=state?'':id;commit(state?'已收起':'已恢复');
    });
};
function periodTotal(g,from,to){
  let ok=d=>d>=from&&d<=to;
  if(isJourney(g))return g.stages.filter(z=>stageDone(g,z)&&ok(stageDate(g,z))).length;
  let rs=counted(g).filter(r=>ok(r.d)&&r.value);
  return g.unit==='天'?new Set(rs.map(r=>r.d)).size:rounded(sum(rs.map(r=>r.value)));
}
const daysBetween=(a,b)=>Math.max(0,Math.round((Date.parse(b)-Date.parse(a))/86400000)+1);
function periodGoalRows(k,only){
  const w=k[0]==='W',y=k.length===4,
    from=w?k.slice(1):k+(y?'-01-01':'-01'),
    to=w?plus(from,6):y?k+'-12-31':plus(nextMonth(from,1),-1),
    label=w?'这周':y?'全年':'当月';
  let rows=(only?[only]:activeGoals()).map(g=>{
    if(y&&k==='2026'&&g.end.startsWith('2027'))return '';
    if(!countsOn(g,to)&&!only)return '';
    let amount=periodTotal(g,from,to),end=[g.end,to].sort()[0],
      start=[from,g.since||S.joined].sort().at(-1),unit=E(g.unit),
      left=Math.max(0,rounded(g.target-progress(g))),z=nextStage(g),
      span=daysBetween(start,end),n=daysBetween(start,g.end),
      periods=w?Math.ceil(n/7):y?1:1+(+g.end.slice(0,4)- +start.slice(0,4))*12+(+g.end.slice(5,7)- +start.slice(5,7)),
      quota=w&&g.weekly12?g.weekly12:n?Math.min(rounded(left+amount),g.unit==='天'?span:Infinity,Math.ceil((left+amount)/Math.max(1,periods))):0,
      hint=from.startsWith('2026')&&g.end.startsWith('2027')?'预热期 · '+(S.warm?'提前累计':'只记录生活'):!left?'目标已实现':to<today()?'本期实际完成':g.end<today()?'已到期，点目标调整':!span?'本期没有计划':isJourney(g)?'下一步 · '+E(z?.s):!span?'':(w&&!g.weekly12&&quota14(g).sparse?E(cadence14(g)):'建议 '+quota+' '+unit),
      dt=[from,today()].sort().at(-1);
    if(!amount&&(!span||!left)&&!only)return '';
    if(dt>to||dt>g.end)dt=day;else if(dt<start&&start<=end)dt=start;
    let next='';
    for(let t of S.tasks){
      if(t.g!==g.id||t.stopped||t.paused||t.from>end||t.until<from)continue;
      let last=t.repeat==='once'?t.from:[t.until,end].sort()[0];
      for(let d=[t.from,from,today()].sort().at(-1);d<=last&&(!next||d<next);d=plus(d,1)){
        if(due(t,d)&&!complete(t,d)){next=d;break}
      }
    }
    return '<div class="pace">'+gap(B('goal',E(g.name)+' ›','plain',g.id),'<b>'+amount+' '+unit+'</b>')+
      gap('<small>'+hint+'</small>',next?B('choose',md(next)+' 已安排 ›','soft',next):left&&g.end>=today()&&end>=today()?B('dateTask','＋ 排到 '+md(dt),'soft',g.id+'|'+dt):'')+'</div>';
  }).join('');
  return rows?block(title('Flag',label+'的目标进度')+rows,'period'):'';
}
actions.dateTask=v=>{let [id,d]=v.split('|');taskForm(null,id,d)};
actions.pauseHabit=id=>{
  let t=task(id);t.paused=!t.paused;commit(t.paused?'已暂停，可在管理重复习惯中恢复':'已恢复重复');
};
function lightPrompt(){
  return day===today()&&['mad','sad','tilt'].includes(dayData(day).mood)&&tasksOn(day).some(t=>!complete(t,day))?
    B('gentle',pic('hug','wishIcon')+' 今天轻松一点 · 调整未完成的计划 ›','soft wide'):'';
}
actions.gentle=()=>{
  const a=tasksOn(day).filter(t=>!complete(t,day));
  pop('今天，量力而行','<p>只改选中的一件，明天照旧。</p>'+a.map(t=>gap('<b>'+E(t.name)+'</b>',t.repeat==='once'?
    B('move','改日期','soft',t.id):B('less','减量或跳过','soft',t.id))).join(''));
};
actions.less=id=>{
  let t=task(id),n=done(t,day);
  if(t.repeat==='once'||n>=t.n)return;
  if(t.n===1&&!n)return actions.skipDay(id);
  let reduce=t.n>1&&n<=t.n-1;
  pop('只调整 '+md(day),'<b>'+E(t.name)+'</b>'+
    (reduce?field('今天做多少（'+E(t.unit)+'）',numberInput('n',Math.max(Math.ceil(n),Math.ceil(t.n/2)),Math.max(1,Math.ceil(n)),t.n-1))+
    '<p>保留已记数量。减量完成仍算行动，给 2 币，年度目标继续按原标准计算，今天不加进度。</p>'+submit('仅今天减量'):'')+
    (!n?B('skipDay','跳过这一天','outline wide',id):'请先调整已记录的数量再跳过'),f=>{
      if(!reduce)return;
      let r=t.log[day],one={...t,id:uid(),repeat:'once',spareOf:t.id,g:'',stageId:'',value:0,from:day,n:+f.n,skip:[],log:{}};
      t.skip.push(day);delete t.log[day];S.tasks.push(one);
      if(r&&n>=one.n)mark(one,day,n);
      else {if(r)one.log[day]=r;commit('只改了这一天')}
    });
};
actions.restoreAmount=id=>{
  let t=task(id),src=task(t.spareOf);
  if(complete(t,day))return toast('先撤销今天的完成记录');
  if(t.log[day])src.log[day]=t.log[day];
  src.skip=src.skip.filter(d=>d!==day);S.tasks=S.tasks.filter(x=>x!==t);
  commit('已还原');
};
function dueFlags(d){
  let gs=activeGoals().filter(g=>g.end===d&&percent(g)<100);
  return gs.map(g=>B('goal',I('Flag',14)+' 当天到期 · '+E(g.name)+' ›','plain full',g.id)).join('');
}

function visionIntro(){
  let a=activeGoals(),open=a.filter(g=>percent(g)<100);
  if(!a.length)return block(gap(pic('travel','wishIcon'),'<div class="grow"><b>2027，想给自己一点什么改变？</b></div>')+B('custom','选一件事，安排第一步','primary wide'),'tint');
  let count=new Set(tasksOn(day).filter(t=>t.g&&!complete(t,day)).map(t=>t.g)).size;
  return '<div class="visionHead">'+B('jumpGoals','我的 2027　'+(a.length-open.length)+' / '+a.length+' 已实现 ›','plain')+
   (count?B('choose',md(day)+' · '+count+' 个目标待行动','soft',day):B('jumpGoals',open.length?'安排下一步 ›':'看成果 ›','soft'))+'</div>';
}
actions.jumpGoals=()=>$('#targets')?.scrollIntoView({block:'start'});
