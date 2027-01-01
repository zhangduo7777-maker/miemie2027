const ROOM_ITEMS = {
  scarf: {
    name: '青绿软围巾',
    kind: 'wear',
    slot: 'neck',
    art: 'i0',
    cost: 2,
    starter: true,
    desc: '在原来的小领巾上换一条软绒围巾。',
  },
  clip: {
    name: '红花发饰',
    kind: 'wear',
    slot: 'clip',
    art: 'i5',
    cost: 2,
    starter: true,
    desc: '一朵小花固定在羊角旁。',
  },
  hat: {
    name: '春日花草帽',
    kind: 'wear',
    slot: 'head',
    art: 'month4',
    cost: 3,
    desc: '换下原来小黄帽，戴上一顶花草帽。',
  },
  plant: {
    name: '绣球花盆',
    kind: 'furniture',
    slot: 'floor',
    art: 'i21',
    cost: 2,
    starter: true,
    desc: '放在地毯旁边的小花盆。',
  },
  lamp: {
    name: '暖光挂灯',
    kind: 'furniture',
    slot: 'wall',
    art: 'i4',
    cost: 3,
    desc: '在空白木墙前挂起一盏小灯。',
  },
  picture: {
    name: '山野画框',
    kind: 'furniture',
    slot: 'wall',
    art: 'i15',
    cost: 3,
    desc: '挂在那面墙的位置，可以替换挂灯。',
  },
  blanket: {
    name: '拼布小靠垫',
    kind: 'furniture',
    slot: 'floor',
    art: 'i43',
    cost: 4,
    desc: '在地毯旁边铺叠好的软垫，可以替换花盆。',
  },
};
let spriteSeq = 0;
// All shapes share the same local coordinates as the pose joint they belong to.
// No crop rectangles or painted scene remnants are carried on the character.
const catalogue = [
  ['berry', '莓果贝雷帽', 'head', 5, '玫红的帽沿配一片嫩叶'],
  ['sailor', '海风水手帽', 'head', 7, '夏天出发去看海'],
  ['wool', '初雪毛线帽', 'head', 9, '冬日针织帽和绒球'],
  ['acorn', '秋栗小帽', 'head', 6, '带上秋天的栗色'],
  ['crown', '星光小王冠', 'head', 15, '为特别的一天加冕'],
  ['bow', '莓红蝴蝶结', 'neck', 4, '打一个漂亮的结'],
  ['winter', '蓝莓长围巾', 'neck', 7, '蓝白相间的软围巾'],
  ['cape', '蜜桃小斗篷', 'body', 8, '绣着白边的桃红斗篷'],
  ['denim', '蓝莓背带裤', 'body', 9, '两颗黄铜扣子'],
  ['raincoat', '柠檬雨衣', 'body', 8, '下雨也要快乐出门'],
  ['dress', '雏菊裙', 'body', 10, '穿上田野里的小花'],
  ['star', '流星发卡', 'clip', 4, '一颗落在卷角上的星'],
  ['sprout', '两瓣嫩芽', 'clip', 5, '一点点冒出小芽'],
  ['glasses', '蜂蜜圆眼镜', 'eyes', 6, '今晚读一本新书'],
  ['clock', '布谷挂钟', 'wall', 6, '小木屋里的小时光'],
  ['wreath', '春日花环', 'wall', 8, '一圈花瓣迎接春天'],
  ['moon', '弯月夜灯', 'wall', 10, '一小片安静的夜空'],
  ['books', '松木书车', 'floor', 7, '喜欢的书放到一起'],
  ['radio', '薄荷收音机', 'floor', 9, '旋转旋钮，收藏好心情'],
  ['mushroom', '蘑菇凳', 'floor', 6, '森林里的小座位'],
  ['picnic', '野餐篮', 'left', 6, '装着面包与格子布'],
  ['cat', '橘子猫', 'left', 12, '一只喜欢晒太阳的朋友'],
  ['boots', '雨天小靴', 'left', 5, '等一场温柔的雨'],
  ['cactus', '沙漠小花', 'left', 5, '在角落里也能开花'],
  ['stars', '星星灯串', 'ceiling', 12, '把星光带回屋里'],
  ['flags', '花园三角旗', 'ceiling', 8, '给自己办一场庆祝会'],
];
for (const [id, name, slot, cost, desc] of catalogue)
  ROOM_ITEMS[id] = {
    name,
    kind: ['wall', 'floor', 'left', 'ceiling'].includes(slot) ? 'furniture' : 'wear',
    slot,
    cost,
    desc,
  };

const atlas = {},
  outfits =
    'berry clip denim raincoat sailor wool acorn crown mint lavender cocoa ballet glasses pumpkin winter night'.split(
      ' ',
    ),
  outfitNames =
    '草莓派对 蔷薇花冠 蓝莓牛仔 柠檬雨衣 海风水手 雪松围巾 森林邮差 星光王冠 薄荷奶绿 香芋背带 小熊抱抱 桃花芭蕾 读书眼镜 南瓜灯 雪夜颂歌 星星睡衣'.split(
      ' ',
    ),
  furniture =
    'plant books rug lamp bed desk shelf sofa cat tree picture clock tea blanket radio tulip'.split(' '),
  furnitureNames =
    '雏菊花瓶 旧书一摞 草莓地毯 蜂蜜台灯 拼布小床 橡木书桌 藤萝书橱 抹茶沙发 橘子猫 金桔树 田野挂画 布谷挂钟 午后茶具 玫瑰软垫 薄荷收音机 郁金香'.split(
      ' ',
    ),
  poses = 'happy hug neutral tilt sad mad wave sip read tired run drink paint cake travel kitty'.split(
    ' ',
  );
for (let [i, id] of outfits.entries())
  ROOM_ITEMS[id] = {
    name: outfitNames[i],
    kind: 'wear',
    slot: ROOM_ITEMS[id]?.slot || 'body',
    cost: 12 + 2 * i,
  };
for (let [i, id] of furniture.entries())
  ROOM_ITEMS[id] = {
    name: furnitureNames[i],
    kind: 'furniture',
    slot: i == 10 || i == 11 ? 'wall' : 'floor',
    cost: 0,
  };
for (let [id, slot] of Object.entries({
  bluehat: 'head',
  leafhat: 'head',
  pinkbow: 'neck',
  ocean: 'neck',
  socks: 'feet',
  yellow: 'feet',
  sky: 'feet',
}))
  ROOM_ITEMS[id] = { slot, kind: 'wear', name: '旧版装扮' };
const replacement = {
  scarf: 'wool',
  bluehat: 'denim',
  leafhat: 'acorn',
  pinkbow: 'ballet',
  ocean: 'sailor',
  socks: 'berry',
  yellow: 'raincoat',
  sky: 'night',
  hat: 'clip',
  bow: 'ballet',
  cape: 'crown',
  dress: 'mint',
  star: 'night',
  sprout: 'acorn',
  wreath: 'picture',
  moon: 'clock',
  mushroom: 'blanket',
  picnic: 'tea',
  boots: 'books',
  cactus: 'tulip',
  stars: 'picture',
  flags: 'picture',
};

const collectionNames = ['暖木花房', '海边公寓', '月夜阁楼'],
  collections = [furniture, furniture.map((id) => 'sea_' + id), furniture.map((id) => 'moon_' + id)],
  allFurniture = collections.flat();
const collectionTitles = [
  furnitureNames,
  '玻璃花瓶 白帆船 海浪毯 橙子灯 海风小床 玻璃书桌 蓝铁皮柜 沙滩躺椅 小海豹 棕榈树 珊瑚镜 救生圈 柠檬汽水 贝壳靠垫 薄荷风扇 金鱼缸'.split(
    ' ',
  ),
  '星光瓶 魔法书 星盘地毯 弯月灯 天鹅绒床 羽毛笔桌 魔药柜 丝绒椅 黑猫 望远镜 银河画框 星象钟 水晶球 星星抱枕 留声机 地球仪'.split(
    ' ',
  ),
];
for (let k of [1, 2])
  collections[k].forEach(
    (id, i) => (ROOM_ITEMS[id] = { ...ROOM_ITEMS[furniture[i]], name: collectionTitles[k][i] }),
  );
const rootID = (id) => id.replace(/^(sea_|moon_)/, '');

async function loadArt() {
  // The hosted build points to pre-cut images. No image download, Blob
  // conversion or canvas allocation is required before the first render.
  if(typeof MOBILE_ART14!=='undefined'){Object.assign(atlas,MOBILE_ART14);return}
  await Promise.all(
    ['room', 'sea', 'moon', 'coast', 'cosmos', 'sheep', 'dress', 'furn'].map(async (key) => {
      let url = URL.createObjectURL(
        new Blob([Uint8Array.from(atob(ART[key].split(',')[1]), (ch) => ch.charCodeAt(0))], {
          type: 'image/webp',
        }),
      );
      ART[key] = url;
      if (['room', 'sea', 'moon'].includes(key)) return;
      let img = await imgLoad(url),
        size = img.width / 4,
        cv = document.createElement('canvas');
      cv.width = cv.height = Math.floor(size);
      let ctx = cv.getContext('2d');
      for (let i = 0; i < 16; i++) {
        let x = Math.round((i % 4) * size),
          y = Math.round(Math.floor(i / 4) * size),
          id = {
            sheep: poses,
            dress: outfits,
            furn: furniture,
            coast: collections[1],
            cosmos: collections[2],
          }[key][i];
        ctx.clearRect(0, 0, cv.width, cv.height);
        if (key === 'coast' || key === 'cosmos') {
          const rows = key === 'coast' ? [0, 326, 630, 941, 1254] : [0, 303, 624, 942, 1254],
            col = i % 4,
            row = Math.floor(i / 4),
            w = img.width / 1254;
          const left = ([0, 315, 628, 941][col] + 2) * w,
            top = (rows[row] + 2) * w,
            right = ([315, 628, 941, 1254][col] - 2) * w,
            bottom = (rows[row + 1] - 2) * w;
          ctx.drawImage(img, left, top, right - left, bottom - top, 2, 2, cv.width - 4, cv.height - 4);
        } else ctx.drawImage(img, x, y, cv.width, cv.height, 0, 0, cv.width, cv.height);
        atlas[id] = cv.toDataURL('image/webp', 0.94);
      }
    }),
  );
}
const worn = (wear) =>
    Object.values(wear || {})
      .map((id) => replacement[id] || id)
      .find((id) => outfits.includes(id)),
  pic = (id, c = 'artItem', alt = '') =>
    `<img class="${c}" src="${atlas[replacement[id] || id] || atlas.neutral}" draggable="false" alt="${E(alt)}">`,
  sprite = (pose, wear = {}) => portrait(wear),
  artPiece = (id) => pic(id),
  artURI = (s) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
