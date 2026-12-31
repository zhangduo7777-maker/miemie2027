function latestReview(m){return Object.keys(S.reviews).filter(k=>k<=m).sort().at(-1)}
function nowScores(m){let k=latestReview(m);return k?baseFrom(S.reviews[k]):[]}
function chartLegend(m){
  return [S.pendingBase?'':'灰 · 2026 起点',latestReview(m)?'绿 · '+latestReview(m)+' 复测':'',S.targets.length?'金 · 期待':''].filter(Boolean).join('　')||'完成复盘后，记录你的起点';
}
function reviewPanel(){
  let k=latestReview(radarMonth),v=nowScores(radarMonth);
  return `<div class="center"><strong>${chartLegend(radarMonth)}</strong></div>
  <p>同一组 16 个问题，每个方向 2 到 10 分。${k?'显示截至所选月份最近一次复测。':'做一次复测，看看最近的变化。'}</p>
  <div class="two">${radarMonth<=mon(today())?B('reflection',S.reviews[radarMonth]?'更新本月复测':'记录这月的我','soft'):tag('未来月份') }${B('ideals',S.targets.length?'调整期待':'画出想成为的我','outline')}</div>
  ${v.length||S.targets.length?`<details><summary>看每个方向的变化</summary>${dims.map((l,i)=>gap(dimTag(i),`<small>起点 ${S.pendingBase?'—':S.base[i]}　复测 ${v[i]??'—'}　期待 ${S.targets[i]??'—'}</small>`)).join('')}</details>`:''}
  ${reflectionHint14(radarMonth===mon(day)?day:radarMonth+'-01')}
  <h4>我的行动 · ${radarMonth.slice(0,4)} 年至 ${+radarMonth.slice(-2)} 月</h4><small>同一方向每天记一次，点开看做过的事。</small>`;
}
let answers11=[],q11=0;
function showReview(){
  pop(radarMonth+' · 最近的我',meter((q11+1)*25)+'<p>回想这个月的日常　'+(q11+1)+' / 4</p>'+quiz(answers11,q11).replaceAll('data-a="answer"','data-a="reviewPick"')+
    (q11?B('prevReview','上一页','plain'):'')+submit(q11===3?'保存复测':'下一页'),()=>{
      if(answers11.slice(q11*4,q11*4+4).includes(0))return toast('还有问题没选');
      if(q11<3){q11++;return showReview()}
      S.reviews[radarMonth]=answers11.slice();commit('已记录 '+radarMonth+' 的感受');
    });
}
actions.reflection=()=>{answers11=S.reviews[radarMonth]?.slice()||Array(16).fill(0);q11=0;showReview()};
actions.prevReview=()=>{q11--;showReview()};
actions.reviewPick=(v,b)=>{let [i,n]=v.split('|').map(Number);answers11[i]=n;for(let a of b.parentElement.children)a.classList.toggle('on',a===b)};
actions.ideals=()=>pop('我期待的 2027','<p>每个方向两道题，选一个你希望达到的总分。可以和现在一样。</p>'+dims.map((d,i)=>field(d+' · '+questions[i].join(' / '),select('v'+i,Array.from({length:9},(_,j)=>[j+2,(j+2)+' / 10']),S.targets[i]??nowScores(radarMonth)[i]??S.base[i]??6))).join('')+submit('保存期待')+(S.targets.length?B('clearIdeals','移除期待线','plain wide'):''),f=>{S.targets=dims.map((_,i)=>Number(f['v'+i]));commit()});
actions.clearIdeals=()=>{S.targets=[];commit()};
