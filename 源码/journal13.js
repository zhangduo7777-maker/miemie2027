const papers13=['草莓日常','森林来信','湖畔相册','月光晚安','四季收藏'];
let prompt13=0;
function question13(){
 let a=finished(day),o=dayData(day),qs=[];
 if(['mad','tilt','sad'].includes(o.mood))qs.push('如果把今天再过一遍，哪里可以对自己温柔一点？');
 if(a.some(r=>activity13(r,walkPattern)))qs.push('今天动起来时，留意到了什么？');
 if(a.some(r=>activity13(r,readPattern)))qs.push('今天读到哪一句，想再读一遍？');
 if(o.cash12?.some(x=>x.amount<0))qs.push('今天有没有花一笔让自己开心的钱？');
 if(a.length)qs.push('完成「'+a[0].title.slice(0,14)+'」时，心里有什么变化？');
 qs.push('今天有什么事比想象中顺利？','今天哪一刻，想过得慢一点？','留一句话给明天醒来的自己吧。');
 const q=qs[prompt13%qs.length];return day===today()?q:q.replaceAll('今天','那天').replaceAll('明天','第二天');
}
function journalPrompt13(o){
 let i=o.paper12||0;
 return '<div class="paperHead13">'+sticker13([4,13,3,15,14][i],55,true)+'<div class="grow"><small>'+md(day)+' · '+papers13[i]+'</small><b id="topic13">'+E(question13())+'</b></div>'+B('next13','换一题','plain')+'</div>'+(o.seal13?B('detach13',sticker13(o.seal13.i,52)+E(o.seal13.name)+' ×','plain row'):B('letters13','＋ 贴一枚纪念印章','plain'));
}
actions.next13=()=>{$('#topic13').textContent=(prompt13++,question13())};
actions.detach13=()=>{delete editDay(day).seal13;commit('已放回信箱')};
actions.write13=()=>{actions.journal(day);$('.paper')?.scrollIntoView({block:'center'});$('.paper')?.focus({preventScroll:true})};
actions.paper12=()=>pop('给这一天选张信纸','<div class="prizes13">'+papers13.map((n,i)=>B('pickPaper',sticker13([4,13,3,15,14][i],65,true)+'<b>'+n+'</b>','paper'+i,i)).join('')+'</div>');
actions.story13=()=>{
 let y=day.slice(0,4),days=Object.keys(S.days).filter(d=>d.startsWith(y)).sort(),h=earnHistory(),rs=h.rs.filter(r=>r.d.startsWith(y)),dates=h.days.filter(r=>r.d.startsWith(y)),pics=days.flatMap(d=>(dayData(d).photos||[]).map(id=>({id,d}))),wins=h.wins.filter(w=>w.d.startsWith(y));
 let moments=days.filter(d=>dayData(d).note||dayData(d).entries12?.length||dayData(d).photos?.length);
 let months=Array.from({length:12},(_,i)=>y+'-'+pad(i+1)).map(m=>{
   let ds=moments.filter(d=>mon(d)===m),hit=ds.find(d=>dayData(d).star12)||ds[0]||dates.find(r=>mon(r.d)===m)?.d;
   if(!hit)return '';
   let o=dayData(hit),pic= o.photos?.[0]||pics.find(p=>mon(p.d)===m)?.id;
   let caption=o.note?.trim()||o.entries12?.[0]?.text||finished(hit)[0]?.title||'留在这一页的时光';
   return B('journal',(pic?'<img class="mini13" data-photo="'+E(pic)+'" alt="">':sticker13(+m.slice(-2)%8,64))+'<div class="grow"><small>'+md(hit)+' · 本月行动 '+dates.filter(r=>mon(r.d)===m).length+' 天</small><p>'+E(caption.slice(0,55))+'</p></div>›','row line full',hit)
 }).join('');
 pop(y+' · 和'+E(S.pet)+'走过的日子','<div class="row">'+sticker13(14,95,true)+'<div><b>一起行动 '+dates.length+' 天</b><p>完成 '+rs.length+' 件小事，留下 '+pics.length+' 张照片，写下 '+days.filter(d=>dayData(d).note?.trim()||dayData(d).entries12?.length).length+' 天手记。</p></div></div>'+
 '<p>运动 '+sum([...new Set([...dates.map(x=>x.d),...S.focus.filter(x=>x.d.startsWith(y)).map(x=>x.d)])].map(walkMinutes))+' 分钟 · 阅读 '+rs.filter(r=>activity13(r,readPattern)).length+' 次 · 实现 '+wins.length+' 个心愿</p>'+
 wins.map(x=>B('goal','★ '+E(x.title)+' · '+md(x.d),'soft wide',x.gid)).join('')+B('yearPrint','保存陪伴年卡','primary wide',y)+(months||'<p>去手账写下第一个瞬间吧。</p>')+B('share','看看小家的变化','soft wide','before'));
 hydrate()
};
actions.low13=id=>{
 let t=task(id);
 pop('今天放轻松一点','<p>不影响明天的安排。想先休息一会儿，也可以就到这里。</p>'+B('trick12','和小羊休息一下','primary wide',2)+(t.repeat==='once'?B('move','把这件事移到另一天','soft wide',id):B('less','今天少做一点或跳过','soft wide',id))+B('write13','写下现在的感受','plain wide'));
};
actions.testStore13=async()=>{
 let tag=key+'.probe'+uid(),ok=false,pics=false;
 try{localStorage.setItem(tag,'1');ok=localStorage.getItem(tag)==='1';localStorage.removeItem(tag)}catch{}
 try{await album('put',tag,'1');pics=(await album('get',tag))==='1';await album('delete',tag)}catch{}
 pop('保存能力检查',gap('本机手账',ok&&storageOK?'可读写':'请立即备份')+gap('照片与恢复点',pics?'可读写':'不可用')+gap('离线入口',hosted?offlineReady?'已缓存':'等待首次下载':'本地 HTML')+'<p>只检测当前入口的读写状态。清理浏览器、换设备前，请把完整备份存到自己的文件夹。</p>'+B('backup','备份全部记录','primary wide')+B('phoneHelp','手机使用帮助','plain wide'));
};
window.addEventListener('pagehide',flushCopy);

