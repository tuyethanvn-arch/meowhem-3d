import * as T from 'three'

const sphere = new T.SphereGeometry(1, 16, 12)
const box = new T.BoxGeometry(1,1,1)
const cone = new T.ConeGeometry(1,1,3)
const can = new T.CylinderGeometry(1,1,1,20)
const materials = new Map()

function piece(parent, geometry, color, position, scale) {
  if (!materials.has(color)) materials.set(color, new T.MeshStandardMaterial({color,roughness:.75}))
  const mesh = new T.Mesh(geometry, materials.get(color))
  mesh.position.set(...position)
  mesh.scale.set(...scale)
  parent.add(mesh)
  return mesh
}

function catModel(cat) {
  const g = new T.Group()
  const {id,color,accent} = cat
  const fluff = [5,6,14,18,19].includes(id) ? 1.19 : 1
  const ear = id === 9 ? .31 : id === 6 ? .78 : .60
  const mask = [2,7,12,17].includes(id) ? accent : color
  piece(g,sphere,color,[0,.57,-.25],[.56*fluff,.55,.72])
  piece(g,sphere,mask,[0,1.16,.21],[.62*fluff,.55,.49])
  for (const side of [-1, 1]) {
    const x = side*.36
    piece(g,cone,color,[x,1.65,.12],[.30,ear,.27]).rotation.z=-side*.18
    piece(g,cone,'#ec8ea8',[x,1.65,.24],[.15,ear*.58,.15]).rotation.z=-side*.18
    piece(g,sphere,'#fff2d5',[side*.18,1.02,.62],[.23,.15,.11])
    piece(g,sphere,'#2d203b',[side*.25,1.25,.625],[.068,.10,.047])
    piece(g,sphere,'#ffffff',[side*.25-.016,1.285,.66],[.021,.026,.012])
    piece(g,sphere, id === 12 ? '#fff7eb' : color,[x,.24,.43],[.23,.20,.29])
    for (let i=0;i<2;i++) {
      piece(g,box,'#533953',[side*.45,1.04-i*.09,.61],[.31,.016,.018]).rotation.z=side*(.15-i*.29)
    }
  }
  piece(g,sphere,'#c36383',[0,1.105,.714],[.085,.054,.043])
  if ([0,1,8,13,16,19].includes(id)) {
    for (let i=-1;i<=1;i++) {
      piece(g,sphere,accent,[i*.14,1.57,.44],[.038,.11,.035]).rotation.z=-i*.24
    }
  }
  if (id === 16) piece(g,sphere,'#473148',[.36,1.36,.54],[.19,.14,.08])
  if (id === 15) {
    for (const side of [-1,1]) piece(g,box,'#160f23',[side*.22,1.28,.69],[.37,.18,.08])
    piece(g,box,'#160f23',[0,1.29,.68],[.22,.04,.07])
  }
  const tail = new T.Group()
  tail.position.set(.38,.48,-.64)
  g.add(tail)
  piece(tail,sphere,color,[.19,.29,-.16],[.12*fluff,.41,.13]).rotation.z=-.49
  piece(tail,sphere,accent,[.34,.55,-.16],[.13*fluff,.19,.14]).rotation.z=.36
  return {g,tail}
}

export function createScene(stage, initialCat, initialMap) {
  const renderer = new T.WebGLRenderer({antialias:true})
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.65))
  stage.append(renderer.domElement)
  const world = new T.Scene()
  world.background = new T.Color('#b681cb')
  world.fog = new T.Fog('#b681cb',14,35)
  const camera = new T.PerspectiveCamera(42,1,.1,70)
  world.add(new T.HemisphereLight('#ffffff','#d4e5ff',2.3))
  const light = new T.DirectionalLight('#fff0d1',2.3)
  light.position.set(-3,8,5)
  world.add(light)

  const ground=piece(world,box,'#a9e8b3',[0,-.27,-13],[80,.4,72])
  const road=piece(world,box,'#ffd0df',[0,-.12,-10],[6.25,.24,36])
  ground.material=ground.material.clone();road.material=road.material.clone()
  const stripes = []
  for (let n=0;n<16;n++) {
    const marker = new T.Group()
    for (const x of [-3.12,-1,1,3.12]) {
      piece(marker,box,'#ffffff',[x,.016,0],[.045,.025,.88])
    }
    world.add(marker)
    stripes.push(marker)
  }
  const scenery=new T.Group();world.add(scenery)
  const ringGeometry=new T.TorusGeometry(.83,.085,6,22)
  function setMap(map){
    if(!map)return
    world.background.set(map.sky);world.fog.color.set(map.sky)
    ground.material.color.set(map.ground);road.material.color.set(map.road);scenery.clear()
    const [a,b,c]=map.colors
    for(let n=0;n<11;n++)for(const side of [-1,1]){
      const g=new T.Group();g.position.set(side*(4.5+n%3*.7),0,5-n*3.5);scenery.add(g)
      const color=map.colors[(n+(side>0?1:0))%3],h=1.5+n%3*.4
      if(map.theme==='candy'){
        piece(g,can,'#fff4e4',[0,.65,0],[.10,1.3,.10]);piece(g,sphere,color,[0,1.6,0],[.72,.72,.36])
        for(let i=0;i<5;i++)piece(g,sphere,'#fffaf0',[Math.cos(i*1.26)*.36,1.6+Math.sin(i*1.26)*.36,.32],[.10,.10,.04])
      }else if(map.theme==='beach'){
        piece(g,can,'#c4976b',[0,h/2,0],[.17,h,.17])
        for(let i=0;i<5;i++){const leaf=piece(g,sphere,'#48b980',[Math.cos(i*1.26)*.45,h,Math.sin(i*1.26)*.45],[.26,.14,.78]);leaf.rotation.y=-i*1.26}
        piece(g,sphere,color,[.85,.22,.35],[.37,.25,.37])
      }else if(map.theme==='garden'){
        piece(g,can,'#ad8067',[0,.7,0],[.13,1.4,.13]);for(let i=0;i<3;i++)piece(g,sphere,color,[(i-1)*.43,1.55+(i%2)*.37,0],[.63,.58,.62])
      }else if(map.theme==='forest'){
        piece(g,can,'#fff0d5',[0,.56,0],[.25,1.1,.25]);piece(g,sphere,color,[0,1.18,0],[.85,.46,.85])
        for(let i=0;i<4;i++)piece(g,sphere,'#fff6df',[Math.cos(i*1.57)*.43,1.48,Math.sin(i*1.57)*.43],[.13,.04,.13])
      }else if(map.theme==='park'){
        piece(g,box,'#fff2df',[0,.65,0],[1.35,1.3,1.15]);piece(g,cone,color,[0,1.78,0],[1,1,.9]);piece(g,sphere,b,[0,2.4,0],[.19,.23,.19]);piece(g,box,a,[0,.65,.59],[.44,.52,.06])
      }else if(map.theme==='snow'){
        for(let i=0;i<3;i++)piece(g,sphere,'#fff',[0,.45+i*.59,0],[.58-i*.13,.56-i*.13,.58-i*.13])
        piece(g,cone,color,[0,1.94,0],[.42,.45,.42]);piece(g,sphere,'#ff9c65',[0,1.65,.32],[.10,.09,.19])
      }else if(map.theme==='lantern'){
        piece(g,can,'#b56e63',[0,h/2,0],[.09,h,.09]);piece(g,sphere,color,[0,h+.25,0],[.43,.58,.43]);for(const y of [h-.30,h+.80])piece(g,can,'#ffdf7e',[0,y,0],[.27,.09,.27])
      }else{
        piece(g,sphere,color,[0,h,0],[.66,.66,.66]);piece(g,ringGeometry,b,[0,h,0],[1,1,1]).rotation.x=1.18
      }
      if(n%2===0)piece(g,sphere,c,[-side*.75,.16,.65],[.35,.16,.35])
    }
    for(let i=0;i<8;i++)for(let j=0;j<3;j++)piece(scenery,sphere,'#fff',[(i%4-1.5)*9+j*.72,5.8+i%3*.35,-10-Math.floor(i/4)*18],[.85,.38,.46])
  }
  setMap(initialMap)
  const shadow = piece(world,sphere,'#443061',[0,.03,2],[.72,.035,.63])
  let cat
  function setCat(data) {
    if (cat) world.remove(cat.g)
    cat = catModel(data)
    world.add(cat.g)
  }
  setCat(initialCat)

  const pools = {fish:[],pate:[],crate:[]}
  function item(kind) {
    const g = pools[kind].pop() ?? new T.Group()
    if (!g.children.length) {
      if (kind === 'fish') {
        piece(g,sphere,'#64e4dc',[0,0,0],[.43,.25,.15])
        piece(g,cone,'#289ea4',[-.44,0,0],[.25,.32,.19]).rotation.z=-Math.PI/2
        piece(g,sphere,'#253b58',[.22,.05,.14],[.048,.048,.025])
      } else if (kind === 'pate') {
        piece(g,can,'#ff916e',[0,0,0],[.31,.34,.31])
        for (const y of [-.17,.17]) piece(g,can,'#ffe69c',[0,y,0],[.33,.055,.33])
        piece(g,sphere,'#fff0b1',[0,0,.306],[.11,.095,.025])
      } else {
        piece(g,box,'#a15168',[0,0,0],[1,.87,.82])
        for (const angle of [-.55,.55]) {
          piece(g,box,'#ffb76d',[0,0,.425],[.15,.90,.065]).rotation.z=angle
        }
      }
    }
    world.add(g)
    return g
  }
  function remove(entry) {
    world.remove(entry.mesh)
    pools[entry.kind].push(entry.mesh)
  }

  new ResizeObserver(() => {
    const {clientWidth:w,clientHeight:h} = stage
    camera.aspect=w/Math.max(1,h)
    camera.updateProjectionMatrix()
    renderer.setSize(w,h,false)
  }).observe(stage)

  let x=0
  function draw(time, mode, lane, distance, entries, dt) {
    const running = mode === 'playing' || mode === 'paused'
    const target = running ? lane*2 : camera.aspect > .95 ? 1.5 : .65
    x = T.MathUtils.damp(x,target,16,dt)
    const bob = Math.sin(time*(running?17:3))
    cat.g.position.set(x,.05+bob*(running?.072:.032),2)
    cat.g.scale.setScalar(running?1:1.27)
    cat.g.rotation.y=running ? Math.PI + (x-target)*.30 : -.32 + Math.sin(time*1.15)*.11
    cat.tail.rotation.z=bob*.20
    shadow.position.x=x
    for (const [index, marker] of stripes.entries()) marker.position.z=6-index*2+(distance%2)
    for (const entry of entries) {
      const crate = entry.kind === 'crate'
      entry.mesh.position.set(entry.lane*2,crate?.46:.76+Math.sin(time*5)*.11,entry.z)
      entry.mesh.rotation.y=crate?0:time*2
    }
    const portrait = camera.aspect < .88
    camera.position.set(running?0:portrait?0:-.7,running?4.9:3.1,running?(portrait?10.3:8.6):6.75)
    camera.lookAt(running?0:portrait?0:-.6,running?.45:1.13,running?-4:1.3)
    renderer.render(world,camera)
  }
  return {setCat,setMap,item,remove,draw}
}
