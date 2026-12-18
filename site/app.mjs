import {recipe} from './recipe.mjs'
import {courses} from './courses.mjs'
import {players, time, initial, apply, decode, encode, maxMoves, maxTime} from './engine.mjs'

const $ = id => document.getElementById(id)
const main = document.querySelector('main')
const dialog = document.querySelector('dialog')
const id = document.body.dataset.course
const course = courses[id]
const label = run => players[run.player]
const url = data => location.href.split(/[?#]/)[0] + '#' + data
let rival, frame
const local = ['localhost','127.0.0.1','[::1]'].includes(location.hostname)

$('about').onclick = () => {
  $('help').innerHTML = `<h2>How to play</h2>
    <p>Pick a game. Read the goal, then start. The timer runs through every wrong turn until you clear the last gate.</p>
    <p>Every finish records your choices and timing. Copy the link to challenge a friend, or race a local best from this browser. No signup needed.</p>
    <h3>Where’s the AI?</h3>
    <p>Choose Run with AI on a game page to record your own assistant. A rival is a replay, never a live model call. All player labels and times are self-reported.</p>
    <p>This browser saves your best finish per player label and game. It also counts your first three human finishes for a one-time GitHub link. Links contain the run, with no screen recording or personal details.</p>`
  dialog.showModal()
}

function records() {
  const list = []
  for (let i=0; i<players.length; ++i) {
    try {
      const run = decode(id, course, localStorage.getItem('clickhell/'+id+'/'+i))
      if (run && run.player === i) list.push(run)
    } catch {}
  }
  return list.sort((a,b) => a.ms - b.ms)
}

function save(run) {
  if (records().some(r => r.player === run.player && r.ms <= run.ms)) return 'Finished'
  try {
    localStorage.setItem('clickhell/'+id+'/'+run.player, run.data)
    return 'Local best'
  } catch { return 'Storage unavailable' }
}

function showLobby() {
  rival = decode(id, course, location.hash.slice(1))
  if (rival) {
    $('opponent').textContent = 'Race ' + label(rival) + ' · ' + time(rival.ms)
    $('context').textContent = 'Recorded run · Self-reported. Watch the orange bar as you play.'
    $('watch').hidden = false
    $('watch').onclick = () => begin(true)
  } else if (location.hash) {
    $('context').textContent = 'This replay is invalid or from a different version. You can still play solo.'
  }
  $('clear').hidden = !location.hash
  $('clear').onclick = () => location.assign(location.pathname)
  $('start').onclick = () => begin(false)
  $('record').onclick = () => {
    $('help').innerHTML = `<h2>Bring your own AI</h2><p>Choose its label in Playing as first. Keep this page visible. Give the instruction to an assistant that can control your browser. Close this panel before starting.</p>
    <textarea readonly aria-label="Game instructions"></textarea>
    <button class="primary" id="copyPrompt">Copy instructions</button>
    <p>Your account covers the run. This site never asks for an API key. The game records clicks and times. Capture footage separately if you want evidence.</p>`
    const prompt = $('help').querySelector('textarea')
    prompt.value = 'Play the fictional ' + course.name + ' game in this tab. ' + course.goal + ' Click Start race, then use only the visible game controls. No page code or other tabs. Stop on the results screen and report the time and wrong turns.'
    $('copyPrompt').onclick = async () => {
      try { await navigator.clipboard.writeText(prompt.value); $('copyPrompt').textContent = 'Copied' }
      catch { prompt.select(); $('copyPrompt').textContent = 'Copy the selected text' }
    }
    dialog.showModal()
  }
  showRecords()
}

function showRecords() {
  const list = records()
  const board = $('history')
  if (!list.length) return board.replaceChildren()
  board.innerHTML = '<h2>Local leaderboard</h2><p>Best times on this browser · Self-reported</p>' +
    list.map(r => `<div class="row"><span>${label(r)}</span><b>${time(r.ms)}</b>
      <a class="text" href="#${r.data}">Race<span> this run</span> →</a>
      <button class="text remove" aria-label="Remove ${label(r)} time">Remove</button></div>`).join('') +
    '<button class="text" id="forget">Clear local times</button>'
  function remove(runs) {
    for (const run of runs) {
      const key = 'clickhell/'+id+'/'+run.player
      // A second tab may have saved a faster time since this list appeared.
      if (localStorage.getItem(key) === run.data) localStorage.removeItem(key)
    }
    showRecords()
  }
  board.querySelectorAll('.remove').forEach((button, i) => {
    const run = list[i]
    button.onclick = () => {
      if (confirm(`Remove ${label(run)} (${time(run.ms)}) from this browser’s ${course.name} leaderboard?`)) remove([run])
    }
  })
  $('forget').onclick = () => {
    if (confirm(`Clear all ${course.name} times on this browser?`)) remove(list)
  }
}

function lane(name, key) {
  return `<div class="lane"><span>${name}</span><div class="track"><i id="${key}" class="${key}"></i></div><span id="${key}Count"></span></div>`
}
function progress(key, step) {
  const n = course.stages.length
  $(key).style.width = 100 * step / n + '%'
  $(key+'Count').textContent = step + '/' + n
}

function begin(watching) {
  const player = watching ? rival.player : $('player').selectedIndex
  const moves = []
  const opponent = watching ? null : rival
  let state = initial(course)
  main.innerHTML = `<article class="panel">
    <div class="row"><b class="label">${course.name} · ${watching ? 'Replay' : 'Race'}</b><span class="clock" id="clock">0.000s</span></div>
    ${lane(watching ? label(rival) : 'You', 'mine')}${opponent ? lane(label(opponent), 'rival') : ''}
    <div class="divider"></div><div id="gate"></div><p id="feedback" role="status"></p>
    <div class="row"><button class="text" id="goal">Goal</button><a class="text" href="./">Exit</a></div></article>`
  $('goal').onclick = () => {
    $('help').innerHTML = '<h2>'+course.name+'</h2><p>'+course.goal+'</p><p>The clock keeps running.</p>'
    dialog.showModal()
  }
  function render() {
    const stage = course.stages[state.stage]
    progress('mine', state.stage)
    $('gate').innerHTML = id === 'popups' ? recipe(state.stage, stage) : `<div class="label">${course.service} / Gate ${state.stage+1}</div>
      <h2 tabindex="-1">${stage.title}</h2><p>${stage.note}</p><div class="choices"></div>`
    const jump = $('gate').querySelector('.jump')
    if (jump) jump.onclick = () => {
      const blog = $('gate').querySelector('.blog')
      blog.scrollTop = blog.scrollHeight
      blog.querySelector('.times').focus({preventScroll:true})
    }
    $('feedback').textContent = ''
    stage.labels.forEach((text,i) => {
      const b = document.createElement('button')
      b.textContent = text
      b.disabled = watching
      if (stage.selected != null && i < stage.labels.length - 1) b.setAttribute('aria-pressed', String(!!(state.mask & (1 << i))))
      if (!watching) b.onclick = () => choose(i, elapsed())
      $('gate').querySelector('.choices').append(b)
    })
    $('gate').querySelector('h2').focus({preventScroll:true})
  }
  function abort() {
    cancelAnimationFrame(frame)
    dialog.close()
    main.innerHTML = '<article class="panel"><h2>Run limit reached</h2><p>Replays allow 150 actions or one hour.</p><a class="text" href="./">Try again</a></article>'
  }
  function choose(i, ms) {
    if (ms > maxTime || moves.length >= maxMoves) return abort()
    const prev = state
    state = apply(course, prev, i)
    moves.push([i,ms])
    if (state.stage === course.stages.length) {
      cancelAnimationFrame(frame)
      dialog.close()
      result(decode(id, course, encode(id, course, player, moves)), opponent, watching)
      return
    }
    if (state.stage !== prev.stage) render()
    else if (prev.errors !== state.errors) $('feedback').textContent = course.stages[state.stage].miss
    else {
      $('gate').querySelectorAll('button')[i].setAttribute('aria-pressed', String(!!(state.mask & (1 << i))))
      $('feedback').textContent = ''
    }
  }
  function tick() {
    const t = elapsed()
    if (watching) {
      while (moves.length < rival.moves.length && rival.moves[moves.length][1] <= t) choose(...rival.moves[moves.length])
      if (moves.length === rival.moves.length) return
    }
    if (t > maxTime) return abort()
    $('clock').textContent = time(t)
    if (opponent) progress('rival', opponent.marks.filter(ms => ms <= t).length)
    frame = requestAnimationFrame(tick)
  }
  render()
  window.scrollTo(0,0)
  const start = performance.now()
  const elapsed = () => Math.max(1,Math.round(performance.now() - start))
  tick()
}

function split(diff) {
  return diff === 0 ? 'Tied' : time(Math.abs(diff)) + (diff < 0 ? ' ahead' : ' behind')
}

function result(run, opponent, watching) {
  const margin = opponent && run.ms - opponent.ms
  const title = watching ? 'Replay finished' : !opponent ? course.finish : margin === 0 ? 'Dead heat!' : margin < 0 ? 'You won!' : 'Rival wins!'
  const best = watching ? 'Replay' : save(run)
  const next = Object.keys(courses)
  const another = next[(next.indexOf(id)+1)%next.length]
  main.innerHTML = `<article class="panel">
    <span class="label">${course.name} · ${best}</span><h2>${title}</h2>
    <div class="time">${time(run.ms)}</div>
    <p>${label(run)} · ${run.errors} wrong turn${run.errors===1?'':'s'} · Self-reported</p>
    ${opponent ? '<h3>'+split(margin)+' vs '+label(opponent)+' ('+time(opponent.ms)+')</h3>' : ''}
    <details ${opponent?'open':''}><summary>Gate times</summary>
    <table><thead><tr><th>Gate</th><th>Elapsed</th>${opponent?'<th>Gap</th>':''}</tr></thead>
    <tbody>${run.marks.map((ms,i)=>'<tr><td>'+(i+1)+'</td><td>'+time(ms)+'</td>'+(opponent?'<td>'+split(ms-opponent.marks[i])+'</td>':'')+'</tr>').join('')}</tbody></table></details>
    <div class="divider"></div><div class="resultActions">
    <button class="primary" id="copy">Copy challenge</button><button id="card">Save scorecard</button>
    <a class="action" id="again" href="#${run.data}">Race this run</a></div>
    <p id="message" role="status">${local?'Local preview. Challenge links work on this Mac only.':'Anyone with this link can race your recorded progress.'}</p>
    <input hidden readonly id="link" aria-label="Replay URL">
    <div class="row"><a class="text" href="./">Try again</a><a class="text" href="../${another}/">Next · ${courses[another].name} →</a></div>
  </article>`
  window.scrollTo(0,0)
  $('again').onclick = e => { e.preventDefault(); history.replaceState(null, '', '#'+run.data); location.reload() }
  $('copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(url(run.data))
      $('message').textContent = local ? 'Copied. This local link only works on this Mac.' : 'Challenge copied. Send it to a friend.'
    } catch {
      $('link').hidden = false
      $('link').value = url(run.data)
      $('link').select()
      $('message').textContent = 'Copy the selected link.'
    }
  }
  $('card').onclick = () => scorecard(run, opponent)
  if (!watching && run.player === 0) offerBookmark()
}

function offerBookmark() {
  try {
    const key = 'clickhell/finishes'
    const count = Number(localStorage.getItem(key))
    if (![0,1,2].includes(count)) return
    localStorage.setItem(key, count + 1)
    if (count !== 2) return
  } catch { return }
  const note = document.createElement('aside')
  note.className = 'bookmark'
  note.innerHTML = '<span>Enjoyed the race? <a class="text" rel="noreferrer">Star Click Hell</a> on GitHub to find it again.</span><button class="text">Dismiss</button>'
  note.querySelector('a').href = $('source').href
  note.querySelector('button').onclick = () => note.remove()
  main.append(note)
}

function scorecard(run, opponent) {
  const canvas = document.createElement('canvas')
  canvas.width = 1200
  canvas.height = 630
  const g = canvas.getContext('2d')
  g.fillStyle = '#2d40dd'
  g.fillRect(0,0,1200,630)
  function line(text,y,size,color='#fffef8') {
    g.fillStyle = color
    g.font = 'bold '+size+'px Helvetica, Arial, sans-serif'
    g.fillText(text,74,y,1050)
  }
  line('Click Hell   /   '+course.name,90,42)
  line(time(run.ms),275,166,'#f2ff64')
  line(label(run)+'   ·   '+run.errors+' wrong turn'+(run.errors===1?'':'s'),356,50)
  line(opponent?split(run.ms-opponent.ms)+' vs '+label(opponent):'Can you beat my time?',435,45)
  line((local?'Local preview':location.host + location.pathname)+'   /   Self-reported',565,29)
  const a = document.createElement('a')
  a.download = 'clickhell-'+id+'.png'
  a.href = canvas.toDataURL('image/png')
  a.click()
}

if (course) {
  window.addEventListener('hashchange', () => location.reload())
  showLobby()
}
