const {run}=require('./test14.cjs'),assert=require('node:assert/strict');
const engine=process.argv.includes('wk')?'WK':'Edge';
run(async({p,ev,go,act,snap,send,fill,date})=>{
 const photo=(name)=>snap(engine+'-'+name);
 const view=(width,height)=>p.setViewportSize({width,height});
 const sel=a=>p.locator('[data-a='+a+']').first();
 const nameId=name=>ev(s=>tasksOn(day).find(t=>t.name===s)?.id,name);
 const add=async(name,time='')=>{
  await act('addToday');await fill('name',name);
  if(time){await p.locator('.campExtra summary').click();await fill('time',time)}
  await send();assert(await nameId(name));
 };
 const menu=async id=>p.locator('.agendaMore[data-v="'+id+'"]').click();
 const reload=async()=>{await p.reload();await p.waitForSelector('.agendaCard')};
 await go();assert.equal(await p.title(),'小羊手账');await act('quickStart');
 await ev(()=>{S.still=true;S.pet='杨杨';render()});
 await view(390,668);
 await photo('空清单');
 await add('下班取快递','18:00');await add('发项目进度给客户','10:30');
 const first=await nameId('发项目进度给客户'),second=await nameId('下班取快递');
 assert.equal(await p.locator('.agendaItem').first().getAttribute('data-id'),first);
 await act('tick',first);assert.equal(await ev(()=>money()),2);await reload();
 assert.equal(await ev(()=>money()),2);
 await act('withdraw14',first);await send();assert.equal(await ev(()=>money()),0);
 await menu(first);await photo('调整');await act('swapToday');await fill('name','提交项目报价');await send();
 assert(!await nameId('发项目进度给客户'));assert(await nameId('提交项目报价'));
 assert.equal(await p.locator('.orderReset').count(),0);
 await act('undo');assert(await nameId('发项目进度给客户'));
 await menu(second);await act('pauseToday');assert(!await nameId('下班取快递'));await act('undo');assert(await nameId('下班取快递'));
 await menu(second);await act('move');await send();assert(!await nameId('下班取快递'));
 await ev(()=>actions.choose(plus(day,1)));assert(await nameId('下班取快递'));
 assert.equal(await p.locator('.checkToday[data-a=tick]').count(),0);await act('backToday12');
 console.log('PASS add/sort/tick/reload/withdraw/swap/cancel/undo/move/future');
 await ev(()=>{for(let i=0;i<7;i++)S.tasks.push(define14(Object.assign(newTask('习惯'+i,day),{repeat:'daily'})));commit()});
 assert.equal(await p.locator('.agendaItem').count(),8);
 const h=await nameId('习惯6');await menu(h);await act('swapToday');await fill('name','出门寄包裹');await send();
 assert(await nameId('出门寄包裹'));assert(!await nameId('习惯6'));
 await ev(()=>actions.choose(plus(day,1)));assert(await nameId('习惯6'));assert(!await nameId('出门寄包裹'));await act('backToday12');
 await menu(await nameId('习惯3'));await act('pauseToday');assert(!await nameId('习惯3'));
 await reload();assert(await nameId('出门寄包裹'));assert(!await nameId('习惯3'));
 await add('喝水');const cup=await nameId('喝水');await act('tick',cup);
 assert.equal(await ev(id=>done(task(id),day),cup),1);await menu(cup);
 assert.equal(await p.locator('#sheet [data-a=swapToday]').count(),0);await act('close');
 console.log('PASS 7 habits, today-only swap + skip, reload and partial protection');
 await ev(()=>{S=fresh();S.still=true;S.step=4;S.base=Array(8).fill(5);S.pet='杨杨';S.goals=[makeGoal('开始副业',2),makeGoal('读完12本书',6),makeGoal('规律运动',0)];actions.generate()});
 assert.equal(await p.locator('[name=planToday]:checked').count(),3);
 await p.locator('[name=planToday]').last().uncheck();await act('finish');
 assert.equal(await p.locator('.agendaItem').count(),2);await photo('初次进营地');
 await act('addToday');await photo('新增');await p.locator('#sheet [data-a=pickPlan]').first().click();
 assert.equal(await p.locator('.agendaItem').count(),3);
 await add('发项目进度给客户','10:30');await add('下班取快递','18:00');
 await ev(()=>{const t=define14(standard13(newTask('喝水',day)));t.repeat='daily';S.tasks.push(t);commit();notice.className='';scrollTo(0,0)});
 await photo('营地');await view(390,844);await photo('今日安排');
 await act('campZoom');await photo('陪羊玩');await act('trick12','3');assert(await ev(()=>S.friend13.some(x=>x.i===3)));
 await act('campZoom');await act('campView');await photo('小屋');await act('campArrange');await act('campShelf','0');
 const furniture=await p.locator('.campGoods [data-a=item]').first().getAttribute('data-v');
 await act('item',furniture);await act('rotate');await act('campArrange');
 assert.equal(await ev(i=>S.place[i][2],furniture),15);await reload();assert(await p.locator('.inCabin').count());
 assert.equal(await ev(i=>S.place[i][2],furniture),15);await act('campShelf','1');await photo('衣柜');await act('close');
 await act('campView');await view(390,668);await p.locator('.campTools summary').click();await ev(()=>scrollTo(0,document.body.scrollHeight));await photo('更多工具');
 await act('campSuggest');await act('rotate14');await act('close');
 console.log('PASS selected goals + optional idea, cabin, actions, furniture, more tools');
 await ev(()=>{S.tasks.push(define14(newTask('非常长的工作内容'.repeat(9),day)));S.pet='小羊'.repeat(6);render();scrollTo(0,0)});
 for(let [w,h] of [[320,568],[375,640],[390,668],[430,749],[768,900],[950,700],[1280,800]]){
  await view(w,h);
  const m=await ev(()=>{
   const box=q=>$(q).getBoundingClientRect();
   return [document.documentElement.scrollWidth-innerWidth,box('.agendaItem').bottom,box('nav').top,box('.pet').width,box('.agendaHeading button').height];
  });
  console.log(w,JSON.stringify(m));assert(m[0]<=1);assert(await ev(()=>$('main header h1').offsetHeight<40));if(w<460)assert(m[1]<m[2]);assert(m[4]>=43);
  if(w===320)await photo('小屏');
 }
 await view(390,668);await p.goto('about:blank');await go('#example');assert(await ev(()=>demo));await ev(()=>{S.still=true;render();scrollTo(0,0)});
 await photo('示例');await act('campView');await act('campShelf','1');
 const outfit=await p.locator('.campGoods [data-a=item]').first().getAttribute('data-v');const orig=await ev(()=>JSON.stringify(S.wear));await act('item',outfit);assert.notEqual(await ev(()=>JSON.stringify(S.wear)),orig);
 await act('nav',4);await act('nav',0);assert(await p.locator('.inCabin').count());
 console.log('PASS demo + wardrobe shared with full home');
})
