import './style.css'
import { cats, move, newRun, readProgress, resolve, saveKey, selectCat } from './game.js'
import { createScene } from './scene.js'

const byId = id => document.getElementById(id)
let storage
try { storage = window.localStorage } catch { /* Play in memory. */ }
const progress = readProgress(storage)
let run = newRun(), mode = 'ready'
let entries = [], lastTime, elapsed = 0, untilSpawn = 0, distance = 0, speechUntil = 0
const arena = byId('arena'), closet = byId('closet')
let scene

function save() {
  try { storage?.setItem(saveKey, JSON.stringify(progress)) } catch { /* Play in memory. */ }
}

function stats() {
  byId('score').textContent = run.score
  byId('best').textContent = progress.best
  byId('wallet').textContent = progress.pate
  byId('health').textContent = '♥'.repeat(run.health)
  byId('health').setAttribute('aria-label', run.health + ' mạng')
  byId('combo').textContent = 'Combo ×' + run.combo
}

function speak(line) {
  byId('speech').textContent = line
  speechUntil = performance.now() + 2300
}

function syncMode() {
  byId('home').hidden = mode === 'playing'
  byId('hud').hidden = mode !== 'playing'
  byId('left').disabled = byId('right').disabled = mode !== 'playing'
  const start = byId('start')
  start.textContent = mode === 'paused' ? 'Chơi tiếp ▶' : mode === 'over' ? 'Chơi lại ↻' : 'Chơi ngay ▶'
  start.disabled = !scene
  byId('intro').textContent = !scene ? 'Trình duyệt cần hỗ trợ WebGL 2.' :
    mode === 'over' ? 'Kết ván · ' + run.score + ' điểm' :
    mode === 'paused' ? 'Đang tạm dừng' : 'Hứng cá, né hộp, gom pate!'
}
function clearItems() {
  entries.forEach(scene.remove)
  entries = []
}

function update(dt) {
  elapsed += dt
  untilSpawn -= dt
  const speed = Math.min(12, 5.4 + elapsed * .11)
  distance += speed * dt
  if (untilSpawn <= 0) {
    const lane = Math.floor(Math.random()*3)-1
    const count = Math.floor(elapsed)
    const kind = count % 5 === 4 ? 'pate' : 'fish'
    entries.push({kind,lane,z:-12,mesh:scene.item(kind)})
    if (elapsed > 3) {
      const hazardLane = lane === -1 ? 1 : lane - 1
      entries.push({kind:'crate',lane:hazardLane,z:-12,mesh:scene.item('crate')})
    }
    untilSpawn = Math.max(.68,1.15-elapsed*.008)
  }

  for (const entry of entries) {
    const previous = entry.z
    entry.z += speed * dt
    if (previous < 2 && entry.z >= 2) {
      const result = resolve(run,progress,entry)
      if (result) {
        save()
        if (result==='hit') speak(run.health ? 'Ủa alo? Thùng ở đâu ra vậy!' : 'Xỉu ngang. Cho tui gỡ ván nữa!')
        if (result==='pate') speak('+2 pate! Tủ mèo gọi tên tui rồi.')
        if (result==='fish' && (run.combo===1 || run.combo%5===0)) speak(cats[progress.selected].quote)
      }
      stats()
      if (!run.health) {
        mode = 'over'
        clearItems()
        syncMode()
        break
      }
    }
  }
  entries = entries.filter(entry => {
    if (entry.z < 2.55) return true
    scene.remove(entry)
    return false
  })
}

function frame(at) {
  const dt = Math.min(.05, (at - (lastTime ?? at))/1000)
  lastTime = at
  if (mode === 'playing') update(dt)
  if (at > speechUntil) byId('speech').textContent = ''
  scene.draw(mode === 'paused' ? elapsed : at/1000,mode,run.lane,distance,entries,dt)
  requestAnimationFrame(frame)
}
function pause() {
  if (mode === 'playing') {
    mode = 'paused'
    syncMode()
  }
}
byId('start').onclick = () => {
  if (mode !== 'paused') {
    clearItems()
    run = newRun()
    elapsed = distance = untilSpawn = 0
    stats()
    speak(cats[progress.selected].quote)
  }
  mode = 'playing'
  syncMode()
}
byId('pause').onclick = pause
const shift = direction => { if (mode === 'playing') move(run,direction) }
byId('left').onclick = () => shift(-1)
byId('right').onclick = () => shift(1)
document.addEventListener('keydown', event => {
  if (closet.open) return
  const direction = {arrowleft:-1,arrowright:1,a:-1,d:1}[event.key.toLowerCase()]
  if (direction && mode === 'playing') {
    event.preventDefault()
    if (!event.repeat) shift(direction)
  }
  if (event.key === 'Escape') pause()
})
document.addEventListener('visibilitychange', () => { if (document.hidden) pause() })
let swipe
arena.addEventListener('pointerdown', event => {
  if (mode !== 'playing' || event.target.closest('button') || !event.isPrimary) return
  swipe = {id:event.pointerId,x:event.clientX,y:event.clientY}
  arena.setPointerCapture(event.pointerId)
})
arena.addEventListener('pointerup', event => {
  if (swipe?.id !== event.pointerId) return
  const dx=event.clientX-swipe.x, dy=event.clientY-swipe.y
  if (Math.abs(dx)>24 && Math.abs(dx)>Math.abs(dy)) shift(Math.sign(dx))
  swipe = undefined
})
arena.addEventListener('pointercancel', () => { swipe = undefined })

function renderCloset(focusId) {
  byId('catalog').replaceChildren(...cats.map(cat => {
    const row = document.createElement('div')
    row.className = 'cat-card'
    const swatch = document.createElement('i')
    swatch.style.backgroundColor = cat.color
    const description = document.createElement('div')
    const title = document.createElement('strong')
    title.textContent = cat.name
    const detail = document.createElement('small')
    const owned = progress.unlocked.includes(cat.id)
    detail.textContent = owned ? 'Đã sở hữu' : cat.best + ' điểm kỷ lục' + (cat.cost ? ' · ' + cat.cost + ' pate' : '')
    description.append(title,detail)
    const button = document.createElement('button')
    button.id = 'cat-' + cat.id
    button.textContent = cat.id === progress.selected ? 'Đang dùng' : owned ? 'Chọn' : 'Mở khóa'
    button.disabled = cat.id === progress.selected || (!owned && (progress.best<cat.best || progress.pate<cat.cost))
    button.onclick = () => {
      if (!selectCat(progress,cat.id)) return
      save()
      stats()
      scene?.setCat(cat)
      speak(cat.quote)
      renderCloset(cat.id)
    }
    row.append(swatch,description,button)
    return row
  }))
  if (focusId !== undefined) byId('close').focus()
}
byId('crew').onclick = () => { pause(); renderCloset(); closet.showModal() }
byId('close').onclick = () => closet.close()
try {
  scene = createScene(byId('stage'),cats[progress.selected])
  requestAnimationFrame(frame)
} catch (error) {
  console.warn('WebGL 2 unavailable',error)
}
stats()
syncMode()
