// Only capture the present room. Editing an older diary never rewrites that month's room.
function snapshotRoom(){
  if(S.step!==6)return;
  let d=today(),m=mon(d);
  const snap=structuredClone({d,room:S.room,place:S.place,wear:S.wear,lit:!!S.lit,mark:wallIcon()});
  S.rooms.first??=snap;
  S.rooms[m]=snap;
}
function monthFacts(m){
  const h=earnHistory(),here=r=>mon(r.d)===m,rs=h.rs.filter(here),
    entries=Object.keys(S.days).filter(d=>mon(d)===m).sort().map(d=>({...S.days[d],d})),
    notes=entries.map(o=>({...o,note:o.note?.trim()||o.entries12?.at(-1)?.text})).filter(o=>o.note),images=entries.filter(o=>o.photos?.length),
    moodsIn=entries.filter(o=>o.mood),minutes=sum(S.focus.filter(here).map(f=>f.min)),
    areas=dims.map((l,i)=>({l,n:h.byDim[i].filter(here).length})).filter(a=>a.n).sort((a,b)=>b.n-a.n),
    wins=h.wins.filter(here),items=keepsakeList().filter(here),
    stamp=stampData(h,m.slice(0,4))[+m.slice(-2)-1],days=h.days.filter(here).length;
  return {m,rs,days,entries,notes,images,moodsIn,minutes,areas,wins,items,stamp,room:S.rooms[m]};
}
function monthButton(){
  let a=monthFacts(mon(day));
  return B('memoir',pic(stampIcons[+a.m.slice(-2)-1],'wishIcon')+'<span class="grow"><b>翻开 '+Number(a.m.slice(-2))+' 月纪念册</b><small>行动 '+a.days+' 天 · 心情 '+a.moodsIn.length+' 天 · 收藏 '+a.items.length+' 件</small></span>›','monthRibbon row full',a.m);
}
function roomFilm(year){
  let a=Object.keys(S.rooms).filter(k=>k.startsWith(year)).sort();
  return a.length?block(title('House','住过的月份',B('share','小屋对比 ›','plain','before'))+
    '<div class="film11">'+a.map(k=>B('memoir',pic(costumeKey(S.rooms[k].wear),'wishIcon')+(+k.slice(-2))+'月','soft',k)).join('')+'</div>'):'';
}
async function showSavedRoom(snap){
  const canvas=$('#savedRoom');
  if(!canvas)return;
  let c=canvas.getContext('2d');
  await paintNest(c,async(url,...args)=>c.drawImage(await imgLoad(url),...args),0,0,840,560,false,snap);
}
const seasonArt=['paint','travel','read','sip'],seasonNames=['春日画室','夏日远行','秋日书房','冬日暖茶'];
function seasonInfo(k,h=earnHistory()){
  let [y,q]=k.split('-Q'),i=+q-1,months=stampData(h,y).slice(i*3,i*3+3),count=months.filter(m=>m.d).length;
  return {name:seasonNames[i],id:seasonArt[i],count,months,k};
}
function seasonShelf(y,h){
  return '<details><summary>四季收藏 · 集齐一季的三枚印章</summary>'+seasonArt.map((_,i)=>{
    let a=seasonInfo(y+'-Q'+(i+1),h);
    return gap('<div class="row">'+pic(a.id,'wishIcon')+a.name+'</div>',a.count===3?wallChoice(a.k,'挂上季节画'):tag(a.count+'/3'));
  }).join('')+'</details>';
}
function wallIcon(){
  if(S.wallSeason){let a=seasonInfo(S.wallSeason);return a.count===3?a.id:''}
  if(S.prizes[S.displayGoal])return 'crown';
  let k=S.wallStamp;
  return k&&stampData(earnHistory(),k.slice(0,4))[+k.slice(-2)-1]?.d?stampIcons[+k.slice(-2)-1]:'';
}
function wallFrame(){
  let id=wallIcon();
  return !id?'':B('wallStory',pic(id,'wishIcon')+'<small>'+(S.wallSeason?'四季':S.prizes[S.displayGoal]?'心愿':+S.wallStamp.slice(-2)+'月')+'</small>','wall11');
}
function wallChoice(k,label){
  let current=S.displayGoal===k||S.wallStamp===k||S.wallSeason===k;
  return B('hang',current?'从墙上取下':label,'soft',current?'':k);
}
actions.hang=k=>{
  S.displayGoal=goal(k)?k:'';S.wallSeason=!S.displayGoal&&k.includes('-Q')?k:'';S.wallStamp=S.displayGoal||S.wallSeason?'':k;
  commit(k?'已挂在小羊家的墙上':'已收进纪念册');
};
actions.wallStory=()=>{
  if(S.wallSeason){
    let a=seasonInfo(S.wallSeason);
    return pop(a.name,'<div class="preview">'+pic(a.id)+'</div>'+a.months.map(x=>B('memoir',x.key+' · 行动 '+x.n+' 天 ›','line full',x.key)).join('')+wallChoice(a.k,''));
  }
  let w=S.prizes[S.displayGoal];
  if(!w)return actions.memoir(S.wallStamp);
  let o=dayData(w.d);
  pop('实现愿望的那一天',`<h3>${E(w.title)}</h3><p>${w.d} · ${E(o.note||o.entries12?.at(-1)?.text||'和小羊一起记住这一天。')}</p>${o.photos?.length?`<img class="full" data-photo="${o.photos[0]}" alt="那天的照片">`:''}`+
    gap(B('journal','翻回当天 ›','plain',w.d),wallChoice(S.displayGoal,''))+B('share','保存心愿卡','primary wide','win-'+S.displayGoal));
};
actions.memoir=m=>{
  if(!validDay(m+'-01'))return;
  day=mon(day)===m?day:m+'-01';if(page===3)mode=1;render();
  let a=monthFacts(m),s=a.stamp,k=+m.slice(-2)-1,o=a.notes.at(-1);
  pop(m+' · 我和'+E(S.pet),
    gap(tag(a.days+' 天 · '+a.rs.length+' 件 · '+a.minutes+' 分钟'),B('stampMonth','月历 ›','plain',m))+
    (a.room?`<canvas width="840" height="560" id="savedRoom" class="full"></canvas><small>${a.room.d} 保存的小屋 · 当月最后一次保存的布置</small>`:'<p>这个月份还没有保存过小屋。</p>')+
    gap('<div class="row">'+pic(stampIcons[k],'wishIcon')+(s.d?'已点亮 '+(k+1)+' 月印章':'再行动 '+(3-s.n)+' 天点亮印章')+'</div>',s.d?wallChoice(m,'挂到小屋'):'')+
    (a.areas.length?'<p>'+a.areas.map(e=>e.l+' '+e.n+' 天').join('　')+'</p>':'')+
    '<div class="film11">'+a.moodsIn.map(e=>B('journal',pic(e.mood,'wishIcon')+Number(e.d.slice(-2))+'日','plain',e.d)).join('')+'</div>'+
    (o?B('journal','“'+E(o.note.slice(0,68))+'” · '+md(o.d)+' ›','line full',o.d):'')+
    '<div class="film11">'+a.images.slice(0,6).map(e=>B('journal',`<img data-photo="${e.photos[0]}" alt="${e.d}">`,'plain',e.d)).join('')+'</div>'+
    a.wins.map(w=>gap(B('goal',E(w.title)+' ›','plain',w.gid),wallChoice(w.gid,'挂上心愿卡'))).join('')+
    (a.items.length?'<details><summary>这个月收到的 '+a.items.length+' 件收藏</summary>'+a.items.map(memoryRow).join('')+'</details>':'')+
    (a.rs.length?'<details><summary>按日期看做过的事</summary>'+recordList(a.rs)+'</details>':'')+
    B('share','保存月度纪念卡','primary wide','month'));
  if(a.room)showSavedRoom(a.room).catch(()=>toast('暂时无法加载这个月的小屋'));
};
function shareChoices(kind){
  let wins=earnHistory().wins.slice().reverse(),opt=(k,l)=>B('share',l,k===kind?'on':'',k);
  return '<div class="choices">'+opt('month','月度纪念')+opt('before','小屋变化')+opt('radar','成长对比')+
    (wins.length?B('pickPrint','心愿卡',kind.startsWith('win-')?'on':''):opt('journal','手账'))+'</div><details><summary>更多图片</summary><div class="choices">'+
    [['journal','手账'],['room','小屋'],['week','周报'],['year','年卡'],['company','陪伴'],['plan','年度蓝图'],['base','2026']].map(a=>opt(...a)).join('')+'</div></details>';
}
actions.pickPrint=()=>pop('哪一个实现的愿望？',earnHistory().wins.map(w=>B('share',w.d+' · '+E(w.title),'line full','win-'+w.gid)).join(''));
async function printMonth(c,img,txt,personal){
  let a=monthFacts(mon(day)),idx=+a.m.slice(-2)-1;
  if(a.room)await paintNest(c,img,70,270,940,520,false,a.room);
  else {await img(ART[backgrounds[2+Math.floor((idx+10)%12/3)]],70,270,940,520);txt('四季插画',752,26,'#684d33',108)}
  txt([a.days&&a.days+' 个行动日',a.rs.length&&a.rs.length+' 件事',a.minutes&&a.minutes+' 分钟专注'].filter(Boolean).join('　·　')||'和小羊一起，收藏生活的小事',875,44);
  txt(a.areas.slice(0,3).map(e=>e.l+' '+e.n+' 天').join('　 /　 ')||'慢慢来，日子还有很多。',945,36,'#96703d');
  let cover=personal&&a.images[0]?await photo(a.images[0].photos[0]):atlas[stampIcons[idx]];
  c.save();c.beginPath();c.roundRect(74,1000,248,248,30);c.clip();await img(cover,74,1000,248,248);c.restore();
  let notes=[a.moodsIn.length&&'心情 '+a.moodsIn.length+' 天',a.items.length&&'新收藏 '+a.items.length+' 件',a.stamp.d&&'点亮 '+(idx+1)+' 月印章'].filter(Boolean);
  txt(notes.slice(0,2).join(' · ')||'这一页，留给自己',1050,37,'#458266',362,630);
  let sentence=(personal&&a.notes.at(-1)?.note?.trim())||(personal&&a.wins[0]?.title)||(a.wins.length?'一起实现 '+a.wins.length+' 个愿望':a.days?'这个月，有 '+a.days+' 天我为自己做了点事。':'给平凡的日子，留下一点纪念。');
  txt(sentence.slice(0,17),1127,37,'#554738',362,617);
  if(sentence.length>17)txt(sentence.slice(17,34)+(sentence.length>34?'…':''),1187,37,'#554738',362,617);
  for(let [j,e] of a.moodsIn.slice(-8).entries())await img(atlas[e.mood],351+j*80,1208,74,74);
}
