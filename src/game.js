export const cats = [
  ['Mèo Ta Quậy','#f5a053','#ab502e',0,0,'Pate đâu? Ra đây nói chuyện!'],
  ['Mướp Cam','#e47942','#9e3d37',100,0,'Team cam vào việc!'],
  ['Xiêm Chảnh','#e7c6a0','#654353',220,0,'Cá này đạt chuẩn quý tộc.'],
  ['Mun Bóng Đêm','#43405a','#252037',320,2,'Tui đi ngang thôi. Cá tự bay vô.'],
  ['Anh Lông Ngắn','#8b91ae','#626a8c',420,4,'Chủ tịch duyệt món này.'],
  ['Ba Tư Bông Xù','#fff0de','#e49eae',520,6,'Bộ lông này có bảo hành nha.'],
  ['Maine Coon','#ac775f','#633849',620,8,'Để anh cân hết khay cá.'],
  ['Ragdoll Mơ Màng','#d8c3e8','#8a688d',720,10,'Vừa ngủ dậy đã lên combo.'],
  ['Bengal Tia Chớp','#d3944b','#673b37',820,12,'Nhanh hơn mạng nhà tui!'],
  ['Scottish Fold','#bdadc9','#7e688e',920,14,'Tai cụp mà bắt sóng pate bén lắm.'],
  ['Sphynx Áo Hồng','#e6a69f','#ac617e',1020,16,'Ít lông, nhiều phong độ.'],
  ['Russian Blue','#7182a2','#4b577a',1120,18,'Bình tĩnh. Cá đang tự nộp mình.'],
  ['Birman Tất Trắng','#dfc2a4','#705368',1220,20,'Tất trắng đi săn, quá hợp lý.'],
  ['Abyssinian','#b76c45','#743943',1320,22,'Tui nghe mùi pate từ đầu làn.'],
  ['Norwegian Forest','#a6998a','#543f50',1420,24,'Rừng nào cũng có đường ra quầy cá.'],
  ['Bombay Kính Đen','#302943','#555079',1520,26,'Combo này hơi bị điện ảnh.'],
  ['Tam Thể Tấu Hài','#fff0cf','#d0673f',1620,28,'Tui bắt cá bằng thực lực và cái bụng.'],
  ['Tuxedo MC','#47435c','#fff6ea',1720,30,'Xin mời quý vị đến với tiết mục ăn cá.'],
  ['Siberian Mây','#ddd2ed','#9891b5',1820,32,'Xù một cái là thấy mùa đông.'],
  ['Somali Đuôi Lửa','#db8752','#923957',1920,34,'Chốt đơn combo, lẹ lẹ!']
].map(([name, color, accent, best, cost, quote], id) => ({id,name,color,accent,best,cost,quote}))

export const maps=[
 ['🍭','Phố Kẹo Ngọt',0,'#a2e9ff','#a5e7b0','#ffd2df','#ff7eab','#ffe490','#aa9cf0','candy'],
 ['🌴','Biển Cá Hồi',200,'#76d9ff','#ffdf9c','#ffe9bc','#ff906c','#65cfa0','#6cd9dd','beach'],
 ['🌸','Vườn Anh Đào',450,'#cbeeff','#a9e9a1','#ffdbdc','#ff94b6','#ffc9e5','#a3d882','garden'],
 ['🍄','Rừng Nấm Mèo',750,'#b4efed','#82d7ab','#c6edb1','#ff8b7e','#ffcf74','#9ed4ff','forest'],
 ['🎡','Công Viên Cầu Vồng',1100,'#97e2ff','#bce7d4','#ebd7ff','#ff8bab','#ffe06e','#8cbdff','park'],
 ['❄️','Làng Tuyết Kem',1500,'#a9dfff','#f3fcff','#d6eaff','#8dcaff','#ffd7ed','#a3aaf0','snow'],
 ['🏮','Phố Đèn Lồng',1950,'#ffcead','#ffd9af','#f6c3a1','#ff777b','#ffcf60','#b3a6ed','lantern'],
 ['🪐','Thiên Hà Pate',2500,'#a9a4fa','#c7b9f4','#d5c8fc','#ffb1d7','#a0f4ff','#ffe38f','space']
].map(([icon,name,best,sky,ground,road,a,b,c,theme],id)=>({id,icon,name,best,sky,ground,road,colors:[a,b,c],theme,speed:1+id*.05}))
export const decor=[['bed','🛏️','Nệm mây',5],['plant','🪴','Chậu cây chill',7],['tower','🗼','Tháp leo mèo',12],['toy','🧶','Bóng len',4],['lamp','🌈','Đèn cầu vồng',9],['sofa','🛋️','Sofa hoàng gia',15],['pool','🫧','Bể bóng',18],['crown','👑','Vương miện pate',22]].map(([id,icon,name,cost])=>({id,icon,name,cost}))
export function selectMap(p,id){if(!Number.isInteger(id)||!maps[id]||p.best<maps[id].best)return false;p.map=id;return true}
export function buyDecor(p,id){const d=decor.find(x=>x.id===id);if(!d||p.decor.includes(id)||p.pate<d.cost)return false;p.pate-=d.cost;p.decor.push(id);return true}
export function careCat(p,id,feed=false){if(!p.unlocked.includes(id)||(feed&&p.pate<1)||(p.care[id]||0)>=100)return false;if(feed)p.pate--;p.care[id]=Math.min(100,(p.care[id]||0)+(feed?10:2));return true}

export const saveKey = 'meowhem-pate-rush-v1'
const validAmount = value => Number.isSafeInteger(value) && value >= 0 ? value : 0

export function readProgress(storage) {
  try {
    const data = JSON.parse(storage?.getItem(saveKey)) ?? {}
    const unlocked = [0, ...cats.slice(1).filter(cat =>
      Array.isArray(data.unlocked) && data.unlocked.includes(cat.id)).map(cat => cat.id)]
    return {best:validAmount(data.best), pate:validAmount(data.pate), unlocked,
      selected:unlocked.includes(data.selected) ? data.selected : 0,
      map:maps[data.map]&&maps[data.map].best<=validAmount(data.best)?maps[data.map].id:0,
      decor:decor.filter(d=>Array.isArray(data.decor)&&data.decor.includes(d.id)).map(d=>d.id),
      care:Object.fromEntries(unlocked.filter(id=>validAmount(data.care?.[id])>0).map(id=>[id,Math.min(100,validAmount(data.care[id]))]))}
  } catch {
    return {best:0,pate:0,unlocked:[0],selected:0,map:0,decor:[],care:{}}
  }
}

export function selectCat(progress, id) {
  const cat = cats[id]
  if (!cat) return false
  if (!progress.unlocked.includes(id)) {
    if (progress.best < cat.best || progress.pate < cat.cost) return false
    progress.pate -= cat.cost
    progress.unlocked.push(id)
  }
  progress.selected = id
  return true
}

export const newRun = () => ({score:0, combo:0, health:3, lane:0})
export const move = (run, direction) => { run.lane = Math.max(-1, Math.min(1, run.lane + direction)) }

export function resolve(run, progress, item) {
  if (!run.health) return null
  if (item.lane !== run.lane) {
    if (item.kind === 'fish') run.combo = 0
    return null
  }
  if (item.kind === 'crate') {
    run.health -= 1
    run.combo = 0
    return 'hit'
  }
  if (item.kind === 'pate') {
    progress.pate += 2
    return 'pate'
  }
  run.combo += 1
  run.score += 20 + Math.min(run.combo - 1, 9) * 5
  progress.best = Math.max(progress.best, run.score)
  if (run.combo % 5 === 0) progress.pate += 1
  return 'fish'
}
