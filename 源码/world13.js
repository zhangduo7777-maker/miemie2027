const phase13=['初遇','熟悉','陪伴','成长','默契','相伴半年'],levels13=[0,3,7,21,60,180];
function phaseIndex13(){let n=earnHistory().days.length;return levels13.filter(x=>x<=n).length-1}
function sticker13(i,sz=52,lamb=false){
 return '<i aria-hidden="true" class="art13 '+(lamb?'lamb13':'orchard13')+'" style="--art:'+sz+'px;background-position:'+(i%4*100/3)+'% '+(Math.floor(i/4)*100/3)+'%"></i>';
}
function scenePet13(i){
 let special=worn(S.wear)==='berry';
 return B('pet',sprite('neutral',S.wear)+(special?sticker13(S.timer?14:i===4?4:i,96,true):''),'pet '+(i===4?'movable':'companion12')+(special?' berry13':' other13'),'','aria-label="摸摸小羊，点耳朵或碰蹄" title="可以摸头、碰蹄，点脸聊天"');
}
function spots13(i){
 const options=[
 [['timer','帐篷 · 专注',22,49],['tasksJump','公告板 · 今日清单',77,35],['letters13','信箱 · 陪伴礼物',81,68]],
 [['garden13','苹果树 · 成长花园',16,25],['habitsJump','温室 · 习惯养成',82,37]],
 [['custom','小店 · 挑心愿',24,49],['exploreTab','路牌 · 旅行挑战',88,33,3]],
 [['write13','书桌 · 写手账',23,54],['memories12','相片 · 我的收藏',56,24],['story13','小船 · 年度回忆',89,51]]
 ];
 return options[i].map(([act,label,x,y,v],j)=>B(act,'<span>✦</span>','spot13',v??'','style="left:'+x+'%;top:'+y+'%" aria-label="'+label+'" title="'+label+'"')).join('');
}
function firstTodo13(){
 let a=tasksOn(day).filter(t=>!complete(t,day));return a.find(t=>!repeat12(t))||a[0];
}
function scene13(i,hello,cta){
 let n=phaseIndex13(),active=earnHistory().days.length,first=firstTodo13(),left=pace13(first||{}),line=hello?'新的一年，我陪你慢慢来。':sheepLine();
 if(!hello&&!i&&first&&!active&&S.reason12!=null&&day===today()&&!S.timer&&!dayData(day).mood)line=introLine13(first);
 if(!hello&&i===0)line=hello14();
 let note=!i&&first&&left&&goal(first.g)?B('goal',E(goal(first.g).name)+' · '+E(left)+' ›','plain hint13',first.g):'';
 return '<section class="world13 '+(hello?'hello13':'')+'"><div class="land12 frame13 zone'+i+'" style="--p:'+n+'">'+scenePet13(i)+(hello?'':spots13(i)+badge12()+B('play12',glyph(12,28),'play12','','title="陪小羊玩" aria-label="陪小羊玩"'))+'</div>'+
 (hello?'':'<div class="bubble13"><div class="grow">'+B('letters13',E(S.pet)+'　'+phase13[n]+' ›','plain petname13')+'<div class="speech" aria-live="polite">'+E(line)+'</div>'+(i===0?invite14():note)+'</div>'+(i===0?'':cta)+'</div>')+'</section>';
}
function petMoment13(p,side){
 let el=$('.pet.berry13 .lamb13'),host=$('.pet');if(!host||S.still||petMotion.matches)return;
 let seq=({wave:[5,5],happy:[6,5],stroke:[4,7],kick:[13,6],tickle:[7,5],tilt:[7],read:[14],paint:[14],tired:[11,15,15],sad:[4],hug:[4],cake:[6],drink:[10,10],sip:[8,9,9],run:[12,13],travel:[13,2]})[p];
 if(!seq)return;
 if(!el){
   if(['sip','drink','read','paint','travel'].includes(p)){
    let a=document.createElement('span');a.className='held13';a.innerHTML=p==='sip'?glyph(17,30):p==='drink'?glyph(5,30):sticker13(p==='travel'?14:15,38);
    host.append(a);setTimeout(()=>a.remove(),1150)
   }
   return;
 }
 clearTimeout(el.moment13);
 let restore=el.dataset.rest13??=el.style.backgroundPosition,idx=0;
 const show=()=>{if(!el.isConnected)return;if(idx>=seq.length){el.style.backgroundPosition=restore;return}
  let num=seq[idx++];el.style.backgroundPosition=(num%4*100/3)+'% '+Math.floor(num/4)*100/3+'%';el.moment13=setTimeout(show,p==='tired'?460:350)};
 show();
}
function remember13(i){
 if(S.step!==6||!demo&&new Date().getFullYear()>2027)return 1;
 let a=S.friend13??=[],row=a.find(x=>x.d===today()&&x.i===i);
 if(row)row.n=(row.n||1)+1;else a.push(row={d:today(),i,n:1});
 save();return row.n;
}
actions.trick12=v=>{
 let i=+v,times=remember13(i);
 let phrases=[['你的手暖呼呼的。','耳朵也想被摸一下。','小卷毛被你梳好啦。'],['碰！今天也一起加油。','左蹄碰完换右蹄！','把好运传给你。'],['闭上眼睛，陪你安静一会儿。','梦见了我们的花园。','枕头也分你一半。'],['咔嚓，好甜！另一半留给你。','我把苹果籽留在花园啦。','今天一起吃了好几口甜甜的苹果。']];
 closePop();let el=$('.pet');if(el.getBoundingClientRect().top<0)el.scrollIntoView({block:'center'});
 react(['stroke','wave','tired','sip'][i],phrases[i][(times-1)%3]);
 if(i===3&&!S.still&&!petMotion.matches){let item=document.createElement('span');item.className='apple12';item.innerHTML=glyph(17,36);el.append(item);setTimeout(()=>item.remove(),1250)}
};
const oldPlay13=actions.play12;
actions.play12=()=>{oldPlay13();$('#sheet form').insertAdjacentHTML('beforeend',B('letters13','我们的回忆和礼物 ›','plain wide'))};
function trophies13(){
 let h=earnHistory(),w=new Map(),rows=[],seasons=new Map();
 for(let {d} of h.days){let key=week(d);w.set(key,(w.get(key)||0)+1);if(w.get(key)===3)rows.push([d,'一周相伴 · 三日小花',11]);let q=d.slice(0,4)+' · '+['冬雪','春芽','夏风','秋叶','冬雪'][Math.floor((+d.slice(5,7)+1)/3)];if(!seasons.has(q)){seasons.set(q,true);rows.push([d,q+' · 初见',14])}}
 for(let g of S.goals)if(isJourney(g))for(let z of g.stages)if(stageDone(g,z)&&stageDate(g,z))rows.push([stageDate(g,z),'里程碑 · '+z.s,12,'S'+z.id]);
 for(let x of h.wins)rows.push([x.d,'实现了 · '+x.title,7,'G'+x.gid]);
 for(let i=0;i<h.byDim.length;i++)if(h.byDim[i].length)rows.push([h.byDim[i][0].d,dims[i]+' · 第一片叶',i]);
 for(let i=1;i<levels13.length;i++)if(h.days.length>=levels13[i])rows.push([h.days[levels13[i]-1].d,phase13[i]+' · 陪伴印章',i+2]);
 for(let g of S.goals.filter(x=>x.weekly12||x.quotas14)){
  let groups=new Map();
  for(let r of counted(g).sort(byDate)){
   let k=week(r.d),q=weekQuota14(g,k);if(!q||!r.value)continue;
   let a=groups.get(k)||{n:0};if(a.n>=q||g.unit==='天'&&r.d===a.d)continue;
   a.d=r.d;a.n=rounded(a.n+r.value);groups.set(k,a);
   if(a.n>=q)rows.push([r.d,'周目标 · '+g.name,13,'W'+k+g.id])
  }
 }
 let months=new Set();
 for(let {d} of h.days)if(!months.has(mon(d))){months.add(mon(d));let i=+d.slice(5,7)-1;rows.push([d,themes14[i],i,'M'+mon(d)])}
 for(let row of rows){let [d,l]=row;row[3]??=l+(l.includes('周目标')||l.includes('三日小花')?week(d):'')}
 return rows.sort((a,b)=>b[0].localeCompare(a[0]));
}
actions.letters13=()=>{
 let h=earnHistory(),n=phaseIndex13(),f=S.friend13||[],mem=new Set(f.map(x=>x.d)).size,rows=trophies13();
 let next=n<5?'再行动 '+(levels13[n+1]-h.days.length)+' 天，解锁「'+phase13[n+1]+'」印章':'走过了好多风景，继续一起走吧。';
 pop(E(S.pet)+'的信箱','<div class="row">'+sticker13([4,5,13,1,14,6][n],88,true)+'<div><b>'+phase13[n]+' · 一起行动 '+h.days.length+' 天</b><p>'+next+'</p></div></div><p>'+(mem?'有 '+mem+' 天，我们一起玩。':'第一次陪我玩吗？')+'今天'+(f.filter(x=>x.d===today()).map(x=>['摸头','碰蹄','休息','吃苹果','聊天','挠耳朵','碰脚丫'][x.i]+' '+x.n+' 次').join('、')||'还可以一起玩呀')+'。</p>'+B('play12','陪小羊玩','soft wide')+B('album','月份印章、四季收藏与家具 ›','plain wide')+'<h3>纪念贴纸 · '+rows.length+'</h3><small>点一张贴进手账。每周行动三天也有小花。</small><div class="prizes13">'+rows.map(([d,title,j],k)=>B('stamp13',sticker13(j,62)+'<b>'+E(title)+'</b><small>'+d+'</small>','',k)).join('')+'</div>');
};
actions.stamp13=v=>{
 let x=trophies13()[+v];if(!x)return;
 let [d,name,i,key14]=x,at=day<=today()?day:today();
 pop(E(name),'<div class="center">'+sticker13(i,110)+'</div><p>'+d+' 收到</p>'+submit('贴在 '+md(at)+' 的日记里')+B('journal','回到收到礼物的那天','plain wide',d),()=>{editDay(at).seal13={d,name,i,key14};commit();actions.journal(at)});
};
actions.openBox13=id=>{
 roomTab=0;collection=-1;go(4);
 let el=$('.piece[data-v="'+id+'"]');if(el)el.classList.add('freshGift13');
 else if(S.owned.includes(id))actions.item(id);
 react('cake','这是你亲手为小家带回的'+ROOM_ITEMS[id].name+'。点它能看那天的故事。');
};
actions.garden13=()=>{growTab=2;go(1)};
const sites13=['白木桥','薰衣草秋千','面包工坊','金苹果树','玫瑰拱门','野餐草地','树屋书房','旅行热气球'];
actions.gardenTask13=v=>{let t=task12({name:ideasByDim[v][0],dim:+v});enterTask(t)};

