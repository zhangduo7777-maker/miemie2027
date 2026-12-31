function weekData(d = day) {
  let start = week(d),
    dates = Array.from({ length: 7 }, (_, i) => plus(start, i)).filter(validDay);
  let rows = records().filter((r) => dates.includes(r.d) && r.amount >= r.t.n),
    focus = S.focus.filter((x) => dates.includes(x.d)),
    mins = sum(focus.map((x) => x.min));
  const active = new Set(rows.map((r) => r.d));
  const topics = dims
    .map((name, i) => ({
      i,
      name,
      dates: [...new Set(rows.filter((r) => r.dim === i).map((r) => r.d))].sort(),
    }))
    .filter((x) => x.dates.length)
    .sort((a, b) => b.dates.length - a.dates.length);
  let groups = new Map();
  for (let f of focus) {
    const name = String(f.name || '自由专注'),
      g = groups.get(name) || { name, total: 0, dates: new Set() };
    g.total += f.min;
    g.dates.add(f.d);
    groups.set(name, g);
  }
  const top = [...groups.values()].sort((a, b) => b.total - a.total);
  const notes = dates.flatMap(d=>[dayData(d).note,...(dayData(d).entries12||[]).map(e=>e.text)].filter(n=>n?.trim()).map(n=>[d,n.trim()]));
  let text = S.notes['W' + start]?.review?.trim();
  if (text) notes.unshift(['回顾', text]);
  const photos = dates.flatMap((d) => (dayData(d).photos || []).map((id) => ({ d, id })));
  const moodDays = dates.filter((d) => dayData(d).mood);
  const period =
    dates[0].slice(0, 4) +
    ' 年 ' +
    md(dates[0]) +
    ' — ' +
    (dates[0].slice(0, 4) !== dates.at(-1).slice(0, 4) ? dates.at(-1).slice(0, 4) + ' 年 ' : '') +
    md(dates.at(-1));
  return { start, dates, period, rows, focus, mins, active, topics, top, notes, photos, moodDays };
}
function headline(w, privateText = false) {
  const top = w.top[0],
    g = w.topics[0];
  if (top && privateText)
    return `有 ${top.dates.size} 天，我给「${Array.from(top.name).slice(0, 13).join('')}」留了 ${top.total} 分钟。`;
  if (g)
    return [
      `有 ${g.dates.length} 天，我认真照顾了身体。`,
      `有 ${g.dates.length} 天，我给心情留了点空间。`,
      `有 ${g.dates.length} 天，我为工作往前走了一步。`,
      `有 ${g.dates.length} 天，我打理了自己的小金库。`,
      `有 ${g.dates.length} 天，我为亲密关系留了时间。`,
      `有 ${g.dates.length} 天，我把时间留给家人和朋友。`,
      `有 ${g.dates.length} 天，我学了一点新东西。`,
      `有 ${g.dates.length} 天，我试着体验新鲜事。`,
    ][g.i];
  if (top) return `我留了 ${w.mins} 分钟，专心做自己的事。`;
  if (w.moodDays.length || w.notes.length || w.photos.length)
    return '这一周，想把这些小小的瞬间留下来。';
  return '留一点空白，等生活慢慢填满。';
}
actions.weekView = () => {
  mode = 2;
  go(3);
};
function weekIntro() {
  const w = weekData();
  return block(weekStats()+
    `<div class="row">${portrait(S.wear)}<div class="grow"><small>我的成长周报　·　${w.active.size} 天行动</small><h3>${E(headline(w, true))}</h3></div></div>
 <div class="daySteps">${w.dates.map((d) => B('journal', `<small>${wd[wk(d)]}</small>${face(dayData(d).mood) || `<span>${finished(d).length || '·'}</span>`}`, w.active.has(d) ? 'lit' : '', d, `aria-label="${md(d)} 完成${finished(d).length}件，专注${minutes(d)}分钟"`)).join('')}</div>
 <div class="row spread"><small>完成 ${w.rows.length} 件　·　专注 ${w.mins} 分钟</small>${B('share', I('Image', 16) + ' 保存周报', 'primary', 'week')}</div>
 ${
   w.topics.length || w.top.length
     ? `<details><summary>看看哪几天有变化</summary>${w.top
         .slice(0, 3)
         .map((t) => `<p>${E(t.name)} · ${t.total} 分钟</p>`)
         .join(
           '',
         )}${w.topics.map((t) => `<div class="row memoryDates">${dimTag(t.i)}${t.dates.map((d) => B('journal', '周' + wd[wk(d)], 'plain', d)).join('')}</div>`).join('')}</details>`
     : ''
 }`,
    'weekIntro',
  );
}
function openWeek() {
  const w = weekData();
  pop(
    '我的成长周报',
    `<div class="row spread"><small>${w.period}</small>${B('weekView', '回到周历 ›', 'plain')}</div><div class="previewCard"></div>
 <div id="weekOptions"><div class="two">${field('小羊心情', select('wMood', [['', '不展示'], ...w.moodDays.map((d) => [d, `周${wd[wk(d)]} · ${faceNames[moods.indexOf(dayData(d).mood)]}`])], ''))}
 ${field('画面', select('wPhoto', [['', '当前小屋'], ...w.photos.map(({ d }, i) => [String(i), '周' + wd[wk(d)] + ' · 照片 ' + (i + 1)])], ''))}</div>
 ${w.notes.length ? field('摘一句手账', select('wNote', [['', '自己写或留白'], ...w.notes.map(([d, n], i) => [String(i), (validDay(d) ? md(d) : '本周回顾') + ' · ' + n.slice(0, 12)])], '')) : ''}
 ${input('quote', '', '想留给以后的自己一句话…', 'maxlength="38" aria-label="周报寄语"')}
 <div class="row spread"><label class="row"><input type="checkbox" name="names">我和小羊的名字</label>${w.top.length || w.rows.length ? '<label class="row"><input type="checkbox" name="activity">具体事项名称</label>' : ''}</div></div>
 <small>默认仅展示统计、成长方向和小屋。选中的照片、摘录等会出现在图片里。</small>
 ${B('png', '保存周报 PNG', 'primary wide')}`,
  );
  let form = $('#sheet form'),
    q = form.elements;
  const draw = () =>
    paintWeek(w, {
      photo: q.wPhoto.value,
      mood: q.wMood.value,
      names: q.names.checked,
      activity: !!q.activity?.checked,
      quote: q.quote.value.trim(),
    });
  form.onchange = (e) => {
    if (e.target === q.quote) return;
    if (e.target === q.wNote) q.quote.value = w.notes[q.wNote.value]?.[1].slice(0, 38) || '';
    draw();
  };
  q.quote.oninput = draw;
  popSubmit = () => {
    if (!sheet.querySelector('[data-a=png]').disabled) actions.png();
  };
  draw();
}
async function paintWeek(w, opts) {
  const dest = $('.previewCard'),
    n = ++paintNo,
    cv = document.createElement('canvas'),
    btn = $('#sheet [data-a="png"]');
  btn.disabled = true;
  dest.setAttribute('aria-busy', 'true');
  cv.width = 1080;
  cv.height = 1440;
  const c = cv.getContext('2d', { willReadFrequently: true });
  let green = '#294f42',
    gold = '#ae5c36',
    muted = '#73644e';
  function box(x, y, width, height, r, fill, stroke = '') {
    c.beginPath();
    c.roundRect(x, y, width, height, r);
    c.fillStyle = fill;
    c.fill();
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = 2;
      c.stroke();
    }
  }
  function text(s, x, y, size, color = green, max = 960, align = 'left', weight = 700) {
    c.textAlign = align;
    c.font = `${weight} ${size}px "Microsoft YaHei",sans-serif`;
    c.fillStyle = color;
    c.fillText(s, x, y, max);
  }
  async function pic(src, x, y, width, height) {
    let im = await imgLoad(src),
      z = Math.min(im.width / width, im.height / height);
    c.drawImage(
      im,
      (im.width - z * width) / 2,
      (im.height - z * height) / 2,
      z * width,
      z * height,
      x,
      y,
      width,
      height,
    );
  }
  try {
    box(0, 0, 1080, 1440, 0, '#fbf3df');
    for (let i = 0; i < 1600; i++) box((i * 1431.32) % 1080, (i * 115.27) % 1440, 3, 3, 1, '#98663415');
    box(38, 38, 1004, 1364, 35, '#fffdf3', '#dccaa8');
    text('MY LITTLE YEAR   /   ' + w.period, 86, 115, 30, gold, 855);
    text('我的一周', 83, 218, 80);
    text('把自己重新养一遍', 990, 209, 32, green, 384, 'right');
    c.save();
    c.beginPath();
    c.roundRect(82, 265, 916, 510, 26);
    c.clip();
    if (opts.photo !== '') {
      let url = await photo(w.photos[opts.photo]?.id);
      if (!url) throw Error();
      await pic(url, 82, 265, 916, 510);
      box(744, 517, 218, 218, 109, '#fffbeaeb');
      await drawPortrait(pic, 750, 523, 206);
    } else {
      c.translate(82, 215);
      c.scale(916 / 1080, 916 / 1080);
      await pic(roomImg(), 0, 0, 1080, 720);
      for (let [id, [x, y, a, k]] of Object.entries(S.place).sort(layer)) {
        let width = widthOf(id) * 10.8 * k;
        c.save();
        c.translate(x * 10.8, y * 7.2);
        c.rotate((a * Math.PI) / 180);
        await pic(atlas[replacement[id] || id], -width / 2, -width / 2, width, width);
        c.restore();
      }
      await drawPortrait(pic, 356, 287, 368);
    }
    c.restore();
    c.save();
    c.translate(540, 261);
    c.rotate(-0.037);
    box(-105, -20, 210, 40, 3, '#eec67ac4');
    for (let i = -90; i <= 90; i += 30) box(i, -18, 12, 36, 2, '#fff0b24d');
    c.restore();
    if (opts.mood) {
      box(858, 660, 121, 121, 61, '#fffdf3');
      await pic(atlas[dayData(opts.mood).mood], 865, 664, 108, 108);
    }
    let focus =
      opts.activity && !w.top.length && w.rows.length
        ? `这周做到了「${Array.from(w.rows.at(-1).title || '')
            .slice(0, 16)
            .join('')}」。`
        : headline(w, opts.activity);
    text(focus, 85, 852, 43, green, 915);
    let quote = opts.quote || '和小羊一起，把这一周夹进手账里。';
    const line = Array.from(quote);
    text(line.slice(0, 22).join(''), 85, 918, 36, muted, 910, 'left', 500);
    if (line.length > 22) text(line.slice(22).join(''), 85, 963, 36, muted, 910, 'left', 500);
    for (let i = 0; i < 7; i++) {
      const d = plus(w.start, i),
        x = 145 + 131 * i,
        on = w.active.has(d);
      text('周' + wd[i], x, 1039, 30, muted, 120, 'center', 500);
      box(x - 44, 1064, 88, 76, 29, on ? '#dcebd1' : '#f5f0e4');
      text(
        !validDay(d) ? '—' : finished(d).length || '·',
        x,
        1117,
        39,
        on ? green : '#a18e76',
        75,
        'center',
      );
    }
    const stats = [
      ['完成事项', w.rows.length + ' 件'],
      ['行动天数', w.active.size + ' 天'],
      ['专注时长', w.mins + ' 分钟'],
    ];
    for (let i = 0; i < 3; i++) {
      const x = 229 + i * 310;
      text(stats[i][1], x, 1236, 53, [green, gold, '#406e87'][i], 283, 'center');
      text(stats[i][0], x, 1286, 29, muted, 260, 'center', 500);
    }
    text(
      (opts.names ? S.name + ' 和 ' + S.pet : '小羊手账') + '   /   成长周报',
      540,
      1362,
      28,
      muted,
      856,
      'center',
    );
    if (n === paintNo && dest.isConnected) {
      dest.replaceChildren(cv);
      btn.disabled = false;
      dest.removeAttribute('aria-busy');
    }
  } catch {
    if (n === paintNo) dest.textContent = '画面生成失败，请检查照片或切换到当前小屋。';
  }
}
