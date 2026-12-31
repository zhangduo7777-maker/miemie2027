const {run}=require('./test14.cjs'),assert=require('node:assert/strict'),os=require('os');
run(async({p,go,ev,date,snap})=>{
 console.log(os.cpus()[0].model,os.cpus().length+' cores',Math.round(os.totalmem()/2**30)+'GB');await date('2027-12-31');await go();await p.context().setOffline(true);
 const out=await ev(async()=>{
 S.joined='2027-01-01';S.still=true;actions.quickStart();
 for(let i=0;i<8;i++){
  let g=makeGoal('方向'+i,i);g.target=365;g.unit='天';g.type='days';g.since=S.joined;S.goals.push(g);
  let t=define14(newTask(['散步','记录心情','整理工作','记账','交流','联系家人','阅读','逛公园'][i],S.joined,g));
  Object.assign(t,{dim:i,repeat:'daily',n:[15,1,1,1,1,1,20,1][i],unit:i===0||i===6?'分钟':'次'});S.tasks.push(t);
  for(let n=0;n<365;n++){
   let d=plus(S.joined,n),x={id:uid(),d,title:t.name,m:{[t.unit]:t.n},at:Date.parse(d),clock:'17:00'};S.facts[x.id]=x;project14(t,x)
  }
 }
 for(let n=0;n<365;n++){
 let d=plus(S.joined,n);editDay(d).entries12=[{at:'19:20',text:'第 '+(n+1)+' 天的小事'}];S.focus.push({name:'整理',min:5,d,at:'11:23'});
 if(d.endsWith('-01')){let id=uid();await album('put',id,atlas.hug);editDay(d).photos=[id]}
 }
 rank14();syncWins();unlock();save();return [storageOK,records().length,S.focus.length,Object.keys(S.days).length,JSON.stringify(S).length,money(),xp(),S.goals.map(progress)]
 });console.log('sample',out);assert(out[0]&&out[1]===2920&&out[5]===5840&&out[7].every(n=>n===365));
 let t=Date.now();await p.reload();await p.waitForSelector('.campGrid',{timeout:60000});console.log('offline startup ms',Date.now()-t);
 console.log('switch+render ms',await ev(()=>[2,1,3,4,0].map(i=>{let a=performance.now();actions.nav(i);document.body.offsetHeight;return Math.round(performance.now()-a)})));
 await ev(()=>actions.journal(day));t=Date.now();await p.fill('.paper','末日保存校验');console.log('input ms',Date.now()-t);
 t=Date.now();let [dl]=await Promise.all([p.waitForEvent('download',{timeout:60000}),ev(()=>backup())]);console.log('backup',Date.now()-t,'ms',require('fs').statSync(await dl.path()).size,'bytes');
 t=Date.now();assert.equal(await ev(async()=> (await storyPages14('2027')).length),16);console.log('year story ms',Date.now()-t);
 await ev(()=>actions.garden13());await snap('全年庄园');
 await p.reload();await p.waitForSelector('.campGrid');assert.equal(await ev(()=>dayData(day).note),'末日保存校验');
 await date('2028-01-01');await ev(()=>render());await p.click('[data-a=addToday]');assert.equal(await ev(()=>sheet.open),false);await ev(()=>{actions.journal(day);if(!$('.paper').disabled)throw Error('2028 journal');actions.history14();if($('.paper').disabled)throw Error('backfill');actions.history14()});console.log('2028',await ev(()=>[day,today(),!!$('.p0 [data-a=history14]')]));await ev(()=>closePop());
 await date('2027-02-01');console.log('boundaries',await ev(()=>{
 S=fresh();actions.quickStart();day=today();let g=makeGoal('规律运动',0);S.goals.push(g);let t=newTask('运动','2026-12-31',g);S.tasks.push(t);t.repeat='daily';mark(t,t.from,1);let yes=progress(goal(g.id));S.warm=false;let no=progress(goal(g.id));
 S.timer={name:'跨月专注',taskId:t.id,d:'2027-01-31',at:'23:59',since:Date.now(),past:600000,limit:0};endTimer();let f=S.focus[0];popSubmit({d:today()});
 if(yes!==1||no||week(day)!==day||f.min!==10||f.d!==day)throw Error('time');return [yes,no,week(day),f.min,f.d]
 }));
})
