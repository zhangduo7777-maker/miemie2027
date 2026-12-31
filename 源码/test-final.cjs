const {run}=require('./test14.cjs'),assert=require('node:assert/strict'),fs=require('node:fs');
const wk=process.argv.includes('wk');
run(async({p,ev,go,snap,act,send,fill})=>{
 p.setDefaultTimeout(30000);
 const resize=(width,height=844)=>p.setViewportSize({width,height}),photo=name=>snap('终检/'+(wk?'WK-':'Edge-')+name);
 const reload=async()=>{await p.reload();await p.waitForSelector('.campGrid',{timeout:60000})};
 const backup=async()=>{const [f]=await Promise.all([p.waitForEvent('download'),ev(()=>backup())]);return fs.readFileSync(await f.path())};
 const restore=async buffer=>{await p.locator('#restore').setInputFiles({name:'copy.json',mimeType:'application/json',buffer});await send();await p.waitForSelector('#sheet',{state:'hidden'})};
 await go('#example');await ev(()=>{S.still=true;render()});
 const selectors=['.agendaHeading [data-a=addToday]','[data-a=lifeDrink]','[data-a=fromGoal]','.paper','[data-a=roomTab]'];
 const scan=async (w,k)=>{
  const result=await ev(sel=>{
   const rect=x=>x.getBoundingClientRect(),navRect=rect($('nav')),r=rect($(sel)),hero=$('.p0 .world13');
   const targets=$$('main button,main summary,main textarea,main select,main input').filter(b=>b.offsetWidth&&!b.disabled&&!b.matches('.pet,.piece,.grip,.spot13,.floating'));
   const clipped=targets.filter(b=>rect(b).left<-2||rect(b).right>innerWidth+2).map(b=>b.dataset.a||b.name||b.className);
   const tiny=targets.filter(b=>rect(b).height<43||rect(b).width<40).map(b=>b.dataset.a||b.tagName);
   const slack=hero&&getComputedStyle(hero).display==='grid'?rect(hero).height-rect($('.frame13')).height:0;
   return {top:Math.round(r.top),bottom:Math.round(r.bottom),nav:Math.round(navRect.top),slack,overflow:document.documentElement.scrollWidth-innerWidth,clipped,tiny:[...new Set(tiny)],n:targets.length};
  },selectors[k]); console.log('UI',w,k,JSON.stringify(result));return result;
 };
 const issues=[];
 for(const w of [390,320,819,820,835,949,950,959,960,1280]){
  await resize(w,w===320?568:844);
  for(let k of [0,2,1,3,4]){
   await ev(k=>{actions.nav(k);scrollTo(0,0)},k);
   const a=await scan(w,k);
   if(a.overflow>2||a.slack>31||a.clipped.length||w===390&&(k===3?a.top+100:a.bottom)>a.nav)issues.push({w,k,a});
   if(w===390||w===835&&!k||w===950&&!k)await photo(w+'-'+['营地','养成','探索','手账','小家'][k]);
   if(w===390&&!k){await ev(()=>scrollTo(0,document.body.scrollHeight));await photo('营地页底')}
  }
 }
 console.log('UI issues',JSON.stringify(issues));
 await resize(390);await act('roomTab',1);await p.locator('.goods button.on').first().click();await act('returnShelf');assert(await ev(()=>document.activeElement.dataset.v===lastItemFinal));console.log('room return PASS');
 await act('nav',0);
 const snapshot=()=>ev(()=>[money(),xp(),progress(S.goals[2]),!!S.tasks.find(t=>t.name==='早睡').log[day],S.tasks[0].log[day],events(day).length,finished(day).length,minutes(day)]);
 let pre=await snapshot();console.log('before',JSON.stringify(pre));assert.equal(pre[0],592);assert.equal(pre[2],600);assert.deepEqual(pre.slice(5,7),[5,4]);
 await p.getByRole('button',{name:'打卡 查一下去海边的车票',exact:true}).click();let post=await snapshot();console.log('ticket',JSON.stringify(post));assert.deepEqual(post,[594,pre[1]+10,600,false,pre[4],6,5,pre[7]]);assert(!await ev(()=>sheet.open));await photo('查票');await act('undo');assert.deepEqual(await snapshot(),pre);
 await act('nav',3);assert((await p.innerText('.pagePaper')).includes('达标 4 件 · 部分 1 件'));await act('previous');
 await p.fill('.paper','补记十七日');await ev(()=>scrollTo(0,780));await photo('补记');assert(await ev(()=>{let r=$('main>[data-a=backToday12]').getBoundingClientRect();return r.top>=-1&&r.top<90&&r.bottom<innerHeight}));
 await act('nav',0);await act('backToday12');await reload();assert.deepEqual(await ev(()=>[day,dayData('2027-04-17').note,dayData(day).note]),['2027-04-18','补记十七日','绕了点远路，刚好赶上晚霞。']);
 await act('addToday');await fill('name','写明信片');await send();await act('end14');await fill('note','第一次收工');await send();await act('reopen14');await act('end14');await fill('note','更新收工');await send();
 const copy=await backup();assert.equal(JSON.parse(copy).data.days['2027-04-18'].end14.note,'更新收工');
 console.log('history / refresh / today / plan / reopen / backup PASS');
 await p.goto('about:blank');await go();await act('quickStart');await resize(320,568);await act('addToday');await act('campFull');await photo('短屏新增');
 assert(await ev(()=>{let el=$('.taskFinal [type=submit]'),r=el.getBoundingClientRect();return r.bottom<=innerHeight&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}));
 await fill('name','运动 30 分钟');await fill('name','改成买车票');assert.equal(await p.inputValue('dialog [name=n]'),'1');await p.keyboard.press('Escape');await p.waitForSelector('#leaveFinal');await act('stayFinal');assert.equal(await p.inputValue('[name=name]'),'改成买车票');await act('close');await photo('误关保护');await act('discardFinal');assert.equal(await ev(()=>S.tasks.length),0);
 await act('addToday');await fill('name','去寄包裹');await send();await p.click('.schedule .checkToday');assert.deepEqual(await ev(()=>[money(),xp()]),[2,10]);await act('nav',3);assert((await p.innerText('main')).includes('去寄包裹'));await act('undo');assert.deepEqual(await ev(()=>[money(),xp(),events(day).length]),[0,0,0]);console.log('quick / draft / complete / diary / undo PASS');
 await resize(390);await restore(copy);await reload();assert.deepEqual(await ev(()=>[dayData('2027-04-17').note,dayData('2027-04-18').end14.note,S.tasks.at(-1).name]),['补记十七日','更新收工','写明信片']);console.log('restore example snapshot PASS');
 await ev(()=>{S=fresh();actions.quickStart();day='2027-01-01';S.joined=day;S.still=true;go(0)});
 const cadence=await ev(()=>{
  const g=makeGoal('读完12本书',6),walk=makeGoal('规律运动',0),money=makeGoal('存下第一笔钱',3);
  for(let [a,n] of [[g,12],[walk,100],[money,10000]]){a.target=n;a.since=day;a.end='2027-12-31';S.goals.push(a)}
  rank14();const values=[g,walk,money].map(cadence14);g.end='2027-01-14';values.push(cadence14(g));g.weekly12=3;values.push(cadence14(g));g.start=12;values.push(cadence14(g));g.start=0;day='2027-01-15';values.push(cadence14(g));return values
 });console.log('cadence',JSON.stringify(cadence));assert.match(cadence[0],/每月约 1 本/);assert.match(cadence[1],/每周约 2 次/);assert.match(cadence[2],/189 元/);assert.match(cadence[3],/4 本/);assert.match(cadence[4],/3 本/);assert.match(cadence[5],/达成/);assert.match(cadence[6],/已过/);
 await resize(950);await ev(()=>{day=today();S.tasks.push(define14(newTask('很长的行动名称'.repeat(10),day)));go(0)});await photo('长名称');let long=await scan(950,0);assert(long.slack<=31&&long.overflow<=2);
 assert.deepEqual(issues,[]);
});

