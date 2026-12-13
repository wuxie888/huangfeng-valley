// Original annotations for a guest in the fictional valley. The images are
// complete public-domain album leaves from The Metropolitan Museum of Art.
const herbs = [
  [
    40133,
    '幽兰',
    '南宋　马麟　兰花',
    ['初来青石岭，分得一锄两畦。', '问师兄山中几时落雨，', '他指了指脚边的水渠。'],
  ],
  [51409, '山茶', '佚名　山茶', ['今晨引泉，山茶开了三朵。', '留一朵压在书里，', '还书时，掌柜就知道我来过。']],
  [
    51742,
    '白荷',
    '佚名　荷花',
    ['巫钧山下，丹字旁有无名石道。', '行至水响处，见白莲一池。', '原来山腹里，也有四时。'],
  ],
]
const memories = [
  [
    41488,
    '天台异松',
    '清　戴本孝　山水',
    ['余初至太岳，遍寻山门不得。', '待山风乍起，令上金字微明，', '方知脚下一溪，原是登山石阶。'],
  ],
  [
    36166,
    '花鸟',
    '清　张熊　花鸟',
    ['采药归来，惊起檐下双雀。', '看园人已收拾行囊，', '却将明日所用的竹篮，留在门边。'],
  ],
]
const $ = (id) => document.getElementById(id)
export function reader(sound, reset, onReturn) {
  const album = $('album'),
    plate = $('plate')
  let pages = herbs,
    index = 0
  function show(i) {
    index = (i + pages.length) % pages.length
    const [id, title, author, lines] = pages[index]
    const key = 'art' + id
    plate.alt = author
    plate.src = window.HFG_embedded?.[key] || './art/' + key + '.webp'
    $('source').textContent = author + '　·　The Met'
    $('botany').textContent = title
    $('folio-name').textContent = pages === herbs ? '草木图' : '山中杂记'
    $('stamp').textContent = pages === herbs ? '药园' : '岳麓'
    $('verse').replaceChildren(
      ...lines.map((line) => {
        const el = document.createElement('p')
        el.textContent = line
        return el
      }),
    )
    $('pageNumber').textContent = index + 1 + ' / ' + pages.length
    const article = album.querySelector('article')
    article.classList.remove('turn')
    void article.offsetWidth
    article.classList.add('turn')
    sound.event('page')
  }
  function shut() {
    album.close()
    reset()
    onReturn()
  }
  $('previousLeaf').onclick = () => show(index - 1)
  $('nextLeaf').onclick = () => show(index + 1)
  $('putAway').onclick = shut
  album.addEventListener('cancel', (e) => {
    e.preventDefault()
    shut()
  })
  album.addEventListener('click', (e) => {
    if (e.target === album) shut()
  })
  album.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      show(index + (e.key === 'ArrowRight' ? 1 : -1))
    }
  })
  return {
    get visible() {
      return album.open
    },
    close: shut,
    open(id) {
      reset()
      pages = id === 'scroll' ? memories : herbs
      show(0)
      album.showModal()
      $('nextLeaf').focus({ preventScroll: true })
    },
  }
}
