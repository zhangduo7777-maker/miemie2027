function welcomeGift(){
  pop(E(S.pet)+' 搬进来啦','<div class="moveIn">'+stage()+'</div>'+gap(pic(collections[activeRoom()][0],'wishIcon'),'<b class="grow">做完第一件小事，收到'+collectionTitles[activeRoom()][0]+'</b>')+
    '<p>想让第一件事是什么？选一件加入今天，也可以稍后再写。</p><div class="choices">'+
    ['喝一杯水','读两页书','给朋友发个消息','出门走五分钟'].map((n,i)=>B('firstTask',n,'',i)).join('')+'</div>'+B('close','先选年度目标 ›','plain wide'));
}
actions.firstTask=i=>{
  if(!S.tasks.some(t=>t.welcome)){
    let t=newTask(['喝一杯水','读两页书','给朋友发个消息','出门走五分钟'][i],today());t.dim=[0,6,5,0][i];t.welcome=true;S.tasks.push(t);
  }
  commit('已放进今天，接下来选想实现的事');
};
function goalGallery(){
  pop('今年，我想…',choices.map((ls,i)=>'<h4>'+dimTag(i)+'</h4><div class="choices">'+ls.map((l,j)=>B('oneGoal',l,'',i+'|'+j)).join('')+'</div>').join('')+B('writeGoal','＋ 自己写一个','dashed wide'));
}
actions.writeGoal=()=>goalForm();
actions.oneGoal=v=>{
  let [i,j]=v.split('|'),name=choices[i][j],existing=S.goals.find(g=>g.name===name);
  if(existing)return actions.goal(existing.id);
  goalForm(makeGoal(name,+i),true);
};
function familiarLine(){
  if(day!==today())return '';
  const a=earnHistory().days,last=a.at(-1)?.d;
  if(!last)return '';
  if(last!==day&&daysBetween(last,day)>=4)return '上回是 '+md(last)+'。你回来啦，要不要先挑件小事？';
  if([7,30,60,100,200,300,365].includes(a.length)&&last===day)return '一起行动了 '+a.length+' 天！抱抱你。';
  return '';
}
function rememberGift(){
  let a=keepsakeList().filter(o=>S.place[o.id]);
  if(!a.length)return '';
  let o=a[(+today().slice(-2))%a.length];
  return md(o.d)+' 带回来的'+ROOM_ITEMS[o.id].name+'，我还记得。';
}
function sceneTone(){
  let h=new Date().getHours();
  return (S.lit||S.timer)?'glow':h<6||h>=19?'evening':'sunny';
}
function furnitureAction(id){
  let pair={
    lamp:['light',S.lit?'熄掉小灯':'点亮小灯'],desk:['timer','坐下来，专注一会儿'],clock:['timer','开始计时'],
    books:['reading','翻翻我的阅读记录'],shelf:['reading','翻翻学习记录'],picture:['share','保存小屋合照','room'],
    bed:['journal','写下今天的手账',today()],cat:['cuddle','摸摸小伙伴'],sofa:['cuddle','一起歇一会儿']
  }[rootID(id)];
  return pair?B(pair[0],pair[1],'primary wide',pair[2]||''):'';
}
actions.light=()=>{S.lit=!S.lit;commit(S.lit?'小灯亮起来了':'关灯啦');react('hug',S.lit?'给你留一盏灯。':'我们小声一点。')};
actions.cuddle=()=>{closePop();react('kitty','让我也来蹭一蹭。')};
actions.reading=()=>pop('翻过的书和学过的事',recordList(earnHistory().rs.filter(r=>r.dim===6)));
let highlight;
function celebrateCard(){
  if(!storageOK)return;
  const {g,title,item,stageHit}=highlight;
  notice.classList.add('cheer');
  notice.innerHTML=pic(g?'cake':stageHit?'wave':'happy','wishIcon')+'<div><small>'+(g?'年度目标实现了':item?'小屋收到一份礼物':'完成了一个阶段')+'</small><b>'+E(title)+'</b></div>'+
    B(g?'goal':item?'openBox13':'journal',g?'纪念卡 ›':item?'去小家 ›':'回顾 ›','',g||(!item?highlight.d:highlight.giftID))+(undoAction?B('undo','撤销'):'');
  clearTimeout(toastId);toastId=setTimeout(()=>{notice.className='';undoAction=null},6000);
}