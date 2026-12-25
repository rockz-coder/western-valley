/*
 * Western Valley: the world of the home design "The drive west". The car goes along x (= west,
 * into the low sun): Gabtoli, the highway, the river bridge, the gate, the 60 ft boulevard,
 * the lake and the green hills. Everything is made here in code; there are no model files.
 * three.js r128 (global THREE) is loaded by DriveEngine.tsx before this runs.
 */
/* global THREE */

const FOV = 34
/** Where the camera stands and looks, seen from the car, at every stop of the page */
const VIEWS = [
  { at: [-8, 2.7, 17], to: [9, -11] }, // Gabtoli
  { at: [-2, 3, 21], to: [5, -20] }, // highway and river
  { at: [-17, 3.1, 6.4], to: [16, -3.4] }, // the gate
  { at: [-10, 5, 21], to: [9, -18] }, // Phase 1, boulevard
  { at: [-4, 4.7, 25], to: [5, -20] }, // Phase 2, lake
  { at: [-13, 4, 21], to: [10, -13] }, // Phase 3, hills
  { at: [-13, 4, 21], to: [10, -13] },
  { at: [-9, 2.8, 15], to: [8, -9] }, // your plot
  { at: [-6, 2.6, 13.5], to: [6, -10] },
]
/** Place of the car at every stop */
export const STOPS = [6, 74, 174, 296, 374, 466, 520, 566, 593]
const TOWN = 214
const RIVER = [104, 132]

export const buildDrive = (canvas, small, heart, yours) => {
  const T = THREE
  const lin = (c) => new T.Color(c).convertSRGBToLinear()
  let seed = 11
  const rnd = (a = 0, b = 1) => a + (b - a) * ((seed = (seed * 16807) % 2147483647) / 2147483647)
  const pick = (list) => list[Math.floor(rnd() * list.length)]
  const trash = []

  const renderer = new T.WebGLRenderer({ canvas, antialias: true })
  renderer.outputEncoding = T.sRGBEncoding
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(FOV, 1, 0.5, 900)

  const sky = document.createElement('canvas')
  sky.width = 4
  sky.height = 512
  {
    const c = sky.getContext('2d')
    const k = c.createLinearGradient(0, 0, 0, 512)
    k.addColorStop(0, '#f4b740')
    k.addColorStop(0.42, '#fbcb66')
    k.addColorStop(0.68, '#ffe2a0')
    k.addColorStop(0.72, '#ffe2a0')
    c.fillStyle = k
    c.fillRect(0, 0, 4, 512)
  }
  const skyMap = new T.CanvasTexture(sky)
  skyMap.encoding = T.sRGBEncoding
  scene.background = skyMap
  scene.fog = new T.Fog(lin('#ffdc94'), 38, 330)

  const WEST = new T.Vector3(0.8, 0.3, -0.62).normalize()
  scene.add(new T.HemisphereLight(lin('#ffe7b8'), lin('#8a6a3c'), 0.78))
  const sun = new T.DirectionalLight(lin('#ffcf80'), 1.25)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(small ? 1024 : 2048)
  Object.assign(sun.shadow.camera, { left: -46, right: 46, top: 34, bottom: -34, near: 1, far: 190 })
  sun.shadow.bias = -0.0006
  sun.shadow.normalBias = 0.08
  // a little light from the side of the visitor, so the near sides are not dark
  const fill = new T.DirectionalLight(lin('#ffe9c8'), 0.5)
  fill.position.set(-0.3, 0.5, 1)
  scene.add(sun, sun.target, fill)

  /* ---------- many small things in few draw calls ---------- */
  const base = {
    box: new T.BoxGeometry(1, 1, 1).translate(0, 0.5, 0),
    tube: new T.CylinderGeometry(0.5, 0.5, 1, 10).translate(0, 0.5, 0),
    cone: new T.ConeGeometry(0.5, 1, 9).translate(0, 0.5, 0),
    ball: new T.IcosahedronGeometry(0.5, 1),
    leaf: (() => {
      const g = new T.PlaneGeometry(1, 0.26, 4, 1).translate(0.5, 0, 0)
      const p = g.attributes.position
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i)
        p.setXYZ(i, x, 0.34 * x - 0.8 * x * x, p.getY(i) * (1 - x * 0.75))
      }
      g.computeVertexNormals()
      return g
    })(),
  }
  const matte = new T.MeshStandardMaterial({ roughness: 1, flatShading: true, side: T.DoubleSide })
  const lists = new Map()
  const m4 = new T.Matrix4()
  const q4 = new T.Quaternion()
  const e3 = new T.Euler()
  const put = (kind, color, x, y, z, sx, sy, sz, ry = 0, rz = 0, rx = 0) => {
    if (!lists.has(kind)) lists.set(kind, [])
    m4.compose(new T.Vector3(x, y, z), q4.setFromEuler(e3.set(rx, ry, rz, 'YXZ')), new T.Vector3(sx, sy, sz))
    lists.get(kind).push([m4.clone(), color])
  }
  const flush = () => {
    const colors = new Map()
    lists.forEach((list, kind) => {
      // Cut into pieces along the road, so only the near ones are drawn
      const parts = new Map()
      for (const item of list) {
        const k = Math.floor(item[0].elements[12] / 90)
        if (!parts.has(k)) parts.set(k, [])
        parts.get(k).push(item)
      }
      parts.forEach((items, k) => {
        const mesh = new T.InstancedMesh(base[kind], matte, items.length)
        items.forEach(([m, color], i) => {
          if (!colors.has(color)) colors.set(color, lin(color))
          mesh.setMatrixAt(i, m)
          mesh.setColorAt(i, colors.get(color))
        })
        mesh.castShadow = mesh.receiveShadow = true
        mesh.frustumCulled = false
        mesh.userData.x = k * 90 + 45
        scene.add(mesh)
        chunks.push(mesh)
      })
    })
  }
  const chunks = []

  /* ---------- plants ---------- */
  const GREEN = ['#6f8f35', '#84a23c', '#5d7d33', '#9aae45']
  const FLAME = ['#c93326', '#dd4a2c', '#b0222b', '#e4632f']
  const tree = (x, z, s = 1, colors = GREEN) => {
    const h = rnd(1.5, 2.3) * s
    put('tube', '#6b4a2f', x, 0, z, 0.26 * s, h + 0.6 * s, 0.26 * s)
    const c = pick(colors)
    put('ball', c, x, h + 1.25 * s, z, 3.1 * s, 2.5 * s, 3 * s, rnd(0, 6))
    put('ball', pick(colors), x + rnd(0.6, 1.1) * s, h + 0.9 * s, z + rnd(-0.6, 0.8) * s, 2.1 * s, 1.7 * s, 2.1 * s, rnd(0, 6))
    put('ball', c, x - rnd(0.6, 1.1) * s, h + 0.85 * s, z + rnd(-0.6, 0.8) * s, 1.9 * s, 1.5 * s, 1.9 * s, rnd(0, 6))
  }
  const palm = (x, z, s = 1) => {
    const h = rnd(4.6, 6.6) * s
    const lean = rnd(-0.09, 0.09)
    put('tube', '#8a6238', x, 0, z, 0.24 * s, h, 0.24 * s, 0, lean)
    const tx = x - Math.sin(lean) * h
    for (let i = 0; i < 9; i++) put('leaf', pick(GREEN), tx, h - 0.05, z, 2.4 * s, 2.4 * s, 2.4 * s, i * 0.7 + rnd(0, 0.3))
  }
  const bush = (x, z, s = 1, colors = GREEN) => put('ball', pick(colors), x, 0.25 * s, z, 1.3 * s, 0.95 * s, 1.2 * s, rnd(0, 6))

  /* ---------- the ground and the roads ---------- */
  const slab = (color, x0, x1, z0, z1, y = 0, h = 3) => {
    const g = new T.BoxGeometry(x1 - x0, h, z1 - z0)
    const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: lin(color), roughness: 1 }))
    m.position.set((x0 + x1) / 2, y - h / 2, (z0 + z1) / 2)
    m.receiveShadow = true
    scene.add(m)
    return m
  }
  slab('#b9a64a', -220, RIVER[0], -330, 60)
  slab('#a9a548', RIVER[1], 1000, -330, 60)
  const ROAD = '#4b463f'
  slab(ROAD, -220, TOWN, -5.6, 5.6, 0.06, 0.6)
  slab('#d8c9a2', -220, TOWN, -7.2, -5.6, 0.05, 0.6)
  slab('#d8c9a2', -220, TOWN, 5.6, 7.2, 0.05, 0.6)
  slab(ROAD, TOWN, 1000, -9.3, 9.3, 0.06, 0.6)
  slab('#efe3c6', TOWN, 1000, -12.4, -9.3, 0.2, 0.6)
  slab('#efe3c6', TOWN, 1000, 9.3, 12.4, 0.2, 0.6)
  slab('#efe3c6', TOWN + 4, 1000, -1.3, 1.3, 0.26, 0.6)
  slab('#7f9a3b', TOWN + 4.3, 1000, -1, 1, 0.34, 0.6)
  for (let x = -200; x < TOWN; x += 7) put('box', '#fff4d8', x, 0.062, 0, 3.2, 0.012, 0.16)
  for (let x = TOWN; x < 780; x += 7) for (const z of [-5.3, 5.3]) put('box', '#fff4d8', x, 0.062, z, 3, 0.012, 0.15)
  for (const z of [-5.2, 5.2]) put('box', '#f2c64f', 5, 0.062, z, 420, 0.012, 0.13)

  /* ---------- Gabtoli: the edge of the city ---------- */
  const WALLS = ['#e9d2a4', '#d9b98a', '#c98e62', '#efe0bd', '#b97a57', '#d5c3a0']
  const building = (x, z, w, d, floors) => {
    const c = pick(WALLS)
    const h = floors * 3.1
    put('box', c, x, 0, z, w, h, d)
    for (let f = 0; f < floors; f++) {
      const n = Math.max(2, Math.floor(w / 2.3))
      for (let i = 0; i < n; i++) {
        if (rnd() < 0.12) continue
        put('box', rnd() < 0.3 ? '#ffe9a8' : '#6d5f55', x - w / 2 + ((i + 0.5) * w) / n, f * 3.1 + 1, z + d / 2, (w / n) * 0.56, 1.35, 0.12)
      }
      if (rnd() < 0.55) put('box', '#8d7258', x, f * 3.1 + 0.1, z + d / 2 + 0.3, w * 0.94, 0.14, 0.7)
    }
    put('box', c, x + rnd(-w / 4, w / 4), h, z, w * 0.3, 2.4, d * 0.4)
    if (rnd() < 0.6) put('tube', '#3e3a35', x - w * 0.25, h, z, 1.3, 1.5, 1.3)
  }
  // Low in front and tall only far away, so the sky stays free for the words
  const row = (from, to, z, wide, floors, gap) => {
    for (let x = from; x < to; ) {
      const w = rnd(...wide)
      building(x + w / 2, z + rnd(-2, 2), w, 9, Math.round(rnd(...floors)))
      x += w + rnd(...gap)
    }
  }
  row(-70, 52, -22, [7, 11], [1, 1.5], [0.6, 5])
  row(-90, 78, -42, [8, 13], [1.2, 2.4], [1, 8])
  row(-110, 92, -72, [9, 15], [2, 3.4], [2, 9])
  row(-160, 130, -130, [12, 20], [3, 5], [3, 12])
  row(-200, 190, -210, [16, 26], [4, 8.4], [4, 16])
  for (let x = -20; x < 62; x += rnd(6, 10)) {
    // small shops with a coloured roof
    put('box', pick(WALLS), x, 0, -10.4, 4.2, 2.5, 3)
    put('box', pick(['#b0222b', '#d9a521', '#38615a', '#c9612f']), x, 2.35, -8.7, 4.6, 0.12, 1.7, 0, 0, 0.24)
    put('box', '#3b332c', x, 0.2, -8.88, 3, 1.7, 0.1)
  }

  /* ---------- fields along the highway ---------- */
  const FIELD = ['#a5a83c', '#c6b04a', '#8f9d3a', '#d3b552', '#7f9436', '#b7ac45']
  for (let x = 62; x < TOWN - 6; x += 17)
    for (let z = -16; z > -150; z -= 15) {
      if (x + 17 > RIVER[0] - 3 && x < RIVER[1] + 3) continue
      put('box', pick(FIELD), x + 8.2, 0.02, z - 7, 16.2, rnd(0.12, 0.34), 14.2)
    }
  for (let x = 60; x < TOWN - 8; x += rnd(6, 13)) {
    if (x > RIVER[0] - 5 && x < RIVER[1] + 5) continue
    const z = rnd(-13, -10)
    if (rnd() < 0.6) tree(x, z, rnd(0.8, 1.15))
    else palm(x, z, rnd(0.8, 1.1))
  }
  for (let i = 0; i < 90; i++) {
    const x = rnd(60, TOWN)
    const z = -rnd(48, 150)
    if (x > RIVER[0] - 6 && x < RIVER[1] + 6) continue
    if (rnd() < 0.7) tree(x, z, rnd(1.2, 2))
    else palm(x, z, rnd(1.1, 1.7))
  }
  // village houses and two brick kilns
  for (const [x, z] of [[78, -30], [86, -36], [148, -28], [158, -34], [172, -30], [92, -52]]) {
    put('box', '#c98e62', x, 0, z, 5, 2.5, 3.6)
    put('box', '#8f3a2a', x, 2.9, z + 1, 5.8, 0.14, 2.7, 0, 0, 0.6)
    put('box', '#7c3023', x, 2.9, z - 1, 5.8, 0.14, 2.7, 0, 0, -0.6)
  }
  for (const [x, z] of [[96, -84], [190, -96]]) {
    put('tube', '#a4512f', x, 0, z, 2.2, 15, 2.2)
    put('box', '#a4512f', x, 0, z, 16, 3, 9)
  }
  // power line
  const wire = []
  for (let x = -120; x < TOWN; x += 22) {
    put('tube', '#5a4636', x, 0, -33, 0.26, 8.6, 0.26)
    put('box', '#5a4636', x, 7.7, -33, 0.14, 0.14, 2.2)
    for (const z of [-33.9, -32.1])
      for (let i = 0; i < 8; i++)
        for (const k of [i / 8, (i + 1) / 8]) wire.push(x + 22 * k, 7.9 - Math.sin(k * Math.PI) * 0.9, z)
  }
  const wires = new T.BufferGeometry()
  wires.setAttribute('position', new T.Float32BufferAttribute(wire, 3))
  scene.add(new T.LineSegments(wires, new T.LineBasicMaterial({ color: lin('#4a3a2c') })))

  /* ---------- water ---------- */
  const ripple = document.createElement('canvas')
  ripple.width = ripple.height = 256
  {
    const c = ripple.getContext('2d')
    c.fillStyle = '#86aa9b'
    c.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 150; i++) {
      c.fillStyle = pick(['rgba(255,236,180,.75)', 'rgba(70,112,104,.5)', 'rgba(255,214,130,.6)'])
      c.fillRect(rnd(0, 256), rnd(0, 256), rnd(12, 60), rnd(1.4, 3.4))
    }
  }
  const waves = []
  const water = (shape, y, scale) => {
    const t = new T.CanvasTexture(ripple)
    t.wrapS = t.wrapT = T.RepeatWrapping
    t.encoding = T.sRGBEncoding
    t.repeat.set(scale, scale)
    trash.push(t)
    waves.push(t)
    const m = new T.Mesh(shape, new T.MeshBasicMaterial({ map: t }))
    m.rotation.x = -Math.PI / 2
    m.position.y = y
    scene.add(m)
    return m
  }
  water(new T.PlaneGeometry(RIVER[1] - RIVER[0] + 2, 400), -1.7, 9).position.set((RIVER[0] + RIVER[1]) / 2, -1.7, -135)
  // bridge
  for (const z of [-5.9, 5.9]) {
    put('box', '#efe3c6', (RIVER[0] + RIVER[1]) / 2, 0, z, RIVER[1] - RIVER[0] + 6, 0.3, 0.3)
    put('box', '#efe3c6', (RIVER[0] + RIVER[1]) / 2, 0.85, z, RIVER[1] - RIVER[0] + 6, 0.14, 0.2)
    for (let x = RIVER[0] - 3; x <= RIVER[1] + 3; x += 2) put('box', '#d9c69d', x, 0, z, 0.22, 0.9, 0.22)
  }
  for (const x of [111, 118, 125]) put('box', '#cbb78c', x, -3, 0, 1.4, 2.6, 11)
  const boat = (x, z, s, sail) => {
    put('ball', '#4a2f22', x, -1.55, z, 7 * s, 1.5 * s, 1.9 * s)
    put('box', '#c79a55', x, -1.1, z, 2.6 * s, 1 * s, 1.3 * s)
    if (sail) {
      put('tube', '#4a2f22', x + s, -1.4, z, 0.14, 7 * s, 0.14)
      put('box', '#b0222b', x + s, 0.6 * s, z, 3.4 * s, 4.4 * s, 0.06, 0.4)
    }
  }
  boat(112, -20, 0.9, true)
  boat(124, -33, 0.8, false)
  boat(116, -58, 1.1, true)

  /* ---------- the gate ---------- */
  const DARK = '#2a2723'
  const GOLD = '#e2ac2a'
  for (const z of [-11.4, 11.4]) {
    put('box', DARK, TOWN, 0, z, 2.6, 9.4, 2.6)
    put('box', GOLD, TOWN, 9.4, z, 3, 0.3, 3)
    put('box', GOLD, TOWN, 0, z, 3, 0.5, 3)
    put('box', '#efe3c6', TOWN, 0, z * 1.75, 0.5, 2.2, 15)
    for (let i = 0; i < 6; i++) bush(TOWN - 3, Math.sign(z) * (14.5 + i * 2.3), 1.1, FLAME)
  }
  put('box', DARK, TOWN, 7, 0, 1.7, 2.7, 21)
  put('box', GOLD, TOWN, 6.8, 0, 1.9, 0.2, 21)
  put('box', GOLD, TOWN, 9.7, 0, 1.9, 0.2, 21)
  const board = (w, h, paint) => {
    const c = document.createElement('canvas')
    c.width = w * 64
    c.height = h * 64
    const x = c.getContext('2d')
    x.scale(64, 64)
    paint(x)
    const t = new T.CanvasTexture(c)
    t.encoding = T.sRGBEncoding
    t.anisotropy = 4
    trash.push(t)
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, fog: false }))
    m.rotation.y = -Math.PI / 2
    scene.add(m)
    return m
  }
  const FONT = getComputedStyle(document.documentElement).getPropertyValue('--font-overpass') || 'sans-serif'
  const BANGLA = getComputedStyle(document.documentElement).getPropertyValue('--font-baloo') || 'sans-serif'
  board(20, 2.5, (c) => {
    c.fillStyle = DARK
    c.fillRect(0, 0, 20, 2.5)
    c.save()
    c.translate(1, 0.52)
    c.scale(0.0036, 0.0036)
    c.lineWidth = 66
    c.strokeStyle = '#f2c64f'
    c.stroke(new Path2D(heart))
    c.restore()
    c.fillStyle = '#f2c64f'
    c.font = `800 1.42px ${FONT}, sans-serif`
    c.textBaseline = 'middle'
    c.fillText('WESTERN VALLEY', 4.4, 1.36, 14.6)
  }).position.set(TOWN - 0.87, 8.35, 0)
  // direction sign over the highway
  for (const z of [-7.8, -1.2]) put('tube', '#7a746a', 160, 0, z, 0.24, 8.2, 0.24)
  board(7.4, 2.9, (c) => {
    c.fillStyle = '#26544a'
    c.fillRect(0, 0, 7.4, 2.9)
    c.strokeStyle = '#fff'
    c.lineWidth = 0.09
    c.strokeRect(0.16, 0.16, 7.08, 2.58)
    c.fillStyle = '#fff'
    c.font = `700 0.86px ${FONT}, sans-serif`
    c.fillText('Hemayetpur', 0.6, 1.22, 5)
    c.fillText('Savar', 0.6, 2.3)
    c.font = `800 1.5px ${FONT}, sans-serif`
    c.fillText('↑', 6, 2)
  }).position.set(159.8, 6.6, -4.5)

  /* ---------- the town ---------- */
  const lamp = (x, z, dir) => {
    put('tube', DARK, x, 0, z, 0.15, 5.6, 0.15)
    put('box', DARK, x, 5.55, z + dir * 0.7, 0.13, 0.1, 1.6)
    put('box', '#ffe9a8', x, 5.46, z + dir * 1.3, 0.24, 0.09, 0.6)
  }
  for (let x = TOWN + 12; x < 760; x += 18) {
    lamp(x, -9.8, 1)
    put('box', DARK, x + 9, 0.3, 0, 0.1, 0.7, 0.1)
  }
  for (let x = TOWN + 8; x < 760; x += 3) bush(x, rnd(-0.3, 0.3), rnd(0.5, 0.75), rnd() < 0.3 ? FLAME : GREEN)
  for (let x = TOWN + 6; x < 760; x += 12) if (x < 346 || x > 414) tree(x, -11.4, rnd(0.8, 1), FLAME)

  const ROOF = ['#b0222b', '#8f3a2a', '#d9a521', '#5b544b']
  const house = (x, z, w, d) => {
    const c = pick(['#fff6e0', '#f6e3bd', '#fffaf0', '#ecd3a5'])
    const two = rnd() < 0.7
    put('box', c, x, 0, z, w, 3.1, d)
    put('box', pick(ROOF), x, 3.1, z + 0.3, w + 0.7, 0.26, d + 1)
    if (two) {
      put('box', c, x - w * 0.06, 3.36, z, w * 0.88, 2.9, d * 0.9)
      put('box', pick(ROOF), x - w * 0.06, 6.26, z, w * 0.96, 0.28, d)
      for (const k of [-0.26, 0.18]) put('box', rnd() < 0.5 ? '#ffe49a' : '#5f7f80', x + k * w, 4.2, z + d * 0.45, w * 0.26, 1.4, 0.1)
    }
    put('box', '#5a3626', x - w * 0.02, 0, z + d / 2, 1, 2.1, 0.1)
    for (const k of [-0.31, 0.29]) put('box', rnd() < 0.5 ? '#ffe49a' : '#5f7f80', x + k * w, 0.9, z + d / 2, w * 0.22, 1.35, 0.1)
  }
  const LAWN = ['#93ad43', '#a3b64c', '#86a340', '#b0bb52']
  const plot = (x, z, w, d, built) => {
    put('box', '#fff4d8', x, 0, z, w, 0.12, d)
    put('box', pick(LAWN), x, 0.01, z, w - 0.5, 0.15, d - 0.5)
    for (const a of [-1, 1]) {
      put('box', '#ffffff', x + (a * (w - 0.3)) / 2, 0, z + (d - 0.3) / 2, 0.34, 1, 0.34)
      put('box', '#b0222b', x + (a * (w - 0.3)) / 2, 1, z + (d - 0.3) / 2, 0.36, 0.3, 0.36)
    }
    if (!built) return
    house(x + rnd(-0.5, 0.5), z - d * 0.06, w * rnd(0.56, 0.66), d * rnd(0.46, 0.56))
    if (rnd() < 0.8) tree(x + w * 0.36, z + d * 0.3, rnd(0.5, 0.75))
  }
  const LAKE = [338, 424]
  const HILLS = 440
  for (let x = TOWN + 14; x < 640; x += 12.5) {
    if ((x - TOWN) % 62.5 < 12.4 && x < HILLS) {
      slab(ROAD, x - 3.6, x + 3.6, -150, -9.2, 0.07, 0.4)
      continue
    }
    const wet = x > LAKE[0] - 4 && x < LAKE[1] + 4
    const hill = x > HILLS
    for (let r = 0; r < (hill ? 1 : 5); r++) {
      if (wet && r < 3) continue
      const z = -20.5 - r * 19 - (r > 1 ? 7 : 0) - (r > 3 ? 7 : 0)
      const mine = x > 594 && x < 607
      plot(x, z, 11.6, 14.4, !mine && rnd() < (hill ? 0.4 : r ? 0.55 : 0.38))
    }
    if (rnd() < 0.8 && !wet && !hill) tree(x + 6, -29.6, rnd(0.7, 1))
  }
  // the lake, with a path and a small pier
  {
    const s = new T.Shape()
    const n = 40
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2
      const k = 1 + Math.sin(a * 3) * 0.05 + Math.sin(a * 5 + 1) * 0.03
      s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 40 * k, Math.sin(a) * 25 * k)
    }
    const ring = (scale, color, y) => {
      const m = new T.Mesh(new T.ShapeGeometry(s), new T.MeshStandardMaterial({ color: lin(color), roughness: 1 }))
      m.rotation.x = -Math.PI / 2
      m.scale.setScalar(scale)
      m.position.set(381, y, -42)
      m.receiveShadow = true
      scene.add(m)
    }
    ring(1.12, '#efe3c6', 0.03)
    ring(1.05, '#8fa73f', 0.05)
    water(new T.ShapeGeometry(s), 0.08, 0.035).position.set(381, 0.08, -42)
    for (let i = 0; i < 46; i++) {
      const a = (i / 46) * Math.PI * 2 + rnd(0, 0.06)
      const far = Math.sin(a) > 0.2
      const x = 381 + Math.cos(a) * 47
      const z = -42 - Math.sin(a) * 30
      if (far || Math.abs(Math.cos(a)) > 0.75) tree(x, z, rnd(0.9, 1.4), rnd() < 0.25 ? FLAME : GREEN)
      else if (i % 3 === 0) bush(x, z, 1)
    }
    put('box', '#8a6238', 372, 0.3, -24, 1.8, 0.16, 11)
    for (const [x, z] of [[371.2, -19], [372.8, -19], [371.2, -29], [372.8, -29]]) put('tube', '#5a4030', x, -0.4, z, 0.2, 1.3, 0.2)
    put('ball', '#fff6e0', 392, 0.2, -34, 3.6, 0.9, 1.2, 0.4)
    put('ball', '#b0222b', 362, 0.2, -46, 3.6, 0.9, 1.2, -0.3)
  }
  // the green hills behind Phase 3
  {
    const g = new T.PlaneGeometry(520, 150, 90, 26)
    g.rotateX(-Math.PI / 2)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) + 660
      const z = p.getZ(i) - 108
      const rise = Math.max(0, Math.min(1, (-36 - z) / 42)) * Math.max(0, Math.min(1, (x - HILLS + 14) / 60))
      const low = 1 - 0.42 * Math.max(0, Math.min(1, (x - 530) / 40))
      const h = 6 + Math.sin(x * 0.045) * 4.4 + Math.sin(x * 0.021 + z * 0.05) * 5 + Math.sin(z * 0.11 + x * 0.07) * 1.6
      p.setXYZ(i, x, rise * low * Math.max(0.5, h) - 0.03, z)
    }
    g.computeVertexNormals()
    const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: lin('#8fa640'), roughness: 1, flatShading: true }))
    m.receiveShadow = m.castShadow = true
    scene.add(m)
    const v = new T.Vector3()
    for (let i = 0; i < 260; i++) {
      v.fromBufferAttribute(p, Math.floor(rnd(0, p.count)))
      if (v.y < 1.2 || v.z < -150) continue
      const s = rnd(0.7, 1.3)
      put('tube', '#6b4a2f', v.x, v.y - 0.4, v.z, 0.26 * s, 2 * s, 0.26 * s)
      put('ball', pick(rnd() < 0.18 ? FLAME : GREEN), v.x, v.y + 2.4 * s, v.z, 3 * s, 3 * s, 3 * s, rnd(0, 6))
    }
  }
  // your plot: a sign on the empty land at the end of the drive
  put('tube', '#5a4030', 598, 0, -17.4, 0.14, 2.4, 0.14)
  put('tube', '#5a4030', 603, 0, -17.4, 0.14, 2.4, 0.14)
  put('box', '#fffaf0', 600.5, 1.5, -17.4, 6, 1.8, 0.14)
  for (let i = 0; i < 70; i++) {
    const x = rnd(TOWN + 20, 640)
    tree(x, -rnd(128, 190), rnd(1.4, 2.2))
  }
  const mine = board(5.7, 1.5, (c) => {
    c.fillStyle = '#b0222b'
    c.fillRect(0, 0, 5.7, 1.5)
    c.fillStyle = '#fff'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = `800 0.92px ${FONT}, ${BANGLA}, sans-serif`
    c.fillText(yours, 2.85, 0.84, 5.2)
  })
  mine.rotation.y = 0
  mine.position.set(600.5, 2.4, -17.3)
  // low plants on the near side
  for (let x = -40; x < 700; x += rnd(2.4, 6)) if (x < RIVER[0] - 4 || x > RIVER[1] + 4) bush(x, rnd(x > TOWN ? 13.4 : 8.4, 15.5), rnd(0.5, 1), rnd() < 0.2 && x > TOWN ? FLAME : GREEN)
  flush()

  /* ---------- cars ---------- */
  const paint = (color, more) => new T.MeshStandardMaterial({ color: lin(color), roughness: 0.45, ...more })
  const TYRE = paint('#24211e')
  const RIM = paint('#d9d4c8')
  const GLASS = paint('#3c4a4c', { roughness: 0.15 })
  const side = (list, width, m, g, bevel = 0.09) => {
    const s = new T.Shape()
    list.forEach(([x, y, cx, cy], i) => {
      if (!i) s.moveTo(x, y)
      else if (cx === undefined) s.lineTo(x, y)
      else s.quadraticCurveTo(cx, cy, x, y)
    })
    s.closePath()
    const geo = new T.ExtrudeGeometry(s, { depth: width - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 8 })
    geo.translate(0, 0, -width / 2 + bevel)
    const mesh = new T.Mesh(geo, m)
    mesh.castShadow = mesh.receiveShadow = true
    g.add(mesh)
    return mesh
  }
  const block = (g, w, h, d, m, x, y, z) => {
    const mesh = new T.Mesh(new T.BoxGeometry(w, h, d), m)
    mesh.position.set(x, y, z)
    mesh.castShadow = mesh.receiveShadow = true
    g.add(mesh)
    return mesh
  }
  const wheels = (g, list, r, w) =>
    list.map(([x, z]) => {
      const p = new T.Group()
      const t = new T.Mesh(new T.CylinderGeometry(r, r, 0.26, 22), TYRE)
      const h = new T.Mesh(new T.CylinderGeometry(r * 0.58, r * 0.58, 0.28, 5), RIM)
      t.rotation.x = h.rotation.x = Math.PI / 2
      t.castShadow = true
      p.add(t, h)
      p.position.set(x, r, (z * w) / 2)
      g.add(p)
      return p
    })
  const LIGHT = new T.MeshBasicMaterial({ color: lin('#fff3c4') })
  const STOP = new T.MeshBasicMaterial({ color: lin('#e0342b') })

  // the free car: a white microbus
  const car = new T.Group()
  const body = new T.Group()
  car.add(body)
  const WHITE = paint('#fffaf0')
  side([[-2.35, 0.42], [2.3, 0.42], [2.42, 0.95, 2.44, 0.6], [1.62, 1.18, 2.36, 1.12], [1.02, 1.98, 1.32, 1.6], [0.7, 2.1, 0.94, 2.1], [-2.2, 2.1], [-2.4, 1.86, -2.4, 2.1]], 1.84, WHITE, body)
  side([[1.4, 1.2], [0.94, 1.88], [0.5, 1.88], [0.5, 1.2]], 1.87, GLASS, body, 0.01)
  side([[0.36, 1.2], [0.36, 1.88], [-0.86, 1.88], [-0.86, 1.2]], 1.87, GLASS, body, 0.01)
  side([[-1, 1.2], [-1, 1.88], [-2.14, 1.88], [-2.2, 1.2]], 1.87, GLASS, body, 0.01)
  const screen = block(body, 0.05, 0.86, 1.5, GLASS, 1.41, 1.56, 0)
  screen.rotation.z = 0.62
  block(body, 4.72, 0.16, 1.88, paint('#e2ac2a'), 0, 0.84, 0)
  block(body, 4.6, 0.07, 1.885, paint('#b0222b'), 0, 0.7, 0)
  for (const z of [-0.68, 0.68]) {
    block(body, 0.06, 0.2, 0.36, LIGHT, 2.42, 0.98, z)
    block(body, 0.06, 0.42, 0.16, STOP, -2.44, 1.1, z * 1.18)
  }
  block(body, 0.08, 0.16, 1.7, paint('#4b463f'), 2.42, 0.52, 0)
  for (const z of [-0.55, 0.55]) block(body, 2.4, 0.06, 0.06, paint('#4b463f'), -0.7, 2.26, z)
  block(body, 1, 0.34, 0.8, paint('#b0222b'), -1.1, 2.44, 0)
  block(body, 0.8, 0.26, 0.6, paint('#d9a521'), -0.1, 2.4, 0.1)
  const turning = wheels(car, [[-1.45, -1], [-1.45, 1], [1.45, -1], [1.45, 1]], 0.4, 1.72)
  scene.add(car)

  // traffic the other way
  const others = []
  const other = (make, x, v) => {
    const g = new T.Group()
    make(g)
    g.rotation.y = Math.PI
    scene.add(g)
    others.push({ g, x, v })
  }
  other((g) => {
    // painted truck
    block(g, 5, 1.7, 2.2, paint('#d9a521'), -0.9, 1.75, 0)
    block(g, 5.04, 0.36, 2.24, paint('#b0222b'), -0.9, 1.3, 0)
    block(g, 5.04, 0.2, 2.24, paint('#26544a'), -0.9, 2.4, 0)
    block(g, 1.7, 1.9, 2.1, paint('#26544a'), 2.6, 1.6, 0)
    block(g, 1.2, 0.7, 2.12, GLASS, 2.9, 2, 0)
    block(g, 7, 0.3, 1.8, TYRE, 0, 0.7, 0)
    wheels(g, [[-2.4, -1], [-2.4, 1], [-1.3, -1], [-1.3, 1], [2.5, -1], [2.5, 1]], 0.5, 1.9)
  }, 58, 9)
  other((g) => {
    // green three-wheeler
    side([[-1.2, 0.35], [1.1, 0.35], [1.25, 0.9], [0.75, 1.75], [-1.1, 1.75], [-1.3, 1.2]], 1.2, paint('#3f7a45'), g)
    side([[0.9, 0.95], [0.6, 1.6], [-0.7, 1.6], [-0.7, 0.95]], 1.24, GLASS, g, 0.01)
    wheels(g, [[-0.8, -1], [-0.8, 1], [0.95, 0]], 0.27, 1.05)
  }, 112, 7)
  other((g) => {
    // bus
    side([[-4.4, 0.5], [4.3, 0.5], [4.4, 2.6], [4.1, 3.1], [-4.4, 3.1]], 2.3, paint('#c4402f'), g)
    side([[-4.1, 1.7], [4.36, 1.7], [4.36, 2.65], [-4.1, 2.65]], 2.34, GLASS, g, 0.01)
    block(g, 8.7, 0.26, 2.36, paint('#fffaf0'), 0, 1.35, 0)
    wheels(g, [[-2.7, -1], [-2.7, 1], [2.9, -1], [2.9, 1]], 0.5, 2.1)
  }, 176, 10)

  /* ---------- the sun ---------- */
  const disc = document.createElement('canvas')
  disc.width = disc.height = 256
  {
    const c = disc.getContext('2d')
    const k = c.createRadialGradient(128, 128, 0, 128, 128, 128)
    k.addColorStop(0, 'rgba(255,250,225,1)')
    k.addColorStop(0.2, 'rgba(255,248,215,1)')
    k.addColorStop(0.225, 'rgba(255,206,110,.75)')
    k.addColorStop(0.5, 'rgba(255,170,80,.25)')
    k.addColorStop(1, 'rgba(255,160,70,0)')
    c.fillStyle = k
    c.fillRect(0, 0, 256, 256)
  }
  const discMap = new T.CanvasTexture(disc)
  trash.push(discMap, skyMap)
  const ball = new T.Sprite(new T.SpriteMaterial({ map: discMap, fog: false, depthWrite: false, transparent: true }))
  ball.scale.setScalar(small ? 210 : 300)
  scene.add(ball)

  let w = 1
  let h = 1
  let was = null
  const mix = (a, b, k) => a + (b - a) * k
  const spot = new T.Vector3()
  return {
    size: (a, b) => {
      w = a
      h = b
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      // Lens shift: the horizon stays low (lower on a flat screen), so the sky is free for the words
      camera.projectionMatrix.elements[9] = w < 900 ? 0.44 : 0.36 + Math.max(0, 860 - h) * 0.0013
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    },
    draw: (x, view, time) => {
      const i = Math.max(0, Math.min(VIEWS.length - 2, Math.floor(view)))
      let k = Math.max(0, Math.min(1, view - i))
      // Under the gate first, then the camera goes out to the side
      if (i === 2) k = Math.max(0, Math.min(1, (x - 240) / (STOPS[3] - 240)))
      k = k * k * (3 - 2 * k)
      const [a, b] = [VIEWS[i], VIEWS[i + 1]]
      const far = w < 900 ? (w / h < 0.8 ? 1.42 : 1.2) : 1
      const lane = mix(-2.6, -5.2, Math.max(0, Math.min(1, (x - TOWN + 26) / 24)))
      const go = was === null ? 0 : x - was
      was = x
      car.position.set(x, 0.06 + Math.sin(x * 2.1) * 0.008, lane)
      body.rotation.z = Math.max(-0.02, Math.min(0.02, go * 0.03))
      turning.forEach((t) => (t.rotation.z -= go / 0.4))
      // On a phone the car is in the middle, on a computer right of it
      const push = w < 900 ? 0.5 : 1
      camera.position.set(x + mix(a.at[0], b.at[0], k) * far, mix(a.at[1], b.at[1], k) * (far > 1 ? 1.12 : 1), mix(a.at[2], b.at[2], k) * far)
      spot.set(x + mix(a.to[0], b.to[0], k) * push, camera.position.y, mix(a.to[1], b.to[1], k))
      camera.lookAt(spot)
      ball.position.copy(camera.position).addScaledVector(WEST, 640)
      ball.position.y = camera.position.y + 74
      sun.target.position.set(x + 8, 0, -12)
      sun.position.copy(sun.target.position).addScaledVector(WEST, 95)
      chunks.forEach((c) => (c.visible = Math.abs(c.userData.x - x - 70) < 330))
      for (const o of others) {
        const road = RIVER[1] + 76 + 130
        const at = (((o.x - time * o.v) % road) + road) % road
        o.g.position.set(at - 130, 0.06, 2.7)
        // never between the visitor and the gate
        o.g.visible = at - 130 < TOWN - 8 && x < 132
      }
      waves.forEach((t) => t.offset.set(Math.sin(time * 0.3) * 0.02, time * 0.012))
      renderer.render(scene, camera)
    },
    destroy: () => {
      scene.traverse((o) => {
        o.geometry?.dispose()
        o.material?.dispose?.()
      })
      trash.forEach((t) => t.dispose())
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
