const {run}=require('./test14.cjs'),assert=require('node:assert/strict');
run(async({p,ev,go,snap,act,send,date})=>{
 await date('2027-12-31');await go();await act('quickStart');
 await ev(()=>{S.still=true;S.joined='2027-01-01';S.name='示例手账';S.pet='示例小羊';S.goals=[makeGoal('规律运动',0),makeGoal('读完12本书',6),makeGoal('存下第一笔钱',3)];rank14();for(let g of S.goals)g.since=S.joined;save()});
 let pet=async(x,y,touch)=>{let b=await p.locator('.pet').first().boundingBox();await p[touch?'touchscreen':'mouse'][touch?'tap':'click'](b.x+x*b.width,b.y+y*b.height)};
 for(let touch of [false,true])for(let [x,y,k] of [[.5,.2,0],[.2,.49,5],[.5,.5,4],[.5,.7,1],[.5,.9,6]]){
 let count=await ev(k=>S.friend13?.find(x=>x.i===k)?.n||0,k);await pet(x,y,touch);assert.equal(await ev(k=>S.friend13?.find(x=>x.i===k)?.n||0,k),count+1)}
 let b=await p.locator('.pet').first().boundingBox();await p.mouse.move(b.x+.2*b.width,b.y+b.height*.2);await p.mouse.down();await p.mouse.move(b.x+.8*b.width,b.y+b.height*.2,{steps:8});await p.mouse.up();
 assert.equal(await ev(()=>S.friend13[0].n),3);console.log('mouse / touch regions + horizontal stroke PASS');
 await ev(()=>{for(let i of [0,1,2,3])actions.trick12(i);for(let i of [0,1,2,3])actions.touch14(i);S.owned.push('clip');actions.item('clip');talk();console.log('first wear',$('.speech').innerText);for(let i of [0,1,2,3,4]){go(i);talk();console.log(worn(S.wear),i,$('.speech').innerText)}if(money()||xp())throw Error('pet coins');S.still=false;go(0);actions.trick12(3);go(3);go(0);S.still=true;S.wear={head:'berry'};S.friend13=[];S.tasks=[];save();render()});
 let n=0;
 for(let m of [0,1,2,3,4,6,7,13,14,20,21,29,30,59,60,89,90,100,179,180,365]){
 await date('2027-'+new Date(Date.UTC(2027,0,Math.max(1,m))).toISOString().slice(5,10));
 let r=await ev(([n,m])=>{
 day=today();radarMonth=mon(day);if(!S.tasks.length)for(let i=0;i<8;i++){
 let t=define14(newTask(['散步 15 分钟','给自己留一段空白','整理作品集','核对账单','交流','联系家人','阅读 20 分钟','探索一条街道'][i],S.joined,[S.goals[0],null,null,null,null,null,S.goals[1]][i]));t.dim=i;t.repeat='daily';S.tasks.push(t)}
 for(let j=n;j<m;j++){let d=plus(S.joined,j);for(let t of S.tasks){let x={id:uid(),d,title:t.name,m:{[t.unit]:t.n},at:Date.parse(d),clock:'17:00'};S.facts[x.id]=x;project14(t,x)}
 if(d.endsWith('-01'))editDay(d).note='示例手账 · 走过了家门口的小桥。'}
 syncWins();unlock();for(let i=0;i<16;i++){let id=furniture[i];if(S.owned.includes(id))placeItem(id)}
 editPlace='';go(4);let stages=dims.map((_,i)=>terrain14(i).k);return [phaseIndex13(),stages,earnHistory().days.length,!!$('.charm14'),Object.keys(S.place).length]
 },[n,m]);n=m;console.log(m,JSON.stringify(r));assert.equal(r[0],[3,7,21,60,180].filter(j=>m>=j).length);assert(r[1].every(k=>k===[1,4,7,14,30,90].filter(j=>m>=j).length));assert.equal(r[2],m);
 if([0,1,3,7,21,30,60,100,180,365].includes(m)){
 await ev(()=>{scrollTo(0,0);document.querySelector('header h1').insertAdjacentText('beforeend',' · 示例')});await snap('示例/小家-'+m);
 await ev(()=>{actions.garden13();$('.land14').scrollIntoView({block:'center',behavior:'instant'});$('.land14').parentElement.querySelector('h3').insertAdjacentText('beforeend',' · 示例')});await snap('示例/庄园-'+m)
 }
 if(m===1){await ev(()=>{actions.smaller(S.goals[0].id)});await p.fill('#sheet textarea','晚饭后散步 15 分钟\n准备明天的运动鞋');await ev(()=>$('#sheet h2').insertAdjacentText('beforeend',' · 示例'));await snap('示例/拆到今天');await act('close');await act('discardFinal')}
 }
 await ev(async()=>{if(themes14.length!==12||trophies13().filter(x=>x[3]?.startsWith('M')).length!==12)throw Error('months');actions.friendLetter14();console.log('180 days',sheet.innerText.slice(0,100));actions.half14('2027');console.log('June',sheet.innerText.slice(0,100));actions.journal(day);actions.weekLetter14(week(day));popSubmit({reply:'给小羊的一句话'});actions.story13();});
 await p.waitForSelector('.story14');await act('turn14',1);await ev(()=>$('.story14 small').insertAdjacentText('beforeend',' · 示例'));await snap('示例/绘本');
 await ev(()=>{closePop();actions.journal(day);editDay(day).note='示例手账 · 晚风吹过小桥，今天又多走了几步。';editDay(day).paper12=4;editDay(day).stickers=['travel'];actions.stamp13(0);popSubmit({});return actions.original14()});await snap('示例/手账');
 await ev(()=>{closePop();go(0);let t=define14(newTask('和妈妈聊一聊',day));t.dim=5;S.tasks.push(t);mark(t,day,1);$('header h1').insertAdjacentText('beforeend',' · 示例')});await snap('示例/完成反馈');
})
