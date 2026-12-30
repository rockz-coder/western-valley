/* global THREE */
/*
 * Western Valley: the stone model of the town (home design "Carved in stone").
 * Everything stands where the real master plan (17 March 2024) has it: public/model/town.json was
 * traced from the drawing: every plot with its size, the canals, the Turag, the commercial circle.
 * 1 unit = 1 pixel of the drawing = 6.95 feet. x = east, z = south, y = up.
 * three.js r128 is loaded by Scene.tsx.
 */
const W = 2228
const H = 1886
const CX = W / 2
const CZ = H / 2
/** the commercial circle, Phase 1 */
export const CIRCLE = [1601.7 - CX, 813.7 - CZ]
/** the new bridge over the Turag, at the end of Road 1 */
export const BRIDGE = [1938 - CX, 1254 - CZ]

/** Heights of the slabs by kind (index = category in town.json, from 1) */
const BASE = [0, 3.4, 3.4, 3.4, 3.4, 3.8, 4.2, 5, 5, 3, 6, 1.4, 3, 9]

/** Where the camera stands: [look at x,y,z], distance, direction (0 = from the south), height angle, shift of the picture x/y */
export const SHOTS = [
  // 0 the whole town, seen from the Mirpur side: the river in front, the bridge leads in
  { at: [300, 0, 40], d: 2950, az: 78, el: 30, sx: -0.29, sy: 0.01 },
  // 1 the river and the canals
  { at: [-40, 0, -150], d: 880, az: 18, el: 38, sx: -0.18, sy: 0 },
  // 2 the bridge
  { at: [BRIDGE[0] - 30, 8, BRIDGE[1]], d: 500, az: 62, el: 13, sx: -0.17, sy: -0.04 },
  // 3 the commercial circle
  { at: [CIRCLE[0], 20, CIRCLE[1]], d: 560, az: -28, el: 31, sx: 0.17, sy: 0.02 },
  // 4 the lake and the duplex zones
  { at: [60, 0, -640], d: 560, az: -14, el: 30, sx: -0.17, sy: 0 },
  // 5 plots from close by
  { at: [640, 0, 130], d: 235, az: 22, el: 33, sx: 0.17, sy: 0 },
]

const lerp = (a, b, t) => a + (b - a) * t
const ease = (t) => t * t * (3 - 2 * t)
const lin = (hex) => new THREE.Color(hex).convertSRGBToLinear()

/** many small shapes as one, so the computer draws them in one go */
const merged = (list) => {
  const g = new THREE.BufferGeometry()
  for (const name of ['position', 'normal']) {
    const all = new Float32Array(list.reduce((n, x) => n + x.attributes[name].array.length, 0))
    let at = 0
    for (const x of list) {
      all.set(x.attributes[name].array, at)
      at += x.attributes[name].array.length
    }
    g.setAttribute(name, new THREE.BufferAttribute(all, 3))
  }
  list.forEach((x) => x.dispose())
  return g
}

/** a small tile of soft noise, used for the stone and the water */
const noiseTexture = () => {
  const n = 256
  const data = new Uint8Array(n * n * 4)
  let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  const layer = (cells) => {
    const g = Array.from({ length: cells * cells }, rnd)
    return (x, y) => {
      const u = (x / n) * cells
      const v = (y / n) * cells
      const i = Math.floor(u)
      const j = Math.floor(v)
      const a = ease(u - i)
      const b = ease(v - j)
      const p = (s, t) => g[((t + cells) % cells) * cells + ((s + cells) % cells)]
      return lerp(lerp(p(i, j), p(i + 1, j), a), lerp(p(i, j + 1), p(i + 1, j + 1), a), b)
    }
  }
  const make = () => {
    const L = [4, 8, 16, 32, 64].map(layer)
    return (x, y) => L.reduce((s, f, k) => s + f(x, y) * 0.5 ** (k + 1), 0) / 0.97
  }
  const f = [make(), make(), make()]
  const fine = layer(128)
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const o = (y * n + x) * 4
      f.forEach((q, k) => (data[o + k] = q(x, y) * 255))
      data[o + 3] = fine(x, y) * 255
    }
  const t = new THREE.DataTexture(data, n, n, THREE.RGBAFormat)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.minFilter = THREE.LinearMipmapLinearFilter
  t.magFilter = THREE.LinearFilter
  t.generateMipmaps = true
  t.anisotropy = 4
  t.needsUpdate = true
  return t
}

/** A quiet studio around the model: warm window light, so brass and water have something to mirror. */
const studio = (renderer) => {
  const s = new THREE.Scene()
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(50, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      vertexShader:
        'varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec3 p; void main(){
        vec3 c=mix(vec3(.95,.84,.7),vec3(.62,.7,.76),smoothstep(-.05,.75,p.y));
        c=mix(vec3(.3,.25,.2),c,smoothstep(-.35,.04,p.y));
        c+=vec3(7.,5.4,3.6)*smoothstep(.93,.99,dot(p,normalize(vec3(-.75,.5,-.42))));
        c+=vec3(1.6,1.5,1.4)*(1.-smoothstep(.0,.2,abs(p.y-.42)))*smoothstep(.55,.9,dot(normalize(p.xz),normalize(vec2(.6,.8))));
        gl_FragColor=vec4(c,1.);
        #include <encodings_fragment>
      }`,
    }),
  )
  s.add(dome)
  const pm = new THREE.PMREMGenerator(renderer)
  const rt = pm.fromScene(s, 0.02)
  pm.dispose()
  dome.geometry.dispose()
  dome.material.dispose()
  return rt
}

const STONE = `
  vec3 stone(vec2 p, float tone){
    vec4 a=texture2D(uNoise, p*.0016+vec2(.13,.4));
    vec4 b=texture2D(uNoise, vec2(p.x*.0032+p.y*.0011, p.y*.021-p.x*.004));
    vec4 c=texture2D(uNoise, p*.031);
    float band=smoothstep(.3,.72,b.r*.7+a.g*.3);
    vec3 col=mix(vec3(.66,.55,.41),vec3(.83,.75,.62),band);
    col*=.955+.09*a.b+.05*(c.a-.5);
    col=mix(col,vec3(.62,.5,.36),smoothstep(.66,.8,c.r*.62+b.g*.38)*.32);
    return col*tone;
  }`

export function World(canvas, { small = false, calm = false, town, map, heart = '' }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.outputEncoding = THREE.sRGBEncoding
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.8
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false

  const world_ = {}
  const trash = []
  const own = (x) => (trash.push(x), x)
  const scene = new THREE.Scene()
  // (three r128 mixes the fog into the finished colour, so this one is not converted)
  const AIR = new THREE.Color('#3b0d17')
  const sky = new THREE.Mesh(
    own(new THREE.SphereGeometry(4000, 32, 16)),
    own(
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        vertexShader:
          'varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader: `varying vec3 p; void main(){
          vec3 c=mix(vec3(${[AIR.r, AIR.g, AIR.b].map((x) => x.toFixed(4)).join()}),vec3(.075,.016,.035),smoothstep(.0,.3,p.y));
          gl_FragColor=vec4(c,1.);
        }`,
      }),
    ),
  )
  sky.frustumCulled = false
  sky.renderOrder = -1
  scene.add(sky)
  scene.fog = new THREE.Fog(AIR, 1500, 3300)
  const camera = new THREE.PerspectiveCamera(26, 1, 20, 6000)

  const env = own(studio(renderer))
  scene.environment = env.texture
  const noise = own(noiseTexture())
  map.flipY = false

  const sun = new THREE.DirectionalLight(lin('#ffd9a8'), 3.2)
  const SUN = new THREE.Vector3(-0.62, 0.42, -0.66).normalize()
  sun.castShadow = true
  sun.shadow.mapSize.set(small ? 2048 : 4096, small ? 2048 : 4096)
  sun.shadow.bias = -0.0006
  sun.shadow.normalBias = 0.9
  sun.shadow.radius = 2.2
  scene.add(sun, sun.target)

  const shared = {
    uNoise: { value: noise },
    uMap: { value: map },
    uTime: { value: 0 },
    uPick: { value: 0 }, // chosen kind of plot
    uOne: { value: new THREE.Vector3() }, // the one plot of the last view (x, z, 0…1)
    uWave: { value: 0 }, // 0…1 how far the gold has travelled
    uOld: { value: 0 },
    uOldWave: { value: 0 },
    uMouse: { value: new THREE.Vector3(9999, 9999, 0) },
    uGrow: { value: calm ? 1 : 0 }, // the town rises when the page opens
  }
  const patch = (mat, head, rules, key) => {
    mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, shared)
      const both = 'uniform sampler2D uNoise; uniform sampler2D uMap; uniform float uTime;\n'
      s.vertexShader = both + (head.v || '') + '\n' + s.vertexShader
      s.fragmentShader = both + (head.f || '') + '\n' + s.fragmentShader
      for (const [where, from, to] of rules) s[where] = s[where].replace(from, to)
    }
    mat.customProgramCacheKey = () => key
    return own(mat)
  }

  /* ---------- names, logo and compass, laid into the stone in brass ---------- */
  const inlay = document.createElement('canvas')
  inlay.width = small ? 1114 : 2228
  inlay.height = small ? 943 : 1886
  {
    const g = inlay.getContext('2d')
    g.scale(inlay.width / W, inlay.height / H)
    g.fillStyle = '#000'
    g.fillRect(0, 0, W, H)
    // blue = where the town is: no contour lines there
    g.fillStyle = '#00f'
    const t = town.tiles
    for (let i = 0; i < t.length; i += 6) g.fillRect(t[i] / 4 - 34, t[i + 1] / 4 - 34, 68, 68)
    for (const q of [...town.poly.civic, ...town.poly.reserve, ...town.poly.pink])
      for (let i = 0; i < q.length; i += 6) g.fillRect(q[i] / 2 - 26, q[i + 1] / 2 - 26, 52, 52)
    g.globalCompositeOperation = 'lighter'
    g.fillStyle = g.strokeStyle = '#f00'
    const font = getComputedStyle(canvas).getPropertyValue('--stone-font') || 'serif'
    const write = (text, x, y, px, gap = 0.16, turn = 0) => {
      g.save()
      g.translate(x, y)
      g.rotate(turn)
      g.font = `${px}px ${font}`
      const all = [...text]
      const full = all.reduce((n, c) => n + g.measureText(c).width + px * gap, -px * gap)
      let at = -full / 2
      for (const c of all) {
        g.fillText(c, at, 0)
        at += g.measureText(c).width + px * gap
      }
      g.restore()
    }
    // the logo in the empty corner by the river, to be read from the Mirpur side
    g.save()
    g.translate(1722, 1590)
    g.rotate(-Math.PI / 2)
    g.save()
    g.translate(0, -78)
    g.scale(0.46, 0.46)
    g.translate(-390, -243)
    g.lineWidth = 66
    g.stroke(new Path2D(heart))
    g.restore()
    write('DHAKA', 0, 52, 32, 0.42)
    write('WESTERN', 0, 112, 62, 0.12)
    write('VALLEY', 0, 156, 32, 0.42)
    g.restore()
    write('MIRPUR', 2170, 1400, 54, 0.5, -Math.PI / 2)
    write('BOTANICAL GARDEN', 2130, 800, 24, 0.18, -Math.PI / 2)
    write('AMIN BAZAR', 800, 1790, 24, 0.24, -1.31)
    // compass
    g.save()
    g.translate(300, 330)
    g.lineWidth = 2.2
    for (const r of [118, 92]) {
      g.beginPath()
      g.arc(0, 0, r, 0, 7)
      g.stroke()
    }
    for (let i = 0; i < 72; i++) {
      g.save()
      g.rotate((i * Math.PI) / 36)
      g.fillRect(-0.8, -118, 1.6, i % 6 ? 9 : 24)
      g.restore()
    }
    for (let i = 0; i < 8; i++) {
      g.save()
      g.rotate((i * Math.PI) / 4)
      const l = i % 2 ? 58 : 104
      g.beginPath()
      g.moveTo(0, -l)
      g.lineTo(13, -13)
      g.lineTo(0, 0)
      g.fill()
      g.beginPath()
      g.moveTo(0, -l)
      g.lineTo(-13, -13)
      g.lineTo(0, 0)
      g.stroke()
      g.restore()
    }
    g.restore()
    write('N', 300, 196, 42, 0)
  }
  const inlayMap = own(new THREE.CanvasTexture(inlay))
  inlayMap.flipY = false
  inlayMap.anisotropy = 8
  shared.uInlay = { value: inlayMap }

  /* ---------- the land: one block of stone with the river cut out ---------- */
  const ring = (flat, k) => {
    const p = []
    for (let i = 0; i < flat.length; i += 2)
      p.push(new THREE.Vector2(flat[i] / k - CX, -(flat[i + 1] / k - CZ)))
    return p
  }
  const outer = []
  const holes = []
  town.land.forEach((q, i) => (town.sign[i] > 0 ? outer : holes).push(ring(q, 4)))
  const inside = (p, poly) => {
    let c = false
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++)
      if (
        poly[i].y > p.y !== poly[j].y > p.y &&
        p.x < ((poly[j].x - poly[i].x) * (p.y - poly[i].y)) / (poly[j].y - poly[i].y) + poly[i].x
      )
        c = !c
    return c
  }
  const shapes = outer.map((o) => {
    const s = new THREE.Shape(o)
    s.holes = holes.filter((h) => inside(h[0], o)).map((h) => new THREE.Path(h))
    return s
  })
  const landMat = patch(
    new THREE.MeshStandardMaterial({ roughness: 0.82, metalness: 0, envMapIntensity: 0.34 }),
    { v: 'varying vec3 vW;\n', f: 'varying vec3 vW; uniform sampler2D uInlay; float gInlay;\n' + STONE },
    [
      ['fragmentShader', '#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness,.3,gInlay);'],
      ['fragmentShader', '#include <metalnessmap_fragment>', 'float metalnessFactor=gInlay*.8;'],
      [
        'fragmentShader',
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
         reflectedLight.directSpecular=min(reflectedLight.directSpecular*mix(1.,.3,gInlay),vec3(.5,.34,.14));`,
      ],
      ['vertexShader', '#include <begin_vertex>', '#include <begin_vertex>\n vW=(modelMatrix*vec4(position,1.)).xyz;'],
      [
        'fragmentShader',
        '#include <color_fragment>',
        `vec3 m=texture2D(uMap,(vW.xz+vec2(${CX.toFixed(1)},${CZ.toFixed(1)}))/vec2(${W}.,${H}.)).rgb;
         vec3 st=stone(vW.xz+vW.y*2., .9);
         st*=mix(1., .6, smoothstep(.12,.95,m.g)*step(-.3,vW.y));
         st*=mix(1.,.74,(1.-smoothstep(-12.,-.4,vW.y)));
         vec2 iu=(vW.xz+vec2(${CX.toFixed(1)},${CZ.toFixed(1)}))/vec2(${W}.,${H}.);
         vec3 il=texture2D(uInlay,iu).rgb;
         float up=step(-.3,vW.y);
         float hill=texture2D(uNoise,vW.xz*.00052+vec2(.3,.1)).g*15.;
         float hl=abs(fract(hill)-.5)/fwidth(hill);
         st*=1.-.3*(1.-smoothstep(.2,1.5,hl))*(1.-il.b)*up*(1.-smoothstep(.3,.7,fwidth(hill)));
         gInlay=smoothstep(.35,.65,il.r)*up;
         st*=1.-.35*smoothstep(.05,.35,il.r)*(1.-gInlay)*up;
         diffuseColor.rgb=mix(st,vec3(.72,.4,.12),gInlay);`,
      ],
    ],
    'land',
  )
  const land = new THREE.Mesh(
    own(new THREE.ExtrudeGeometry(shapes, { depth: 15, bevelEnabled: false, curveSegments: 1 })),
    landMat,
  )
  land.rotation.x = -Math.PI / 2
  land.position.y = -15
  land.receiveShadow = true
  land.castShadow = true
  scene.add(land)

  /* ---------- the plinth with its brass edge, and the table it lies on ---------- */
  const brass = own(
    new THREE.MeshStandardMaterial({ color: lin('#c79a4e'), roughness: 0.3, metalness: 1, envMapIntensity: 1.25 }),
  )
  const box = (w, h, d, x, y, z, mat, cast = true) => {
    const m = new THREE.Mesh(own(new THREE.BoxGeometry(w, h, d)), mat)
    m.position.set(x, y, z)
    m.castShadow = cast
    m.receiveShadow = true
    scene.add(m)
    return m
  }
  const plinth = own(new THREE.MeshBasicMaterial({ color: lin('#4a1420'), toneMapped: false }))
  box(W + 14, 30, H + 14, 0, -31, 0, plinth)
  for (const s of [-1, 1]) {
    box(W + 18, 5, 4, 0, -13.5, (s * (H + 13)) / 2, brass)
    box(4, 5, H + 18, (s * (W + 13)) / 2, -13.5, 0, brass)
  }
  const table = new THREE.Mesh(
    own(new THREE.PlaneGeometry(16000, 16000)),
    own(new THREE.MeshBasicMaterial({ color: lin('#340b14'), toneMapped: false })),
  )
  table.rotation.x = -Math.PI / 2
  table.position.y = -46
  scene.add(table)
  const shade = new THREE.Mesh(table.geometry, own(new THREE.ShadowMaterial({ color: lin('#120206'), opacity: 0.7 })))
  shade.rotation.x = -Math.PI / 2
  shade.position.y = -45
  shade.receiveShadow = true
  scene.add(shade)

  /* ---------- the water ---------- */
  const water = new THREE.Mesh(
    own(new THREE.PlaneGeometry(W, H)),
    patch(
      new THREE.MeshPhysicalMaterial({ roughness: 0.2, metalness: 0, reflectivity: 0.3, envMapIntensity: 0.7 }),
      { v: 'varying vec3 vW;\n', f: 'varying vec3 vW;\n' },
      [
        ['vertexShader', '#include <begin_vertex>', '#include <begin_vertex>\n vW=(modelMatrix*vec4(position,1.)).xyz;'],
        [
          'fragmentShader',
          '#include <color_fragment>',
          `vec3 m=texture2D(uMap,(vW.xz+vec2(${CX.toFixed(1)},${CZ.toFixed(1)}))/vec2(${W}.,${H}.)).rgb;
           float n=texture2D(uNoise,vW.xz*.006+uTime*vec2(.004,.012)).r;
           float deep=smoothstep(.0,.85,m.r+(n-.5)*.25);
           vec3 wc=mix(vec3(.03,.19,.2),vec3(.004,.05,.064),deep);
           wc+=vec3(.16,.2,.17)*(1.-smoothstep(.0,.12,m.r))*.35;
           diffuseColor.rgb=wc;`,
        ],
        [
          'fragmentShader',
          '#include <normal_fragment_maps>',
          `vec2 q=vW.xz; float far=(1.-smoothstep(300.,2200.,vViewPosition.z));
           vec3 w1=texture2D(uNoise,q*.011+uTime*vec2(.006,.016)).rgb-.5;
           vec3 w2=texture2D(uNoise,q*.034-uTime*vec2(.014,.008)).rgb-.5;
           vec3 wn=normalize(vec3((w1.x+w2.x*.6)*.24*(.35+far*.65),1.,(w1.y+w2.y*.6)*.24*(.35+far*.65)));
           normal=normalize((viewMatrix*vec4(wn,0.)).xyz);`,
        ],
        [
          'fragmentShader',
          '#include <lights_fragment_end>',
          `#include <lights_fragment_end>
           reflectedLight.directSpecular=min(reflectedLight.directSpecular*.16,vec3(1.1,.85,.55));
           reflectedLight.indirectSpecular=min(reflectedLight.indirectSpecular,vec3(.34,.33,.3));`,
        ],
      ],
      'water',
    ),
  )
  water.rotation.x = -Math.PI / 2
  water.position.y = -6.2
  water.receiveShadow = true
  scene.add(water)

  /* ---------- the plots: small stone tiles, each one the size it is sold in ---------- */
  const tile = own(new THREE.InstancedBufferGeometry())
  {
    // corner x, corner z, on the edge (1) or inset (0), top (1) or bottom (0)
    const pos = []
    const nor = []
    const quad = (a, b, c, d, n) => {
      for (const p of [a, b, c, a, c, d]) {
        pos.push(...p)
        nor.push(...n)
      }
    }
    quad([-1, 1, 0, 1], [1, 1, 0, 1], [1, -1, 0, 1], [-1, -1, 0, 1], [0, 1, 0])
    const side = [
      [-1, 1, 1, 1, 0, 1],
      [1, 1, 1, -1, 1, 0],
      [1, -1, -1, -1, 0, -1],
      [-1, -1, -1, 1, -1, 0],
    ]
    const k = Math.SQRT1_2
    for (const [ax, az, bx, bz, nx, nz] of side) {
      quad([ax, az, 1, 1], [bx, bz, 1, 1], [bx, bz, 0, 1], [ax, az, 0, 1], [nx * k, k, nz * k])
      quad([ax, az, 1, 0], [bx, bz, 1, 0], [bx, bz, 1, 1], [ax, az, 1, 1], [nx, 0, nz])
    }
    const v = pos.length / 4
    tile.setAttribute('position', new THREE.BufferAttribute(new Float32Array(v * 3), 3))
    tile.setAttribute('corner', new THREE.BufferAttribute(new Float32Array(pos), 4))
    tile.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nor), 3))
  }
  const T = town.tiles
  const count = T.length / 6
  const duplex = 12
  const place = []
  const more = []
  const dup = []
  for (let i = 0; i < T.length; i += 6) {
    const x = T[i] / 4 - CX
    const z = T[i + 1] / 4 - CZ
    const w = T[i + 2] / 8
    const d = T[i + 3] / 8
    const c = T[i + 5]
    place.push(x, z, w, d)
    more.push((T[i + 4] * Math.PI) / 180, c, BASE[c], 0)
    if (c === duplex) dup.push([x, z, w, d])
  }
  // on every plot of the duplex zones stands a small stone house
  let salt = 3
  const rnd = () => ((salt = (salt * 16807) % 2147483647) / 2147483647)
  for (const [x, z, w, d] of dup) {
    const k = 0.62 + rnd() * 0.16
    place.push(x, z + d * 0.12, w * k, d * k * 0.86)
    more.push(0, 20, 6.4 + rnd() * 2, 1)
    place.push(x - w * 0.12, z + d * 0.3, w * k * 0.56, d * k * 0.42)
    more.push(0, 20, 9 + rnd() * 2, 1)
  }
  const last = SHOTS[SHOTS.length - 1].at
  let near = 1e9
  for (let i = 0; i < count; i++) {
    const far = Math.hypot(place[i * 4] - last[0], place[i * 4 + 1] - last[2])
    if (far < near) {
      near = far
      shared.uOne.value.set(place[i * 4], place[i * 4 + 1], 0)
    }
  }
  tile.setAttribute('aPlace', new THREE.InstancedBufferAttribute(new Float32Array(place), 4))
  tile.setAttribute('aMore', new THREE.InstancedBufferAttribute(new Float32Array(more), 4))
  tile.instanceCount = place.length / 4

  const TILE_V = `
    attribute vec4 corner; attribute vec4 aPlace; attribute vec4 aMore;
    uniform float uPick,uWave,uOld,uOldWave,uGrow; uniform vec3 uMouse,uOne;
    varying float vGold; varying vec3 vW; varying float vTone; varying float vUp;
    float reach(float kind,float w){
      if(kind<.5||abs(aMore.y-kind)>.1) return 0.;
      float far=length(aPlace.xy-vec2(${CIRCLE[0].toFixed(1)},${CIRCLE[1].toFixed(1)}))/1900.;
      return smoothstep(0.,.16,w*1.2-far);
    }
    vec3 build(){
      float seed=fract(sin(dot(aPlace.xy,vec2(12.9898,78.233)))*43758.5);
      float one=uOne.z*step(length(aPlace.xy-uOne.xy),.4);
      float g=max(max(reach(uPick,uWave),reach(uOld,uOldWave))*(1.-uOne.z),one);
      vGold=g; vTone=.95+.1*seed+step(.5,aMore.w)*.22;
      vec2 half_=aPlace.zw-.42;
      float ch=min(.55,half_.x*.3);
      vec2 p=corner.xy*(half_-(1.-corner.z)*ch);
      float cs=cos(aMore.x), sn=sin(aMore.x);
      p=vec2(p.x*cs-p.y*sn,p.x*sn+p.y*cs);
      float far=length(aPlace.xy-vec2(${CIRCLE[0].toFixed(1)},${CIRCLE[1].toFixed(1)}))/1900.;
      float grow=smoothstep(0.,.35,uGrow*1.35-far);
      float m=length(aPlace.xy-uMouse.xy);
      float touch=uMouse.z*exp(-m*m/2600.)*step(aMore.w,.5);
      float top=aMore.z*grow+g*(9.+3.*seed)+touch*7.+one*2.;
      vUp=corner.w;
      return vec3(p.x+aPlace.x, corner.w>.5 ? top-corner.z*ch*step(.5,corner.w) : -.5, p.y+aPlace.y);
    }`
  const tileMat = patch(
    new THREE.MeshStandardMaterial({ roughness: 0.72, metalness: 0, envMapIntensity: 0.4 }),
    {
      v: TILE_V,
      f: 'varying float vGold; varying vec3 vW; varying float vTone; varying float vUp;\n' + STONE,
    },
    [
      [
        'vertexShader',
        '#include <beginnormal_vertex>',
        'vec3 objectNormal=normal; { float cs=cos(aMore.x), sn=sin(aMore.x); objectNormal.xz=vec2(normal.x*cs-normal.z*sn,normal.x*sn+normal.z*cs); }',
      ],
      ['vertexShader', '#include <begin_vertex>', 'vec3 transformed=build(); vW=transformed;'],
      [
        'fragmentShader',
        '#include <color_fragment>',
        `vec3 st=stone(vW.xz*1.7+vTone*900.,vTone*1.03);
         st*=mix(.62,1.,smoothstep(-.2,.9,vUp));
         float brush=texture2D(uNoise,vec2(vW.x*.9,vW.z*.02)).a;
         diffuseColor.rgb=mix(st,vec3(.96,.53,.15)*(.88+.24*brush),vGold);`,
      ],
      ['fragmentShader', '#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness,.36,vGold);'],
      ['fragmentShader', '#include <emissivemap_fragment>', 'totalEmissiveRadiance+=vec3(.26,.12,.022)*vGold*(.35+.65*vUp);'],
      ['fragmentShader', '#include <metalnessmap_fragment>', 'float metalnessFactor=vGold*.62;'],
    ],
    'tile',
  )
  const plots = new THREE.Mesh(tile, tileMat)
  plots.frustumCulled = false
  plots.castShadow = plots.receiveShadow = true
  plots.customDepthMaterial = patch(
    new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }),
    { v: TILE_V },
    [['vertexShader', '#include <begin_vertex>', 'vec3 transformed=build();']],
    'tile-depth',
  )
  scene.add(plots)

  /* ---------- corner plots, public buildings, parks, reserve land ---------- */
  const slab = (list, h, k = 2) => {
    const s = list.map((q) => new THREE.Shape(ring(q, k)))
    const m = new THREE.Mesh(own(new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false })), null)
    m.rotation.x = -Math.PI / 2
    m.castShadow = m.receiveShadow = true
    scene.add(m)
    return m
  }
  const flat = (tone, key, extra = {}) =>
    patch(
      new THREE.MeshStandardMaterial({ roughness: 0.78, metalness: 0, envMapIntensity: 0.4, ...extra }),
      { v: 'varying vec3 vW;\n', f: 'varying vec3 vW;\n' + STONE },
      [
        ['vertexShader', '#include <begin_vertex>', '#include <begin_vertex>\n vW=(modelMatrix*vec4(position,1.)).xyz;'],
        ['fragmentShader', '#include <color_fragment>', `diffuseColor.rgb=stone(vW.xz*1.3+300., 1.)*vec3(${tone});`],
      ],
      key,
    )
  slab(town.poly.corner, 4.6).material = flat('.93,.91,.88', 'corner')
  slab(town.poly.reserve, 1.6).material = flat('.8,.77,.72', 'reserve')
  slab(town.poly.pink, 5).material = flat('.9,.87,.83', 'pink')
  slab(town.poly.civic, 6.5).material = flat('1.04,1.04,1.03', 'civic')
  slab(town.poly.park, 1.2).material = flat('.5,.6,.4', 'park')

  /* ---------- the commercial circle: curved buildings that follow its rings ---------- */
  {
    const wedge = (r0, r1, a0, a1) => {
      const s = new THREE.Shape()
      const n = Math.max(2, Math.ceil(((a1 - a0) * r1) / 7))
      for (let i = 0; i <= n; i++) {
        const a = lerp(a0, a1, i / n)
        s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r1, -Math.sin(a) * r1)
      }
      for (let i = n; i >= 0; i--) {
        const a = lerp(a0, a1, i / n)
        s.lineTo(Math.cos(a) * r0, -Math.sin(a) * r0)
      }
      return s
    }
    const base = []
    const towers = new THREE.Group()
    const mat = patch(
      new THREE.MeshStandardMaterial({ roughness: 0.6, metalness: 0, envMapIntensity: 0.5 }),
      { v: 'varying vec3 vW; varying vec3 vN;\n', f: 'varying vec3 vW; varying vec3 vN;\n' + STONE },
      [
        [
          'vertexShader',
          '#include <begin_vertex>',
          '#include <begin_vertex>\n vW=(modelMatrix*vec4(position,1.)).xyz; vN=normalize((modelMatrix*vec4(normal,0.)).xyz);',
        ],
        [
          'fragmentShader',
          '#include <color_fragment>',
          `vec3 st=stone(vW.xz*2.+vW.y*.6,1.06);
           float wall=step(abs(vN.y),.5);
           float f=fract(vW.y/3.4); float line=smoothstep(.0,.1,f)*(1.-smoothstep(.42,.54,f));
           st=mix(st,st*vec3(.6,.58,.57),wall*line*step(8.,vW.y));
           diffuseColor.rgb=st;`,
        ],
        [
          'fragmentShader',
          '#include <roughnessmap_fragment>',
          'float roughnessFactor=mix(roughness,.2,wall*line*step(8.,vW.y));',
        ],
      ],
      'tower',
    )
    const RINGS = [
      [30, 50, 2, 1, 78, 30],
      [60, 90, 3, 2, 40, 20],
      [100, 118, 4, 1, 20, 8],
      [132, 160, 6, 2, 11, 4],
    ]
    const cap = []
    const blocks = []
    RINGS.forEach(([r0, r1, n, rows, h, spread], k) => {
      for (let s = 0; s < 8; s++) {
        const a0 = (s * Math.PI) / 4
        const a1 = a0 + Math.PI / 4
        const mid = (a0 + a1) / 2
        if (k === 3 && !(s >= 1 && s <= 4)) continue
        const gap = (a, r) => (Math.abs(Math.sin(a * 2)) < 0.01 ? 7 : 5) / r
        const b0 = a0 + gap(a0, (r0 + r1) / 2) + (k === 3 && s === 1 ? 0.13 : 0)
        const b1 = a1 - gap(a1, (r0 + r1) / 2) - (k === 3 && s === 4 ? 0.26 : 0)
        base.push(wedge(r0, r1, b0, b1))
        for (let row = 0; row < rows; row++) {
          const q0 = lerp(r0, r1, row / rows) + 1.4
          const q1 = lerp(r0, r1, (row + 1) / rows) - 1.4
          for (let i = 0; i < n; i++) {
            if (rnd() < (k > 1 ? 0.26 : k === 1 ? 0.2 : 0.06)) continue
            const c0 = lerp(b0, b1, i / n) + 0.9 / q1
            const c1 = lerp(b0, b1, (i + 1) / n) - 0.9 / q1
            const wave = 0.5 + 0.5 * Math.sin(mid * 2 + k)
            const tall = h + (rnd() - 0.3) * spread + wave * spread * 0.7 - row * h * 0.16
            blocks.push(new THREE.ExtrudeGeometry(wedge(q0, q1, c0, c1), { depth: tall, bevelEnabled: false }))
            if (k === 0) cap.push([q0, q1, c0, c1, tall])
          }
        }
      }
    })
    const city = new THREE.Mesh(own(merged(blocks)), mat)
    city.castShadow = city.receiveShadow = true
    towers.add(city)
    towers.rotation.x = -Math.PI / 2
    towers.position.set(CIRCLE[0], 0, CIRCLE[1])
    const foot = new THREE.Mesh(
      own(new THREE.ExtrudeGeometry(base, { depth: 5, bevelEnabled: false })),
      flat('.97,.96,.94', 'foot'),
    )
    foot.receiveShadow = foot.castShadow = true
    towers.add(foot)
    // the towers in the middle wear a thin brass edge
    const edges = cap.map(([q0, q1, c0, c1, tall]) =>
      new THREE.ExtrudeGeometry(wedge(q0 - 0.3, q1 + 0.3, c0 - 0.004, c1 + 0.004), {
        depth: 1.5,
        bevelEnabled: false,
      }).translate(0, 0, tall),
    )
    towers.add(new THREE.Mesh(own(merged(edges)), brass))
    scene.add(towers)
    world_.towers = towers
  }

  /* ---------- brass lines in the main roads ---------- */
  const line = (pts, w = 1.7) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i]
      const [bx, bz] = pts[i + 1]
      const l = Math.hypot(bx - ax, bz - az)
      const m = new THREE.Mesh(own(new THREE.BoxGeometry(l + w, 0.7, w)), brass)
      m.position.set((ax + bx) / 2 - CX, 0.22, (az + bz) / 2 - CZ)
      m.rotation.y = -Math.atan2(bz - az, bx - ax)
      m.receiveShadow = true
      scene.add(m)
    }
  }
  // (points of the drawing) Road 1, 3, 4, 5, the avenue to Amin Bazar and the cross roads
  line([[1300, 1253], [1862, 1253]])
  line([[1030, 1013], [1838, 1013]])
  line([[1205, 623], [1728, 623]])
  line([[1330, 338], [1888, 338]])
  line([[1602, 60], [1602, 640]])
  line([[1602, 988], [1602, 1248]])
  line([[1236, 640], [1236, 1788]])
  line([[1420, 84], [1346, 262], [1180, 640], [905, 1258], [738, 1700], [706, 1884]])
  line([[656, 520], [656, 1070]])
  line([[656, 1124], [656, 1616]])
  line([[448, 1096], [860, 1096]])
  line([[566, 718], [842, 718]])
  for (const r of [24, 56, 95, 125]) {
    const m = new THREE.Mesh(own(new THREE.TorusGeometry(r, 0.8, 6, 120)), brass)
    m.rotation.x = Math.PI / 2
    m.position.set(CIRCLE[0], 0.2, CIRCLE[1])
    scene.add(m)
  }

  /* ---------- trees ---------- */
  {
    const t = town.trees
    const n = Math.floor((t.length / 3) * (small ? 0.45 : 1))
    const mat = own(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88, metalness: 0, envMapIntensity: 0.4 }))
    const trees = new THREE.InstancedMesh(own(new THREE.IcosahedronGeometry(1, small ? 1 : 2)), mat, n)
    const m = new THREE.Matrix4()
    const c = new THREE.Color()
    const [a, b] = [lin('#7c8656'), lin('#a89a5c')]
    for (let i = 0; i < n; i++) {
      const s = t[i * 3 + 2] / 10
      m.makeScale(s, s * 1.08, s)
      m.setPosition(t[i * 3] / 2 - CX, s * 0.95, t[i * 3 + 1] / 2 - CZ)
      trees.setMatrixAt(i, m)
      trees.setColorAt(i, c.copy(a).lerp(b, rnd() ** 2))
    }
    trees.castShadow = trees.receiveShadow = true
    trees.frustumCulled = false
    scene.add(trees)
  }

  /* ---------- the bridge: 407.5 m, a red arch over the middle of the river ---------- */
  {
    const red = own(new THREE.MeshStandardMaterial({ color: lin('#a3182a'), roughness: 0.36, metalness: 0.15, envMapIntensity: 1 }))
    const deckM = flat('1.02,1.01,1.', 'deck')
    const g = new THREE.Group()
    const add = (geo, mat, x, y, z) => {
      const m = new THREE.Mesh(own(geo), mat)
      m.position.set(x, y, z)
      m.castShadow = m.receiveShadow = true
      g.add(m)
      return m
    }
    const up = (x) => 11 - 11 * Math.min(1, Math.max(0, (Math.abs(x) - 62) / 60)) ** 1.6
    const deck = new THREE.Shape()
    const N = 40
    for (let i = 0; i <= N; i++) deck[i ? 'lineTo' : 'moveTo'](lerp(-122, 122, i / N), up(lerp(-122, 122, i / N)))
    for (let i = N; i >= 0; i--) deck.lineTo(lerp(-122, 122, i / N), up(lerp(-122, 122, i / N)) - 2.2)
    add(new THREE.ExtrudeGeometry(deck, { depth: 13, bevelEnabled: false }), deckM, 0, 0, -6.5)
    for (const s of [-1, 1]) {
      const span = 47
      const high = 30
      class Arch extends THREE.Curve {
        getPoint(t) {
          const x = lerp(-span, span, t)
          const k = 1 - (x / span) ** 2
          return new THREE.Vector3(x, 10 + high * k, s * (7 - 2.6 * k))
        }
      }
      const arch = new Arch()
      add(new THREE.TubeGeometry(arch, 60, 1.15, 8), red, 0, 0, 0)
      for (let i = 1; i < 16; i++) {
        const p = arch.getPoint(i / 16)
        const l = p.y - 10
        const h = add(new THREE.CylinderGeometry(0.16, 0.16, l, 5), brass, p.x, 10 + l / 2, (p.z + s * 7) / 2)
        h.rotation.x = Math.atan2(p.z - s * 7, l)
      }
      add(new THREE.BoxGeometry(200, 1, 0.5), deckM, 0, 0, 0).visible = false
    }
    for (let i = 3; i < 14; i++) {
      const x = lerp(-47, 47, i / 16)
      const k = 1 - (x / 47) ** 2
      add(new THREE.BoxGeometry(0.7, 0.7, 2 * (7 - 2.6 * k)), red, x, 10 + 30 * k, 0)
    }
    for (const x of [-92, -48, 48, 92]) add(new THREE.BoxGeometry(5, 26, 11), deckM, x, up(x) - 15, 0)
    g.position.set(BRIDGE[0], 0, BRIDGE[1])
    scene.add(g)
  }

  /* ---------- small brass boats ---------- */
  const boats = []
  {
    const s = new THREE.Shape()
    s.moveTo(-7, 0)
    s.quadraticCurveTo(-4, 2.4, 2, 2.1)
    s.quadraticCurveTo(6, 1.5, 9, 0)
    s.quadraticCurveTo(6, -1.5, 2, -2.1)
    s.quadraticCurveTo(-4, -2.4, -7, 0)
    const hull = own(new THREE.ExtrudeGeometry(s, { depth: 1.8, bevelEnabled: false }))
    // the way down the Turag, in points of the drawing
    const way = new THREE.CatmullRomCurve3(
      [
        [1815, 20], [1850, 110], [1960, 210], [2010, 300], [1930, 400], [1800, 540], [1768, 640], [1840, 728],
        [1950, 745], [1925, 860], [1880, 1010], [1888, 1160], [1945, 1290], [2030, 1430], [2060, 1600], [2050, 1680],
      ].map(([x, z]) => new THREE.Vector3(x - CX, -6, z - CZ)),
    )
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(hull, brass)
      m.castShadow = true
      const g = new THREE.Group()
      m.rotation.x = -Math.PI / 2
      g.add(m)
      scene.add(g)
      boats.push({ g, at: i / 6 + 0.03, v: i % 2 ? 0.0034 : -0.0026 })
    }
    world_.sail = (dt) => {
      for (const b of boats) {
        b.at = (b.at + b.v * dt * 0.55 + 1) % 1
        const p = way.getPointAt(b.at)
        const q = way.getTangentAt(b.at)
        const side = b.v > 0 ? 6 : -6
        b.g.position.set(p.x - q.z * side, -6, p.z + q.x * side)
        b.g.rotation.y = -Math.atan2(q.z, q.x) + (b.v < 0 ? Math.PI : 0)
      }
    }
    world_.sail(0)
  }

  /* ---------- the camera ---------- */
  let width = 1
  let height = 1
  let ratio = 1
  const size = () => {
    width = canvas.clientWidth || 1
    height = canvas.clientHeight || 1
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.6 : 1.5) * ratio)
    renderer.setSize(width, height, false)
    camera.aspect = width / height
  }
  size()
  const look = new THREE.Vector3()
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 }
  let turn = 0
  let turnTo = 0
  let pickTo = 0
  let hold = 0
  let shadowKey = ''
  const shot = (v) => {
    const i = Math.max(0, Math.min(SHOTS.length - 1, Math.floor(v)))
    const a = SHOTS[i]
    const b = SHOTS[Math.min(SHOTS.length - 1, i + 1)]
    const t = ease(Math.min(1, Math.max(0, v - i)))
    const m = (k) => lerp(a[k], b[k], t)
    return { at: a.at.map((x, k) => lerp(x, b.at[k], t)), d: Math.exp(lerp(Math.log(a.d), Math.log(b.d), t)), az: m('az'), el: m('el'), sx: m('sx'), sy: m('sy') }
  }
  const ray = new THREE.Raycaster()
  const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), -3)
  const hit = new THREE.Vector3()

  const api = {
    size,
    /** 1…6 = size of the plots that shine, 12 = duplex zone, 0 = none */
    pick(kind) {
      if (kind === pickTo) return
      shared.uOld.value = shared.uPick.value
      shared.uOldWave.value = shared.uWave.value
      shared.uPick.value = pickTo = kind
      shared.uWave.value = 0
    },
    pointer(x, y, on) {
      mouse.tx = x
      mouse.ty = y
      hold = on ? 1 : 0
    },
    turn(d) {
      turnTo = Math.max(-70, Math.min(70, turnTo + d))
    },
    home() {
      turnTo = 0
    },
    screen(x, y, z) {
      const p = new THREE.Vector3(x, y, z).project(camera)
      return p.z < 1 ? [((p.x + 1) / 2) * width, ((1 - p.y) / 2) * height] : null
    },
    /** slower computers get a smaller picture */
    quality(q) {
      if (q === ratio) return
      ratio = q
      size()
    },
    draw({ time, dt, v }) {
      const k = 1 - Math.exp(-dt * 4)
      mouse.x += (mouse.tx - mouse.x) * k
      mouse.y += (mouse.ty - mouse.y) * k
      turn += (turnTo - turn) * k
      const s = shot(v)
      const tall = width / height < 0.9
      const d = s.d * (tall ? 1.32 : Math.max(1, 1.62 / (width / height)))
      const az = ((s.az + turn + (calm ? 0 : mouse.x * 3.2 + Math.sin(time * 0.11) * 1.1)) * Math.PI) / 180
      const el = ((s.el - (calm ? 0 : mouse.y * 1.6)) * Math.PI) / 180
      look.set(...s.at)
      camera.position.set(
        look.x + Math.sin(az) * Math.cos(el) * d,
        look.y + Math.sin(el) * d,
        look.z + Math.cos(az) * Math.cos(el) * d,
      )
      camera.near = Math.max(8, d * 0.12)
      camera.far = d + 5200
      camera.lookAt(look)
      const sx = tall ? 0 : s.sx
      const sy = tall ? lerp(-0.33, 0.2, Math.min(1, Math.max(0, v))) : s.sy // phones: words above, then below
      camera.setViewOffset(width, height, sx * width, sy * height, width, height)
      scene.fog.near = d * 1.02
      scene.fog.far = d * 1.6 + 1500

      if (hold && !tall) {
        ray.setFromCamera({ x: mouse.x, y: -mouse.y }, camera)
        if (ray.ray.intersectPlane(ground, hit)) shared.uMouse.value.set(hit.x, hit.z, shared.uMouse.value.z)
      }
      const mz = shared.uMouse.value
      mz.z += ((hold && !calm ? 1 : 0) - mz.z) * k
      const speed = calm ? 9 : 0.62
      shared.uWave.value = Math.min(1, shared.uWave.value + dt * speed)
      shared.uOldWave.value = Math.max(0, shared.uOldWave.value - dt * speed * 1.7)
      shared.uGrow.value = Math.min(1, shared.uGrow.value + dt * 0.5)
      const one = ease(Math.min(1, Math.max(0, (v - 4.45) / 0.5)))
      const lift = one !== shared.uOne.value.z
      shared.uOne.value.z = one
      world_.towers.scale.z = Math.max(0.01, ease(Math.min(1, shared.uGrow.value * 1.5)))
      shared.uTime.value = calm ? 0 : time
      if (!calm) world_.sail(dt)

      // the light follows the view, so near pictures have sharp shadows
      const r = Math.min(1500, Math.max(210, d * 0.98))
      const step = r / 5
      const lx = Math.round(look.x / step) * step
      const lz = Math.round(look.z / step) * step
      const q = Math.round(Math.log(r) * 6)
      const key = [lx, lz, q].join()
      const moving =
        lift || shared.uGrow.value < 1 || shared.uWave.value < 1 || shared.uOldWave.value > 0 || mz.z > 0.02
      if (key !== shadowKey || moving) {
        const R = Math.exp(q / 6) * 1.2
        const c = sun.shadow.camera
        if (key !== shadowKey) {
          c.left = c.bottom = -R
          c.right = c.top = R
          c.near = 200
          c.far = 5200
          c.updateProjectionMatrix()
          sun.target.position.set(lx, 0, lz)
          sun.position.copy(SUN).multiplyScalar(2600).add(sun.target.position)
        }
        shadowKey = key
        renderer.shadowMap.needsUpdate = true
      }
      renderer.render(scene, camera)
    },
    count,
    destroy() {
      trash.forEach((x) => x.dispose?.())
      map.dispose()
      renderer.dispose()
    },
  }
  return api
}
