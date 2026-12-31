function saveFor() {
  return [...outfits, ...pinIDs].includes(S.wish) && !S.owned.includes(S.wish) ? S.wish : '';
}
function wishHint(id = saveFor()) {
  if (!id) return '';
  const a = ROOM_ITEMS[id],
    n = Math.ceil((a.cost - money()) / 2);
  return `${a.name} · ${money()}/${a.cost} 币 · ${n > 0 ? '还差 ' + n + ' 件事' : '可以换上啦'}`;
}
function heroGoal() {
  const id = saveFor();
  return id
    ? B('item', pic(id, 'wishIcon') + wishHint() + ' ›', 'gift chosenGoal', id)
    : B('nav', I('Sprout', 16) + ' ' + gift() + ' ›', 'gift', 4);
}
actions.wish = (id) => {
  if (![...pinIDs, ...outfits].includes(id) || S.owned.includes(id)) return;
  S.wish = id === saveFor() ? '' : id;
  commit(S.wish ? '已放在营地和小家里' : '已取消心愿，绵绵币都还在');
  if (S.wish) react('happy', `我也喜欢${ROOM_ITEMS[id].name}。一起慢慢攒吧！`);
};
function finished(d) {
  return events(d).filter((r) => r.amount >= r.t.n);
}
function growthDays(dim, d) {
  return new Set(
    records()
      .filter((r) => r.d.slice(0,4)===d.slice(0,4)&&r.d <= d && r.dim === dim && r.amount >= r.t.n)
      .map((r) => r.d),
  ).size;
}
function dayMemory(d) {
  const previous = finished(plus(d, -1)),
    left = tasksOn(d).filter((t) => !complete(t, d));
  const t = left.find((t) => previous.some((r) => r.t.id === t.id));
  if (t && t.repeat !== 'once' && !done(t, d))
    return `昨天的「${t.name.slice(0, 9)}」，今天还陪你一起。`;
  if (previous.length && !left.length && !tasksOn(d).length)
    return `昨天做完了 ${previous.length} 件事。今天想先做什么？`;
  return '';
}
function actionSummary(t, d) {
  const r = t.log[d],
    g = goal(t.g),
    dim = r.dim;
  let days = growthDays(dim, d),
    prev = finished(d).some((x) => x.t !== t && x.dim === dim);
  const focus = sum(S.focus.filter((f) => f.d === d && f.taskId === t.id).map((f) => f.min));
  const text = [
    focus ? `专注 ${focus} 分钟` : '',
    dims[dim] ? `${dims[dim]}${prev ? '已点亮' : '累计 ' + days + ' 天'}` : '',
    !r.legacy ? '＋2 币' : '',
  ]
    .filter(Boolean)
    .join(' · ');
  const result = manualUnits(g);
  return `<div class="earned">${B('trace', text + ' ›', 'trace', t.id)}
 ${g ? B('goal', `${E(g.name)}　${progress(g)} / ${g.target} ${E(g.unit)} ›`, 'trace goalTrace', g.id) : ''}
 ${result ? B('credit',r.value?'已计入 '+r.value+' '+E(g.unit)+' · 修改':'补记实际成果 ›','recordNow',t.id) : ''}</div>`;
}
actions.trace = (id) => {
  const t = task(id),
    r = t?.log[day];
  if (!r) return;
  const dim = r.dim,
    rs = records().filter((x) => x.d.slice(0,4)===day.slice(0,4)&&x.d <= day && x.amount >= x.t.n && x.dim === dim);
  pop(
    `${dims[dim] || '行动'} · ${growthDays(dim, day)} 天`,
    `<p>截至 ${md(day)}，同一方向每天只点亮一次。完成不同事项分别收获绵绵币。</p>${saveFor() ? heroGoal() : ''}${B('showGrowth', '查看成长八维图 ›', 'soft wide')}${recordList(rs)}`,
  );
};
actions.showGrowth = () => {
  radarMonth = mon(day);
  growTab=2;go(1);
};
function celebration(t, d, first) {
  const dim = t.log[d].dim,
    g = goal(t.g),
    f = saveFor(),
    count = growthDays(dim, d);
  if (f && money() >= ROOM_ITEMS[f].cost && money() - 2 < ROOM_ITEMS[f].cost)
    return `攒够啦！能换${ROOM_ITEMS[f].name}了。`;
  if (g && (t.value||isJourney(g)) && progress(g) >= g.target) return `做到了！「${g.name.slice(0, 11)}」达标啦。`;
  if(g&&g.weekly12&&d===day&&t.value)return pace13(t)+(periodTotal(g,week(d),plus(week(d),6))>=g.weekly12?'，本周达标啦！来信箱领贴纸。':'，再走一小步就更近了。');
  if(first&&count%7===0)return dims[dim]+'花田开花了，去花园看看吧。';
  if (!tasksOn(d).some((x) => !complete(x, d)))
    return `今天 ${finished(d).length} 件都做完啦。有哪一刻想记下来？`;
  if (first && dims[dim]) return `这是你为「${dims[dim]}」行动的第 ${count} 天。`;
  return `「${t.name.slice(0, 12)}」做好啦。一起歇一会儿吧。`;
}
actions.dayNote = () => {
  const area = $('.paper[data-save=day]');
  if (area) {
    area.focus();
    area.scrollIntoView({ behavior: petMotion.matches ? 'instant' : 'smooth', block: 'center' });
  } else actions.journal(day);
};
let afterFocus = null;
function settleFocus(rec){return settle14(rec)}
function flushFocus() {
  if (afterFocus && !sheet.open && !document.activeElement?.matches('input,textarea')) {
    let f = afterFocus;
    afterFocus = null;
    if (S.focus.includes(f)) settleFocus(f);
  }
}
sheet.addEventListener('close', () => setTimeout(flushFocus, 30));
document.addEventListener('focusout', () => {
  if (afterFocus) setTimeout(flushFocus, 250);
});
