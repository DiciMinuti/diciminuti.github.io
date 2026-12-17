type Project = { id: string; name: string; tip: string }
const get = (id: string) => document.getElementById(id)!
const list: Project[] = JSON.parse(get('projects-data').textContent!)
const home = get('home')
const viewer = get('viewer')
const guide = document.querySelector('dialog')!
const stage = get('stage')
const loading = get('loading')
const title = document.title
const demoFrames = new Map<string, HTMLIFrameElement>()
let active = -1
let homeScroll = 0

const films = document.querySelectorAll('video')
function playFilm(film: HTMLVideoElement) {
  film.controls = true
  film.parentElement!.querySelector('button')!.hidden = true
  film.focus({ preventScroll: true })
  void film.play().catch(() => { /* Keep native controls available if playback is blocked. */ })
}

for (const film of films) {
  const button = film.parentElement!.querySelector('button')!
  film.controls = false
  button.hidden = false
  button.addEventListener('click', () => playFilm(film))
  film.addEventListener('play', () => {
    for (const other of films) if (other !== film) other.pause()
  })
}

home.querySelector<HTMLAnchorElement>('.film')!.addEventListener('click', event => {
  if (!localClick(event)) return
  event.preventDefault()
  films[0].scrollIntoView({ block: 'center' })
  playFilm(films[0])
})

function render() {
  const index = list.findIndex(p => '#' + p.id === location.hash)
  if (index === active) return
  guide.close()
  const from = list[active]
  if (from) {
    demoFrames.get(from.id)!.hidden = true
    get('guide-' + from.id).hidden = true
  }
  if (active < 0) homeScroll = scrollY
  active = index
  if (index >= 0) films.forEach(film => film.pause())
  home.hidden = index >= 0
  viewer.hidden = index < 0
  if (index < 0) {
    document.title = title
    window.scrollTo(0, homeScroll)
    if (from) document.querySelector<HTMLElement>('[data-project="' + from.id + '"]')?.focus({ preventScroll: true })
    return
  }
  const { id, name, tip } = list[index]
  document.title = name + ' · ' + title.split(' · ')[0]
  get('current').textContent = name
  get('tip').textContent = tip
  get('source').setAttribute('href', 'https://github.com/fi3ld-org/' + id)
  get('guide-' + id).hidden = false

  // Keep the editors mounted when switching projects so a trip back to the
  // index never loses someone's work. Reloading starts an empty session.
  let frame = demoFrames.get(id)
  if (!frame) {
    frame = document.createElement('iframe')
    frame.title = name
    frame.lang = 'en'
    frame.setAttribute('aria-busy', 'true')
    frame.addEventListener('load', function () {
      this.removeAttribute('aria-busy')
      // A slow frame may finish loading after the visitor has moved on.
      if (list[active]?.id === id) loading.hidden = true
    }, { once: true })
    frame.src = '/try/' + id + '/'
    stage.append(frame)
    demoFrames.set(id, frame)
  }
  frame.hidden = false
  loading.hidden = !frame.hasAttribute('aria-busy')
  if (!from) get('current').focus({ preventScroll: true })
}

function switchTo(index: number, push = false) {
  const target = list[(index + list.length) % list.length]
  const url = '#' + target.id
  if (push) history.pushState({ index: true }, '', url)
  else history.replaceState(history.state, '', url)
  render()
}

function localClick(event: MouseEvent) {
  return event.button === 0 && !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey
}

for (const [i, card] of document.querySelectorAll<HTMLAnchorElement>('[data-project]').entries()) {
  card.href = '#' + list[i].id
  card.addEventListener('click', event => {
    if (!localClick(event)) return
    event.preventDefault()
    switchTo(i, true)
  })
}
get('back').addEventListener('click', event => {
  if (!localClick(event)) return
  event.preventDefault()
  if (history.state?.index) history.back()
  else {
    history.replaceState(null, '', location.pathname)
    render()
  }
})
get('prev').addEventListener('click', () => switchTo(active - 1))
get('next').addEventListener('click', () => switchTo(active + 1))
get('info').addEventListener('click', () => {
  guide.showModal()
  guide.scrollTop = 0
})
guide.addEventListener('click', event => {
  if (event.target !== guide) return
  const r = guide.getBoundingClientRect()
  if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) guide.close()
})
// The gallery title or toolbar keeps focus after navigation. Let a first
// horizontal arrow enter the mixtape without picking a track up with Space.
window.addEventListener('keydown', event => {
  if (list[active]?.id !== 'gestures' || guide.open || event.defaultPrevented || event.isComposing ||
      event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
  const tracks = demoFrames.get('gestures')?.contentDocument?.querySelectorAll<HTMLButtonElement>('#tracks button')
  if (!tracks?.length) return
  event.preventDefault()
  tracks[event.key === 'ArrowRight' ? 0 : tracks.length - 1].focus()
})
window.addEventListener('popstate', render)
window.addEventListener('hashchange', render)
render()
