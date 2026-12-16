import { author, github, linkedin, fi3ld, source, projects } from './projects.mjs'

const arrow = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 13 13 3M4 3h9v9"/></svg>'
const back = '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M17 10H3m6-6-6 6 6 6"/></svg>'
const left = '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="m11 4-5 5 5 5"/></svg>'
const info = '<svg width="19" height="19" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8"/><path d="M10 14v-4h-1m1-3.5v-.2"/></svg>'
const close = '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M5 15 15 5"/></svg>'
const external = (url, title) => '<a class="out" href="' + url + '" target="_blank" rel="noopener noreferrer">' + title + arrow + '</a>'
const video = 'https://www.linkedin.com/feed/update/urn:li:activity:'
const en = {
  description: 'Try five open source tools I built while developing FI3LD. Edit one file in two places, rearrange a workspace and explore Git history through color.',
  headline: 'I build tools for working with <em>files.</em>',
  intro: 'I’m the founder and developer of <a href="' + fi3ld + '">FI3LD</a>. These are five open source projects I built along the way.',
  loading: 'Loading demo…', section: 'Interactive demos', action: 'Choose a project to try it',
  apps: 'Applications', job: 'Software developer', links: 'Profiles', languages: 'Language',
  fi3ld: 'A workspace for writing, coding and organizing files.',
  ruleOne: 'A local-first research app for comparing companies and saving valuation notes.',
  watch: 'Watch the demo', film: '7539004288933490689',
  source: 'Source', read: 'Read the code', portfolio: 'Site source', back: 'All projects',
  previous: 'Previous project', next: 'Next project', guide: 'Guide', help: 'How to use this demo',
  close: 'Close guide', try: 'Try it', design: 'How it works', view: 'View on GitHub',
  temporary: 'The starting history comes from native Git. This browser version keeps new changes in memory until you reload. The repository includes the Node.js version.',
  jump: 'Skip to projects', tryDemo: 'Try the demo', notice: 'Licenses',
}
const es = {
  description: 'Prueba cinco herramientas de código abierto que he creado al desarrollar FI3LD. Edita un archivo en dos paneles y explora el historial de Git a través del color.',
  headline: 'Creo herramientas para trabajar con <em>archivos.</em>',
  intro: 'Soy el fundador y desarrollador de <a href="' + fi3ld + '">FI3LD</a>. Aquí puedes probar cinco herramientas de código abierto que he creado durante su desarrollo.',
  loading: 'Cargando la demo…', section: 'Demos interactivas', action: 'Elige un proyecto para probarlo',
  apps: 'Aplicaciones', job: 'Desarrollador de software', links: 'Perfiles', languages: 'Idioma',
  fi3ld: 'Un espacio de trabajo para escribir, programar y organizar archivos.',
  ruleOne: 'Una aplicación para comparar empresas y guardar notas de valoración en tu dispositivo.',
  watch: 'Ver la demo', film: '7539003520050569216',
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
  <meta property="og:image:alt" content="${author} · ${t.section} · ${projects.map(p => p.name).join(', ')}">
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
      <div class="intro"><h1>${t.headline}</h1><p>${t.intro}</p></div>
      <section id="projects" aria-labelledby="gallery-title">
        <div class="section-head"><h2 id="gallery-title">${t.section}</h2><span>${t.action}</span></div>
        <ul class="shelf">${cards}</ul>
      </section>
      <section class="work" aria-labelledby="work-title">
        <h2 id="work-title">${t.apps}</h2>
        <div><h3>${external(fi3ld, 'FI3LD')}</h3><p>${t.fi3ld}</p>${external(video+t.film+'/', t.watch)}</div>
        <div><h3>${external('https://rule-one-portfolio.vercel.app/', 'Rule One Portfolio')}</h3><p>${t.ruleOne}</p>${external(github+'/Rule-1-Investing-Calculator', t.read)}</div>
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
