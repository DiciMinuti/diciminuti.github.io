import { author, github, linkedin, fi3ld, source, projects } from './projects.mjs'

const arrow = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 13 13 3M4 3h9v9"/></svg>'
const back = '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M17 10H3m6-6-6 6 6 6"/></svg>'
const left = '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="m11 4-5 5 5 5"/></svg>'
const info = '<svg width="19" height="19" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8"/><path d="M10 14v-4h-1m1-3.5v-.2"/></svg>'
const close = '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M5 15 15 5"/></svg>'
const external = (url, title) => '<a class="out" href="' + url + '" target="_blank" rel="noopener noreferrer">' + title + arrow + '</a>'
function player(id, title, duration, language, image) {
  return `<div class="movie" id="${id}">
    <div class="section-head"><h2 id="${id}-title">${title}</h2><span>${duration}</span></div>
    <div class="player">
      <button type="button" class="play" hidden aria-label="${language === 'es' ? 'Reproducir' : 'Play'} · ${title}">
        <svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true"><path d="M19 15v18l15-9z"/></svg>
      </button>
      <video controls playsinline preload="none" aria-labelledby="${id}-title" poster="/films/${id}.${image}" src="/films/${id}.mp4">
        <track kind="captions" src="/films/${id}.vtt" srclang="${language}" label="${language === 'es' ? 'Español' : 'English'}">
        <a href="/films/${id}.mp4">${title}</a>
      </video>
    </div>
  </div>`
}

const ruleOne = 'https://rule-one-portfolio.vercel.app/'
const play = '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.5"/><path d="M8.2 6.3 14 10l-5.8 3.7z" fill="currentColor" stroke="none"/></svg>'
const en = {
  description: 'Explore FI3LD, the five open source tools I built along the way and Rule One Portfolio. Try the interactive demos in your browser.',
  headline: 'I build tools for working with <em>files.</em>',
  intro: 'I’m the founder and developer of <strong>FI3LD</strong>, a workspace for writing, coding and organizing files.',
  loading: 'Loading demo…', section: 'Interactive demos', action: 'Five open source projects · Choose one to try it',
  job: 'Software developer', links: 'Profiles', languages: 'Language',
  open: 'Open FI3LD', watch: 'Watch demo · 2 min',
  workspace: 'A trip itinerary and train ticket beside the project map in FI3LD.',
  research: 'The company analysis screen in Rule One Portfolio.',
  ruleOne: 'A local-first research app for comparing companies and saving valuation notes.',
  demo: 'FI3LD in action', engineering: 'How I built it',
  source: 'Source', read: 'Read the code', portfolio: 'Site source', back: 'All projects',
  previous: 'Previous project', next: 'Next project', guide: 'Guide', help: 'How to use this demo',
  close: 'Close guide', try: 'Try it', design: 'How it works', view: 'View on GitHub',
  temporary: 'The starting history comes from native Git. This browser version keeps new changes in memory until you reload. The repository includes the Node.js version.',
  jump: 'Skip to projects', tryDemo: 'Try the demo', notice: 'Licenses',
}
const es = {
  description: 'Conoce FI3LD, las cinco herramientas de código abierto que creé al desarrollarlo y Rule One Portfolio. Prueba las demos en tu navegador.',
  headline: 'Creo herramientas para trabajar con <em>archivos.</em>',
  intro: 'Soy el fundador y desarrollador de <strong>FI3LD</strong>, un espacio de trabajo para escribir, programar y organizar archivos.',
  loading: 'Cargando la demo…', section: 'Demos interactivas', action: 'Cinco proyectos de código abierto · Elige uno para probarlo',
  job: 'Desarrollador de software', links: 'Perfiles', languages: 'Idioma',
  open: 'Abrir FI3LD', watch: 'Ver demo · 2 min',
  workspace: 'Un itinerario y un billete de tren junto al mapa del proyecto en FI3LD.',
  research: 'La pantalla de análisis de empresas en Rule One Portfolio.',
  ruleOne: 'Una aplicación para comparar empresas y guardar notas de valoración en tu dispositivo.',
  demo: 'FI3LD en acción', engineering: 'Cómo lo desarrollé',
  source: 'Código', read: 'Ver el código', portfolio: 'Código de la web', back: 'Proyectos',
  previous: 'Proyecto anterior', next: 'Proyecto siguiente', guide: 'Guía', help: 'Cómo usar esta demo',
  close: 'Cerrar la guía', try: 'Pruébalo', design: 'Cómo funciona', view: 'Ver en GitHub',
  temporary: 'El historial inicial se genera con Git. En el navegador, los cambios se guardan en memoria hasta que recargues la página. El repositorio incluye la versión de Node.js.',
  jump: 'Saltar a los proyectos', tryDemo: 'Probar la demo', notice: 'Licencias',
}

export function page(lang, version) {
  const t = lang === 'es' ? es : en
  const root = lang === 'es' ? '/es/' : '/'
  const title = author + ' · ' + t.job
  const cards = projects.map((project) => {
    const { id, name } = project
    return `<li><a class="project" data-project="${id}" href="/try/${id}/" aria-label="${name} · ${project[lang].brief} ${t.tryDemo}">
      <div class="cover"><img alt="" width="300" height="380" src="/art/${id}.svg"></div>
      <h3>${name}${arrow}</h3><span>${project[lang].brief}</span>
    </a></li>`
  }).join('')
  const guides = projects.map(({ id, name, tech, file, [lang]: p }) =>
    `<section id="guide-${id}" hidden>
      <p class="tech">${tech}</p><h2>${name}</h2>
      <h3>${t.try}</h3><ol>${p.steps.map(s => '<li>' + s + '</li>').join('')}</ol>
      <h3>${t.design}</h3><p>${p.design}</p>
      ${['git', 'file-views'].includes(id) ? '<p class="temporary">' + t.temporary + '</p>' : ''}
      ${id === 'file-views' ? external('/try/file-views/', lang === 'es' ? 'Abrir en otra pestaña' : 'Open in a new tab') : ''}
      ${external(source + id + '/blob/main/' + file, t.read)}
    </section>`).join('')
  const data = projects.map(p => ({ id: p.id, name: p.name, tip: p[lang].tip }))
  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${t.description}">
  <link rel="canonical" href="https://diciminuti.github.io${root}">
  <link rel="alternate" hreflang="en" href="https://diciminuti.github.io/">
  <link rel="alternate" hreflang="es" href="https://diciminuti.github.io/es/">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${t.description}">
  <meta property="og:url" content="https://diciminuti.github.io${root}">
  <meta property="og:image" content="https://diciminuti.github.io${root}preview.png">
  <meta property="og:image:alt" content="${author} · FI3LD · ${t.section} · ${projects.map(p => p.name).join(', ')}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="theme-color" content="#faf9f6">
  <link rel="icon" type="image/svg+xml" href="/mark.svg">
  <link rel="preload" href="/dm.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/serif.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/site.css?v=${version}">
  <script type="module" src="/site.js?v=${version}"></script>
</head>
<body>
  <div id="home" class="container">
    <a class="skip" href="#projects">${t.jump}</a>
    <header class="masthead">
      <a class="identity" href="${github}">
        <img src="https://avatars.githubusercontent.com/u/154887717?v=4&amp;s=144" width="48" height="48" alt="" referrerpolicy="no-referrer">
        <span><strong>${author}</strong><small>${t.job}</small></span>
      </a>
      <nav aria-label="${t.links}">${external(github,'GitHub')}${external(linkedin,'LinkedIn')}</nav>
      <nav class="language" aria-label="${t.languages}">
        <a href="/" lang="en" aria-label="English"${lang==='en'?' aria-current="page"':''}>EN</a>
        <a href="/es/" lang="es" aria-label="Español"${lang==='es'?' aria-current="page"':''}>ES</a>
      </nav>
    </header>
    <main>
      <div class="intro">
        <div>
          <h1>${t.headline}</h1>
          <p>${t.intro}</p>
          <div class="actions">
            ${external(fi3ld, t.open)}
            <a class="film" href="#demo-${lang}">${play}${t.watch}</a>
          </div>
        </div>
        <a class="screen" href="${fi3ld}" target="_blank" rel="noopener noreferrer" aria-label="${t.open}">
          <img alt="${t.workspace}" width="1200" height="630" src="/fi3ld.png" fetchpriority="high">
        </a>
      </div>
      <div class="films">
        ${player('demo-' + lang, t.demo, '2:00', lang, 'jpg')}
        ${player('engineering-' + lang, t.engineering, '6:06', lang, 'png')}
      </div>
      <section id="projects" aria-labelledby="gallery-title">
        <div class="section-head"><h2 id="gallery-title">${t.section}</h2><span>${t.action}</span></div>
        <ul class="shelf">${cards}</ul>
      </section>
      <section class="work" aria-labelledby="work-title">
        <a class="screen" href="${ruleOne}" target="_blank" rel="noopener noreferrer" aria-label="Rule One Portfolio">
          <img alt="${t.research}" width="1440" height="1050" src="/rule-one.png" loading="lazy">
        </a>
        <div>
          <h2 id="work-title">${external(ruleOne, 'Rule One Portfolio')}</h2>
          <p>${t.ruleOne}</p>
          ${external(github+'/Rule-1-Investing-Calculator', t.read)}
        </div>
      </section>
    </main>
    <footer><span>© ${author}</span>${external(github+'/diciminuti.github.io',t.portfolio)}<a href="/licenses.txt">${t.notice}</a></footer>
  </div>
  <main id="viewer" hidden>
    <nav class="tools" aria-label="${t.section}">
      <a href="${root}" id="back" aria-label="${t.back}">${back}<span>${t.back}</span></a>
      <div class="switch">
        <button id="prev" aria-label="${t.previous}">${left}</button>
        <h1 tabindex="-1" id="current" aria-live="polite"></h1>
        <button id="next" aria-label="${t.next}">${left}</button>
      </div>
      <p id="tip"></p>
      <button id="info" aria-label="${t.guide} · ${t.help}" aria-haspopup="dialog">${info}<span>${t.guide}</span></button>
      <a id="source" href="${source}" target="_blank" rel="noopener noreferrer" aria-label="${t.source} · ${t.view}"><span>${t.source}</span>${arrow}</a>
    </nav>
    <div id="stage"><p id="loading" role="status" hidden>${t.loading}</p></div>
    <dialog aria-label="${t.help}">
      <form method="dialog"><button aria-label="${t.close}">${close}</button></form>
      ${guides}
    </dialog>
  </main>
  <script id="projects-data" type="application/json">${JSON.stringify(data)}</script>
</body></html>`
}
