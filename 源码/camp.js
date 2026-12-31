// Today's agenda uses the same dated plan and fact records as the calendar.
const planSelection = new Map();
function startCheck(g){
 if(S.step!==5)return '';
 const todayBox=candidates14().some(o=>!o.t&&o.g===g)?checked14('planToday','加入今日清单',planSelection.get(g.id)??true,g.id):'';
 return '<div class="focusFlags">'+todayBox+checked14('planWeek','本周重点',startPins14.get(g.id)??false,g.id)+'</div>';
}
document.addEventListener('change',e=>{
 if(e.target.name==='planWeek')startPins14.set(e.target.value,e.target.checked);
 if(e.target.name==='planToday')planSelection.set(e.target.value,e.target.checked);
});
function addPlan(id){
 const o=candidates14().find(o=>!o.t&&o.g?.id===id);
 if(!o)return false;
 S.tasks.push(planned14(o));
 return true;
}
actions.pickPlan=id=>{
 if(!addPlan(id))return toast('已有安排，看看清单吧');
 commit('已加入 '+md(day)+' 的清单');
};
function campIdeas(){
 const picks=candidates14().filter(o=>!o.t&&o.g);
 if(!picks.length)return '';
 return '<div class="campIdeas"><b>'+I('Flag',16)+' 从心愿里选</b>'+picks.map(o=>
 B('pickPlan','<span>'+E(o.name)+'<small>'+E(o.g.name)+'</small></span>'+I('Plus'),'planPick',o.g.id)).join('')+'</div>';
}
function campAction(a,text,iconName,id='',style=''){
 return B(a,I(iconName,18)+' '+text,'campAction '+style,id);
}
actions.addToday=()=>{
 const d=day;
 pop('加一件事 · '+md(d),field('要做什么？',input('name',drafts[d]||'','比如，交周报、下班取快递','required maxlength="80" enterkeyhint="done"'))+
 '<details class="campExtra"><summary>时间、分类与心愿</summary><div class="two">'+field('几点做',input('time','','','type="time"'))+field('分到哪里',select('dim',[['','自动'],...dims.map((s,i)=>[i,campDim(i)])],''))+'</div>'+
 (activeGoals().length?field('关联心愿（选填）',select('linkWish',[['','普通日常'],...activeGoals().map(g=>[g.id,g.name])],'')):'')+'</details>'+
 '<div class="focusFlags">'+checked14('high','优先做')+checked14('weekly','本周重点')+'</div>'+
 submit(day===today()?'加入今日清单':'加入 '+md(d)+' 清单')+
 '<div class="campPair">'+campAction('campFull','详细安排','CalendarDays')+campAction('batch','添加习惯','Sprout')+'</div>'+campIdeas(),f=>{
  const name=f.name.trim();
  if(!name)return toast('先写下一件事');
  const g=goal(f.linkWish),t=g?makeDated14(name,d,g):newTask(name,d);
  t.time=f.time||t.time;t.high=+!!f.high;t.noSuggest=true;
  if(f.dim!=='')t.dim=+f.dim;
  enterTask(t,false,!!f.weekly);
 });
 $('#sheet input[name=name]').focus();
};
actions.campFull=()=>{
 const f=$('#sheet form').elements;
 const name=f.namedItem('name').value.trim(),when=f.time.value,dim=f.dim.value;
 taskForm(null,f.linkWish?.value||'',day,false,false,'',name);
 const form=$('#sheet form').elements;
 form.time.value=when;
 form.high.checked=f.high.checked;form.weekly.checked=f.weekly.checked;
 if(form.dim&&dim!==''){form.dim.value=dim;form.dim.dispatchEvent(new Event('change',{bubbles:true}))}
};
function campDim(i){return ['健康','心情','工作','财务','关系','亲友','学习','生活'][i]||'日常'}
function campCanChange(t){
 return !t.group14&&!t.manual&&!t.result&&!t.stopped&&!t.spareOf&&!t.log[day]&&!t.pending14?.[day]&&S.timer?.taskId!==t.id;
}
actions.adjustToday=id=>{
 const t=task(id),ok=complete(t,day),n=done(t,day),can=campCanChange(t),g=goal(t.g);
 const action=(a,l,i,c)=>campAction(a,l,i,id,c);
 pop(E(t.log[day]?.title||t.name),'<p class="campMeta">'+E([md(day),t.time,t.repeat!=='once'?freq(t):'',g?.name||campDim(t.dim),ok?'已完成':n?n+' / '+need14(t,day)+t.unit:''].filter(Boolean).join(' · '))+'</p>'+
 (t.log[day]?'<p>'+E(info14(t,day))+'</p>'+compactEarn(t):'')+
 '<div class="campPair">'+
 (!ok&&!past14()?action('priority14',priority14(t)?'取消优先':'优先做','Star'):'')+
 (!past14()?action('pinTask14',focusList14(week(day)).includes('t:'+id)?'移出本周重点':'设为本周重点','Flag'):'')+
 (can&&!t.parent14? action('swapToday','换一件','RotateCcw'):'')+
 (can?action('move','改天做','CalendarDays'):'')+
 (day<=today()&&!ok?action('timer','专注','Timer'):'')+
 (n>0&&!ok&&t.n>1?action('minus','减少一次','RotateCcw'):'')+
 (can&&t.n>1?action('less','减量','Leaf'):'')+
 (day<=today()?action('quantity',n?'修改记录':'记录实际量','PencilLine'):'')+
 (can?action('edit',repeat12(t)?'编辑习惯':'编辑','NotebookPen'):'')+
 (can&&!t.parent14?action('pauseToday',repeat12(t)?'跳过当天':'取消安排','X','skipCamp'):'')+
 (n?action('withdraw14','撤销打卡','RotateCcw'):'')+
 (can&&!repeat12(t)&&!t.parent14?action('splitToday','拆成小步骤','Sprout'):'')+
 action('options','更多操作','Settings')+'</div>'+
 (t.parent14?'<p>这是拆分后的子行动。可改期，或在更多操作中调整计划。</p>':'')+
 (n&&!ok?'<p>已记下部分进度。撤销记录后才能取消或替换。</p>':'')+
 (!ok?lifeButton13(t,true):'')+
 (g?B('goal','查看心愿 · '+E(g.name)+' ›','outline wide',g.id):''));
};
function dropForDay(t){
 if(t.repeat==='once'){leaveStage(t);t.stopped=true;if(t.g&&!t.skip.includes(day))t.skip.push(day)}
 else t.skip.push(day);
}
actions.pauseToday=id=>{
 if(!campCanChange(task(id))||task(id).parent14||past14())return;
 change14(()=>dropForDay(task(id)),repeat12(task(id))?'只跳过这一天，其他日期不变':'已取消这件事');
};
actions.swapToday=id=>{
 const t=task(id);
 if(!campCanChange(t)||t.parent14||past14())return;
 pop('换一件事','<p>'+md(day)+' · '+E(t.name)+'</p>'+
 field('换成',input('name','','写下今天更想做的事','required maxlength="80"'))+
 '<small>新事项沿用原时段，独立记录。'+(repeat12(t)?'原习惯只跳过当天。':'原安排取消。')+(t.g?'保留原心愿，不给它增加进度。':'')+'</small>'+submit('确认替换'),f=>{
  const name=f.name.trim();
  if(!name)return toast('请填一件事');
  const u=define14(standard13(newTask(name,day)));
  if(tasksOn(day).some(a=>a.name===name||matches(u,a)))return toast('清单里已有这件事');
  change14(()=>{
   const order=tasksOn(day).map(a=>a.id===id?u.id:a.id);
   u.time=t.time;u.high=+priority14(t);u.remind=!!t.remind;
   dropForDay(task(id));S.tasks.push(u);
   if(S.orders[day]?.length)S.orders[day]=order;
   const k=week(day);
   if(!repeat12(t)&&focusList14(k).includes('t:'+id)){
    setFocus14(k,'t:'+id,false);setFocus14(k,'t:'+u.id,true);
   }
  },'已换成「'+name+'」');
 });
 $('#sheet input[name=name]').focus();
};
function agendaItem(t){
 const title=t.log[day]?.title||t.name,ok=complete(t,day),future=day>today();
 const n=done(t,day),q=need14(t,day),g=goal(t.g),cat=category14(t);
 const counted=q>1||['read','walk','deposit','water'].includes(cat);
 const action=future?'adjustToday':ok?'withdraw14':'tick';
 const meta=[t.time,g?.name];
 const tagName=repeat12(t)?'习惯':g?'心愿':campDim(t.dim);
 const chip='<em class="sourceLabel '+(repeat12(t)?'habitSource':g?'goalSource':t.dim===2?'workSource':'')+'">'+tagName+'</em>';
 if(t.pending14?.[day])meta.push('待补金额');
 else if(!ok&&cat==='deposit')meta.push('填实际金额');
 else if(q>1||n&&!ok)meta.push(n+'/'+q+(t.unit||'次'));
 if(!ok&&n&&q>n)meta.push(Math.round(n/q*100)+'%');
 if(t.noCredit12&&g?.unit==='次')meta.push('仅练习');
 if(q!==t.n)meta.push('减量');
 const mark=ok?I('Check',18):future?I('CalendarDays',16):counted?I('Plus',16):'';
 const label=ok?'撤销打卡':future?'调整计划':counted?'记录进度':'打卡';
 return '<div class="agendaItem '+(ok?'checked':'')+'" data-id="'+E(t.id)+'">'+
 B(action,'<span>'+mark+'</span>','checkToday',t.id,'aria-label="'+label+' '+E(title)+'" aria-pressed="'+ok+'"')+
 B('adjustToday','<b>'+(priority14(t)&&ok?'★ ':'')+E(title)+'</b><small>'+chip+E(meta.filter(Boolean).join(' · '))+'</small>','agendaTitle',t.id)+
 B('adjustToday','<span>•••</span>','agendaMore',t.id,'title="点按调整，拖动排序" aria-label="调整 '+E(title)+'"')+'</div>';
}
function agendaPanel(){
 const list=tasksOn(day),all=list.filter(t=>!t.group14),waiting=all.filter(t=>!complete(t,day)),completed=all.filter(t=>complete(t,day));
 const groups=list.filter(t=>t.group14),count=completed.length,n=all.length,now=day===today(),late=over14().length;
 const closed=dayData(day).end14&&!dayData(day).end14.open;
 const suggest=candidates14().some(o=>!o.t&&o.g);
 return '<section class="schedule agendaCard">'+weekRibbon14()+
 '<div class="agendaHeading"><h2>'+glyph(11,30)+(now?'今日清单':md(day)+' 清单')+'</h2>'+
 B('addToday',I('Plus',17)+' 加一件','primary')+'</div>'+
 '<div class="dayProgress"><span>'+(day>today()?'已安排 '+n+' 件':n?'已完成 '+count+' / '+n:now?'今天从哪件开始？':'这一天还没有安排')+'</span>'+
 '<div><i style="width:'+(n?100*count/n:0)+'%"></i></div>'+(n&&now?'<b>'+(waiting.length?'还剩 '+waiting.length+' 件':'全做完啦')+'</b>':'')+'</div>'+
 (S.timer?B('timer','专注中 · '+E(S.timer.name)+' ›','soft wide'):'')+
 (closed?B('reopen14','已收工 · 重新打开 '+md(day),'outline wide'):'')+
 dueFlags(day)+organized14(waiting)+
 (!n?'<div class="emptyCamp">'+B('addToday',I('Plus',18)+' 写下工作、生活里的小事','addBlank')+
 (suggest?campIdeas():B('batch',I('Sprout',17)+' 选几个每天要做的习惯','soft wide'))+'</div>':'')+
 (count?'<details class="doneToday" open><summary>已完成 · '+count+'</summary>'+completed.map(agendaItem).join('')+'</details>':'')+
 (groups.length?'<details><summary>拆分计划 · '+groups.length+'</summary>'+groups.map(groupRow14).join('')+'</details>':'')+
 (!waiting.length&&n&&day<=today()&&!closed?B('end14','收工，看看这一天','primary wide'):'')+
 (n&&suggest?'<details><summary>从心愿添加下一步</summary>'+campIdeas()+'</details>':'')+
 '<div class="agendaFoot">'+B('batch',I('Sprout',16)+' 加习惯','')+
 B(late?'replan14':'weekHub14',I('CalendarDays',16)+(late?' 待调整 '+late+' 件':' 本周安排'),'')+B('calendar12','日历 ›','')+'</div></section>';
}
function campTools(){
 const extra=[['letters13','信箱',12],['growth12','庄园与成长',2],['wallet','绵绵币记录',15],['time14','可用时间',24],['habitsJump','管理习惯',21],['campSuggest','小羊建议',23]];
 return '<section class="campTools"><div class="quickFinal">'+
 B('timer',glyph(10,25)+'专注','soft')+B(day>today()?'calendar12':'entry12',glyph(3,25)+(day>today()?'看排期':'随手记'),'soft')+
 B('end14',glyph(8,25)+'收工','soft',day)+'</div>'+
 '<details><summary>更多工具</summary><div class="extraCamp">'+extra.map(([a,l,i])=>B(a,glyph(i,29)+l,'')).join('')+'</div></details></section>';
}
actions.campSuggest=()=>{
 pop('小羊建议',invite14()+B('wish14',I('Gift',16)+' '+E(gift()),'soft wide'));
 const rotate=$('#sheet [data-a=rotate14]');
 if(rotate)rotate.onclick=e=>{e.stopPropagation();turn14++;actions.campSuggest()};
 const resume=$('#sheet [data-a=resume14]');
 if(resume)resume.onclick=e=>{e.stopPropagation();actions.resume14();actions.campSuggest()};
};
function camp12(){
 return '<div class="campGrid todayGrid">'+campScene()+agendaPanel()+campTools()+'</div>';
}

// A second view into the existing room, with the same items and wardrobe.
let inCabin=false,closeup=false,arranging=false;
try{inCabin=localStorage.getItem(key+(demo?'.demoScene':'.scene'))==='home'}catch{}
function campScene(){
 const inside=inCabin,edit=inside&&arranging&&!past14(),near=closeup&&!edit;
 const switcher=B('campView',glyph(inside?0:4,26)+(inside?'回草地':'看小屋'),'sceneSwitch');
 const toggle=B('campZoom',near?I('X',18):glyph(12,23)+'陪羊玩','sceneZoom','','aria-label="'+(near?'收起互动':'放大陪小羊玩')+'"');
 const land=inside?stage(edit,true):'<div class="land12 frame13 zone0">'+scenePet13(0)+(near?'':spots13(0))+'</div>';
 const n=phaseIndex13(),a=tasksOn(day).filter(t=>!t.group14);
 const message=edit?'拖动家具，点选后可旋转或收纳。':near?'试试摸头、挠耳朵，或碰一碰我的蹄子。':a.length&&a.every(t=>complete(t,day))?'都做好啦，来歇歇吧。':hello14();
 const head='<div class="campTalk">'+B('letters13',E(S.pet),'campName','','title="'+E(S.pet)+' · 陪伴信箱 · '+phase13[n]+'"')+
 '<span class="speech" aria-live="polite">'+E(message)+'</span></div>';
 const controls=edit?
 (editPlace?'<div class="campControls">'+B('rotate','旋转','outline')+B('resize','大小','outline')+B('pack','收纳','outline')+'</div>':'')+
 '<div class="campControls">'+B('campShelf','挑家具','soft','0')+B('away12',away12?'请羊回来':'挪一挪','outline')+B('campArrange','完成布置','primary')+'</div>':
 near?'<div class="campControls">'+B('trick12',glyph(17,22)+'喂苹果','soft',3)+B('trick12','碰蹄','soft',1)+B('campShelf','换装','soft',1)+B('play12','更多','outline')+'</div>':
 inside?'<div class="campControls">'+campAction('campArrange','布置','Armchair')+campAction('campShelf','换装','Shirt',1)+campAction('chooseHome','换房间','House')+'</div>':'';
 return '<section class="world13 campScene '+(inside?'inCabin ':'')+(near?'near ':'')+(away12?'away12':'')+'"><div class="campPicture">'+land+
 (!edit?switcher+toggle+(near?'':badge12()):'')+'</div>'+head+controls+'</section>';
}
actions.campView=()=>{
 inCabin=!inCabin;editPlace='';arranging=away12=false;
 try{localStorage.setItem(key+(demo?'.demoScene':'.scene'),inCabin?'home':'field')}catch{}
 render();
};
actions.campZoom=()=>{closeup=!closeup;render()};
actions.campArrange=()=>{
 if(!inCabin||past14())return;
 arranging=!arranging;closeup=away12=false;editPlace='';
 if(arranging)render();else actions.saveRoom();
};
actions.campShelf=v=>{
 const furnitureMode=v==='0';
 const all=furnitureMode?collections.flat():[...outfits,...pinIDs];
 const items=all.filter(id=>S.owned.includes(id));
 pop(furnitureMode?'布置小屋':'小羊衣柜','<div class="goods campGoods">'+items.map(id=>{
  const on=furnitureMode?!!S.place[id]:worn(S.wear)===id||S.wear.pin===id;
  return B('item',artPiece(id)+'<b>'+E(ROOM_ITEMS[id].name)+'</b><small>'+(furnitureMode?(on?'选中家具':'摆进小屋'):on?'已穿 · 取下':'穿上')+'</small>',on?'on':'',id);
 }).join('')+'</div>'+(!items.length?'<p>还没有装扮，去小家看看吧。</p>':'')+B('goShelf','到小家看全部 ›','outline wide',v));
};
actions.goShelf=v=>{roomTab=+v;arranging=closeup=false;go(4)};
