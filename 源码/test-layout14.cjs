const {run}=require('./test14.cjs'),assert=require('node:assert/strict');
run(async({p,ev,go,snap})=>{
 await go();
 let labels='欢迎 复盘 个人方案 空营地 已有安排 批量习惯 专注 目标拆解 养成输入 庄园 手账编辑 导出预览 布置小家 奖励 回归 收工'.split(' '),problems=[];
 for(let w of [320,390,768,960,1440]){
 await p.setViewportSize({width:w,height:844});
 for(let [i,name] of labels.entries()){
 await ev(async i=>{
 closePop();day=today();S=fresh();S.base=Array(8).fill(5);S.still=true;S.name='初夏';S.pet='奶糖';page=0;turn14=0;focusGoal='';growTab=roomTab=0;mode=3;scrollTo(0,0);
 if(i<2){S.step=i;render();return}
 if(i===3){actions.quickStart();return}
 S.step=4;for(let s of ['0|1','3|0','6|0'])actions.pick(s);actions.generate();if(i===2)return;actions.finish();
 let id=S.tasks[0].id;
 switch(i){
 case 4:mark(task(id),day,5);break;
 case 5:actions.batch();break;case 6:actions.timer(id);break;
 case 7:actions.smaller(S.goals[0].id);break;case 8:actions.growTab(0);go(1);actions.quantity(id);break;
 case 9:actions.garden13();break;
 case 10:case 11:editDay(day).note='窗外的晚霞一点点染红了山坡。';actions.journal(day);if(i===11)await actions.original14();break;
 case 12:go(4);actions.selectPiece('rug');break;case 13:actions.openTreats();break;
 case 14:day=plus(day,-4);task(id).from=day;mark(task(id),day,30);day=today();go(0);break;
 case 15:mark(task(id),day,30);actions.end14();break;
 }
 notice.className='';if(!sheet.open)scrollTo(0,0)
 },i);
 let r=await ev(()=>{
 let root=sheet.open?sheet:app,els=[...root.querySelectorAll('button,input,textarea,select')].filter(b=>b.offsetWidth&&!b.disabled&&!b.closest('details:not([open])')&&!b.closest('.photos')&&!b.matches('.piece,.pet,.spot13,.grip,.floating'));
 let a=els.filter(b=>{let r=b.getBoundingClientRect();return r.x<-2||r.right>innerWidth+2}).map(b=>b.dataset.a||b.name);
 let overflow=Math.max(document.documentElement.scrollWidth-innerWidth,root.scrollWidth-root.clientWidth);
 let button=els.find(b=>b.matches('button.primary,[type=submit]')),keyboard=els.find(b=>b.matches('input:not([type=checkbox]),textarea'));
 let issues=[];
 for(let b of [keyboard,button].filter(Boolean)){
  let x=sheet.scrollTop,y=scrollY;b.focus({preventScroll:true});b.scrollIntoView({behavior:'instant',block:'center'});let r=b.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
  if(!b.contains(hit)||document.activeElement!==b)issues.push(b.dataset.a||b.name||b.textContent);b.blur();sheet.scrollTop=x;scrollTo({top:y,behavior:'instant'})
 }
 return [overflow,a,issues,els.length,!!keyboard,!!button]
 });
 console.log(w,name,JSON.stringify(r));if(r[0]>2||r[1].length||r[2].length)problems.push([w,name,r]);
 await snap('布局/'+w+'-'+String(i+1).padStart(2,'0')+name);
 }
 }
 console.log('issues',JSON.stringify(problems));assert.equal(problems.length,0)
})
