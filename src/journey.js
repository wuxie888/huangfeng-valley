// Independent interactions. The travel journal suggests an order, but no
// location, including the vault, is gated by the order of the five entries.
export const errands = [
  {
    id: 'duty',
    name: '百机堂',
    verb: '领差',
    action: '领药园差事',
    hint: '上石阶，到木案前领取差事',
    site: 17,
    center: [167.91, 5.81, -30.19],
    r: 5.1,
    title: '值守木简',
    text: '青石岭下有一处药园，缺人照看。坊市的五行书店里，有本草木图可以借阅。',
  },
  {
    id: 'book',
    name: '五行书店',
    verb: '借书',
    action: '翻阅草木图',
    hint: '走进书店，靠近柜台',
    site: 22,
    center: [277.64, -37.27, -34.51],
    r: 4.41,
    title: '草木图 · 青石岭',
    text: '两畦之间的细渠通着山泉。待泉水浸透根须，开花的灵草就可以入药了。',
  },
  {
    id: 'water',
    name: '百药园',
    verb: '引泉',
    action: '引泉润药',
    hint: '穿过竹门，在两畦之间引泉',
    site: 5,
    center: [-98, -10.73, -23.5],
    r: 9.33,
    title: '百药园 · 花信',
    text: '渠水流过药畦，一穗穗花都开了。取下的灵草已包好，带上它去巫钧山吧。',
  },
  {
    id: 'transport',
    name: '巫钧山',
    verb: '入阵',
    action: '催动传送阵',
    hint: '穿过红光，走到圆阵前',
    site: 19,
    center: [-120, 11, -155],
    r: 6.81,
    title: '岳麓殿',
    text: '白沙尽头，三条石道通向山腹深处。循「丹」字前行，地火就在廊后。',
  },
  {
    id: 'fire',
    name: '丹房',
    verb: '开炉',
    action: '引地火开炉',
    hint: '循「丹」字走到铜炉前',
    site: 21,
    center: [0, -210.25, -137.22],
    r: 10.82,
    title: '开炉 · 丹成',
    text: '丹香散尽，余火渐微。架上的药罐和二楼的藏书，留待下次细看。',
  },
]
export const sights = [
  {
    id: 'wave',
    center: [350, 12.93, -153.6],
    r: 9.65,
    action: '发出传音符',
    title: '绿波洞 · 水幕',
    text: '符火没入瀑布，水声渐轻。穿过水幕，石径尽头向左走，有人已经备好了茶。',
  },
  {
    id: 'tea',
    center: [331.54, 13.01, -188.61],
    r: 5.31,
    action: '品茶听瀑',
    title: '绿波洞 · 清茗',
    text: '茶盏还温着。隔着一重水幕，谷里的鸟雀竟比堂外的瀑布听得更清楚。',
  },
  {
    id: 'study',
    center: [-37, 5.21, -128.63],
    r: 6.24,
    action: '静坐观想',
    title: '传功阁',
    text: '合目听风。三息之间，石室中只剩下衣袖和烛火的声音。',
  },
  {
    id: 'clock',
    center: [68.4, 21.31, -170.98],
    r: 9.48,
    action: '拨动浑仪',
    title: '黄枫殿',
    text: '玉轮转过一度，群峰换了天色。',
  },
  {
    id: 'rest',
    center: [-98, -10.29, -42],
    r: 4.627,
    action: '在竹舍歇息',
    title: '青石岭 · 竹舍',
    text: '小窗外的树影慢慢移过案头。醒来时，药园又是另一番光景。',
  },
  {
    id: 'bell',
    center: [0.5, 27.8, 64.45],
    r: 8.97,
    action: '鸣钟',
    title: '鸣钟桥',
    text: '檐下的钟声沿着石壁传到了山门外。',
  },
  {
    id: 'scroll',
    center: [0.32, -205.94, -146.34],
    r: 4.71,
    action: '阅藏室手卷',
    title: '岳麓殿 · 藏室',
    text: '册页上留着浅浅的批注。借阅可在此静读，原卷须留在室内。',
  },
  {
    id: 'pearl',
    center: [-49.38, -210.15, -53.51],
    r: 8.362,
    action: '点亮玉璧',
    title: '岳麓殿 · 器室',
    text: '玉璧映着石顶的冷光，细小的碎晶沿着铜环逐颗亮起。',
  },
  {
    id: 'lotus',
    center: [49.58, -210.25, -53.35],
    r: 10.2,
    action: '听泉',
    title: '无名泉',
    text: '石隙里传来一声清响。泉水泛起涟漪，池心的白莲慢慢开了。',
  },
  {
    id: 'gem',
    center: [292.66, -37.27, -34.54],
    r: 4.464,
    action: '鉴赏灵石',
    title: '万宝楼',
    text: '四种颜色的灵石摆在漆木架上。掌柜把最透亮的一枚送到了灯下。',
  },
  {
    id: 'herbGate',
    center: [-98, -10.74, -10.41],
    r: 4.16,
    action: '持令开园',
    title: '青石岭 · 百药园',
    text: '白雾已经散开。沿竹舍前的小径往里走，两侧就是灵草。',
  },
]
export const journalKey = 'huangfeng.guests.v3'
const collectible = new Set(errands.map((k) => k.id))
export function readJournal(storage) {
  try {
    const raw = JSON.parse(storage?.getItem(journalKey) || '[]')
    return new Set(Array.isArray(raw) ? raw.filter((x) => collectible.has(x)) : [])
  } catch {
    return new Set()
  }
}
export function entryAt(p, gateOpen = false) {
  let nearest = null,
    weight = 2
  for (const item of [...errands, ...sights]) {
    const [x, y, z] = item.center
    if (Math.abs(p.y - y) > (item.id === 'clock' ? 3.8 : 2.13)) continue
    if (item.id === 'herbGate' && (gateOpen || p.z < -11.91)) continue
    const d = Math.hypot(p.x - x, p.z - z)
    if (d <= item.r && d / item.r < weight) {
      nearest = item
      weight = d / item.r
    }
  }
  return nearest
}
export function journal() {
  let storage = null
  try {
    storage = window.localStorage
  } catch {}
  const stamps = readJournal(storage)
  return {
    stamps,
    next() {
      return errands.find((x) => !stamps.has(x.id))
    },
    record(id) {
      if (!collectible.has(id) || stamps.has(id)) return false
      stamps.add(id)
      try {
        storage?.setItem(journalKey, JSON.stringify([...stamps]))
      } catch {}
      return true
    },
  }
}
