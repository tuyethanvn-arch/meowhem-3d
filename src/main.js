import './style.css'
import { cats, maps, decor, selectMap, buyDecor, careCat, move, newRun, readProgress, resolve, saveKey, selectCat } from './game.js'
import { createScene } from './scene.js'

const byId = id => document.getElementById(id)
let storage
try { storage = window.localStorage } catch { /* Play in memory. */ }
const progress = readProgress(storage)
let run = newRun(), mode = 'ready'
let entries = [], lastTime, elapsed = 0, untilSpawn = 0, distance = 0, speechUntil = 0
const arena = byId('arena'), closet = byId('closet'), worldPanel=byId('world-panel')
let scene

// Optional Vietnamese narration; no remote TTS service or audio download required.
const voiceKey = 'meowhem-voice-v1'
const synth = window.speechSynthesis
const voiceSupported = !!synth && typeof window.SpeechSynthesisUtterance === 'function'
let voiceEnabled = true, lastVoiceAt = -Infinity, activeVoice = null
try { voiceEnabled = storage?.getItem(voiceKey) !== 'off' } catch {}
const voiceButton = document.createElement('button')
voiceButton.type = 'button'
voiceButton.style.cssText = 'margin-left:auto;padding:9px 8px;white-space:nowrap;font-size:12px;letter-spacing:0'
byId('crew').style.marginLeft = '0'
byId('crew').before(voiceButton)
function vietnameseVoices() {
  if (!voiceSupported) return []
  return synth.getVoices().filter(v => /^vi(?:[-_]|$)/i.test(v.lang))
}
function syncVoiceButton() {
  const missing = voiceSupported && synth.getVoices().length > 0 && !vietnameseVoices().length
  voiceButton.textContent = !voiceSupported ? '🔇 Giọng' : voiceEnabled ? '🔊 Giọng' : '🔇 Giọng'
  voiceButton.disabled = !voiceSupported
  voiceButton.setAttribute('aria-pressed', String(voiceSupported && voiceEnabled))
  voiceButton.title = !voiceSupported ? 'Trình duyệt không hỗ trợ đọc thoại' : missing ?
    'Thiết bị chưa có giọng tiếng Việt; vẫn hiện phụ đề.' : 'Bật hoặc tắt giọng mèo'
  voiceButton.setAttribute('aria-label', voiceButton.title)
}
function stopVoice() {
  if (voiceSupported) synth.cancel()
  activeVoice = null
}
function narrate(line, priority = false) {
  if (!voiceSupported || !voiceEnabled || document.hidden) return
  const now = performance.now()
  if (!priority && (now-lastVoiceAt < 2800 || (activeVoice && now-lastVoiceAt < 6500))) return
  const available = synth.getVoices(), vi = vietnameseVoices()
  if (available.length && !vi.length) return
  try {
    if (activeVoice || synth.speaking || synth.pending) stopVoice()
    const utterance = new SpeechSynthesisUtterance(line)
    utterance.lang = 'vi-VN'
    if (vi.length) utterance.voice = vi[progress.selected % vi.length]
    utterance.rate = 1.06 + (progress.selected % 4) * .045
    utterance.pitch = .94 + (progress.selected % 6) * .09
    utterance.volume = .9
    activeVoice = utterance
    utterance.onend = utterance.onerror = () => { if (activeVoice === utterance) activeVoice = null }
    lastVoiceAt = now
    synth.speak(utterance)
  } catch { activeVoice = null }
}
voiceButton.onclick = () => {
  voiceEnabled = !voiceEnabled
  try { storage?.setItem(voiceKey, voiceEnabled ? 'on' : 'off') } catch {}
  syncVoiceButton()
  if (voiceEnabled) speak('A lô, sen! Nghe rõ cái giọng sang chảnh này chưa?', true)
  else stopVoice()
}
if (voiceSupported) synth.addEventListener?.('voiceschanged', syncVoiceButton)
syncVoiceButton()

const banter = {
  start: [
    'Đi kiếm pate thôi, làm mèo cũng phải có sự nghiệp!',
    'A lô, sen! Cá đâu, đem ra trình diện!',
    'Tui vô ca rồi. Đừng có phá KPI của tui nha.',
    'Hôm nay không làm màu, hôm nay làm giàu bằng pate.',
    'Mèo đẹp mà đói bụng thì cũng quạo như thường.',
    'Đi thôi! Pate không tự mọc trong tủ lạnh.',
    'Bắt cá bằng thực lực, chảnh bằng bản năng.',
    'Nay tui bận lắm. Bận kiếm đồ ăn.'
  ],
  fish: [
    'Đỉnh vãi! Con cá tự tới luôn kìa.',
    'Ủa, cá này ngon dữ thần!',
    'Cá bé tí mà làm tui cực thấy bà.',
    'Làm việc có tâm, ăn cá có tầm.',
    'Xời, chuyên nghiệp vậy mà chưa tăng lương!',
    'Sen coi đi, tay nghề hạng sang đó.',
    'Tui bắt cá chứ có bắt trend đâu mà nhanh dữ.',
    'Có cá là có hòa bình. Tạm thời thôi.'
  ],
  combo: [
    'Vãi chưởng! Combo này nhìn hơi bị nghệ.',
    'Ủa alo? Ai cho tui đỉnh dữ vậy?',
    'Combo lên rồi, cái tôi cũng lên theo.',
    'Gánh team tới mức mỏi cả cái đuôi!',
    'Má ơi, nay tay bén như dao cắt bánh!',
    'Không khoe nữa. Khoe thêm sợ cá tự ái.',
    'Tui sinh ra để đứng đầu bảng, không phải đứng bếp.',
    'Cái đà này thì mở tiệc pate thôi!'
  ],
  pate: [
    'Pate! Đúng thứ tui cần, khỏi nói nhiều.',
    'Trời đất ơi, gặp chân ái cuộc đời!',
    'Đỉnh vãi, nay khỏi ăn cá tưởng tượng.',
    'Ai nói tiền không mua được hạnh phúc? Đây là pate!',
    'Pate về ví. Tui xin phép hết quạo.',
    'Chốt đơn! Tủ lạnh chuẩn bị đón khách quý.',
    'Ăn miếng pate rồi tính chuyện đời sau.',
    'Hạnh phúc có hình cái hộp nha sen.'
  ],
  hit: [
    'Chết tiệt! Cái thùng này có thù với tui hả?',
    'Má ơi, đau cái sĩ diện quá!',
    'Ủa alo? Ai để cái thùng giữa đường vậy trời?',
    'Cay vãi, đang đẹp đội hình mà!',
    'Xỉu ngang. Đường gì khó ở dữ!',
    'Hết cứu cái thùng, chứ tui còn cứu được.',
    'Cọc nha! Tui đang bận kiếm pate.',
    'Quỷ thần ơi, cái combo của tui!'
  ],
  over: [
    'Thua thì thua, chứ cái nết sang vẫn còn.',
    'Toang rồi sen ơi. Tui xin nghỉ ăn pate.',
    'Chết tiệt, thiếu đúng một chút xíu!',
    'Ván này coi như tui đi khảo sát địa hình.',
    'KPI hôm nay hơi phèn. Nghỉ xíu tính tiếp.',
    'Tui không thua, tui chỉ tạm ngưng tỏa sáng.',
    'Cái thùng thắng ván này, chứ chưa thắng được cái nết tui.',
    'Hết ván rồi. Cho tui miếng pate an ủi coi.'
  ]
}
const lastLine = {}
function quip(event) {
  const pool = banter[event]
  let index = Math.floor(Math.random()*pool.length)
  if (index === lastLine[event]) index = (index+1)%pool.length
  lastLine[event] = index
  return pool[index]
}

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
  byId('map-label').textContent=maps[progress.map].icon+' '+maps[progress.map].name
  const next=maps.find(map=>map.best>progress.best)
  byId('next-map').textContent=next?'Map tiếp: '+next.name+' · '+progress.best+'/'+next.best+' điểm':'Đã mở đủ 8 bản đồ!'
  byId('next-meter').max=next?next.best:1;byId('next-meter').value=next?progress.best:1
}

function speak(line, priority = false) {
  byId('speech').textContent = line
  speechUntil = performance.now() + Math.max(2800, Math.min(5800, line.length*65))
  narrate(line, priority)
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
  const speed = Math.min(12, 5.4 + elapsed * .11)*maps[progress.map].speed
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
      const previousBest=progress.best
      const result = resolve(run,progress,entry)
      if (result) {
        save()
        if (result==='hit') speak(quip(run.health ? 'hit' : 'over'), !run.health)
        if (result==='pate') speak('+2 pate! ' + quip('pate'))
        if (result==='fish' && (run.combo===1 || run.combo%5===0)) speak(quip(run.combo>1?'combo':'fish'))
        const unlocked=maps.filter(map=>map.best>previousBest&&map.best<=progress.best)
        if(unlocked.length)speak('Đã mở map '+unlocked.at(-1).name+'! Xịn quá trời!',true)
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
    stopVoice()
    syncMode()
  }
}
byId('start').onclick = () => {
  if (mode !== 'paused') {
    clearItems()
    run = newRun()
    elapsed = distance = untilSpawn = 0
    stats()
    speak(Math.random()<.4 ? cats[progress.selected].quote : quip('start'), true)
  }
  mode = 'playing'
  syncMode()
}
byId('pause').onclick = pause
const shift = direction => { if (mode === 'playing') move(run,direction) }
byId('left').onclick = () => shift(-1)
byId('right').onclick = () => shift(1)
document.addEventListener('keydown', event => {
  if (closet.open || worldPanel.open) return
  const direction = {arrowleft:-1,arrowright:1,a:-1,d:1}[event.key.toLowerCase()]
  if (direction && mode === 'playing') {
    event.preventDefault()
    if (!event.repeat) shift(direction)
  }
  if (event.key === 'Escape') pause()
})
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); stopVoice() } })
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
      speak(cat.quote, true)
      renderCloset(cat.id)
    }
    row.append(swatch,description,button)
    return row
  }))
  if (focusId !== undefined) byId('close').focus()
}
byId('crew').onclick = () => { pause(); renderCloset(); closet.showModal() }
byId('close').onclick = () => closet.close()
const el=(tag,cls='',txt)=>{const e=document.createElement(tag);e.className=cls;if(txt!==undefined)e.textContent=txt;return e}
function action(label,fn,disabled=false){const b=el('button','world-action',label);b.disabled=disabled;b.onclick=fn;return b}
let panelMode='maps'
function showPanel(mode){pause();panelMode=mode;renderPanel();if(!worldPanel.open)worldPanel.showModal()}
function renderPanel(){
  byId('world-title').textContent={maps:'🗺️ Thế giới mèo',house:'🏠 Nhà mèo',shop:'🛍️ Shopping mèo'}[panelMode]
  byId('world-wallet').textContent='🥫 '+progress.pate+' pate ảo'
  const content=byId('world-content');content.replaceChildren()
  if(panelMode==='maps'){
    content.append(el('p','world-hint','Đạt kỷ lục để mở khóa. Bạn có thể chọn lại map cũ.'))
    const grid=el('div','map-grid')
    for(const map of maps){
      const card=el('article','map-card'),ready=progress.best>=map.best,selected=progress.map===map.id
      card.style.setProperty('--sky',map.sky);card.style.setProperty('--ground',map.ground)
      card.append(el('div','map-icon',map.icon),el('strong','',map.name),el('small','',selected?'Đang chọn':ready?'Đã mở khóa':'🔒 '+map.best+' điểm'),action(selected?'Đang chơi':ready?'Đi tới':'Chưa mở',()=>{
        if(!selectMap(progress,map.id))return
        if(scene){clearItems();scene.setMap(map)}
        mode='ready';run=newRun();elapsed=distance=untilSpawn=0;save();stats();syncMode();worldPanel.close();speak('Khám phá '+map.name+' thôi sen!',true)
      },selected||!ready));grid.append(card)
    }content.append(grid)
  }else if(panelMode==='house'){
    const room=el('div','cat-room'),furniture=el('div','furniture'),pets=el('div','room-pets')
    room.append(el('strong','','Nhà của hội boss · '+progress.unlocked.length+'/20 mèo'))
    furniture.append(el('span','','🪟'),el('span','','🧺'))
    for(const item of decor.filter(d=>progress.decor.includes(d.id)))furniture.append(el('span','',item.icon))
    for(const id of progress.unlocked){
      const cat=cats[id],pet=el('div','room-cat'),face=el('div','cat-face')
      face.style.setProperty('--fur',cat.color);face.append(el('span','','• ᴗ •'));pet.append(face,el('small','',cat.name));pets.append(pet)
    }room.append(furniture,pets);content.append(room,el('p','world-hint','Vuốt ve miễn phí, cho ăn tốn 1 pate. Mèo không bị đói hay mất điểm khi bạn nghỉ.'))
    for(const id of progress.unlocked){
      const card=el('article','care-card'),info=el('div'),value=progress.care[id]||0,meter=el('progress')
      meter.max=100;meter.value=value;info.append(el('strong','',cats[id].name),el('small','','Thân thiết: '+value+'/100'),meter)
      const care=feed=>{if(careCat(progress,id,feed)){save();stats();renderPanel();speak(feed?'Pate ngon vãi!':'Gãi đúng chỗ rồi đó sen!',true)}}
      card.append(info,action('💕 Vuốt ve',()=>care(false),value>=100),action('🥫 Cho ăn',()=>care(true),value>=100||progress.pate<1));content.append(card)
    }
  }else{
    content.append(el('p','world-hint','Mua bằng pate kiếm khi chơi, không dùng tiền thật.'),action('🐈 Xem 20 mèo trong tủ',()=>{worldPanel.close();renderCloset();closet.showModal()}))
    const grid=el('div','map-grid')
    for(const item of decor){const owned=progress.decor.includes(item.id),card=el('article','shop-card')
      card.append(el('div','map-icon',item.icon),el('strong','',item.name),el('small','',owned?'Đã có trong nhà':item.cost+' pate'),action(owned?'Đã mua':'Mua',()=>{if(buyDecor(progress,item.id)){save();stats();renderPanel();speak('Chốt đơn! Nhà mình xịn rồi!',true)}},owned||progress.pate<item.cost));grid.append(card)
    }content.append(grid)
  }
}
byId('maps-nav').onclick=()=>showPanel('maps')
byId('house-nav').onclick=()=>showPanel('house')
byId('shop-nav').onclick=()=>showPanel('shop')
byId('world-close').onclick=()=>worldPanel.close()
try {
  scene = createScene(byId('stage'),cats[progress.selected],maps[progress.map])
  requestAnimationFrame(frame)
} catch (error) {
  console.warn('WebGL 2 unavailable',error)
}
stats()
syncMode()
