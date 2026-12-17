import {mkdirSync, writeFileSync} from 'node:fs'
import {courses} from './site/courses.mjs'

const origin = 'https://clickhell.aidojo.si'
const flames = '<path d="M12 51C-1 38 13 20 17 17Q16 28 22 28Q33 16 26 2Q48 9 46 28Q51 28 53 20Q70 48 45 57Q22 64 12 51Z" fill="#ff542c" stroke="#181925" stroke-width="3"/><path d="M23 36L33 39M48 35L40 39" stroke="#181925" stroke-width="5" stroke-linecap="round"/><path d="M28 46Q36 53 44 45" fill="none" stroke="#181925" stroke-width="3"/>'
const logo = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="40" height="40" aria-hidden="true">'+flames+'</svg>'
writeFileSync('site/icon.svg',logo)
const drawings = {
  cancel: '<path d="M57 22H212V222L193 210 173 222 153 210 135 222 115 210 95 222 75 210 57 222Z" fill="#fffbee"/><path d="M76 47H134M163 47H193M75 66H193M75 184H193" stroke-dasharray="7 6"/><path d="M168 121Q153 148 169 148Q185 148 168 121" fill="#89caff" stroke-width="3"/>',
  cookies: '<path d="M143 25Q139 60 166 64Q165 93 209 89Q212 111 230 110A102 102 0 1 1 143 25Z" fill="#ffb843"/><path d="M73 65l9 6-4 10-12-5ZM57 137l14 2-6 13-12-3ZM96 192l10-10 12 11-14 9ZM180 163l10-9 11 9-7 12ZM185 48l5-9 11 7-6 10ZM211 71l10-2 2 10-9 3Z" fill="#5e312d"/>',
  checkout: '<path d="M46 72H218L233 215H31Z" fill="#ffadcc"/><path d="M95 87V54C95 8 171 8 171 54V87" fill="none" stroke-width="10"/><path d="M48 88H72M194 88H216M55 183H90M155 183H207" stroke-dasharray="5 6"/>'
}
function art(id) {
  return `<svg class="art" aria-hidden="true" viewBox="0 0 270 250" fill="none" stroke="#191922" stroke-linejoin="round" stroke-linecap="round" stroke-width="5">
    <path d="M12 65l14 7M22 45l11 12M245 163l15 6M240 175l10 11" stroke="currentColor"/>
    ${drawings[id]}
    <g fill="#191922"><ellipse cx="105" cy="113" rx="7" ry="15"/><ellipse cx="153" cy="113" rx="7" ry="15"/></g>
    <path d="${id==='cancel'?'M108 157Q129 134 150 157':id==='cookies'?'M103 143Q130 171 155 136':'M114 152L148 150'}" stroke-width="6"/>
  </svg>`
}
const titles = {
  cancel: 'Cancel Club | Can you cancel a subscription faster than AI?',
  cookies: 'Cookie Hell | Reject tracking cookies before your rival',
  checkout: 'Checkout Chaos | Beat the hidden fees and race the clock'
}
const urls = []
for (const id of ['', ...Object.keys(courses)]) {
  const c = courses[id]
  const root = id ? '../' : './'
  const url = origin + '/' + (id ? id + '/' : '')
  urls.push(url)
  const title = (id ? titles[id] : 'Human vs AI games for everyday internet frustrations') + ' | Click Hell'
  const description = c ? c.goal + ' Play solo or race a recorded run.' : 'Cancel a subscription, dodge trackers and escape hidden fees. Play free, record your own AI assistant or challenge a friend.'
  const cards = Object.entries(courses).map(([key,item],i) => `
    <a class="tile ${key}" href="./${key}/">
      <div class="poster"><span class="tag">0${i+1} / ${item.stages.length} gates</span>${art(key)}</div>
      <div class="tileText"><h2>${item.name} <span>↗</span></h2><p>${item.goal}</p></div>
    </a>`).join('')
  const home = `<section class="intro"><span class="eyebrow">Human vs AI &nbsp; / &nbsp; Browser arcade</span>
    <h1>Can you survive<br>the <i>internet?</i></h1>
    <p>Race the clock through the worst parts of being online. Send a replay to a friend or let your AI assistant try.</p></section>
    <section class="grid" aria-label="Games">${cards}</section>`
  const lobby = c && `<article class="lobby ${id}">
    <div class="poster"><span class="tag">${c.name} / ${c.stages.length} gates</span>
      <h1>${c.tagline}</h1><p>${c.goal}</p>${art(id)}</div>
    <div class="setup">
      <div><h2 id="opponent">Solo time trial</h2><p id="context">The clock starts when you reveal the first screen.</p></div>
      <button id="start" class="primary">Start race →</button>
    </div>
    <div class="toolbar"><label>Playing as <select id="player"><option>Human</option><option>Skydive</option><option>Claude</option><option>Other AI</option></select></label>
      <button class="text" id="record">Run with AI</button><button class="text" id="watch" hidden>Watch replay</button>
      <button class="text" id="clear" hidden>Clear rival</button></div></article>
    <section id="history" aria-label="Local records"></section>`
  const schema = id ? { '@context':'https://schema.org', '@type':'VideoGame', name:c.name, url, description, gamePlatform:'Web browser' } :
    { '@context':'https://schema.org', '@type':'WebSite', name:'Click Hell', url }
  const html = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${description}">
<link rel="canonical" href="${url}"><link rel="icon" href="${root}icon.svg">
<meta property="og:title" content="${title}"><meta property="og:description" content="${description}"><meta property="og:url" content="${url}"><meta property="og:type" content="website">
<script type="application/ld+json">${JSON.stringify(schema)}</script>
<link rel="stylesheet" href="${root}style.css"></head>
<body data-course="${id}"><header><a class="logo" href="${root}">${logo}Click Hell</a>
<nav>${id ? '<a href="../">All games</a>':''}<button class="text" id="about">How to play</button></nav></header>
<main>${c ? lobby : home}</main>
<footer><span>Fictional sites. No real accounts or charges.</span><span class="flag" aria-hidden="true"></span></footer>
<dialog><form method="dialog"><button class="text">Close ×</button></form><div id="help"></div></dialog>
<noscript>Enable JavaScript for the clock and game controls.</noscript>
<script type="module" src="${root}app.mjs"></script></body></html>`
  mkdirSync('site/'+id, {recursive:true})
  writeFileSync('site/'+id+'/index.html',html+'\n')
}
writeFileSync('site/sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(url => '<url><loc>'+url+'</loc></url>').join('')+'</urlset>\n')
writeFileSync('site/robots.txt', 'User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml\n')

