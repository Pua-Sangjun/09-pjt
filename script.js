/**
 * 제공 코드
 */
// 기본 작가, 분류, 도서 데이터 (JavaScript Array)
const categories = categoryRawData
const authors = authorRawData
const books = bookRawData
// 데이터 확인
console.log(categories.length)
console.log(categories[0])
console.log(authors.length)
console.log(authors[0])
console.log(books.length)
console.log(books[0])

/**
 * 대부분의 작업은 script.js에서 진행해도 무방하나 원한다면 js 파일 추가 가능
 * HTML 요소 추가를 위한 `.innerHTML` 사용 금지, 요소의 내용을 비우는 용도로는 사용 가능 (`.innerHTML = ```)
 */




/**
 * F901 도서 목록 출력
 */
const bookListRow = document.querySelector('#book-list-row')

// 커버가 없거나 빈 문자열이면 기본 이미지
const getCover = (book) => book.cover || 'stack-of-books.png'

const createBookCard = (book) => {
  const col = document.createElement('div')
  col.className = 'col-12 col-sm-6 col-md-4 col-lg-3'

  const card = document.createElement('div')
  card.className = 'card h-100 book-card'

  const img = document.createElement('img')
  img.className = 'card-img-top object-fit-contain p-2 book-cover' // 크기는 CSS에서 정한다 (모바일에서는 작게)
  img.loading = 'lazy' // 화면 근처에 올 때만 표지를 불러온다 (src보다 먼저 정해야 한다)
  img.width = 500 // 불러오기 전에 자리를 잡는 비율. 실제 크기는 CSS가 정한다
  img.height = 730
  img.src = getCover(book)
  img.alt = book.title

  const body = document.createElement('div')
  body.className = 'card-body d-flex flex-column'

  const title = document.createElement('h3')
  title.className = 'card-title'
  title.textContent = book.title

  const author = authors.find((a) => a.id === book.authorId)
  const category = categories.find((c) => c.id === book.categoryId)
  const info = document.createElement('p')
  info.className = 'card-text text-muted'
  info.textContent = `${author ? author.name : ''} · ${category ? category.name : ''}`

  const favBtn = document.createElement('button')
  favBtn.type = 'button'
  setFavButton(favBtn, book)
  favBtn.addEventListener('click', (event) => {
    event.stopPropagation() // 찜 버튼을 눌렀을 때 카드 전체의 클릭(상세 열기)까지 실행되지 않게 한다
    toggleFavorite(book, favBtn)
  })

  const detailBtn = document.createElement('button')
  detailBtn.type = 'button'
  detailBtn.className = 'btn btn-sm btn-outline-secondary'
  detailBtn.textContent = '자세히 보냥' // 눌러도 아래 카드 클릭으로 상세가 열린다 (키보드 사용자를 위한 버튼)

  const actions = document.createElement('div')
  actions.className = 'd-flex flex-wrap gap-2 mt-auto'
  actions.append(favBtn, detailBtn)
  // 명세 F901: 카드에 커버 이미지, 제목, 내용(소개)을 보여준다. 길면 CSS로 3줄까지만 보이게 줄인다.
  const desc = document.createElement('p')
  desc.className = 'card-text book-desc'
  desc.textContent = book.description

  body.append(title, info, desc, actions)
  card.append(img, body)
  // 카드 어디를 눌러도 상세 모달이 열린다. 글자를 드래그해서 선택하던 중에는 열지 않는다.
  card.addEventListener('click', () => {
    if (window.getSelection().toString()) return
    showDetails(book)
  })
  col.append(card)
  return col
}

// 결과가 없을 때: 졸고 있는 고양이 + 안내 문구
const createEmptyState = (message) => {
  const box = document.createElement('div')
  box.className = 'empty-state'
  const cat = document.createElement('img')
  cat.src = 'images/cat-sleep.webp'
  cat.alt = '잠자는 고양이'
  const text = document.createElement('p')
  text.textContent = message
  box.append(cat, text)
  return box
}

const renderBooks = (list, row = bookListRow) => {
  row.innerHTML = ''
  list.forEach((book) => row.append(createBookCard(book)))
}



/**
 * F903 탭 전환
 */
const tabContainers = {
  home: document.querySelector('#home-container'),
  create: document.querySelector('#create-container'),
  favorites: document.querySelector('#favorites-container'),
}

const showTab = (name) => {
  Object.entries(tabContainers).forEach(([key, el]) => {
    el.classList.toggle('d-none', key !== name)
    document.querySelector(`#${key}-nav`).classList.toggle('active', key === name)
  })
}

document.querySelector('#home-nav').addEventListener('click', () => showTab('home'))
document.querySelector('#create-nav').addEventListener('click', () => showTab('create'))
// 브랜드 로고를 누르면 Home으로 (href="#"의 맨 위 스크롤 이동은 막는다)
document.querySelector('#brand-link').addEventListener('click', (event) => {
  event.preventDefault()
  showTab('home')
})


/**
 * F902 검색
 */
const searchForm = document.querySelector('#search-form')
const searchInput = document.querySelector('#search-input')

// 검색 기준별로 책에서 비교할 문자열을 꺼낸다.
const searchTargets = {
  title: (book) => book.title,
  author: (book) => authors.find((a) => a.id === book.authorId)?.name ?? '',
  category: (book) => categories.find((c) => c.id === book.categoryId)?.name ?? '',
}

// 지금 검색창의 내용(검색어와 기준)대로 Home 목록을 그린다.
// 검색어가 비어 있으면 전체 목록(페이지네이션 포함)을 보여준다.
const applySearch = () => {
  const keyword = searchInput.value.trim()
  if (!keyword) {
    renderHome()
    return
  }
  const type = searchForm.elements['search-type'].value
  const result = books.filter((book) => searchTargets[type](book).includes(keyword))
  pagingNav.classList.add('d-none')
  renderBooks(result)
  if (result.length === 0) {
    bookListRow.append(createEmptyState('그런 책은 없다냥… 🐾'))
  }
}

// 버튼 클릭이나 Enter: 명세대로 검색어가 비어 있으면 alert를 띄운다.
searchForm.addEventListener('submit', (event) => {
  event.preventDefault()
  if (!searchInput.value.trim()) {
    alert('검색어를 입력하세요.')
    return
  }
  applySearch()
})

// 실시간 검색: 입력하거나 검색 기준을 바꿀 때마다 바로 목록을 갱신한다. (이때는 alert를 띄우지 않는다)
searchInput.addEventListener('input', applySearch)
searchForm.querySelectorAll('input[name="search-type"]').forEach((radio) => radio.addEventListener('change', applySearch))

document.querySelector('#search-reset').addEventListener('click', () => {
  searchForm.reset()
  renderHome()
})


/**
 * F904 도서 추가
 */
const createForm = document.querySelector('#create-form')
const createErrors = document.querySelector('#create-book-errors')

// 이름으로 항목을 찾고, 없으면 마지막 id + 1로 새로 추가해 id를 돌려준다.
const findOrAddId = (list, name) => {
  const found = list.find((item) => item.name === name)
  if (found) return found.id
  const id = (list.length ? list[list.length - 1].id : 0) + 1
  list.push({ id, name })
  return id
}

createForm.addEventListener('submit', (event) => {
  event.preventDefault()
  createErrors.innerHTML = ''

  const title = document.querySelector('#title-input').value.trim()
  const authorName = document.querySelector('#author-input').value.trim()
  const img = document.querySelector('#img-input').value.trim()
  const description = document.querySelector('#desc-input').value.trim()
  const categoryName = document.querySelector('#category-input').value.trim()

  const errors = []
  if (!title) errors.push('제목을 써주냥')
  if (!authorName) errors.push('작가를 써주냥')
  if (!description) errors.push('소개를 써주냥')
  if (!categoryName) errors.push('분류를 써주냥')
  if (errors.length) {
    errors.forEach((message) => {
      const li = document.createElement('li')
      li.textContent = message
      createErrors.append(li)
    })
    return
  }

  books.unshift({
    title,
    description,
    cover: img.startsWith('http') ? img : '',
    authorId: findOrAddId(authors, authorName),
    categoryId: findOrAddId(categories, categoryName),
  })
  createForm.reset()
  showTab('home')
  // 새 책은 목록 맨 앞에 들어가므로, 남은 검색어를 지우고 1페이지를 그려 바로 보이게 한다.
  searchForm.reset()
  renderHome(1)
})


/**
 * F905 즐겨찾기
 */
const favorites = new Set() // 즐겨찾기한 book 객체 참조
const favoritesRow = document.querySelector('#favorites-list-row')

// 즐겨찾기 상태에 따라 버튼 문구와 색을 바꾼다.
function setFavButton(btn, book) {
  const on = favorites.has(book)
  btn.textContent = on ? '💔 찜 취소' : '🐾 찜하기'
  btn.className = `btn btn-sm ${on ? 'btn-primary' : 'btn-outline-primary'}`
}

const renderFavorites = () => {
  renderBooks([...favorites], favoritesRow)
  if (favorites.size === 0) {
    favoritesRow.append(createEmptyState('즐겨찾기에 추가한 도서가 나열됩니다. 🐱'))
  }
}

function toggleFavorite(book, btn) {
  if (favorites.has(book)) favorites.delete(book)
  else favorites.add(book)
  setFavButton(btn, book)
  // 즐겨찾기 탭에서 취소하면 목록 갱신, 비면 Home으로 이동
  if (!tabContainers.favorites.classList.contains('d-none')) {
    renderFavorites()
    applySearch()
    if (favorites.size === 0) {
      showTab('home')
    }
  }
}

document.querySelector('#favorites-nav').addEventListener('click', () => {
  renderFavorites()
  showTab('favorites')
})


/**
 * F906 상세 모달
 */
const detailsModal = document.querySelector('#book-details-modal')

function showDetails(book) {
  const author = authors.find((a) => a.id === book.authorId)
  document.querySelector('#modal-title').textContent = `${book.title} · ${author ? author.name : ''}`
  const img = document.querySelector('#modal-img')
  img.src = getCover(book)
  img.alt = book.title
  document.querySelector('#modal-desc').textContent = book.description
  // 코드로 연 모달은 Bootstrap이 포커스를 되돌려주지 않으므로, 닫히면 열 때의 위치로 돌려놓는다.
  const opener = document.activeElement
  detailsModal.addEventListener('hidden.bs.modal', () => opener.focus(), { once: true })
  bootstrap.Modal.getOrCreateInstance(detailsModal).show()
}


/**
 * F907 페이지네이션
 */
const PAGE_SIZE = 12
const pagingNav = document.querySelector('#paging-nav')
const pagination = pagingNav.querySelector('ul')
let currentPage = 1

// 현재 페이지 ±2와 처음/끝만 남기고 사이는 '...'로 줄인다.
const getPageItems = (total, current) => {
  const items = []
  for (let p = 1; p <= total; p++) {
    if (p === 1 || p === total || Math.abs(p - current) <= 2) items.push(p)
    else if (items[items.length - 1] !== '...') items.push('...')
  }
  return items
}

const createPageItem = (label, { page, active = false, disabled = false }) => {
  const li = document.createElement('li')
  li.className = `page-item${active ? ' active' : ''}${disabled || page === null ? ' disabled' : ''}`
  const btn = document.createElement('button')
  btn.type = 'button'
  btn.className = 'page-link'
  btn.textContent = label
  btn.disabled = disabled || page === null
  if (page !== null && !disabled) btn.addEventListener('click', () => renderHome(page))
  li.append(btn)
  return li
}

// Home 전체 목록 렌더: 해당 페이지 12권 + 페이지 버튼
function renderHome(page = currentPage) {
  const totalPages = Math.max(1, Math.ceil(books.length / PAGE_SIZE))
  currentPage = Math.min(page, totalPages)
  renderBooks(books.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE))

  pagination.innerHTML = ''
  pagingNav.classList.toggle('d-none', books.length < PAGE_SIZE)
  if (books.length < PAGE_SIZE) return
  pagination.append(createPageItem('이전', { page: currentPage - 1, disabled: currentPage === 1 }))
  getPageItems(totalPages, currentPage).forEach((p) =>
    pagination.append(createPageItem(p, { page: p === '...' ? null : p, active: p === currentPage })))
  pagination.append(createPageItem('다음', { page: currentPage + 1, disabled: currentPage === totalPages }))
}

/**
 * 장난감 놓아 주기: 장난감을 끌어다 바닥에 놓으면, 그 자리 구역의 고양이가 와서 논다.
 */
const hero = document.querySelector('.hero')
const TOY_BOTTOM_MIN = 10 // 장난감이 놓일 수 있는 바닥 높이 범위(px, 배너 아래 기준)
const TOY_BOTTOM_MAX = 95

document.querySelectorAll('.toy').forEach((toy) => {
  toy.addEventListener('pointerdown', (e) => {
    e.preventDefault()
    toy.setPointerCapture(e.pointerId) // 커서가 장난감 밖으로 나가도 이벤트를 계속 받는다
    wanderCats.forEach((c) => c.cancelPlay(toy)) // 놀고 있던 고양이는 장난감을 빼앗기면 그만둔다
    const h = hero.getBoundingClientRect()
    const t = toy.getBoundingClientRect()
    const grabX = e.clientX - t.left
    const grabY = e.clientY - t.top
    const origin = { left: toy.style.left, bottom: toy.style.bottom }
    toy.classList.add('dragging')
    toy.style.bottom = 'auto'

    const move = (ev) => {
      toy.style.left = `${ev.clientX - grabX - h.left - hero.clientLeft}px`
      toy.style.top = `${ev.clientY - grabY - h.top - hero.clientTop}px`
    }
    const up = (ev) => {
      toy.removeEventListener('pointermove', move)
      toy.removeEventListener('pointerup', up)
      toy.classList.remove('dragging')
      const inside = ev.clientX >= h.left && ev.clientX <= h.right && ev.clientY >= h.top && ev.clientY <= h.bottom
      toy.style.top = ''
      if (!inside) { // 방 밖에 놓으면 원래 자리로 돌아간다
        toy.style.left = origin.left
        toy.style.bottom = origin.bottom
        return
      }
      // 바닥 위로 자리를 보정해서 놓는다 (left는 %로 저장해야 창 크기가 바뀌어도 위치가 유지된다)
      const w = toy.offsetWidth
      const hgt = toy.offsetHeight
      const x = Math.min(Math.max(ev.clientX - grabX - h.left - hero.clientLeft, 0), hero.clientWidth - w)
      const bottom = hero.clientHeight - (ev.clientY - grabY - h.top - hero.clientTop) - hgt
      toy.style.left = `${(x / hero.clientWidth) * 100}%`
      toy.style.bottom = `${Math.min(Math.max(bottom, TOY_BOTTOM_MIN), TOY_BOTTOM_MAX)}px`
      // 장난감이 놓인 자리의 구역 고양이부터, 바쁘면 가까운 순서대로 시도한다
      const ratio = (x + w / 2) / hero.clientWidth
      const byDistance = [...wanderCats].sort((a, b) =>
        Math.abs((a.zone[0] + a.zone[1]) / 2 - ratio) - Math.abs((b.zone[0] + b.zone[1]) / 2 - ratio))
      byDistance.some((c) => c.play(toy))
    }
    toy.addEventListener('pointermove', move)
    toy.addEventListener('pointerup', up)
  })
})

// 모든 const/let이 선언된 뒤에 첫 렌더를 한다.
renderHome()


/**
 * 돌아다니는 아기 고양이들: 화면을 어슬렁거리다가, 쓰다듬으면(커서를 문지르면) 좋아한다.
 * 고양이마다 품종(그림), 크기, 속도가 다르고 서로 독립적으로 움직인다.
 */
// 요소 위에 말풍선/하트를 잠깐 띄웠다가 사라지게 한다. (돌아다니는 고양이와 쓰다듬기 영역이 같이 쓴다)
const floatUp = (anchor, text, className) => {
  const el = document.createElement('span')
  el.className = className
  el.textContent = text
  const r = anchor.getBoundingClientRect()
  el.style.left = `${r.left + r.width / 2 + (Math.random() - 0.5) * 50}px`
  el.style.top = `${r.top + 5}px`
  document.body.append(el)
  el.addEventListener('animationend', () => el.remove())
}

// 고양이 품종(skin)마다 앉기/엎드리기/자기/걷기 4컷 그림이 따로 있다. 파일 이름: images/cats/<skin>-sit.webp 등
const catSprites = (skin) => ({
  sit: `images/cats/${skin}-sit.webp`,
  walk: [1, 2, 3, 4].map((n) => `images/cats/${skin}-walk-${n}.webp`),
})

const wanderCats = [] // 돌아다니는 고양이들 (장난감을 놓아 줄 때 어느 고양이가 놀러 갈지 고른다)

const createWanderCat = ({ name, skin, height, speed, startDelay, zone }) => {
  const SIZE = Math.round(height * 1.2) // 시작 위치 계산용 폭(고양이 크기에 비례)
  const home = document.querySelector('.hero-floor') // 고양이들이 걷는 바닥(배너 아래쪽)
  // zone = [시작, 끝] (바닥 폭의 비율). 고양이마다 자기 구역 안에서만 돌아다녀서 서로 겹치지 않는다.
  const GAP = 10 // 구역 사이 여유 (자세가 바뀌면 폭이 조금 달라지므로)
  const zoneLeft = () => home.clientWidth * zone[0] + GAP
  const zoneRight = () => home.clientWidth * zone[1] - GAP
  const SPEED = speed // 걷는 속도(px/초)
  const sprites = catSprites(skin)
  const REST = sprites.sit
  // 걸음 동작 4컷을 번갈아 보여줘서 다리가 실제로 움직이게 한다.
  const WALK_FRAMES = sprites.walk
  WALK_FRAMES.forEach((src) => { new Image().src = src }) // 미리 불러오기
  const cat = document.createElement('img')
  cat.className = 'wander-cat'
  cat.alt = `돌아다니는 아기 고양이 ${name}`
  cat.src = REST
  cat.draggable = false
  cat.style.height = `${height}px`
  home.append(cat)

  let facing = 1 // 1 = 오른쪽, -1 = 왼쪽
  let petting = false
  let strokeDist = 0 // 쓰다듬은 누적 거리
  let lastX = null
  let wanderTimer = null
  let calmTimer = null
  let lastHeart = 0
  let walkTimer = null
  let frame = 0
  let playing = false // 장난감으로 노는 중
  let toyEl = null
  let playTimer = null
  let endTimer = null

  const startWalkAnim = () => {
    cat.classList.add('walking')
    if (walkTimer) return
    cat.src = WALK_FRAMES[0]
    walkTimer = setInterval(() => {
      frame = (frame + 1) % WALK_FRAMES.length
      cat.src = WALK_FRAMES[frame]
    }, 130)
  }
  const stopWalkAnim = () => {
    clearInterval(walkTimer)
    walkTimer = null
    cat.classList.remove('walking')
  }

  const setPos = (x, y) => {
    cat.style.left = `${x}px`
    cat.style.top = `${y}px`
  }
  const face = (dir) => {
    facing = dir
    cat.style.setProperty('--flip', dir)
  }

  // 말풍선과 하트는 고양이 위치에 잠깐 떴다 사라진다.
  const popup = (text, className) => floatUp(cat, text, className)

  // (x, y)까지 걸어가고, 도착하면 앉아서 onArrive를 실행한다. (좌표는 바닥 기준)
  const walkTo = (x, y, onArrive) => {
    clearTimeout(wanderTimer)
    const dist = Math.hypot(x - cat.offsetLeft, y - cat.offsetTop)
    face(x >= cat.offsetLeft ? 1 : -1)
    startWalkAnim()
    cat.style.transitionDuration = `${dist / SPEED}s`
    setPos(x, y)
    wanderTimer = setTimeout(() => {
      stopWalkAnim()
      cat.src = REST // 도착하면 앉아서 쉰다
      onArrive()
    }, (dist / SPEED) * 1000)
  }

  const wander = () => {
    clearTimeout(wanderTimer)
    if (petting || playing) return
    // 자기 구역 안에서만 돌아다닌다
    const minX = zoneLeft()
    const maxX = Math.max(minX, zoneRight() - cat.offsetWidth)
    const maxY = Math.max(0, home.clientHeight - cat.offsetHeight - 4)
    // 도착하면 잠깐 쉬었다가 다시 출발
    walkTo(minX + Math.random() * (maxX - minX), Math.random() * maxY, () => {
      wanderTimer = setTimeout(wander, 1500 + Math.random() * 3000)
    })
  }

  // ----- 장난감 놀이: 놓아 준 장난감 옆으로 걸어가서 폴짝폴짝 논다 -----
  const endPlay = (resume = true) => {
    clearInterval(playTimer)
    clearTimeout(endTimer)
    clearTimeout(wanderTimer)
    cat.classList.remove('playing')
    if (toyEl) toyEl.classList.remove('played')
    playing = false
    toyEl = null
    if (resume) wanderTimer = setTimeout(wander, 800)
  }

  const startPlay = () => {
    cat.classList.add('playing')
    toyEl.classList.add('played')
    popup(toyEl.dataset.say || '냥냥!', 'cat-bubble')
    playTimer = setInterval(() => popup('💗', 'cat-heart'), 1300)
    endTimer = setTimeout(endPlay, 6000 + Math.random() * 2500) // 한참 놀다가 질리면 떠난다
  }

  // 장난감(toy) 쪽으로 간다. 바쁘면(쓰다듬는 중, 이미 노는 중) false.
  const goPlay = (toy) => {
    if (petting || playing) return false
    playing = true
    toyEl = toy
    const h = home.getBoundingClientRect()
    const t = toy.getBoundingClientRect()
    const toyCx = t.left + t.width / 2 - h.left - home.clientLeft
    const toyBottom = t.bottom - h.top - home.clientTop
    const w = cat.offsetWidth
    // 장난감 위에 서지 않고, 지금 있는 쪽 옆에 선다
    const side = cat.offsetLeft + w / 2 < toyCx ? -1 : 1
    const minX = zoneLeft()
    const x = Math.min(Math.max(toyCx + side * (t.width / 2 + w / 2 - 8) - w / 2, minX), Math.max(minX, zoneRight() - w))
    const y = Math.min(Math.max(toyBottom - cat.offsetHeight, 0), Math.max(0, home.clientHeight - cat.offsetHeight - 4))
    walkTo(x, y, () => {
      face(toyCx >= x + w / 2 ? 1 : -1) // 장난감 쪽을 본다
      startPlay()
    })
    return true
  }
  cat.play = goPlay
  cat.cancelPlay = (toy) => { if (playing && toyEl === toy) { stopWalkAnim(); endPlay() } }
  cat.zone = zone

  const startPetting = () => {
    if (petting) return
    if (playing) endPlay(false) // 놀다가도 쓰다듬으면 놀이를 멈춘다
    petting = true
    clearTimeout(wanderTimer)
    // 걷던 자리에서 멈춘다: 현재 위치를 고정해 transition을 끊는다.
    // 현재 위치는 transition 중간값이라 offset 값이 아니라 화면 좌표에서 배너 기준으로 다시 계산한다.
    const r = cat.getBoundingClientRect()
    const h = home.getBoundingClientRect()
    cat.style.transitionDuration = '0s'
    setPos(r.left - h.left - home.clientLeft, r.top - h.top - home.clientTop)
    stopWalkAnim()
    cat.classList.add('petted')
    cat.src = REST // 쓰다듬을 때도 평소의 앉은 모습 그대로 (걷던 중이었다면 멈춰 앉는다)
    popup('골골골…', 'cat-bubble')
  }

  const stopPetting = () => {
    petting = false
    strokeDist = 0
    cat.classList.remove('petted')
    cat.src = REST
    clearTimeout(wanderTimer)
    wanderTimer = setTimeout(wander, 800)
  }

  // 커서가 고양이 위에서 좌우로 문질러지면 쓰다듬는 것으로 본다.
  cat.addEventListener('pointermove', (e) => {
    if (lastX !== null) strokeDist += Math.abs(e.clientX - lastX) + Math.abs(e.movementY || 0) * 0.5
    lastX = e.clientX
    if (strokeDist > 60) startPetting()
    if (!petting) return
    // 손 쪽으로 머리를 살짝 기댄다
    const r = cat.getBoundingClientRect()
    const lean = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width / 2)))
    cat.style.setProperty('--lean', `${lean * 8}px`)
    cat.style.setProperty('--tilt', `${lean * 6}deg`)
    const now = performance.now()
    if (now - lastHeart > 350) {
      lastHeart = now
      popup('💗', 'cat-heart')
    }
    clearTimeout(calmTimer)
    calmTimer = setTimeout(stopPetting, 1500) // 손을 멈추면 만족하고 떠난다
  })
  cat.addEventListener('pointerleave', () => {
    lastX = null
    strokeDist = 0
    clearTimeout(calmTimer)
    if (petting) calmTimer = setTimeout(stopPetting, 600)
  })
  cat.addEventListener('click', () => {
    if (!petting) popup(`${name}: 냥?`, 'cat-bubble')
  })

  // 움직임을 줄이는 설정이면 돌아다니지 않고 제자리에 앉아 있는다.
  const startX = zoneLeft() + Math.max(0, (zoneRight() - zoneLeft() - SIZE) / 2)
  const startY = Math.max(0, home.clientHeight - height - 4)
  setPos(startX, startY)
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    wanderTimer = setTimeout(wander, startDelay)
  }
  wanderCats.push(cat)
  return cat
}


/**
 * 소품 위 고양이 쓰다듬기: 깨어 있는 고양이는 쓰다듬을 수 있고, 자는 고양이는 말린다.
 */
const makePettable = (el, { name, sleeping, say }) => {
  let lastX = null
  let strokeDist = 0
  let petting = false
  let calmTimer = null
  let lastHeart = -Infinity // 0으로 두면 페이지를 연 직후에는 쿨다운에 걸려 반응하지 않는다
  let lastScold = -Infinity
  const stop = () => {
    petting = false
    strokeDist = 0
    el.classList.remove('petting')
  }

  el.addEventListener('pointermove', (e) => {
    if (lastX !== null) strokeDist += Math.abs(e.clientX - lastX) + Math.abs(e.movementY || 0) * 0.5
    lastX = e.clientX
    if (strokeDist <= 60) return
    const now = performance.now()
    if (sleeping) {
      // 자는 아이는 쓰다듬지 않고 조용히 하라고 알려 준다
      if (now - lastScold > 2000) {
        lastScold = now
        floatUp(el, `${name}: 쉿! 자는 중이에요 💤`, 'cat-bubble')
      }
      strokeDist = 0
      return
    }
    if (!petting) {
      petting = true
      el.classList.add('petting')
      floatUp(el, `${name}: ${say}`, 'cat-bubble')
    }
    if (now - lastHeart > 350) {
      lastHeart = now
      floatUp(el, '💗', 'cat-heart')
    }
    clearTimeout(calmTimer)
    calmTimer = setTimeout(stop, 1500) // 손을 멈추면 만족하고 가만히 있는다
  })
  el.addEventListener('pointerleave', () => {
    lastX = null
    strokeDist = 0
    clearTimeout(calmTimer)
    if (petting) calmTimer = setTimeout(stop, 600)
  })
}

/**
 * 오늘의 냥이들: 냥이 도감 12종 중 8마리를 무작위로 뽑아서 방의 자리마다 앉힌다.
 * 페이지를 열 때(새로고침할 때)마다 다른 냥이들이 놀러 온다.
 */
const catBook = [
  { id: 'russian-blue', name: '러시안블루', desc: '조용하고 낯을 가리지만, 한 번 마음을 열면 껌딱지가 돼요.' },
  { id: 'scottish-fold', name: '스코티시폴드', desc: '접힌 귀가 매력! 느긋하고 순해서 누구에게나 사랑받아요.' },
  { id: 'ragdoll', name: '랙돌', desc: '안으면 인형처럼 축 늘어지는 순둥이 대형묘예요.' },
  { id: 'bengal', name: '벵갈', desc: '표범 무늬! 활발해서 장난감 놀이를 정말 좋아해요.' },
  { id: 'maine-coon', name: '메인쿤', desc: '덩치는 크지만 마음은 부드러운 젠틀 자이언트예요.' },
  { id: 'munchkin', name: '먼치킨', desc: '짧은 다리로 총총 뛰어다니는 귀염둥이예요.' },
  { id: 'abyssinian', name: '아비시니안', desc: '호기심 대장! 높은 곳에 올라가는 걸 좋아해요.' },
  { id: 'korean-shorthair', name: '코숏(고등어)', desc: '우리나라 대표 고양이. 튼튼하고 똑똑하고 적응력이 좋아요.' },
  { id: 'siamese', name: '샴', desc: '파란 눈의 수다쟁이. 사람을 졸졸 따라다니며 말을 걸어요.' },
  { id: 'orange', name: '치즈냥', desc: '먹는 걸 제일 좋아하는 장난꾸러기. 사람을 잘 따라요.' },
  { id: 'black', name: '턱시도', desc: '말수는 적지만 쓰다듬어 주면 제일 크게 골골거려요.' },
  { id: 'calico', name: '삼색이', desc: '새침해 보여도 사실은 호기심 대장이에요.' },
]
const PURRS = ['그르릉~', '미야옹~', '…골골', '냥~']

const shuffle = (list) => {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// 걷는 자리 3곳 (바닥을 3구역으로 나눠 쓴다)
const walkerSlots = [
  { height: 115, speed: 70, startDelay: 1500, zone: [0, 1 / 3] },
  { height: 105, speed: 85, startDelay: 2500, zone: [1 / 3, 2 / 3] },
  { height: 100, speed: 55, startDelay: 3800, zone: [2 / 3, 1] },
]
// 소품 위 자리 5곳. x(가운데 위치), bottom, w(최대 폭), h(최대 높이)는 소품 그림 크기에 대한 %이다.
// 폭만 정하면 동그랗게 말고 자는 그림처럼 세로로 큰 고양이가 배너 밖으로 나가서, 높이도 함께 제한한다.
// front는 고양이 앞을 가리는 소품 부분(위, 아래 %)이다.
const propSlots = [
  { prop: 'tower', pose: 'sleep', sleeping: true, x: 47, bottom: 76, w: 68, h: 36, front: [18, 34] },
  { prop: 'tower', pose: 'loaf', x: 74, bottom: 41, w: 48, h: 28 },
  { prop: 'box', pose: 'sit', x: 50, bottom: 45, w: 68, h: 94, front: [33, 100] },
  { prop: 'basket', pose: 'sleep', sleeping: true, x: 50, bottom: 36, w: 66, h: 95, front: [46, 100] },
  { prop: 'post', pose: 'loaf', x: 50, bottom: 80, w: 92, h: 46 },
]

const placeOnProp = (slot, cat) => {
  const wrap = document.querySelector(`.prop-wrap[data-prop="${slot.prop}"]`)
  const img = document.createElement('img')
  img.className = 'prop-cat'
  img.src = `images/cats/${cat.id}-${slot.pose}.webp`
  img.alt = `${slot.prop === 'basket' ? '바구니' : slot.prop === 'box' ? '상자' : '소품'}에 있는 ${cat.name}`
  img.draggable = false
  if (slot.sleeping) img.classList.add('sleeping') // 자는 고양이는 마우스를 올리면 금지(🚫) 커서가 나온다
  img.style.left = `${slot.x}%`
  img.style.bottom = `${slot.bottom}%`
  // 폭과 높이 중 먼저 닿는 쪽에서 멈추고, 가로세로 비율은 그대로 유지된다.
  img.style.maxWidth = `${slot.w}%`
  img.style.maxHeight = `${slot.h}%`
  wrap.append(img)
  if (slot.front) {
    // 소품의 앞쪽 테두리를 고양이 위에 한 번 더 겹쳐서, 고양이가 안에 들어가 있는 것처럼 보이게 한다.
    const front = wrap.querySelector('img').cloneNode()
    front.className = 'prop-front'
    front.alt = ''
    front.style.clipPath = `inset(${slot.front[0]}% 0 ${100 - slot.front[1]}% 0)`
    wrap.append(front)
  }
  makePettable(img, { name: cat.name, sleeping: !!slot.sleeping, say: PURRS[Math.floor(Math.random() * PURRS.length)] })
}

// 좁은 화면에서는 걷는 고양이를 작게 만든다 (바닥과 소품도 CSS에서 작아진다)
const mq = (q) => window.matchMedia(q).matches
const walkerScale = !mq('(max-width: 1199px)') ? 1 : !mq('(min-width: 600px)') ? 0.7 : mq('(min-width: 900px)') ? 0.86 : 0.75
const todayCats = shuffle(catBook).slice(0, walkerSlots.length + propSlots.length)
const seatOrder = shuffle([...walkerSlots.map((s) => ({ walker: s })), ...propSlots.map((s) => ({ prop: s }))])
seatOrder.forEach((seat, i) => {
  const cat = todayCats[i]
  if (seat.walker) createWanderCat({ name: cat.name, skin: cat.id, ...seat.walker, height: Math.round(seat.walker.height * walkerScale) })
  else placeOnProp(seat.prop, cat)
})

// 카드: 오늘 방에 있는 냥이들, 그리고 도감(오늘 방에 없는 냥이들)
const setupCatCards = (cats, row, descEl, intro) => {
  cats.forEach((cat) => {
    const card = document.createElement('button')
    card.type = 'button'
    card.className = 'roster-card'
    const img = document.createElement('img')
    img.loading = 'lazy' // 접혀 있는 도감의 그림은 펼칠 때 불러온다
    img.width = 80
    img.height = 80
    img.src = `images/cats/${cat.id}-sit.webp`
    img.alt = cat.name
    const name = document.createElement('span')
    name.textContent = cat.name
    card.append(img, name)
    card.addEventListener('click', () => {
      row.querySelectorAll('.roster-card').forEach((c) => c.classList.toggle('active', c === card))
      descEl.textContent = `${cat.name}: ${cat.desc}`
    })
    row.append(card)
  })
  descEl.textContent = intro
}

setupCatCards(todayCats, document.querySelector('#roster-row'), document.querySelector('#roster-desc'),
  `도감의 ${catBook.length}종 중 ${todayCats.length}마리가 오늘 놀러 왔어요. 새로고침하면 다른 냥이들이 올지도 몰라요 🎲`)
// 도감에는 오늘 방에 있는 냥이를 빼고, 오늘 쉬고 있는 냥이들만 보여준다. (새로고침하면 만날 수도 있다)
const restingCats = catBook.filter((cat) => !todayCats.includes(cat))
setupCatCards(restingCats, document.querySelector('#breed-row'), document.querySelector('#breed-desc'),
  `오늘은 쉬는 냥이 ${restingCats.length}종이에요. 눌러보면 특징을 알려줘요 📖`)
