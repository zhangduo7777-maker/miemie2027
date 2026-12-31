// Keep a stable stage id when the text or row order changes.
const routes = {
  拿驾照:['了解本地报考条件和费用','选好驾校并报名','完成理论考试','完成场地考试','完成道路和安全考试','领到驾照'],
  开一家小店:['确定第一件商品','算好成本和定价','准备商品图和介绍','正式开门营业'],
  看一场喜欢的演出:['选场次','买好票','去现场听一次'],
  升职加薪:['梳理岗位要求','整理成果','沟通晋升计划','确认新岗位或薪资'],
  考公考编:['选岗报名','复习与模拟','参加笔试','完成面试','收到录取通知'],
  去旅行:['选好目的地和日期','存够预算','订好交通住宿','出发，记下一处风景'],
  和伴侣去旅行:['一起挑目的地','商量预算和行程','订好车票和住处','一起出发'],
  谈一场恋爱:['写下我在关系里的期待','参加一次喜欢的活动','和想了解的人聊聊','彼此确认心意'],
  开始副业:['列出擅长的事','问问潜在买家','做出第一个产品','发布并收集反馈'],
  换份工作:['更新简历','投递喜欢的岗位','参加面试','接受合适的机会'],
  完成毕业论文:['敲定选题','完成开题','写完初稿','修改并提交','完成答辩'],
  布置新家:['量好尺寸','确定预算','挑选家具','整理入住'],
  考取证书:['确认报名条件','完成报名','参加考试','拿到证书']
};
const isJourney = g => g?.type==='route';
const kindOf = g => g?.type || (g?.unit==='天'?'days':'amount');
const stagesFor = name => (routes[name]||[]).map(s=>({s,id:uid(),done:false}));
const stageTasks = (g,z) => S.tasks.filter(t=>!t.group14 && t.role14!=="prep" && (t.required14!==false||t.manual) && t.g===g.id && t.stageId===z.id && (!t.stopped || complete(t,t.from)));
function stageDone(g,z){
  let a=stageTasks(g,z);
  if(z.review||z.at>today())return false;
  if(z.mode14==="manual")return !!z.confirmed&&countsOn(g,z.confirmed);
  const all=a.length;a=a.filter(t=>countsOn(g,t.from));if(all&&!a.length)return false;
  return a.length ? a.every(t=>complete(t,t.from)&&done(t,t.from)>=t.n) : !!z.done;
}
const nextStage = g => g?.stages.find(z=>!stageDone(g,z));
const goalStage = t => goal(t.g)?.stages.find(z=>z.id===t.stageId);
const stageDate = (g,z) => z.mode14==='manual'?z.confirmed:[...stageTasks(g,z).filter(t=>countsOn(g,t.from)).map(t=>t.from),z.at].filter(Boolean).sort().at(-1);
function stageRow(z={}){
  return `<div class="row zrow" data-id="${z.id||uid()}"><span></span>${input('z',z.s,'写下这一步要完成的事','maxlength="100" aria-label="阶段名称"')}${icon('dropStage','X','删除这一步','','plain')}</div>`;
}
actions.dropStage=(_,b)=>{
  let row=b.closest('.zrow');
  if (S.tasks.some(t=>t.stageId===row.dataset.id && !t.stopped)) return toast('这一步已有安排，请先解除关联或取消安排');
  row.remove();
};
actions.moreStage=()=>{
  $('#zlist').insertAdjacentHTML('beforeend',stageRow());
  $('#zlist').lastElementChild.querySelector('input').focus();
};
function goalForm(g,preset=false){
  let kind=g?kindOf(g):'route', locked=g && (g.start || linked(g).some(r=>r.value>0) || (isJourney(g)&&g.stages.some(z=>stageDone(g,z))));
  pop(g&&!preset?'修改目标':'新增年度目标',
    (!g?B('guide14','不会拆？从完成条件开始 ›','soft wide'):'')+field('今年我想',input('name',g?.name,'例如，去一次海边','required maxlength="50"'))+
    field('怎样算进展',select('kind',[['amount','累计数量 · 次数、书本、存款'],['days','习惯 · 每天计一次'],['care','状态改善 · 尝试与复盘'],['route','分阶段完成 · 旅行、毕业、换工作']],kind))+
    '<small id="kindNote"></small>'+
    `<div class="two" id="qty">${field('目标量',numberInput('target',g?.target||12))}${field('单位',input('unit',g?.unit||'次','次、本、元','maxlength="6" required'))}</div>
     <div class="two">${field('成长方向',dimSelect(g?.dim||0))}${field('截至日期',dateField('end',g?.end||maxDate))}</div>
     <details id="zbox"><summary>拆成几步</summary><div id="zlist">${(g?.stages||[]).map(stageRow).join('')}</div>${B('moreStage','＋ 再加一步','plain wide')}</details>`+
    (locked?'<small>已记录过进度，保留原计量方式和单位。</small>':'')+
    submit(preset?'确定目标，安排第一步':'保存')+(g&&!preset?B('removeGoal','移除目标','danger plain wide',g.id):''),
    f=>{
      let name=f.name.trim(),k=el.kind.value,unit=['days','care'].includes(k)?'天':k==='route'?'步':el.unit.value.trim();
      if (!name||!unit) return toast('请填好目标和单位');
      if(k==='amount'&&unit==='天')return toast('按天记录请选择「坚持天数」');
      let rows=$$('#zlist .zrow').map(row=>{
        let id=row.dataset.id,old=g?.stages.find(z=>z.id===id);
        return {...old,id,s:row.querySelector('input').value.trim()};
      }).filter(z=>z.s);
      if (g?.stages.some(z=>(stageDone(g,z)||stageTasks(g,z).length)&&!rows.some(x=>x.id===z.id)))return toast('请保留已完成或已关联任务的阶段');
      if(k==='route'&&!rows.length)return toast('至少写下一步');
      let o=g||makeGoal(name,+f.dim),unitChanged=o.unit!==unit;
      if(g && g.name!==name)o.hint='';
      if(g&&percent(g)===100&&(k==='route'?rows.length!==g.stages.length:+el.target.value!==g.target))return toast('已达成的目标保留原进度，可以另开一个目标');
      if(unitChanged||k==='route')delete o.weekly12;Object.assign(o,{name,type:k,unit,dim:+f.dim,custom:true,target:k==='route'?rows.length:+el.target.value,end:f.end,stages:rows});
      if(!g&&k==='route'){o.first13=guideDefaults14(name)[0];o.tiny14=o.first13}
      if(!g||preset){if(S.step===6)o.rank14=mains14().length<3?mains14().length+1:0;o.since=day>o.end?o.end:day;S.goals.push(o)}else if(o.since>o.end)o.since=o.end;
      for(let t of S.tasks.filter(t=>t.g===o.id)){
        if (!rows.some(z=>z.id===t.stageId)) delete t.stageId;
        if(!t.result&&(!manualUnits(o)||unitChanged))t.value=autoValue(o);
      }
      commit();if((!g||preset)&&S.step===6)actions.goal(o.id);
    });
  let el=$('#sheet form').elements;
  function refreshKind(){
    const k=el.kind.value,route=k==='route';
    $('#qty').hidden=el.target.disabled=route;
    el.unit.disabled=!!locked||k!=='amount';if(!locked&&k==='care'&&+el.target.value===1)el.target.value=14;
    el.kind.disabled=!!locked;
    el.unit.value=['days','care'].includes(k)?'天':k==='amount'&&['步','天'].includes(el.unit.value)?'次':el.unit.value;
    $('#kindNote').textContent=route?'每步等分进度。按必要条件或本人验收完成。':k==='care'?'记录一次真实尝试就算一天。每周回顾哪些做法有帮助。':k==='days'?'累计完成天数，中间休息也保留进度。':'单位填「次」会自动累计。其他单位在有成果时记入实际数量。';
    $('#zbox summary').textContent=route?'阶段计划':'拆成几步（选填，不影响总量）';
    $('#zbox').open=route||!!$('#zlist').children.length;
    if(route&&!$('#zlist').children.length){
      let templates=stagesFor(el.namedItem('name').value.trim());
      $('#zlist').innerHTML=(templates.length?templates:[{},{}]).map(stageRow).join('');
    }
  }
  let picked=!!g;
  el.dim.onchange=()=>picked=true;
  el.namedItem('name').oninput=e=>{
    if(!picked)el.dim.value=detectDim(e.target.value);
    if(!g&&el.kind.value==='route'&&!$('#zlist').dataset.user){
      let a=guideDefaults14(e.target.value);$('#zlist').innerHTML=a.slice(1).map(s=>stageRow({s})).join('');
    }
  };
  $('#zlist').oninput=()=>$('#zlist').dataset.user='1';
  el.kind.onchange=refreshKind;
  refreshKind();
}
function stageSection(g){
  let next=nextStage(g);
  return block(title('Flag','阶段计划',B('editGoal','编辑','plain',g.id))+
    g.stages.map((z,i)=>{
      let a=S.tasks.filter(t=>t.stageId===z.id&&!t.stopped&&countsOn(g,t.from)),ok=stageDone(g,z),n=a.filter(t=>complete(t,t.from)).length;
      return `<div class="routeRow ${ok?'passed':z===next?'current':''}"><div class="row">
      ${B('stage',ok?I('Check',15):i+1,'tick',i,'aria-label="查看或切换阶段"')}<div class="grow"><b>${E(z.s)}</b><small>${ok?'验收完成':z.mode14==='manual'||!stageTasks(g,z).length?'点左侧本人确认':'必要条件达成后点亮'} ${z.until14||''}</small></div>
      ${!ok?B('forStage','＋ 安排','soft',g.id+'|'+z.id):''}</div>
      ${B('stageRule14','条件与期限','plain',g.id+'|'+i)}${a.map(t=>B('choose',I(complete(t,t.from)?'CircleCheck':'CalendarDays',14)+' '+E(t.name)+' · '+md(t.from)+' ›','plain full',t.from)).join('')}</div>`;
    }).join('')+(g.stages.length?'':B('editGoal','＋ 写下第一步','dashed wide',g.id)));
}
function stagePicker(g,t,requested){
  if(!g?.stages.length)return '';
  const choices=g.stages.filter(z=>!stageDone(g,z)||z.id===t.stageId);
  const val=requested||t.stageId||(isJourney(g)?choices[0]?.id:'');
  return field('对应哪一步',select('stageId',[[ '', '只关联目标，不推进阶段'],...choices.map(z=>[z.id,z.s])],val))+
    '<small id="stageHelp">只有必要条件会推进阶段。</small>';
}
function autoValue(g){return g&&!isJourney(g)&&['次','天'].includes(g.unit)?1:0}
actions.forStage=v=>{
  let [id,z]=v.split('|');
  taskForm(null,id,day,false,false,z);
};
function todayGoals(){
  let a=tasksOn(day), related=g=>a.some(t=>t.g===g.id);
  let goals=activeGoals().sort((x,y)=>Number(related(y))-Number(related(x))||Number(percent(x)===100)-Number(percent(y)===100));
  if(!goals.length)return B('custom',I('Flag',16)+' 给 2027 定一个小目标　＋','outline wide');
  return `<section class="yearStrip">${gap(B('showGrowth',I('Flag',16)+' 我的 2027','plain'),B('showGrowth','全部 '+goals.length+' ›','plain'))}<div class="tracks">${goals.slice(0,3).map(g=>B('goal',`<span>${E(g.name)}</span><b>${goalLabel(g)}</b>`+meter(percent(g)),'track',g.id,`style="--t:${colors[g.dim]}" title="${E(g.name)} · ${progress(g)}/${g.target} ${E(g.unit)}"`)).join('')}</div></section>`;
}
function quickLinks(){
  return activeGoals().length?`<div class="quickLink" ${drafts[day]?'':'hidden'}>${select('quickGoal',[['','普通日常 · 可关联年度目标'],...activeGoals().map(g=>[g.id,g.name])],'')}<div id="quickStage"></div></div>`:'';
}
document.addEventListener('input',e=>{
  if(e.target.matches('#quick [name=name]')&&$('.quickLink')){
    $('.quickLink').hidden=!e.target.value.trim();
    let sel=$('[name=quickGoal]'),id=suggestGoal(e.target.value)?.id||'';
    if(!sel.dataset.picked&&sel.value!==id){sel.value=id;sel.dispatchEvent(new Event('change',{bubbles:true}))}
    const q=$('#quick [name=quickValue]');
    if(q&&!q.dataset.manual)q.value=quickCredit(e.target.value,goal($('#quick [name=quickGoal]').value));
  }
  if(e.target.name==='quickValue')e.target.dataset.manual=1;
});
document.addEventListener('change',e=>{
  if(e.target.name==='quickGoal'){if(e.isTrusted)e.target.dataset.picked='1';$('#quickStage').innerHTML=stagePicker(goal(e.target.value),{})+creditField(goal(e.target.value),$('#quick [name=name]').value,null,'quickValue');}
});
actions.quickStart=()=>{
  S.base=Array(8).fill(0);
  S.pendingBase=true;
  S.name=S.name||'我';starterHome13();
  step(6);
};
actions.resumeBase=()=>{
  closePop();
  qPage=0;
  S.returnGrowth=true;
  step(1);
};
actions.resumeLater=()=>{
  delete S.returnGrowth;
  step(6);
  growTab=2;go(1);
};
