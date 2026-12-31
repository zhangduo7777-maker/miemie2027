const plans13=[
 [/拒绝|边界/,['婉拒一个不想答应的请求','说出一次「让我考虑一下」','拒绝一次临时加码','先写下自己能接受的范围']],
 [/做饭|烘焙/,['挑一道想学的菜','列出食材和用量','做出 1 道菜','记下下次想改的地方']],
 [/游泳/,['练习换气 10 分钟','练习一次漂浮','游一个来回','准备泳镜和泳帽']],
 [/记账/,['记下今天的支出','记账']],
 [/记录心情/,['写一句今天的感受','记心情']],
 [/喝.*水/,['喝水']],
 [/驾照|驾考/,['查一下报名要求','对比两家驾校的时间和费用','安排一节练车课','整理做错的题']],
 [/内耗|自信|情绪|焦虑/,['写下一件今天已经做好的事','把一句自责改成对朋友说的话','记下今天最消耗我的场景']],
 [/摄影/,['拍一张窗边的逆光照','试着用两个角度拍同一件东西','选一张喜欢的照片']],
 [/写作|小说/,['写一段 100 字的开头','把今天听到的一句话写进故事','改一段不满意的文字']],
 [/还清|还款/,['列清每笔还款日期','核对剩余金额','记录本次实际还款']],
 [/体态|塑形|减肥|运动|散步|健身|跑步/,['出门散步 5 分钟','晚饭后散步 15 分钟','拉伸 5 分钟','记下今天的一餐','记录睡眠','准备明天的运动鞋']],
 [/联系|家人|朋友/,['给挂念的人发一条消息','给家里打个电话','和朋友约一次见面']],
 [/存下|攒钱|储蓄|存钱/,['看一眼上周花销','核对本周结余','取消一个不用的订阅','为闲置物品拍照并上架','存一笔钱']],
 ...recipes
];
function isPrep13(g,name){
 return !isJourney(g)&&(practice13(name)||/^先写下|^记录睡眠|^记下今天的一餐/.test(name)&&!g.name.includes('睡眠'));
}
function suggestions13(g){
 let stage=nextStage(g)?.s,s=stage||g.name;
 if(isJourney(g)){
  let opts=/目的地|旅行|行程/.test(s)?['挑出两个想去的城市','查往返车票','商量可用的假期']: /店|产品|买家|商品|副业|擅长/.test(s)?['找一个想服务的对象','列出对方的三个需求','写下自己能提供的服务']:/工作|简历|面试|岗位/.test(s)?['收藏一个合适的职位','对照要求写一条经历','把成果补进简历']:['列出这一步需要的材料','找一个做过的人问问经验','安排一次 10 分钟的尝试'];
  return [g.first13&&!stageDone(g,g.stages[0])?g.first13:s,...opts.map(a=>a+' · '+s.slice(0,38))];
 }
 let recipe=plans13.find(x=>x[0].test(s))?.[1]||[],care=g.type==='care';
 let start=care?['写下今天卡住的那个瞬间','试一次更轻松的做法','记下这次尝试后的感受']:['先花 5 分钟做「'+s+'」','准备「'+s+'」要用的东西','约一个时间试一次「'+s+'」'];
 return [...new Set([g.first13,...([1,2,3].includes(S.reason12)?recipe.slice(0,1):[]),g.hint,...recipe,...(recipe.length?[]:start)].filter(Boolean))];
}
function plan13(g){
 let left=Math.max(0,rounded(g.target-progress(g))),unit=E(g.unit),month=mon(day),months=Math.max(1,(+g.end.slice(0,4)- +day.slice(0,4))*12+ +g.end.slice(5,7)- +day.slice(5,7)+1);
 let m=periodTotal(g,month+'-01',month+'-31'),need=Math.ceil((left+m)/months),care=g.type==='care'||/内耗|自信|心情|拒绝/.test(g.name);
 if(isJourney(g))return block(title('Flag','下一站')+'<b>'+E(nextStage(g)?.s)+'</b><p>先把准备工作列出来。确认能达到这一步的行动，再和阶段关联。</p>'+B('smaller','拆分当前阶段','soft wide',g.id));
 let body=gap('<b>本月已完成 '+m+' '+unit+'</b>',tag('建议 '+need+' '+unit))+meter(100*m/Math.max(1,need))+'<small>按剩余月份均分，本月还差 '+rounded(Math.max(0,need-m))+' '+unit+'。</small>';
 if(g.unit==='元'){
  let f=g.fund13??Math.floor(need/2),all=Object.entries(S.days).filter(([d])=>mon(d)===month).flatMap(([,o])=>o.cash12||[]);
  body+='<p>本月计划 · 开源 '+Math.min(f,need)+' 元，节流 '+Math.max(0,need-f)+' 元</p>'+gap('<small>本月流水净额 '+rounded(sum(all.map(a=>a.amount)))+' 元，实际存入 '+m+' 元</small>',B('fund13','调配','soft',g.id))+B('addResult','记实际存款','soft wide',g.id)+gap(B('fundStep14','开源 · 上架闲置','plain',g.id+'|0'),B('fundStep14','节流 · 核对订阅','plain',g.id+'|1'));
 }
 if(/运动|塑形|减肥|散步|健身/.test(g.name))body+='<p>本周活动 '+sum(weekData().dates.map(walkMinutes))+' 分钟 · 运动、作息和体重可在养成查看。</p>'+gap(B('meal13','记录一餐','soft'),B('openLife13','看身体记录','soft'));
 if(care)body+='<p>想一想最近的具体场景，选一个能尝试的做法。每周记录一次感受，看看什么适合你。</p>'+B('reflect13','写下这周的感受','soft wide',g.id);
 return block(title('Sprout',care?'状态改善':g.unit==='天'?'习惯计划':'数量计划',B('first13','定制建议','plain',g.id))+body);
}
actions.meal13=()=>{actions.entry12('','meal');$('#sheet textarea').value='这一餐，'};
actions.openLife13=()=>{growTab=0;go(1)};
actions.fund13=id=>{
 let g=goal(id);
 pop('开源与节流',field('每月计划多收入多少元',numberInput('n',g.fund13||0,0,9999999))+'<p>月计划中的其余部分由节流补足。只统计真正存入的钱。</p>'+submit('保存计划'),f=>{g.fund13=+f.n;commit('本月计划已更新')})
};
actions.first13=id=>{
 let g=goal(id);
 pop('给小羊一个提示',field('下次优先推荐什么',input('n',g.first13||'','例如，打开文档，写第一句话','maxlength="64"'))+submit('保存'),f=>{g.first13=f.n.trim();commit('推荐已更新')});
};
actions.reflect13=id=>{let g=goal(id);actions.entry12();$('#sheet textarea').value='「'+g.name+'」这周的回顾\n遇到的情形：\n我的尝试：\n下次想试：'};
function introLine13(t){
 let why=['想做的事很多，先从这件开始','没整块时间，我们就先试一小步','大目标拆开做','累了就慢慢来','我给你留了提醒','一起试试看'][S.reason12];
 return (why?why+'。':'今天先试试')+'「'+t.name.slice(0,20)+'」';
}
function pace13(t){
 let g=goal(t.g);
 if(!g||percent(g)>=100)return '';
 let n=g.weekly12?periodTotal(g,week(day),plus(week(day),6)):progress(g);
 return (g.weekly12?'本周':'心愿')+' '+n+' / '+(g.weekly12||g.target)+' '+g.unit;
}
