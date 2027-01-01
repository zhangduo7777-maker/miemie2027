const questions = [
  ['我睡醒时有精神，白天不太困', '我能经常活动身体'],
  ['我有放松的时刻', '心情不好时，我知道怎样照顾自己'],
  ['工作或学业让我有成就感', '我离想做的事更近了'],
  ['我清楚钱花在了哪里', '手上的钱让我有安全感'],
  ['我能表达需要和边界', '一个人或两个人，我都感到自在'],
  ['我能和重要的人好好相处', '需要时有人可以聊聊'],
  ['我有时间学感兴趣的东西', '我把学到的东西用上了'],
  ['我试过新鲜的事', '我给喜欢的生活留出了时间'],
];
const choices = [
  ['减肥塑形', '规律运动', '早睡早起', '每天喝够水', '练好体态'],
  ['减少内耗', '允许自己休息', '少刷手机', '记录心情'],
  ['升职加薪', '换份工作', '考公考编', '开始副业', '开一家小店', '完成毕业论文'],
  ['存下第一笔钱', '坚持记账', '还清欠款', '减少冲动消费'],
  ['谈一场恋爱', '和伴侣去旅行', '学会拒绝', '走出失恋', '享受独处'],
  ['认识新朋友', '多陪家人', '和朋友常见面', '一起吃晚饭'],
  ['读完12本书','拿驾照', '学会游泳', '学一门外语', '考取证书', '学习摄影', '练习写作'],
  ['去旅行', '学会做饭', '布置新家', '尝试新爱好', '学会穿搭', '看一场喜欢的演出'],
];
const presets = {
  学会游泳:[20,'次','练习换气 10 分钟'],开一家小店:[1,'项','想一个店名'],看一场喜欢的演出:[1,'次','挑出喜欢的场次'],
  规律运动: [100, '次', '运动 30 分钟'],
  每天喝够水: [300, '天', '喝水'],
  读完12本书: [12, '本', '睡前阅读 20 分钟'],
  存下第一笔钱: [10000, '元', '存一笔钱'],
  去旅行: [3, '次', '安排一次旅行'],
  早睡早起: [200, '天', '23 点前关灯'],
  谈一场恋爱: [1, '段', '参加一次喜欢的线下活动'],
  减肥塑形: [80, '次', '做一次喜欢的运动'],
  坚持记账: [365, '天', '记下今天的支出'],
};

Object.assign(presets, {
  练好体态: [60, '次', '靠墙站立 5 分钟'],
  减少内耗: [30, '天', '写下今天放下的一件事'],
  允许自己休息: [52, '天', '留半小时给自己发呆'],
  少刷手机: [100, '天', '睡前把手机放到客厅'],
  记录心情: [100, '天', '写一句今天的感受'],
  升职加薪: [1, '项', '整理上个季度的成果'],
  换份工作: [1, '项', '更新简历上的一个项目'],
  考公考编: [1, '项', '做一组真题'],
  开始副业: [1, '项', '写一个可以出售的服务清单'],
  完成毕业论文: [1, '篇', '写下第一版提纲'],
  还清欠款: [1, '项', '列清每笔还款日期'],
  减少冲动消费: [30, '次', '把一件想买的东西推迟一天'],
  和伴侣去旅行: [1, '趟', '一起选一个目的地'],
  学会拒绝: [12, '次', '拒绝一件不想接的事'],
  走出失恋: [1, '项', '约朋友一起吃顿饭'],
  享受独处: [30, '次', '一个人去逛书店'],
  认识新朋友: [5, '人', '参加一次兴趣聚会'],
  多陪家人: [52, '次', '给家里打个电话'],
  和朋友常见面: [12, '次', '和朋友散步'],
  一起吃晚饭: [50, '次', '一起做顿晚饭'],
  学一门外语: [120, '天', '跟读一段对话'],
  考取证书: [1, '张', '确认报名时间'],
  学习摄影: [36, '次', '拍下今天的一束光'],
  练习写作: [60, '次', '写一段 100 字的小故事'],
  学会做饭: [12, '道', '挑一道想学的菜'],
  布置新家: [1, '项', '量好一个房间的尺寸'],
  尝试新爱好: [6, '次', '去上一堂体验课'],
  学会穿搭: [12, '套', '用已有的衣服试一套新搭配'],
  去旅行: [3, '趟', '选出第一个目的地'],
});
function makeGoal(name, dim) {
  let [target, unit, hint] = presets[name] || [1, '项', ''];
  const stages=stagesFor(name);
  if(/学会拒绝|走出失恋/.test(name)){unit='天';target=12}
  return { id:uid(), since:day, name, dim, target:stages.length||target, unit:stages.length?'步':unit, type:stages.length?'route':unit==='天'?(/心情|减少内耗|休息|拒绝|失恋/.test(name)?'care':'days'):'amount', hint:stages.length?'':hint, start:0, end:maxDate, stages };
}
const dimTag = (i) =>
    `<span class="dim" style="color:${colors[i]}">${I(icons[i], 15)} ${dims[i]}</span>`,
  dimSelect = (i) =>
    select(
      'dim',
      dims.map((n, j) => [j, n]),
      i,
    ),
  baseFrom = (a) => dims.map((_, i) => a[i * 2] + a[i * 2 + 1]);
const inRadar=(d,m)=>d.slice(0,4)===m.slice(0,4)&&mon(d)<=m;
function radar(m, only = false) {
  let pos = (i, r) => [180 + Math.sin((i * Math.PI) / 4) * r, 148 - Math.cos((i * Math.PI) / 4) * r],
    poly = (a, style) =>
      `<polygon points="${a.map((v, i) => pos(i, v * 11).join(',')).join(' ')}" ${style}/>`,
    v = only ? S.base : nowScores(m);
  return `<svg class="radar" viewBox="0 0 360 300" role="img" aria-label="生活八维图">${list(5, (k) =>
    poly(
      dims.map(() => (k + 1) * 2),
      'stroke="#d9d7be" fill="none"',
    ),
  )}${dims
    .map((l, i) => {
      let [x, y] = pos(i, 132);
      return `<line x1="180" y1="148" x2="${pos(i, 110)[0]}" y2="${pos(i, 110)[1]}" stroke="#dedac5"/><text x="${x}" y="${y + 5}" font-size="13" font-weight="600" text-anchor="middle" fill="#405a49">${l}</text>`;
    })
    .join(
      '',
    )}${S.pendingBase?'':poly(S.base, 'stroke="#8a9693" stroke-width="2" stroke-dasharray="4 3" fill="#929a9920"')}${!only&&S.targets.length?poly(S.targets,'stroke="#cb8b38" stroke-width="2.4" stroke-dasharray="6 4" fill="none"'):''}${only||!v.length?'':poly(v,'stroke="#39805f" stroke-width="2.6" fill="#62ad7952"')}${v.map((x,i)=>`<circle cx="${pos(i,x*11)[0]}" cy="${pos(i,x*11)[1]}" r="3" fill="#39805f"/>`).join('')}</svg>`;
}
const profileFields = () =>
  `<div class="two">${field('你的昵称', input('name', S.name, '怎么称呼你', 'maxlength="14" required'))}${field('小羊的名字', input('pet', S.pet, '小羊', 'maxlength="12" required'))}</div>`;
let qPage = 0;
function quiz(a, k) {
  return questions
    .slice(k * 2, k * 2 + 2)
    .map((pair, i) =>
      block(
        dimTag(k * 2 + i) +
          pair
            .map((s, j) => {
              let n = k * 4 + i * 2 + j;
              return `<h4>${s}</h4><div class="scale">${['很少', '偶尔', '有时', '经常', '总是'].map((l, x) => B('answer', l, a[n] === x + 1 ? 'on' : '', n + '|' + (x + 1))).join('')}</div>`;
            })
            .join(''),
      ),
    )
    .join('');
}
function onboarding() {
  let k = S.step,
    h = [
      '把自己重新养一遍',
      '回看 2026 年',
      '2026 年的我',
      '遇见你的小羊',
      '2027，想做些什么？',
      '我的个人养成方案',
    ][k];
  let content = [
    () =>
      `<div class="front">${landscape(0,true)}</div><div class="intro"><small>2027　 ·　 MY LITTLE YEAR</small><h1>${h}</h1><p>把新年心愿拆成今天能做的小事，一起养大这只羊。</p>${B('step', '回顾我的 2026　' + I('ArrowRight'), 'primary wide', 1)}${B('quickStart','先记今天，稍后复盘','soft wide')}${B('teach14',glyph(3,22)+' 新手教学','plain wide')}${hosted?B('desktop14','添加到桌面 ›','plain wide'):''}${B('demo', '先逛逛示例手账', 'plain wide')}${B('import', '恢复已有存档', 'plain wide')}${B('recovery','本机恢复点','plain wide')}</div>`,
    () =>
      `<p>想想过去一年，选最接近自己的感受。　${qPage + 1} / 4</p>${meter(25 * qPage + 25)}${quiz(S.answers, qPage)}${B('nextQ', qPage === 3 ? '看看我的起点' : '下一页', 'primary wide')}`,
    () =>
      `${lookBack()}${block(radar('', true) + `<div class="two">${dims.map((l, i) => gap(dimTag(i), tag(S.base[i] + '/10'))).join('')}</div>`)}${S.returnGrowth?B('resumeLater','回到我的成长','primary wide'):B('step', '去认识我的小羊', 'primary wide', 3)}${B('share', '保存 2026 报告', 'plain wide', 'base')}`,
    () =>
      `<form id="profile"><div class="preview">${B('pet', sprite('neutral', S.wear), 'pet')}</div><p class="center speech">先给我起个名字吧。再挑一间我们喜欢的小屋。</p>${profileFields()}<h4>挑一间小羊的家</h4>${roomChoices()}<p class="center" id="firstGift">完成第一件事，就送你${collectionTitles[activeRoom()][0]}。</p>${submit('一起规划 2027')}</form>`,
    () =>
      `${pickIntro()}${orderedDims().map(i => `<details class="pickDim" ${i===orderedDims()[0]||S.goals.some(g=>g.dim===i)?"open":""}><summary>${dimTag(i)} <small>${choices[i].slice(0,2).join("、")}…</small></summary><div class="choices">${choices[i].map((l, j) => B('pick', l, S.goals.some((g) => g.name === l) ? 'on' : '', i + '|' + j)).join('')}</div></details>`).join('')}<div class="choices">${S.goals
        .filter((g) => g.custom)
        .map((g) => B('pick', E(g.name) + ' ×', 'on', g.id))
        .join(
          '',
        )}</div>${B('custom', '＋ 自己写一个', 'dashed wide')}${B('finish','先从今天的小事开始','plain wide')}${B('generate', '生成我的年度蓝图 · ' + S.goals.length, 'primary wide sticky')}`,
    () =>
      `${scheme14()}${B('finish', '查看今日清单　' + I('ArrowRight'), 'primary wide sticky')}`,
  ];
  return `<div class="onboard ${k === 0 ? 'welcome' : ''}">${k ? `<div class="row">${icon('backStart', 'ArrowLeft', '返回')}<h2>${h}</h2></div>` : ''}${content[k]()}</div>`;
}
function step(n) {
  S.step = n;
  save();
  render();
  window.scrollTo(0, 0);
  if(n===6)firstVisit14.camp();
}
Object.assign(actions, {
  demo() {
    location.hash = 'example';
    location.reload();
  },
  step: (v) => step(+v),
  backStart() {
    if(S.returnGrowth && S.step===1&&!qPage)return actions.resumeLater();
    if (S.step === 1 && qPage) {
      qPage--;
      step(1);
    } else step(S.step - 1);
  },
  answer(v, b) {
    let [i, x] = v.split('|').map(Number);
    S.answers[i] = x;
    save();
    for (let c of b.parentElement.children) c.classList.toggle('on', c === b);
  },
  nextQ() {
    if (S.answers.slice(qPage * 4, qPage * 4 + 4).includes(0)) return toast('还有问题没有选哦');
    if (qPage < 3) {
      qPage++;
      step(1);
    } else {
      delete S.pendingBase;
      S.base = baseFrom(S.answers);
      step(2);
    }
  },
  pick(v) {
    let [i, j] = v.split('|'),
      g = j == null ? goal(i) : S.goals.find((g) => g.name === choices[i][j]);
    if (g) {
      if (S.tasks.some((t) => t.g === g.id)) return toast('已有关联计划，请在总览编辑目标');
      S.goals = S.goals.filter((x) => x !== g);
    } else S.goals.push(makeGoal(choices[i][j], +i));
    save();
    render();
  },
  custom() {
    if(S.step===6)return goalGallery();
    goalForm();
  },
  generate() {
    if (!S.goals.length) return toast('先选一个方向，或在最下面自己写');
    rank14();step(5);
  },
  finish() {
    starterHome13();if(!S.ranked14)rank14();if(S.step===5)setFirstStep();step(6);
    go(0);
  },
});
