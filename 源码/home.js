const backgrounds = ['room', 'cabin6', 'season60', 'season61', 'season62', 'season63', 'sea', 'moon'],
  pieces = {},
  roomImg = () => ART[backgrounds[S.room]],
  widthOf = (id) =>
    ({ bed: 29, desk: 28, shelf: 28, sofa: 32, tree: 25, rug: 42, picture: 21, clock: 17 })[
      rootID(id)
    ] || 17;
const positions = [
    [22, 74],
    [76, 85],
    [50, 78],
    [85, 61],
    [18, 60],
    [81, 56],
    [14, 41],
    [79, 60],
    [79, 86],
    [86, 47],
    [20, 27],
    [85, 21],
    [65, 86],
    [17, 86],
    [69, 63],
    [81, 77],
  ];
const totalDone = () => records().filter((r) => r.amount >= r.t.n).length;

const roomIDs = [0, 6, 7],
  activeRoom = () => Math.max(0, roomIDs.indexOf(S.room));
let collection = -1;
function layer([id, p], [id2, q]) {
  const level = (id) => (rootID(id) === 'rug' ? 0 : 1);
  return level(id) - level(id2) || p[1] - q[1];
}
function roomChoices() {
  return `<div class="roomChoices">${collectionNames.map((name, i) => B('switchRoom', `<img alt="" src="${ART[backgrounds[roomIDs[i]]]}"><b>${name}</b>`, S.room === roomIDs[i] ? 'chosen' : '', i)).join('')}</div>`;
}
function setRoom(i) {
  let id = roomIDs[i];
  if (id !== S.room) {
    let maps = (S.layouts ??= {});
    maps[S.room] = S.place;
    S.room = id;
    S.place = maps[id] || {};
    delete maps[id];
    if (demo && !Object.keys(S.place).length && !S.roomsSeen?.includes(id)) {
      let slots = i === 1 ? [0, 2, 7, 8, 9, 11] : [0, 2, 6, 8, 9, 11];
      let points =
        i === 1
          ? [
              [30, 74],
              [50, 78],
              [80, 65],
              [72, 85],
              [15, 49],
              [90, 28],
            ]
          : [
              [28, 73],
              [50, 78],
              [14, 44],
              [76, 86],
              [81, 58],
              [85, 22],
            ];
      slots.forEach((k,j)=>{let item=collections[i][k];if(S.owned.includes(item))S.place[item]=[...points[j],0,1]});
    }
    (S.roomsSeen ??= []).push(id);
    S.roomsSeen = [...new Set(S.roomsSeen)];
  }
  collection = i;
  editPlace = '';
  if (S.step === 3) {
    S.name = $('#profile [name=name]').value;
    S.pet = $('#profile [name=pet]').value;
    save();
    $('.roomChoices').outerHTML = roomChoices();
    $('#firstGift').textContent = `完成第一件事，就送你${collectionTitles[i][0]}。`;
  } else commit();
}
actions.switchRoom = (v) => setRoom(+v);
actions.chooseHome = () =>
  pop(
    '换一间小屋',
    roomChoices() + '<p>每间小屋都有自己的布置，换回来还在原位。三套家具可以混着摆。</p>',
  );
actions.collection = (v) => {
  collection = +v;
  render();
};
function greeting() {
  if(S.step<6)return '点点我的耳朵，或者摸摸头。';
  if(page!==4)return sheepLine();
  if(day>today()&&page===0)return '提前写好计划，那天见。';
  let a = tasksOn(day),
    t = a.find((t) => !complete(t, day)),
    o = dayData(day);
  if (o.mood === moods[5] || o.mood === moods[4]) return '我往这边挪一点，靠着我吧。';
  if(S.timer)return '我把灯开好啦，陪你专心一会儿。';
  if(page===4&&editPlace&&S.origins[rootID(editPlace)]?.reason==='入住礼物')return '搬进小家那天，我们就收到了这份礼物。';
  if(page===4&&editPlace&&S.origins[rootID(editPlace)]?.title)return '还记得吗？那天你做了「'+S.origins[rootID(editPlace)].title.slice(0,14)+'」。';
  if(page===4&&S.prizes[S.displayGoal]&&!editPlace)return '墙上挂着我们一起实现的「'+S.prizes[S.displayGoal].title.slice(0,13)+'」。';
  if (page === 4 && !editPlace) return saveFor() ? wishHint() : '今天的小屋，想怎么布置？';

  if (t && done(t, day))
    return `${t.name.slice(0, 12)}，还差 ${+(t.n - done(t, day)).toFixed(2)} ${t.unit || '次'}。`;
  if (saveFor() && money() >= ROOM_ITEMS[saveFor()].cost)
    return '攒够啦，下面就能试穿' + ROOM_ITEMS[saveFor()].name + '。';
  if(a.length&&!t&&minutes(day))return '刚才一起专注了 '+minutes(day)+' 分钟。把今天夹进手账吧。';
  if (a.length && !t) return '清单都打勾啦！今天想贴哪张小贴纸？';
  let note = familiarLine()||dayMemory(day);
  if (note) return note;
  if (t) return `下一件，${t.name.slice(0, 17)}。我陪你。`;
  return `${S.name || '你好'}，今天想从哪件小事开始？`;
}

let lastPose = -1,
  lastTouch = 0,
  lineIndex = 0,
  lastRoom = -1,
  lastLook = '';
const outfitLines = [
  '草莓在帽子上，别一口吃掉我呀。',
  '花冠戴正了吗？我怕惊动那只蜜蜂。',
  '蓝莓牛仔的口袋里，藏了一颗蓝莓。',
  '雨衣穿好啦，找个水洼一起踩？',
  '水手报到！今天的船长是你。',
  '围巾还有一截，分给你刚刚好。',
  '有一封信，收件人是年底的你。',
  '戴上王冠，今天由你来许愿。',
  '猜猜我闻起来像不像薄荷糖？',
  '香芋色的背带，像把晚霞穿在身上。',
  '穿得这么软，正好给你抱一下。',
  '往旁边站一点，我要跳舞了！',
  '书翻到这里了，陪我读一页吗？',
  '南瓜灯亮了，你的糖呢？',
  '雪花落在羊毛里，找不见啦。',
  '我把一小片星空穿来陪你了。',
];
function stage(edit = false, camp = false) {
  let a = Object.entries(S.place).sort(([x, p], [y, q]) => layer([x, p], [y, q]));
  return `<div class="stage ${sceneTone()} ${edit ? 'editing' : 'dailyScene'}"><img class="bg" draggable="false" src="${roomImg()}" alt="小羊的房间">${wallFrame()}${page===4?badge12():''}${a.map(([id, [x, y, angle, scale]]) => `<button type="button" class="${edit ? 'piece' : 'decor'} ${editPlace === id ? 'selected' : ''}" data-a="${edit ? 'selectPiece' : 'origin'}" data-v="${id}" aria-label="${ROOM_ITEMS[id].name}" style="left:${x}%;top:${y}%;width:${widthOf(id) * scale}%;transform:translate(-50%,-50%) rotate(${angle}deg)">${artPiece(id)}</button>`).join('')}${scenePet13(4)}${edit || camp ? '' : B('nav', I('House', 15) + ' 小羊之家', 'visit', 4)}</div>`;
}
function conversation() {
  return `<div class="chat"><b>${E(S.pet)}</b><span class="speech" aria-live="polite">${E(greeting())}</span></div>`;
}
function home() {
  let f = roomTab === 0,
    history = earnHistory(),
    key = collection < 0 ? activeRoom() : collection,
    grid = roomTab===3?'':(f ? collections[key] : roomTab === 2 ? pinIDs : outfits)
      .map((id, i) => {
        let t = ROOM_ITEMS[id],
          owned = S.owned.includes(id),
          on = f ? S.place[id] : roomTab === 2 ? S.wear.pin === id : worn(S.wear) === id;
        return B(
          'item',
          artPiece(id) +
            `<b>${t.name}</b><small>${owned ? (on ? (f ? '正在屋里' : '穿着呢') : f ? '摆进小屋' : '换上') : f ? '未解锁 · '+prize(i,history).hint : saveFor() === id ? '正在攒' : t.cost + ' 币'}</small>`,
          on ? 'on' : owned ? '' : f ? 'locked' : 'forSale',
          id,
        );
      })
      .join('');
  let controls = editPlace
    ? gap(
        B('origin',E(ROOM_ITEMS[editPlace].name)+' · 来历 ›','plain',editPlace),
        `<div class="row">${B('rotate', '旋转', 'soft')}${B('resize', '大小', 'soft')}${B('pack', '收纳', 'soft')}</div>`,
      )
    : `<p>${Object.keys(S.place).length ? '直接拖动家具，点一下可旋转、缩放、收纳。' : '从下方挑一件喜欢的家具吧。'}</p>`;
  return `<div class="layout homelayout"><div class="estate ${away12?"away12":""}">${stage(true)}${conversation()}${gap(B('play12',glyph(12,27)+' 陪小羊玩','plain'),B('away12',away12?'请小羊回来':'请小羊挪一挪','plain'))}${controls}${gap(`<small id="saved">${demo ? '示例仅保留在当前标签页' : storageOK ? '已保存到本机' : '未保存，请备份'}</small>`, B('saveRoom', '保存布置', 'outline'))}${homeRewards()}</div><div>${gap(B('album',I('Gift',16)+' 一起走过的日子 ›','plain'), B('wallet', I('Coins', 16) + money() + ' 绵绵币', 'plain'))}${tabs('roomTab', ['家具', '套装', '配饰','给自己'], roomTab)}${roomTab===3?treatPanel():f ? `<div class="shelfTip">已收集 ${allFurniture.filter(x=>S.owned.includes(x)).length}/48 · ${gift()}</div><div class="palette">${collectionNames.map((s, i) => B('collection', s, key === i ? 'on' : '', i)).join('')}</div>` : wardrobeTip()}${roomTab!==3?`<div class="goods">${grid}</div>`:''}${B('settings', '存档与设置', 'plain wide')}</div></div>`;
}
function initRoom() {}
function wardrobeTip() {
  const ids = roomTab === 2 ? pinIDs : outfits,
    next = ids.includes(saveFor()) ? saveFor() : ids.find((i) => !S.owned.includes(i));
  let count = next ? Math.max(0, Math.ceil((ROOM_ITEMS[next].cost - money()) / 2)) : 0;
  return `<div class="wardTip">已收集 ${ids.filter(id=>S.owned.includes(id)).length}/${ids.length} · ${next ? (count ? `${saveFor() === next ? '正在攒 · ' : ''}再做 ${count} 件事，就能换${ROOM_ITEMS[next].name}。` : `已经够换${ROOM_ITEMS[next].name}了。`) : '这一组收齐啦。'}<small>一套衣服可以配一枚发夹。点已穿戴的物品可取下。</small></div>`;
}
function putOn(id) {
  let pin = pinIDs.includes(id);newWear14=id;
  if (pin && S.wear.pin === id) delete S.wear.pin;
  else if (!pin && worn(S.wear) === id) S.wear = S.wear.pin ? { pin: S.wear.pin } : {};
  else S.wear = fitting(id);
}
function placeItem(id) {
  if (outfits.includes(id) || pinIDs.includes(id)) {
    putOn(id);
    return;
  }

  editPlace = id;
  S.place[id] ??= [...positions[furniture.indexOf(rootID(id))], 0, 1];
}
Object.assign(actions, {
  clearBG() {
    S.room = 0;
    commit();
  },
  saveRoom() {
    editPlace = '';
    commit(demo ? '已暂存示例布置' : '布置已保存到本机');
  },
  roomTab(v) {
    roomTab = +v;lastItemFinal='';
    editPlace = '';
    render();
  },
  item(id) {
    let i = furniture.indexOf(rootID(id));
    if (i >= 0 && !S.owned.includes(id)) {
      pop(
        ROOM_ITEMS[id].name,
        `<div class="preview">${pic(id)}</div><p>${prize(i,earnHistory()).rule}，就能收到三种款式。<br>${prize(i,earnHistory()).hint}，休息几天也能接着攒。</p>${B('nav', '去今天做一件事', 'primary wide', 0)}`,
      );
      return;
    }
    if (S.owned.includes(id)) {
      placeItem(id);lastItemFinal=id;
      commit();
      if (innerWidth < 950) window.scrollTo(0, 0);
      return;
    }
    let t = ROOM_ITEMS[id];
    pop(
      t.name,
      `<div class="preview tryOn">${portrait(fitting(id))}</div><p class="center">${t.kind === 'pin' ? '试戴' : '试穿'}效果 · 需要 ${t.cost} 枚，已有 ${money()} 枚</p>${meter((money() * 100) / t.cost)}<p class="center">每完成一件事攒 2 枚绵绵币</p>${t.cost <= money() ? submit(`用 ${t.cost} 枚换上`) : B('nav', `还差 ${Math.ceil((t.cost - money()) / 2)} 件事 · 去今天`, 'soft wide', 0)}${B('wish', saveFor() === id ? '取消心愿' : saveFor() ? '改攒这一件' : '想攒这一件', 'plain wide', id)}`,
      () => {
        if (t.cost > money() || S.owned.includes(id)) return;
        const recent=earnHistory().rs.filter(r=>r.d<=today()).at(-1);
        S.buys.push({ id, cost: t.cost, d: today(),memory:recent?'最近完成了「'+recent.title+'」':'' });
        S.owned.push(id);
        if (id === S.wish) delete S.wish;
        placeItem(id);lastItemFinal=id;
        commit('已换上');
        react('happy', '你看，' + t.name + '穿在我身上啦！');
        window.scrollTo(0, 0);
      },
    );
  },
  wallet() {
    pop(
      '绵绵币记录 · '+money()+' 枚',
      `<p>初始 ${S.bank} 枚　·　任务完成后每次 +2 枚</p>` +
        S.redeemed.map(x=>gap(B('journal',E(x.name)+(x.cost?'　−'+x.cost:'　免费领取')+'<small>'+x.d+' · 给自己</small>','line',x.d),B('enjoy14',x.enjoy14?'已享用':'待享用','soft',x.id)+B('returnTreat','退回','plain',x.id))).join('')+
        S.buys
          .map((o) =>
            gap(B("origin",ROOM_ITEMS[o.id].name+"　−"+o.cost+" ›","line",o.id), B('refund', '退回', 'plain', o.id)),
          )
          .join('') +
        records()
          .filter((x) => !x.legacy && x.amount >= x.t.n)
          .map((x) => gap(`<small>${md(x.d)} ${E(x.title)}</small>`, '+2'))
          .join(''),
    );
  },
  refund(id) {
    ask('退回装扮？', '装扮将重新上架，绵绵币原数退回。', () => {
      let t = ROOM_ITEMS[id];
      S.owned = S.owned.filter((i) => i !== id);
      delete S.place[id];
      editPlace = '';
      if (S.wear[t.slot] === id) delete S.wear[t.slot];
      S.buys = S.buys.filter((x) => x.id !== id);
      commit();
    });
  },

  selectPiece(id) {
    editPlace = id;
    render();
  },
  rotate() {
    let a = S.place[editPlace];
    a[2] = (a[2] + 15) % 360;
    commit();
  },
  resize() {
    let a = S.place[editPlace];
    a[3] = a[3] >= 1.4 ? 0.6 : a[3] + 0.2;
    commit();
  },
  pack() {
    delete S.place[editPlace];
    editPlace = '';
    commit();
  },
});
function reorder(id, ref) {
  let ids = tasksOn(day).map((x) => x.id),
    i = ids.indexOf(id),
    j = ids.indexOf(ref);
  if (i < 0 || j < 0 || complete(task(id),day)!==complete(task(ref),day)) return;
  ids.splice(i, 1);
  ids.splice(j, 0, id);
  S.orders[day] = ids;
  commit();
}
actions.reorder = (id) => {
  let a = tasksOn(day).filter(x=>complete(x,day)===complete(task(id),day)),
    i = a.indexOf(task(id));
  pop(
    '调整顺序',
    a
      .map((t, j) =>
        B('orderTo', `${j + 1}　${E(t.name)}`, i === j ? 'soft wide' : 'line full', id + '|' + t.id),
      )
      .join(''),
  );
};
actions.orderTo = (v) => reorder(...v.split('|'));
let drag = null,
  dragFence = 0;
document.addEventListener('pointerdown', (e) => {
  let b = e.target.closest('.piece,.grip,.agendaMore');
  if (!b || e.button || drag || past14()) return;
  b.setPointerCapture(e.pointerId);
  drag = {
    b,
    id: b.dataset.v,
    x: e.clientX,
    y: e.clientY,
    p: e.pointerId,
    rect: b.closest('.stage')?.getBoundingClientRect(),
    row: b.closest('.task,.agendaItem'),
  };
});
document.addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.p) return;
  let { b, id, x, y, rect, row } = drag,
    dx = e.clientX - x,
    dy = e.clientY - y;
  if (!drag.moved && Math.hypot(dx, dy) < 5) return;
  drag.moved = true;
  if (rect) {
    let a = S.place[id];
    drag.xy = [
      clamp(a[0] + (dx * 100) / rect.width, 6, 94),
      clamp(a[1] + (dy * 100) / rect.height, 8, 92),
    ];
    b.style.left = drag.xy[0] + '%';
    b.style.top = drag.xy[1] + '%';
  } else {
    row.style.transform = `translateY(${dy}px)`;
    row.classList.add('moving');
  }
});
function endDrag(e) {
  if (!drag || e.pointerId !== drag.p) return;
  let { b, id, row, moved, xy } = drag;
  drag = null;
  if (!moved) return;
  dragFence = performance.now() + 240;
  if (e.type === 'pointercancel' && !xy) return render();
  if (xy) {
    S.place[id].splice(0, 2, ...xy);
    editPlace = id;
    commit(demo ? '示例布置已暂存' : '位置已保存');
  } else {
    let target = document.elementFromPoint(e.clientX, e.clientY)?.closest('.task,.agendaItem');
    if (target) reorder(id, target.dataset.id);
    render();
  }
}
document.addEventListener('pointerup', endDrag);
document.addEventListener('pointercancel', endDrag);
