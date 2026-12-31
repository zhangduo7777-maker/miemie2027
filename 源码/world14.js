let history14=false;
const past14=()=>!demo&&new Date().getFullYear()>2027&&!history14;
let newWear14='',said14='',previousDay14='',cache14=null;
function begin14(){
 if(previousDay14!==day){turn14=limit14=0;previousDay14=day}
 cache14=new Map();
}
function finish14(){
 cache14=null;warning14();
 if(past14())for(let el of $$('main textarea,main input,main select[name=weather]'))el.disabled=true;

 if(page===0&&day>today())for(let a of ['end14','timer'])for(let el of $$('main .campGrid [data-a='+a+']'))el.hidden=true;
 let pet=$('main .pet'),n=phaseIndex13();
 if(pet&&n)pet.insertAdjacentHTML('beforeend','<span class="charm14 phase'+n+'">'+sticker13([0,9,11,14,13,12][n],26)+'</span>');
 if(page===0&&S.step===6){
  let el=$('.speech');if(el&&day!==today())el.textContent=day<today()?'正在补记 '+md(day)+' 的事情。':'给这一天留一件事吧。';
 }
 if(page===4&&editPlace)$('.estate .stage').insertAdjacentHTML('afterend',gap('<small>移动家具</small>',[... '←↑↓→'].map((s,i)=>B('shift14',s,'soft',i)).join('')));
 if(page===4)$('.estate').insertAdjacentHTML('beforeend',B('wish14',glyph(13,25)+' '+E(gift())+' ›','soft wide')+B('letters13','陪伴信箱','plain wide'));
 if(page===3&&mode===3&&day<=today())mountDiary14();
 if(page===3&&mode===2)$('.browse').insertAdjacentHTML('afterend',B('weekLetter14','读本周来信 · 安排下周','soft wide',week(day)));
 if(page===3&&mode===1)$('.browse').insertAdjacentHTML('afterend',B('month14','本月来信与回望','soft wide',mon(day)));
 if(past14())for(let el of $$('main textarea,main input,main select[name=weather]'))el.disabled=true;
 if(page===1&&growTab===0)$('.tiles12').insertAdjacentHTML('beforebegin',B('weekLetter14','收下小羊的周信 ›','plain wide',week(day)));
 if(!demo&&new Date().getFullYear()>2027)$('main header').insertAdjacentHTML('afterend',B('history14',history14?'正在补记历史 · 退出补记':'2027 已结束 · 需要补记时点这里','soft wide'));
 finishInterface();
}
actions.history14=()=>{history14=!history14;render()};
actions.scheme14=()=>pop('我的养成方案',scheme14());
actions.shift14=v=>{let p=S.place[editPlace];if(!p)return;let old=[...p];p[0]=clamp(p[0]+[-4,0,0,4][v],6,94);p[1]=clamp(p[1]+[0,-4,4,0][v],8,91);let id=editPlace;commit('已移动',()=>{S.place[id]=old;commit()})};
actions.wish14=()=>{
 let h=earnHistory(),i=furniture.findIndex(id=>!S.owned.includes(id));
 if(i<0)return actions.album();
 let a=prize(i,h);
 pop('期待中的礼物',gap(pic(collections[activeRoom()][i],'wishIcon'),'<b>'+collectionTitles[activeRoom()][i]+'</b>')+'<p>'+E(a.rule)+' · '+E(a.hint)+'。达标自动收下。</p><p>余额 '+money()+' 绵绵币</p>'+B('openTreats','给自己一份奖励','primary wide')+B('wallet','查看来历与退回','plain wide'));
};
actions.plannedStep14=v=>{let [id,i]=v.split('|'),g=goal(id);taskForm(null,id,day,!!+i,false,'',[g.prep14,g.routine14].filter(Boolean)[i])};
const acts14=['摸头','碰蹄','休息','吃苹果','聊天','挠耳朵','碰脚丫'];
const safeTitle14=r=>r.t.cat14==='deposit'?'存下一笔钱':r.t.cat14==='read'?'阅读':r.title.replace(/\d+([.,]\d+)*\s*元/g,'一笔钱').slice(0,23);
function memory14(){
 let f=(S.friend13||[]).filter(x=>x.d<today()).sort(byDate).at(-1);
 return f?md(f.d)+' 那次'+acts14[f.i]+'，我还记得呀。':'';
}
function hello14(){
 if(S.timer)return '我把书翻开，陪你专心一会。';
 if(day>today())return '给这一天留一件事吧。';
 let n=phaseIndex13(),a=earnHistory();
 
 if(dayData(day).end14&&!dayData(day).end14.open)return '这一页已经收好了，来陪我坐坐吧。';
 const pick=idea12(),t=pick.t;
 if(t&&priority14(t)&&!done(t,day))return '优先做「'+t.name.slice(0,16)+'」，我陪你。';
 if(t&&done(t,day))return '已经记下 '+done(t,day)+t.unit+'，接着来就好。';
 if(t?.time)return t.time+' · '+t.name.slice(0,18)+'，一起加油。';
 if(day===today()&&memory14()&&!S.friend13?.some(f=>f.d===day))return memory14();
 if(n>=3&&pick.g){let last=linked(pick.g).filter(r=>r.d<day).sort(byDate).at(-1);if(last)return '上次是 '+md(last.d)+'，这次也陪你一起。'}
 if(n>=3)return '走过 '+a.days.length+' 个行动日了，今天你来选。';
 return ['欢迎来营地，今天我陪你。','嗨，我在这儿！今天一起做哪件？','信箱里有我们这一周的回忆。'][n]||'今天也见到你啦。';
}
function talk(){
 if(S.step!==6)return react('wave','认识你真好！');
 let n=remember13(4),a=finished(day),t=firstTodo13(),g=mains14()[0],h=earnHistory(),f=Object.values(S.origins).filter(x=>!x.saved).sort(byDate).at(-1);
 let first=[
 t?'「'+t.name.replace(/\d+元/g,'一笔钱').slice(0,20)+'」'+(done(t,day)?'做了 '+done(t,day)+t.unit+'，从这儿接着来。':'，一起开始吗？'):'要不要挑件五分钟的小事？',
 h.days.length?'「'+dims[h.days.at(-1).dim]+'」那边长出新叶了。':'想在哪块地上种一颗种子？',
 g?'这次去看看「'+(nextStage(g)?.s||g.name).slice(0,16)+'」，期限是 '+md(g.end)+'。':'把想做的事放进口袋，挑一件试试。',
 a.length?'「'+safeTitle14(a.at(-1))+'」已经夹在这页啦。':'今天有什么小事，想夹在这一页？',
 f?md(f.d)+' 带回来的'+ROOM_ITEMS[f.variant]?.name+'，还记得吗？':'我在地毯上给你留了个位置。'
 ][page];
 let second=['我的信封里装着今天的问候。','陪我去看看苹果树吧。','路牌那边还有一条小径。','书页翻过去，明天还可以接着写。','靠过来，一起打个小盹吧。'][page];
 let line=S.timer?'嘘，我在这儿，计时还在继续。':newWear14&&Object.values(S.wear).includes(newWear14)?'刚换上的'+ROOM_ITEMS[newWear14].name+'，合身吗？':first===said14?second:first;
 if(!S.timer)newWear14='';said14=line;
 react(S.timer?'read':['wave','tilt','travel','read','hug'][page],line);
}
const play14=actions.play12;
actions.play12=()=>{play14();$('#sheet form').insertAdjacentHTML('beforeend','<div class="choices">'+['挠耳朵','点脸','轻碰脚丫','轻抚'].map((s,i)=>B('touch14',s,'',i)).join('')+'</div>')};
actions.touch14=v=>{closePop();if(+v===1)return talk();remember13([5,4,6,0][v]);react(['tickle','wave','kick','stroke'][v],['这里好痒呀。','','跳一下，接住啦。','好暖和呀。'][v])};
const themes14=['重新认识自己 · 初遇照片','照顾身体 · 暖冬围巾','培养习惯 · 春日花篮','新的可能 · 樱花野餐','陪伴重要的人 · 玫瑰花架','半年回顾 · 纪念相册','尝试新事 · 夏日冰淇淋','给自己自由 · 海边旅行','学一项技能 · 森林书桌','看见收获 · 苹果树','整理日子 · 暖黄壁灯','拥抱自己 · 年度绘本'];
const growth14=[1,4,7,14,30,90],phaseMap14=['种子','发芽','结苞','开花','景观','扩建','点亮'];
function terrain14(i){
 let a=earnHistory().byDim[i].filter(r=>inRadar(r.d,radarMonth)),n=a.length,k=growth14.filter(v=>v<=n).length;
 return {a,n,k,next:growth14[k]};
}
function field13(){
 let coords=[[18,48],[47,18],[81,22],[17,18],[81,52],[17,80],[49,79],[82,82]];
 return block(title('Sprout','小羊庄园 · '+radarMonth.slice(0,4),B('letters13','信箱 ›','plain'))+
 '<div class="land14"><svg viewBox="0 0 300 350" preserveAspectRatio="none"><path d="M-12 48 Q119 10 100 120 T138 221 Q260 224 240 362" fill="none" stroke="#e8f3bc" stroke-width="34"/><path d="M-12 48 Q119 10 100 120 T138 221 Q260 224 240 362" fill="none" stroke="#89cfd1" stroke-width="26"/><path d="M42 65 Q135 137 238 65 T241 175 Q156 148 57 175 T58 281 Q163 317 259 284" fill="none" stroke="#ffebaf" stroke-width="16"/></svg>'+
 coords.map(([x,y],i)=>{let {n,k}=terrain14(i);return B('plot13',sticker13(k>=4?i:8+k,78)+(k>=5?'<em>✿</em>':'')+(k===6?'<i>✦</i>':'')+'<small>'+dims[i]+' '+n+'天</small>','site14 k'+k,i,'style="left:'+x+'%;top:'+y+'%"')}).join('')+'<span class="wander14">'+sprite('neutral',S.wear)+'</span></div><p>沿路点开景观，看看是谁带回了第一片叶。每个方向每天长一次。</p>'+B('journey14','十二月旅程 · '+themes14[+day.slice(5,7)-1],'soft wide'));
}
actions.plot13=v=>{
 let {a,n,k,next}=terrain14(+v);
 pop(sites13[v],'<div class="center">'+sticker13(+v,100)+'</div><p>'+dims[v]+' '+n+' 天 · '+phaseMap14[k]+(next?'，再 '+(next-n)+' 天'+phaseMap14[k+1]:'，景观已全部点亮')+'</p>'+B('gardenTask13','试试「'+ideasByDim[v][0]+'」','soft wide',v)+recordList(a));
};
function dates14(from,to){
 return [...new Set([...records().map(r=>r.d),...S.focus.map(f=>f.d),...(S.friend13||[]).map(f=>f.d),...Object.keys(S.days).filter(d=>{let o=dayData(d);return hasPage12(o)||o.end14||o.photos?.length||o.mood})])].filter(d=>d>=from&&d<=to&&d<=today()).sort();
}
function letter14(from,to){
 let dates=dates14(from,to),a=earnHistory().days.filter(r=>r.d>=from&&r.d<=to),r=a.at(-1);
 if(!r)return {dates,a,text:dates.length?'在 '+md(dates.at(-1))+'，我们留下一页回忆。谢谢你愿意慢下来。':'这里还有一页空白。想来的时候，我在。'};
 let h=earnHistory(),n=a.length,start=a[0],counts=h.byDim.map(rows=>rows.filter(x=>x.d>=from&&x.d<=to).length),peak=Math.max(...counts),ix=counts.indexOf(peak);
 let msg=peak?'其中有 '+peak+' 天，给了「'+dims[ix]+'」。':'';
 let note=['我还记得 '+md(start.d)+' 的「'+safeTitle14(start)+'」。','翻到 '+md(r.d)+'，又看到了「'+safeTitle14(r)+'」。','把 '+md(r.d)+' 的「'+safeTitle14(r)+'」夹进这一页吧。'][(+from.slice(5,7)+n)%3];
 return {dates,a,text:note+'这段时间，我们一起行动了 '+n+' 天。'+(n>1?msg:'这一步，我记下啦。')};
}
function showLetter14(label,k,from,to,extra=''){
 let a=letter14(from,to);
 pop(E(label),gap(sticker13(0,72,true),'<p class="grow">'+E(a.text)+'</p>')+extra+
 field('回信 · 只留给自己','<textarea rows="3" name="reply" maxlength="1000">'+E(S.replies14?.[k])+'</textarea>')+submit('收好回信')+
 '<details><summary>回到原日 · '+a.dates.length+'</summary>'+a.dates.map(d=>B('journal',d+' ›','plain',d)).join('')+'</details>',f=>{(S.replies14??={})[k]=f.reply;commit('已收进信箱')});
}
actions.journey14=()=>{
 let y=day.slice(0,4);
 pop(y+' · 十二月旅程',themes14.map((s,i)=>{let m=y+'-'+pad(i+1);return B('month14',sticker13(i,48)+' '+(i+1)+'月 '+s+(m===mon(day)?' · 当月':'')+' ›','line full',m)}).join('')+B('half14','六月 · 日历半年回望','soft wide',y)+B('story13','年度成长绘本','primary wide'));
};
actions.month14=m=>{
 let i=+m.slice(-2)-1,d=earnHistory().days.find(r=>mon(r.d)===m)?.d;
 showLetter14(m+' · '+themes14[i],m,m+'-01',m+'-31',(d?B('journal',sticker13(i,56)+' '+md(d)+' 收到纪念物','plain wide',d):'<p>当月首次行动达标后收藏纪念物。</p>')+B('monthlyIdea14','可选灵感 · '+ideasByDim[i%8][0],'soft wide',i%8)+(i===5?B('half14','半年回顾','plain wide',m.slice(0,4)):'')+(i===11?B('story13','打开年度绘本','plain wide'):''));
};
actions.monthlyIdea14=i=>taskForm(null,'',day,false,false,'',ideasByDim[i][0]);
actions.half14=y=>showLetter14('一月至六月',y+'H1',y+'-01-01',y+'-06-30');
actions.weekLetter14=k=>{
 showLetter14(md(weekDates14(k)[0])+' 起的一周','W'+k,k,plus(k,6),weekReview14(k));
 $('#sheet textarea[name=reply]').dataset.week=k;
};
actions.yearLetter14=y=>showLetter14(y+' · 年度来信',y,y+'-01-01',y+'-12-31');
actions.friendLetter14=()=>{let a=earnHistory().days; if(a.length>=180)showLetter14('相伴半年 · 第 180 个行动日','180',a[0].d,a[179].d,sticker13(6,115,true)+B('share','保存一起走过的留影','soft wide','company'))};
let oldMailbox14=actions.letters13;
actions.letters13=()=>{
 oldMailbox14();let weeks=[...new Set(dates14(minDate,maxDate).map(week))].reverse(),y=day.slice(0,4);
 $('#sheet form').insertAdjacentHTML('afterbegin',B('weekLetter14','拆开这周的信','primary wide',week(day))+gap(B('journey14','十二月旅程','plain'),B('yearLetter14','年度来信','plain',y))+(phaseIndex13()===5?B('friendLetter14','相伴半年纪念信','soft wide'):'')+'<details><summary>过往来信与陪伴短句</summary>'+weeks.map(k=>B('weekLetter14',k+' 当周 ›','plain',k)).join('')+(S.friend13||[]).slice().sort(byDate).reverse().map(x=>B('journal',md(x.d)+' · '+acts14[x.i]+' '+x.n+' 次','line full',x.d)).join('')+'</details>');
};
