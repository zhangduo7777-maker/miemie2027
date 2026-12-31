// The face, outfit and accessory travel as one. Every drawing uses the same 100-unit space.
const pinIDs = ['budPin', 'sunPin', 'cherryPin', 'bowPin', 'starPin', 'shellPin', 'beePin', 'wingPin'],
  pinNames = ['嫩芽夹', '雏菊夹', '樱桃夹', '绸带结', '星星夹', '珍珠贝', '蜜蜂夹', '蓝蝶结'],
  pinPrices = [2, 2, 4, 4, 6, 6, 8, 8];
const pinShapes = [
  `<path d="M48 88 Q54 50 35 34" fill="none" stroke="#577633" stroke-width="7"/><path fill="url(#jade)" d="M48 66Q41 16 7 22Q0 65 48 66ZM48 64Q53 10 94 13Q99 64 48 64Z"/><path d="M28 43L46 64L71 34" stroke="#59924b" fill="none"/>`,
  Array.from(
    { length: 8 },
    (_, j) =>
      `<ellipse transform="rotate(${45 * j} 50 50)" cx="50" cy="24" rx="13" ry="20" fill="url(#milk)"/>`,
  ).join('') +
    `<circle cx="50" cy="50" r="19" fill="url(#gold)"/><path d="M40 46Q42 39 50 40" stroke="#fff9cb" stroke-width="5" fill="none"/>`,
  `<path d="M25 63Q52 45 51 18Q71 40 72 67" fill="none" stroke="#547e44" stroke-width="7"/><path d="M51 20Q82 0 91 22Q73 40 51 20" fill="url(#jade)"/><g fill="url(#rose)"><circle cx="27" cy="66" r="23"/><circle cx="73" cy="70" r="22"/></g><path d="M14 62l6-6m40 8 6-6" stroke="#fff7db" stroke-width="6"/>`,
  `<g fill="url(#rose)"><path d="M48 45L16 79L33 76L40 91L52 51L66 89L73 75L91 78L57 44Z"/><path d="M48 40Q-3 -9 6 58Q8 78 48 53M52 40Q103 -9 94 58Q90 78 52 53"/><circle cx="50" cy="47" r="15"/></g><path d="M16 32Q21 19 32 33M66 33Q82 18 84 32" stroke="#ffc3ce" stroke-width="5" fill="none"/>`,
  `<path fill="url(#gold)" d="M45 10Q50 1 55 10L66 32L91 36Q100 38 92 47L75 62L80 87Q81 95 71 91L50 79L29 91Q19 95 20 86L25 62L8 46Q0 37 11 36L34 32Z"/><path d="M43 33L50 18M15 43L26 42" stroke="#fffce1" stroke-width="6"/>`,
  `<path fill="url(#blush)" d="M35 82Q-8 53 8 37L17 32Q18 12 35 18Q50 0 65 18Q82 14 83 32Q111 45 65 82Z"/><path fill="none" stroke="#d87983" d="M17 32L43 74L35 18M83 32L57 74L65 18"/><circle cx="50" cy="75" r="18" fill="url(#milk)"/>`,
  `<path d="M41 43C-15 6 55-10 50 35C75-8 108 37 58 44" fill="url(#blue)"/><rect x="8" y="36" width="84" height="52" rx="26" fill="url(#gold)"/><path d="M53 38Q41 58 49 86M74 43Q62 60 69 84" fill="none" stroke-width="11"/><circle fill="#4b301c" cx="24" cy="59" r="4"/>`,
  `<path fill="url(#blue)" d="M50 52C-6 -40 -7 70 23 55C-12 82 43 104 50 60C57 104 112 82 77 55C107 70 106 -40 50 52Z"/><path d="M50 40Q52 23 64 20M50 40Q48 23 36 20" fill="none"/><ellipse cx="50" cy="54" rx="7" ry="21" fill="url(#gold)"/><g fill="#fff" stroke="none"><circle cx="18" cy="32" r="6"/><circle cx="82" cy="32" r="6"/></g>`,
];
function miniature(shape) {
  let palettes = {
    jade: ['#effaa8', '#55a04f'],
    gold: ['#fff29f', '#ef991e'],
    rose: ['#ffaba3', '#c63248'],
    milk: ['#fff', '#ffe4b4'],
    blush: ['#fff0e7', '#ff8ba7'],
    blue: ['#eaffff', '#559bd6'],
  };
  return artURI(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="256" height="256"><defs>${Object.entries(
      palettes,
    )
      .map(
        ([k, v]) =>
          `<radialGradient id="${k}" cx="36%" cy="23%" r="80%"><stop stop-color="${v[0]}"/><stop offset="1" stop-color="${v[1]}"/></radialGradient>`,
      )
      .join(
        '',
      )}</defs><g stroke="#85482d" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round">${shape}</g></svg>`,
  );
}
pinIDs.forEach((id, i) => {
  ROOM_ITEMS[id] = { slot: 'pin', kind: 'pin', name: pinNames[i], cost: pinPrices[i] };
  atlas[id] = miniature(pinShapes[i]);
});
function fitting(id) {
  if (pinIDs.includes(id)) return { ...S.wear, pin: id };
  return { ...(S.wear.pin ? { pin: S.wear.pin } : {}), [ROOM_ITEMS[id].slot]: id };
}
const costumeKey = (wear) => worn(wear) || 'hug';
// The left horn (or hood) is at a different height for each hat.
function pinOrigin(id) {
  const [dx, dy] = {
    clip: [6, 8],
    denim: [6, 8],
    sailor: [4, 9],
    wool: [17, 28],
    raincoat: [12, 8],
    crown: [11, 16],
    mint: [9, 10],
    lavender: [6, 6],
    cocoa: [17, -7],
    ballet: [7, 9],
    winter: [6, 9],
    glasses: [3, -4],
    night: [9, 5],
    acorn: [8, 17],
    pumpkin: [10, 18],
  }[id] || [0, 0];
  return [0.085 + dx / 310, 0.175 + dy / 310];
}
function portrait(wear) {
  let id = costumeKey(wear),
    pin = pinIDs.includes(wear.pin) ? pic(wear.pin, 'sheepPin', ROOM_ITEMS[wear.pin].name) : '';
  const [left, top] = pinOrigin(id);
  return `<span class="doll" style="--pin-x:${left * 100}%;--pin-y:${top * 100}%" data-pin="${E(wear.pin || '')}" data-look="${id}">${pic(id, 'actualPet', '小羊')}${pin}</span>`;
}

async function drawPortrait(img, x, y, w, wear=S.wear) {
  // Use the exact two layers shown in the room on every export.
  const { pin } = wear,
    look = costumeKey(wear);
  await img(atlas[look], x, y, w, w);
  const [left, top] = pinOrigin(look);
  if (pinIDs.includes(pin)) await img(atlas[pin], x + left * w, y + top * w, 0.213 * w, 0.213 * w);
}
