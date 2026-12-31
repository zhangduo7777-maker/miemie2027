// Explicit activity identity for current tasks. Legacy entries inherit conservative defaults.
const isWater13=t=>t.cat14?t.cat14==="water":/^(?:每天|今日|早晨|早起)?(?:喝(?:够|一杯|\d+杯)?水|饮水|喝够水)$/.test(normName(t.name));
const water13=d=>tasksOn(d).filter(isWater13).sort((a,b)=>(b.unit==='杯')-(a.unit==='杯')||+repeat12(b)-+repeat12(a))[0];
function kind13(name){
 if(/^(?:坚持记账|记账|记录收支|记下今天的支出|记一笔开销)$/.test(name))return 'cash';
 if(/^(?:记录心情|记心情|写一句今天的感受|记录今天的心情)$/.test(name))return 'mood';
 if(/^(?:记下今晚的入睡时间|记录睡眠|记入睡时间)$/.test(name))return 'sleep';
 if(/^(?:称体重|记录体重|量体重)$/.test(name))return 'weight';
 return '';
}
const practice13=s=>/^(准备|选出|查找|查阅|列出|购买运动装备|整理(?:材料|行李|装备)|查资料|写下第一步|找一份|制定|了解|搜索|挑选|收藏|预订|预约|规划|记下今天的一餐|放好)|运动鞋|运动装备|读书清单|读书计划|健身卡|运动计划|阅读计划|阅读清单/.test(s);
const isActive13=r=>r.t?.role14?r.t.role14!=="prep":!r.t?.prep13&&!practice13(r.title);
const activity13=(r,re)=>isActive13(r)&&(r.t?.cat14?r.t.cat14===(re===readPattern?"read":"walk"):re.test(r.title));
function standard13(t,g){
 if(t.cat14)return t;
 if(t.n===1&&(!t.unit||t.unit==='次')&&isWater13(t)&&!t.stageId&&(!g||g.name==='每天喝够水'||g.unit==='杯')){
   t.n=8;t.unit='杯';t.dim=0;
 }
 if(g?.unit==='分钟'&&t.unit==='分钟'||g?.unit==='杯'&&t.unit==='杯'||g?.unit==='页'&&t.unit==='页')t.value=t.n;
 if(!t.stageId&&practice13(t.name)&&!isJourney(g)&&g&&['次','天'].includes(g.unit)){t.value=0;t.noCredit12=true;t.prep13=true}
 t.life13=kind13(t.name);return t;
}
function linkToggle13(){return B('link13',S.unlink13?'记录联动已关闭 · 开启':'记录联动已开启 · 管理','plain wide')}
actions.link13=()=>ask('生活记录联动','记收支、心情、睡眠或体重时，同日对应的标准打卡会自动完成一次。关闭仅影响之后的记录。存款仍按实际存入计算。',()=>{S.unlink13=!S.unlink13;save();closePop();render();toast(S.unlink13?'已关闭自动打卡':'已开启自动打卡')},S.unlink13?'开启联动':'暂停联动');


function lifeButton13(t,wide=false){
 let k=t.life13??kind13(t.name);
 if(day>today()||!k||t.stageId||t.manual||t.result||t.n!==1||S.unlink13)return '';
 return B('writeLife13',{cash:'记一笔收支',sleep:'记入睡时间',weight:'记体重',mood:'写心情'}[k],wide?'primary wide':'plain',t.id)
}
actions.writeLife13=id=>{
 let t=task(id);if(!t)return;
 let k=t.life13??kind13(t.name);
 closePop();
 if(k==='cash')actions.cash12();
 else if(k==='mood')actions.write13();
 else if(k==='sleep'||k==='weight')actions.record12(k);
};
function starterHome13(){
 if(S.step>=6||Object.keys(S.origins).length||Object.keys(S.place).length)return;
 for(let i of [2,6]){
  let root=furniture[i],id=collections[activeRoom()][i];
  S.origins[root]={saved:true,d:today(),reason:'入住礼物',title:'和'+S.pet+'一起搬进小家',variant:id};
  for(let c of collections)if(!S.owned.includes(c[i]))S.owned.push(c[i]);
  S.place[id]=[...positions[i],0,1];
 }
}

