// One dated log entry is the source of truth for amounts, credit and currency.
const rounded=n=>Math.round(n*100)/100;
const activeGoals=()=>S.goals.filter(g=>!g.state);
const byDate=(a,b)=>a.d.localeCompare(b.d);
function migrateTen(s,safe,check){
  const legacy=!s.edition||s.edition<10;
  if(legacy){
    s.joined=s.tasks.flatMap(t=>Object.keys(t.log)).filter(d=>d<=today()).sort()[0]||today();
    s.prizes={};s.edition=10;
    // Imported furniture and stories remain intact even where the old trigger changed.
    for(const [k,o] of Object.entries(s.origins)){o.saved=true;o.variant=collections[Math.max(0,roomIDs.indexOf(s.room))][furniture.indexOf(k)]}
    for(const t of s.tasks){
      for(let d of Object.keys(t.log))if(d>today()){
        (t.previousPlans??={})[d]=t.log[d];delete t.log[d];
      }
    }
    for(let g of s.goals)for(let z of g.stages)if(z.at>today()){z.done=false;delete z.at}
    for(let x of [...s.treats,...s.redeemed])if(x.g)x.oldPrice=true;
    let balance=s.bank+2*s.tasks.reduce((n,t)=>n+Object.values(t.log).filter(r=>!r.legacy&&r.amount>=t.n).length,0)-sum([...s.buys,...s.redeemed].map(x=>x.cost));
    if(balance<0){s.bank-=balance;s.importOffset=-balance}
  }
  check(Object.values(s.origins).every(o=>!o.variant||allFurniture.includes(o.variant)));
  check(validDay(s.joined)&&s.prizes&&typeof s.prizes==='object'&&!Array.isArray(s.prizes));
  for(let [id,w] of Object.entries(s.prizes))check(safe(id)&&validDay(w.d)&&typeof w.title==='string');
  for(let g of s.goals){
    check(!g.state||['paused','archive'].includes(g.state));
    check(!g.since||validDay(g.since));
    check(g.stages.every(z=>!z.confirmed||validDay(z.confirmed)));
  }
  for(let t of s.tasks)check(!t.spareOf||safe(t.spareOf));
  for(let x of s.redeemed)check(!x.source||safe(x.source));
  return upgrade11(s,safe,check);
}
function detectDim(name,fallback=7){
  if(/存入|还款|基金|预算|存下|存钱|收入|支出|账单|攒钱|消费|理财/.test(name))return 3;
  if(/写作业|看书|阅读|读完|单词|摄影课|外语|考试|练习|英语|日语|学习/.test(name))return 6;
  if(/旅游|旅行|路线|红叶|酒店|机票|出发|火车票|徒步|看展|烹饪|新家|装修/.test(name))return 7;
  if(/开店|店名|开一.*店|营业|商品|项目|产品|副业|创业|客户|上架|简历|升职|应聘|面试|毕业/.test(name))return 2;
  const i=classify(name);
  return i===7?fallback:i;
}
const manualUnits=g=>!!g&&!isJourney(g)&&!['次','天'].includes(g.unit);
function quickCredit(name,g,supplied){
  if(!manualUnits(g))return autoValue(g);
  if(supplied!=null&&supplied!=='')return Math.max(0,rounded(+supplied||0));
  const num=name.match(/(\d+(?:\.\d{1,2})?)\s*(元|本|公里|篇|页|次|道|张|件|个|套|趟)/);
  if(num&&num[2]===g.unit&&(g.unit!=='元'||/存|攒|入账|还款/.test(name)))return Math.min(99999999,+num[1]);
  if(g.unit==='本'&&/读完|看完|读完整/.test(name))return 1;
  if(g.unit==='元'&&/存入|存下|攒下/.test(name))return +(name.match(/\d+(?:\.\d{1,2})?/)?.[0]||0);
  return 0;
}
function creditField(g,name,val,k){
  if(!manualUnits(g))return '';
  return field('达标时计入（'+E(g.unit)+'）',input(k,val??quickCredit(name,g),'', 'type="number" min="0" max="99999999" step="0.01" required'))+'<small>只练习就填 0，做完后也能在原任务补记。</small>';
}
function editCredit(t,d){
  const g=goal(t.g),r=t.log[d];
  if(!g||!r||!complete(t,d)||!manualUnits(g))return;
  pop('这次实际完成了多少',gap('<b>'+E(r.title)+'</b>',tag(md(d)))+
    field('记录名称（可以补书名等细节）',input('title',r.title,'','required maxlength="80"'))+
    field(E(g.name)+'（'+E(g.unit)+'）',input('value',r.value||1,'','type="number" min="0" max="99999999" step="0.01" required'))+
    '<p>只改这条记录的成果，不重复发币。填 0 清除成果。</p>'+submit('更新原记录'),f=>{
      let before=percent(g),oldR={...r};if(!f.title.trim())return toast('请写下记录名称');r.title=f.title.trim();r.value=+f.value;r.credit=r.value;
      if(lockedReward(g)&&percent(g)<100){Object.assign(r,oldR);return explainReturn(g)}
      finishUpdate(g,d,before,'已更新 · '+progress(g)+' / '+g.target+' '+g.unit);
    });
}
actions.credit=id=>editCredit(task(id),day);
function resultEntry(g){
  if(isJourney(g))return actions.goal(g.id);
  const draw=(d)=>{
    let a=linked(g).filter(r=>r.d===d&&r.amount>=r.t.n);
    let existing=a.map(r=>manualUnits(g)?B('creditHere',E(r.title)+' · '+(r.value?r.value+' '+E(g.unit):'补记成果')+' ›','line full',r.t.id+'|'+d):B('choose',E(r.title)+' · 已记录 ›','line full',d)).join('');
    let u=E(g.unit);
    pop('记录实际成果',field('实际日期',input('d',d,'','type="date" required min="'+minDate+'" max="'+today()+'"'))+
     (existing?'<small>做过的事点这里修改</small>'+existing:'')+
     (a.length&&g.unit==='天'?'<p>这天已点亮，不重复计算。</p>':
       '<details '+(existing?'':'open')+'><summary>单独记一件新完成的事</summary>'+
       field('做了什么',input('text',g.name,'','required maxlength="70"'))+
       field('计入目标（'+u+'）',input('amount',1,'','type="number" min="'+(manualUnits(g)?0.01:1)+'" step="'+(manualUnits(g)?0.01:1)+'" max="'+(g.unit==='天'?1:99999999)+'" required'))+
       submit('记一件新行动 · ＋2 币')+'</details>'),f=>{
       if(!f.text?.trim()||f.d>today()||f.d!==d||g.unit==='天'&&a.length)return;
       const t=newTask(f.text.trim(),d,g);t.value=+f.amount;t.result=true;S.tasks.push(t);mark(t,d,1);
    });
    $('#sheet [name=d]').onchange=e=>{if(validDay(e.target.value)&&e.target.value<=today())draw(e.target.value)};
  };
  draw(day>today()?today():day);
}
actions.creditHere=v=>{let [id,d]=v.split('|');editCredit(task(id),d)};
function syncWins(){
  for(let g of S.goals){
    const won=percent(g)===100;
    if(!won){delete S.prizes[g.id];continue}
    let existing=S.prizes[g.id];
    if(existing)existing.title=g.name;
    if(existing&&g.start>=g.target)continue;
    let d;
    if(isJourney(g))d=g.stages.map(z=>stageDate(g,z)).filter(Boolean).sort().at(-1);
    else{
      let total=g.start,last='';
      for(let r of counted(g).sort(byDate)){
        if(!r.value||(g.unit==='天'&&last===r.d))continue;
        total+=r.value;last=r.d;
        if(rounded(total)>=g.target){d=r.d;break}
      }
    }
    S.prizes[g.id]={d:d||today(),title:g.name,gid:g.id};
  }
}
// A missing task is not evidence of completion. Explicit approval is required.
function leaveStage(t){
  let z=goalStage(t);
  if(!z||complete(t,t.from))return;
  z.review=true;z.done=false;delete z.at;delete z.confirmed;
}
function finishUpdate(g,d,before,msg,undo,stageHit=false){
  syncWins();
  let gifts=unlock(),win=g&&before<100&&percent(g)===100;
  let line=win?'愿望实现了':gifts.length?'收到'+gifts[0]:stageHit?'完成一个阶段':msg;
  commit(line,undo);
  if(win||gifts.length||stageHit){
    let item=gifts[0];
    highlight={giftID:collections[activeRoom()].find(k=>ROOM_ITEMS[k].name===item),g:win?g.id:'',d,item,title:win?g.name:item||g.name,stageHit};
    celebrateCard();
  }
}
