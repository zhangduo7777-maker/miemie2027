// Each row unlocks matching furniture in all three rooms. Active-day alternatives
// keep a collection reachable even if the user never pursues a particular topic.
const paths=[
  [1],[4,6,2],[7,0,4],[14,1,5],[21,0,10],[30,2,7],[45,6,14],[60,5,10],
  [75,4,12],[90,3,14],[120,'goal',1],[150,2,35],[180,5,30],[210,1,60],[240,7,45],[300]
];
function earnHistory(){
  let rs=records().filter(r=>r.amount>=r.t.n).sort((a,b)=>a.d.localeCompare(b.d)||((a.at||0)-(b.at||0)));
  let days=[],byDim=dims.map(()=>[]),wins=[];
  for(let r of rs){
    if(days.at(-1)?.d!==r.d)days.push(r);
    if(byDim[r.dim]&&byDim[r.dim].at(-1)?.d!==r.d)byDim[r.dim].push(r);
  }
  wins=Object.entries(S.prizes).map(([gid,w])=>({...w,gid})).filter(w=>goal(w.gid));
  wins.sort((a,b)=>a.d.localeCompare(b.d));
  return {rs,days,byDim,wins};
}
function prize(i,h,context){
  let [base,dim,count]=paths[i],remaining=daysBetween(S.joined,maxDate),
      limit=remaining>=300?base:Math.max(1,Math.ceil(base*Math.max(16,remaining)/300),i+1),a=dim==='goal'?h.wins:h.byDim[dim]||[],
      label=dim==='goal'?'实现一个年度目标':count?dims[dim]+'行动 '+count+' 天':'',
      fallback='累计行动 '+limit+' 天',
      alt=a[count-1],plain=h.days[limit-1],
      useAlt=alt&&(!plain||alt.d<=plain.d),hit=useAlt?alt:plain;
  const left=limit-h.days.length,need=count-a.length;
  let hint=(context===undefined||context===dim)&&need>0&&need<left&&dim!=='goal'?dims[dim]+'还差 '+need+' 天':'还差 '+Math.max(0,left)+' 天';
  return {hint,left:Math.min(left,(context===undefined||context===dim)&&count&&dim!=='goal'?need:Infinity),rule:[label,fallback].filter(Boolean).join('，或'),
    origin:hit?{d:hit.d,title:hit.title,reason:useAlt?label:fallback,ref:hit.gid||hit.t.id}:null};
}
function unlock(){
  let h=earnHistory(),gifts=[];
  S.origins??={};
  for(let i=0;i<paths.length;i++){
    let id=furniture[i],ids=collections.map(a=>a[i]),old=S.origins[id];
    if(old?.legacy||old?.saved)continue;
    let {origin}=prize(i,h);
    if(origin){
      let keep=old&&(h.rs.some(r=>r.t.id===old.ref&&r.d===old.d)||h.wins.some(w=>w.gid===old.ref&&w.d===old.d));
      if(!keep)S.origins[id]={...origin,variant:ids[activeRoom()]};
      if(!old){
        let item=ids[activeRoom()];
        gifts.push(ROOM_ITEMS[item].name);
        if(i===0&&!S.place[item])S.place[item]=[22,74,0,1];
      }
      for(let k of ids)if(!S.owned.includes(k))S.owned.push(k);
    }else if(old){
      delete S.origins[id];
      S.owned=S.owned.filter(k=>!ids.includes(k));
      for(let k of ids){
        delete S.place[k];
        for(let layout of Object.values(S.layouts||{}))delete layout[k];
      }
    }
  }
  return gifts;
}
function gift(){
  let h=earnHistory(),ctx=events(day).filter(r=>r.amount>=r.t.n).sort((a,b)=>b.at-a.at)[0]?.dim??-1,i=paths.map((_,i)=>i).filter(i=>!S.owned.includes(furniture[i])).sort((i,j)=>prize(i,h,ctx).left-prize(j,h,ctx).left)[0];
  if(i==null)return '家具收齐啦 · 看看一路的回忆';
  let name=collectionTitles[activeRoom()][i];
  return i===0?'完成第一件事，收到'+name:name+' · '+prize(i,h,ctx).hint;
}
function originLine(o){
  if(!o||o.legacy)return '<small>旧版收藏 · 保留了你原来的布置</small>';
  return B('journal',`<small>${o.d}　${E(o.reason)}</small><b>${E(o.title)}　›</b>`,'originLine full',o.d);
}
actions.origin=id=>{
  let buy=S.buys.find(b=>b.id===id);
  pop(ROOM_ITEMS[id].name+' · 来历',`<div class="preview">${pic(id)}</div>`+
    (allFurniture.includes(id)?originLine(S.origins[rootID(id)]):buy?originLine({d:buy.d,reason:'用 '+buy.cost+' 枚绵绵币换到',title:buy.memory||'去看看那天的手账'}):'<p>这是以前就有的收藏。</p>')+
    furnitureAction(id)+B('album','查看全部纪念','soft wide'));
};
const stampIcons=['wool','hug','clip','paint','berry','sailor','drink','travel','read','pumpkin','sip','winter'];
function stampData(h,year){
  return Array.from({length:12},(_,i)=>{
    let key=year+'-'+pad(i+1),a=h.days.filter(r=>mon(r.d)===key);
    return {d:a[2]?.d,n:a.length,key};
  });
}
function keepsakeList(){
  let items=Object.entries(S.origins).filter(([k,o])=>!o.legacy).map(([k,o])=>({...o,id:allFurniture.includes(o.variant)?o.variant:collections[activeRoom()][furniture.indexOf(k)]}));
  for(let b of S.buys)if(b.d)items.push({d:b.d,id:b.id,reason:'换到新装扮',title:b.memory||'用 '+b.cost+' 枚绵绵币换到'});
  return items.sort((a,b)=>b.d.localeCompare(a.d));
}
function memoryRow(o){
  return B('journal',pic(o.id,'wishIcon')+`<div class="grow"><b>${ROOM_ITEMS[o.id].name}</b><small>${o.d} · ${E(o.reason)}<br>${E(o.title)}</small></div>›`,'line row full',o.d);
}
actions.album=(year)=>{
  if(!['2026','2027'].includes(year))year=day.slice(0,4);
  let h=earnHistory(),stamps=stampData(h,year),items=keepsakeList().filter(o=>o.d.startsWith(year));
  h.wins=h.wins.filter(w=>w.d.startsWith(year));
  pop('一起走过的日子',
    gap(tag(year+' 行动 '+h.days.filter(r=>r.d.startsWith(year)).length+' 天'),B('album','切换到 '+(year==='2027'?'2026':'2027')+' ›','plain',year==='2027'?'2026':'2027'))+
    `<h3>${year} · 月份印章　${stamps.filter(s=>s.d).length}/12</h3><p>每月任选 3 天完成计划，点亮当月小羊。点月份翻回手账。</p><div class="stampGrid">${stamps.map(({key,d,n},i)=>B('stampMonth',pic(stampIcons[i],'wishIcon')+`<b>${i+1}月</b><small>${d?'已点亮':n+'/3 天'}</small>`,d?'lit':'',key)).join('')}</div>`+
    seasonShelf(year,h)+B('yearPrint',I('Image',16)+' 保存 '+year+' 陪伴年卡','soft wide',year)+'<h3>实现的目标</h3>'+ (h.wins.map(w=>gap(B('goal',I('Star')+' '+E(w.title)+' · '+w.d+' ›','line',w.gid),wallChoice(w.gid,'挂上心愿卡'))).join('')||empty('目标实现时，会在这里留下一颗星。'))+
    '<h3>收到的礼物</h3>'+(items.map(memoryRow).join('')||empty('做完第一件小事，就有第一份纪念。'))+
    B('share','初次留影和现在 · 小屋对比','primary wide','before')+B('share','保存小屋合照','soft wide','room'));
};
actions.yearPrint=y=>share('year',y);
actions.stampMonth=k=>{day=k+'-01';mode=1;go(3)};
function journalGifts(){
  let h=earnHistory(),stamp=stampData(h,day.slice(0,4)).some(s=>s.d===day);
  let wins=h.wins.filter(w=>w.d===day),items=keepsakeList().filter(o=>o.d===day),
    a=S.redeemed.filter(r=>r.d===day);
  if(!stamp&&!items.length&&!a.length&&!wins.length)return '';
  return block(title('Gift','这一天的纪念',B('album','回忆 ›','plain'))+
    (stamp?B('album',I('Star')+' 点亮了 '+Number(day.slice(5,7))+' 月的小羊印章 ›','line full'):'')+
    wins.map(w=>B('goal',I('Star')+' 实现了「'+E(w.title)+'」','line full',w.gid)).join('')+
    items.map(o=>B('origin',pic(o.id,'wishIcon')+ROOM_ITEMS[o.id].name+' · '+E(o.reason),'row line full',o.id)).join('')+
    a.map(x=>B('wallet',I('Heart')+' 给自己 · '+E(x.name),'line full',x.id)).join(''));
}
function treatPanel(){
  return `<div class="myTreats">${gap('<h3>给自己的礼物</h3>',B('treatForm','＋ 写心愿','primary'))}<p>每完成一件事攒 2 枚币。和衣橱共用余额，兑换只记在手账里。</p>`+
    (S.treats.map(t=>{
      let left=t.cost-money(),g=goal(t.g),ready=!g||percent(g)===100;
      return block(gap(`<b>${E(t.name)}</b>`,B('treatForm','编辑','plain',t.id))+
        (g?B('goal',I('Flag',14)+' '+E(g.name)+' '+percent(g)+'% ›','plain full',g.id):'')+
        (!t.cost&&g?gap(tag(claimed(t)?'已领取':ready?'达成 · 免费一次':'达成后免费领一次'),B('redeem',claimed(t)?'已领取':'领取','soft',t.id,!ready||claimed(t)?'disabled':'')):
        meter(100*money()/t.cost)+gap(`<small>${t.cost} 枚 · ${!ready?'目标达成后可换':left>0?'再做 '+Math.ceil(left/2)+' 件':'可以兑换'}</small>`,B('redeem','兑换','soft',t.id,!ready||left>0?'disabled':''))),'treat');
    }).join('')||`<div class="empty">${pic('hug','wishIcon')}<h3>这次，想送自己什么？</h3>${['喝一杯热可可','去看一场电影','安排一次短途旅行'].map((l,i)=>B('treatIdea',l+'　＋','plain wide',i)).join('')}</div>`)+
    (S.redeemed.length?B('wallet','我的兑换记录 · '+S.redeemed.length+' ›','outline wide'):'')+'</div>';
}
function goalGifts(g){
  const a=S.treats.filter(t=>t.g===g.id), past=S.redeemed.filter(t=>t.g===g.id);
  return block(title('Gift','实现后，送给自己')+
    a.map(t=>B('openTreats',gap('<b>'+E(t.name)+'</b>',tag(!t.cost?(claimed(t)?'已领取':percent(g)<100?'达成后免费领一次':'去领取 ›'):percent(g)<100?'待达成 · '+t.cost+' 币':t.cost>money()?'还差 '+(t.cost-money())+' 币':'去兑换 ›')),'line full')).join('')+
    past.map(t=>B('journal',t.d+' · 已兑换 '+E(t.name)+' ›','plain full',t.d)).join('')+
    (!a.length?B('goalTreat','＋ 给这个目标留一份奖励','soft wide',g.id):''));
}
actions.goalTreat=id=>actions.treatForm('',null,{g:id,cost:20});
actions.treatIdea=i=>actions.treatForm('',null,{name:['喝一杯热可可','去看一场电影','安排一次短途旅行'][i],cost:[10,30,100][i]});
actions.treatForm=(id,b,idea)=>{
  let t=S.treats.find(x=>x.id===id),a=t||idea;
  pop(t?'修改心愿':'给自己写个心愿',field('想送自己',input('name',a?.name,'例如，给自己买一束花','required maxlength="42"'))+
    '<div id="treatCost">'+field('需要多少枚绵绵币',numberInput('price',a?.cost||10,1,999999))+'</div><small id="gateHelp"></small>'+ 
    (S.goals.length?field('什么时候可以兑换',select('gate',[['','攒够就可以'],...S.goals.map(g=>[g.id,'实现「'+g.name+'」后'])],a?.g)):'')+
    submit('放进心愿单')+(t?B('dropTreat','删除心愿','danger plain wide',id):''),f=>{
      if(!f.name.trim())return toast('请写下心愿');
      let next={id:t?.id||uid(),name:f.name.trim(),cost:f.gate?0:+f.price,g:f.gate||'',oldPrice:false};
      if(t&&claimed(t))return toast('已领取，请先在兑换记录中退回');
      if(next.g&&S.treats.some(x=>x.id!==id&&x.g===next.g&&!x.cost))return toast('这个目标已有专属奖励，请编辑原来的那份');
      if(t)Object.assign(t,next);else S.treats.push(next);
      commit();
    });
  const gate=$('#sheet [name=gate]');
  if(gate){
    gate.onchange=()=>{
      $('#treatCost').hidden=$('#treatCost input').disabled=!!gate.value;
      $('#gateHelp').textContent=gate.value?'目标实现后免费领一次，不扣绵绵币。':'攒够币就能换，可以重复兑换。';
    };gate.onchange();
  }
};
function claimed(t){return !t.cost&&S.redeemed.some(r=>r.source===t.id)}
actions.dropTreat=id=>ask('删除这份心愿？','已兑换的记录会保留。',()=>{S.treats=S.treats.filter(t=>t.id!==id);commit()});
actions.redeem=id=>{
  let t=S.treats.find(x=>x.id===id);
  if(!t)return;
  ask('给自己一份奖励',(t.cost?'用 '+t.cost+' 枚兑换':'免费领取')+'「'+t.name+'」，记在 '+today()+'。仅作记录，不会实际下单或付款。',()=>{
    if(claimed(t)||money()<t.cost||goal(t.g)&&percent(goal(t.g))<100)return toast('还没满足兑换条件');
    S.redeemed.unshift({...t,source:t.id,id:uid(),d:today()});
    commit('兑换成功 · 已记进当天手账');
    react('happy','今天的礼物，记得送给自己呀。');
  },t.cost?'确认兑换':'领取奖励');
};
actions.returnTreat=id=>ask('撤销这笔兑换？','扣过的币会退回，手账同步移除记录。',()=>{
  S.redeemed=S.redeemed.filter(t=>t.id!==id);
  commit('已撤销兑换');
});
actions.openTreats=()=>{roomTab=3;go(4);$('.myTreats')?.scrollIntoView({block:'nearest'})};
function yearHeader(){
  let h=earnHistory();
  return `<div class="yearHeader">${B('album',I('Footprints',15)+' 行动 '+h.days.length+' 天','daysMark')}${B('openTreats',I('Coins',15)+' '+money()+' 币','coinsMark')}</div>`;
}
