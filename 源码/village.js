// One date and one action ledger across the five scenes.
let growTab=0,exploreTab=0,period12=0,gardenRange=0;
const places12=['今日营地','成长花园','探索小镇','湖畔手账','小羊之家'];
function glyph(i,size=36){
 const grid=[[145,150,252],[388,157,228],[628,152,249],[861,161,246],[1116,161,252],[140,424,225],[371,416,244],[627,420,249],[876,414,238],[1118,430,253],[134,666,236],[384,663,245],[628,659,246],[879,658,246],[1120,659,251],[132,910,219],[378,894,234],[627,890,243],[875,894,245],[1117,906,241],[145,1128,236],[372,1137,244],[625,1136,246],[876,1136,224],[1112,1131,265]];
 let [x,y,d]=grid[i],f=1254/d;
 return '<i class="sketch" aria-hidden="true" style="width:'+size+'px;height:'+size+'px;background-size:'+100*f+'%;background-position:'+(x-d/2)/(1254-d)*100+'% '+(y-d/2)/(1254-d)*100+'%"></i>';
}
function sceneTalk(){
 const lines=[
 ['点「陪我开始」，一起挑一件吧。','先做两分钟，我来陪你。','做完就回来碰个蹄！'],
 ['花房里的花，记得你来过的每一天。','有些日子，长的是根。','给你一朵刚开的花。'],
 ['我把地图摊开啦。','走累了，就把下一步拆小点。','我们绕到风车那边去吧！'],
 ['这个颜色，好像草莓牛奶。','今天看见什么好看的东西了吗？','拍下来，夹在这页里吧。']
 ][page]||[];
 return lines.map((s,i)=>[['wave','tilt','hug'][i],s]);
}
function sheepLine(){
 let a=tasksOn(day),left=a.filter(t=>!complete(t,day)),t=firstTodo13(),o=dayData(day);
 if(page===3)return day>today()?'给那天留个小计划吧。':o.note?'这页写过的事，我替你收好啦。':finished(day).length?'今天做过的事，已经夹在这页啦。':'今天有哪一刻，想要记得久一点？';
 if(page===2)return focusGoal?'还觉得难？我们再拆小一点。':exploreTab===3?'每走一步，离纪念章都更近了。':exploreTab===1?'捡一件好玩的小事，带回营地吧。':'挑一个心愿，我陪你走第一步。';
 if(page===1){let n=earnHistory().days.length;return n?'一起行动了 '+n+' 天。去庄园看看最近的变化吧。':'每个方向每天都能长出一片叶。'}
 if(day>today())return '先安排好，到那天我再陪你。';
 if(S.timer)return '嘘，我在这里陪你专心。';
 if(['mad','sad','tilt'].includes(o.mood))return '今天累了就少做一点，抱抱你。';
 if(!t&&a.length)return '都做好啦！一起把今天夹进手账吧。';
 if(t)return '先试试「'+t.name.slice(0,14)+(t.name.length>14?'…':'')+'」吧。';
 return familiarLine()||'试试「'+idea12().name.slice(0,16)+'」怎么样？';
}
function landscape(i,hello=false){
 let rows=tasksOn(day),rest=rows.some(t=>!complete(t,day));
 let cta=hello?'':i===0?(rows.length&&!rest?B('journal','去写手账 ›','go12',day):B(rest?'pick12':'accept12',rest?'陪我开始 ›':'就做这件 ›','go12')):i===2?(focusGoal?B('smaller','拆成小事 ›','go12',focusGoal):B('custom','＋ 新心愿','go12')):i===1?B('album','我的成就 ›','go12'):B('memories12','翻翻收藏 ›','go12');
 return scene13(i,hello,cta);
}
function villageRender(){
 let nav=[0,2,1,3,4].map((k,i)=>B('nav','<span>'+glyph(i,34)+'</span>'+['营地','探索','养成','手账','小家'][i],page===k?'active':'',k,page===k?'aria-current="page"':'')).join('');
 let head=page===0?B('pickDay',md(day)+'<span class="campWeek">周'+wd[wk(day)]+'</span>'+I('CalendarDays',15),'date12'):B('changeDate12',md(day),'plain');
 let shareKind=['company',growTab===2?'radar':'week','plan',['year','month','week','journal'][mode],'room'][page];
 let view=[camp12,garden12,blueprint,book,home][page]();
 app.innerHTML='<nav><div class="brand">'+glyph(23,38)+'<b>小羊手账<small>2027 · 羊年</small></b></div>'+nav+'<div class="sideFoot">'+B('settings',I('Settings')+' 设置','plain')+'</div></nav><main class="p'+page+'">'+(demo?B('exit','示例手账 · 退出示例　×','demo wide'):'')+(S.timer?B('timer','专注计时','floating','','id="running"'):'')+
 '<header class="row"><h1>'+(!page&&day!==today()?(day>today()?'计划营地':'补记营地'):places12[page])+'</h1>'+head+B('openTreats',glyph(15,23)+money(),'balance12')+icon('share','Image','保存分享图',shareKind)+icon('settings','Settings','设置与备份')+'</header>'+(day!==today()?B('backToday12',(day>today()?'仅排期 ':'补记 ')+day+' · 回到今天','soft wide'):'')+(page===4?B('chooseHome','换房间','soft'):page===0?'':landscape(page))+view+'</main>';
}
const habits12=[['喝水',8,'杯',5],['拉伸',5,'分钟',6],['早睡',1,'次',8],['阅读',10,'页',7],['散步',15,'分钟',6],['记账',1,'次',9],['写作',15,'分钟',11],['整理房间',1,'次',4],['联系家人',1,'次',12],['学单词',10,'个',16]];
function habitIcon(t){return habits12.find(x=>t.name.includes(x[0]))?.[3]??[6,12,16,9,12,12,7,23][t.dim]??23}
const repeat12=t=>t.repeat!=='once'||!!t.spareOf;
function habitStrip(a){
 return '<div class="seeds">'+a.slice(0,5).map(t=>{
  let n=done(t,day),ok=complete(t,day),action=day>today()?'options':ok||t.n>1&&t.unit!=='杯'?'habitDetail':'tick';
  return B(action,'<span class="jar" style="--fill:'+Math.min(100,n*100/t.n)+'%">'+glyph(habitIcon(t),33)+'<b>'+ (t.n===1?(ok?'完成':'打卡'):n+'/'+t.n)+'</b><em>'+(ok?'✓':day>today()?'›':t.n>1&&t.unit!=='杯'?'✎':'+')+'</em></span><small>'+E(t.name.replace(/\s*\d+\s*分钟$/,''))+'</small>','seed '+(ok?'watered':''),t.id);
 }).join('')+(a.length<5?B('batch',I('Plus',22)+'<small>加习惯</small>','seed addSeed'):'')+'</div>';
}
actions.habitDetail=id=>{
 let t=task(id); if(!complete(t,day)&&t.n>1)return actions.quantity(id);
 pop(E(t.name),'<p>已完成 '+done(t,day)+' '+E(t.unit||'次')+' · '+md(day)+'</p>'+compactEarn(t)+(t.n>1?B('quantity','修改数量','soft wide',id):'')+B('tick','撤销这次打卡','plain wide',id)+B('options','管理习惯','plain wide',id));
};
function batchForm(){
 let ongoing=S.tasks.filter(t=>!t.stopped&&t.repeat!=='once'&&t.until>=day);
 pop('一起养几个习惯','<p>可以多选，从 '+md(day)+' 开始每天出现。点数字能改目标量。</p><div class="habitChoices">'+habits12.map(([n,q,u,i],j)=>{
  const t=ongoing.find(t=>normName(t.name)===n||j===0&&isWater13(t)||kind13(n)&&kind13(t.name)===kind13(n)),g=suggestGoal(n);
  const cup=!t&&j===0&&water13(day);
  let keep=cup&&cup.unit==='杯'&&done(cup,day)>0;
  return '<div class="row"><label class="row grow"><input type="checkbox" name="items" value="'+j+'" '+(t?'disabled checked':'')+'>'+glyph(i,32)+'<span>'+n+(g&&!t?'<small>关联 '+E(g.name)+'</small>':'')+'</span></label>'+(t?B('options',t.paused?'已暂停 ›':'已添加 ›','plain',t.id):keep?'<small>沿用 '+cup.n+' 杯</small><input type="hidden" name="q0" value="'+cup.n+'">':q===1?'<small>每天一次</small>':numberInput('q'+j,q,1,9999)+' '+u)+'</div>';
 }).join('')+'</div>'+submit('添加选中的习惯')+B('habit','＋ 自定义习惯或每周频率','plain wide'),(f,fd)=>{
  let chosen=fd.getAll('items');if(!chosen.length)return toast('先勾选想添加的习惯');
  if(chosen.some(j=>!f['q'+j]&&habits12[j][1]!==1))return toast('请为选中的习惯填写目标量');
  for(let j of chosen){
   let [name,q,unit]=habits12[j],g=suggestGoal(name);
   let prev=tasksOn(day).find(t=>(t.name===name||name==='喝水'&&isWater13(t)||kind13(name)&&kind13(t.name)===kind13(name))&&!t.stageId&&(!t.g||t.g===g?.id)&&!t.manual&&!t.result&&!t.spareOf&&!t.stopped&&t.repeat==='once'&&(!done(t,day)||name==='喝水'&&t.unit==='杯'||!!kind13(name)));
   if(prev?.unit==='杯'&&done(prev,day)){q=prev.n;f['q'+j]=q}
   let t=prev||newTask(name,day,g);if(!prev)S.tasks.push(t);
   Object.assign(t,{repeat:'daily',n:+f['q'+j]||q,unit,g:g?.id||'',value:autoValue(g),until:g&&g.end>=day?g.end:maxDate});define14(standard13(t,g));
  }
  commit('已添加 '+chosen.length+' 个习惯');react('wave','每天都会在这里等你。');
 });
}
actions.batch=batchForm;
function tile12(action,name,hint,i,v=''){return B(action,'<span><b>'+E(name)+'</b><small>'+E(hint)+'</small></span>'+glyph(i,48),'tile12',v)}
Object.assign(actions,{
 selectSeed(j){batchForm();let el=$('#sheet [name=items][value="'+j+'"]');if(!el.disabled)el.checked=true},
 tasksJump(){document.querySelector('.schedule')?.scrollIntoView({block:'start'})},
 habitsJump(){growTab=1;go(1)},growth12(){growTab=2;go(1)},calendar12(){mode=1;go(3)}
});

let away12=false;
actions.away12=()=>{away12=!away12;render();react('wave',away12?'我在角落看你布置。':'回来啦，抱一个！')};
actions.play12=()=>{
 pop('和'+E(S.pet)+'玩一会儿','<div class="row friend12">'+sprite('neutral',S.wear)+'<div><b>Lv.'+level()+' · 一起行动 '+earnHistory().days.length+' 天</b><p>摸摸头，点耳朵，碰前蹄。点脸听我说话，也可以左右轻抚额头。</p></div></div>'+
 '<div class="tiles12">'+[['摸摸头','蹭一蹭',12],['碰个蹄','给你打气',13],['一起休息','打个小盹',8],['喂颗苹果','咔嚓一口',17]].map(([n,l,i],j)=>tile12('trick12',n,l,i,j)).join('')+'</div>'+B('dress12','给小羊换装 ›','soft wide'));
};
actions.dress12=()=>{roomTab=1;go(4);document.querySelector('.homelayout .tabs')?.scrollIntoView({block:'center'})};
actions.trick12=v=>{
 closePop();
 const phrases=[['stroke','你的手暖呼呼的。'],['wave','碰！今天也一起加油。'],['tired','闭上眼，陪你安静一小会儿。'],['sip','咔嚓，好甜！另一半留给你。']];
 const el=$('.pet');
 if(el.getBoundingClientRect().top<0)el.scrollIntoView({block:'center'});
 react(...phrases[+v]);
 if(v==='3'&&!S.still&&!petMotion.matches){
 const item=document.createElement('span');item.className='apple12';item.innerHTML=glyph(17,41);el.append(item);setTimeout(()=>item.remove(),1400);
 }
};
function petReward12(t,d){
 if(!storageOK||!notice.classList.contains('show'))return;
 let unlocked=outings.findIndex((o,i)=>{if(!o[5].test(t.name))return false;let {n,a}=outdoor(i);return n===o[4]&&a.filter(x=>x.d===d).length===1});
 if(unlocked>=0){
  notice.innerHTML=glyph(outings[unlocked][3],37)+B('trail12',outings[unlocked][2]+'章解锁 · 佩戴 ›','',unlocked)+(undoAction?B('undo','撤销'):'');
  return;
 }
 if(notice.classList.contains('cheer'))return;
 const face=document.createElement('span');face.className='praise12';face.innerHTML=sprite('neutral',S.wear);notice.prepend(face);
}

