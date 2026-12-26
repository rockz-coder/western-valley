/*
 * Western Valley: the 3D town of the home design "The living master plan".
 * Every plot comes from the admin (Projects → Property Section): free plots shine in gold,
 * on sold plots stands a house. Everything is made here in code; no model files.
 * three.js r128 (global THREE) is loaded by TownScene.tsx before this runs.
 *
 * 1 unit = 10 feet. +x = the highway (east), -x = west, +z = south, y = up.
 */
/* global THREE */

/** Camera: looks at `to` from `far` away. turn 0 = from the south, 90 = from the east. side/up move the picture. */
const SHOTS = [
  { to: [34, 0, 6], far: 262, turn: 32, tilt: 33, fov: 34, side: 0.19, up: 0.02, cloud: 1, tall: { to: [34, 0, 0], far: 345, side: 0, up: 0.2 } }, // the whole town
  { to: [18, 0, 0], far: 440, turn: 0, tilt: 88, fov: 34, side: 0.2, up: 0, cloud: 1, tall: { far: 830, turn: 90, side: 0, up: 0.2 } }, // the plan
  { to: [98.3, -3.1, 0], far: 27, turn: 90, tilt: 7, fov: 38, side: 0, up: -0.045, cloud: 0, tall: { far: 41, up: -0.13 } }, // cut open
  { to: [101, 0, 0], far: 128, turn: 24, tilt: 34, fov: 34, side: 0.19, up: 0.02, cloud: 1, tall: { far: 150, side: 0, up: 0.17 } }, // phase 1
  { to: [2, 0, 2], far: 158, turn: 38, tilt: 30, fov: 34, side: 0.18, up: 0.02, cloud: 1, tall: { far: 205, side: 0, up: 0.17 } }, // phase 2
  { to: [-88, 5, 0], far: 124, turn: 44, tilt: 27, fov: 34, side: 0.19, up: 0.02, cloud: 1, tall: { far: 140, side: 0, up: 0.17 } }, // phase 3
  { to: [100, 1.7, 86], far: 28, turn: -24, tilt: 25, fov: 32, side: 0.22, up: 0.02, cloud: 1, tall: { far: 40, side: 0, up: 0.13 } }, // one plot
  { to: [139, 3.2, 0], far: 41, turn: 101, tilt: 7, fov: 38, side: 0.2, up: 0.06, cloud: 0.96, dusk: 1, tall: { far: 58, side: 0, up: 0.17, tilt: 9, cloud: 0.55 } }, // the gate
]
const CUT = 98.3
/** Where the blocks of each project stand: [middle x, edge z, north (-1) or south (1)] */
const PLACES = [
  [[118, 5.5, -1], [83, 5.5, -1], [83, 5.5, 1], [118, 5.5, 1]],
  [[22, 24, -1], [-29, 5.5, -1], [22, 24, 1], [-29, 5.5, 1]],
  [[-88, 5.5, -1], [-88, 5.5, 1]],
]
const WIDE = 30
const LAKE = { x: 22, rx: 25, rz: 15 }
const HILL = 5
const STAGE = { x: 100, z: 90 }
/** Example plots in feet, for "how big is it" */
const SHAPES = {
  small: { w: 36, h: 60, house: 0 },
  medium: { w: 48, h: 75, house: 1 },
  large: { w: 80, h: 90, house: 2 },
  corner: { w: 56, h: 90, house: 3 },
}

const NOISE = /* glsl */ `
float hash(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
vec2 hash2(vec2 p){ return vec2(hash(p), hash(p+17.17)); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float v=0.,a=.5; for(int i=0;i<4;i++){ v+=a*noise(p); p=mat2(1.62,1.22,-1.22,1.62)*p+7.1; a*=.5; } return v; }
`
const AIR = /* glsl */ `
uniform vec3 uTop, uMid, uLow, uGlow, uSun; uniform float uTime, uDusk, uCut, uAir;
vec3 skyBase(vec3 d){
  float y = max(d.y, 0.);
  float side = .5 + .5*dot(normalize(d.xz + 1e-5), normalize(uSun.xz + 1e-5));
  vec3 c = mix(mix(uMid, uLow, .35 + .65*side*side), uMid, smoothstep(0., .18, y));
  c = mix(c, uTop, smoothstep(.06, .62, y));
  float s = max(dot(d, uSun), 0.);
  return mix(c, uGlow, clamp(pow(s, 7.)*.3 + pow(s, 80.)*.6, 0., 1.));
}
vec3 far(vec3 c, vec3 w, vec3 eye){
  vec3 v = w - eye; float l = length(v);
  float f = 1. - exp(-pow(l*uAir, 2.1));
  return mix(c, skyBase(normalize(vec3(v.x, max(v.y, 0.)*.5 + .02*l, v.z))), f);
}
float shade(vec2 p){ return 1. - .26*smoothstep(.5, .72, fbm(p*.0095 + vec2(uTime*.016, uTime*.006)))*(1. - uDusk); }
`

export const World = (canvas, { small = false, calm = false, plots: list = [], bn = false } = {}) => {
  const T = THREE
  const rad = Math.PI / 180
  const lin = (hex) => new T.Color(hex).convertSRGBToLinear()
  const raw = (hex) => new T.Color(hex)
  const mix = (a, b, t) => a + (b - a) * t
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
  const step = (a, b, x) => {
    const t = clamp((x - a) / (b - a))
    return t * t * (3 - 2 * t)
  }
  const keep = {}
  let seed = 11
  const rnd = (a = 1, b) => {
    seed = (seed * 16807) % 2147483647
    const v = seed / 2147483647
    return b === undefined ? v * a : a + v * (b - a)
  }
  const pick = (l) => l[Math.floor(rnd(l.length))]
  /** Height of the land: flat, Phase 3 stands a little higher */
  const landY = (x, z) =>
    HILL * (1 - step(-68, -50, x)) * step(-150, -118, x) * (1 - step(48, 74, Math.abs(z)))

  const renderer = new T.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' })
  renderer.outputEncoding = T.sRGBEncoding
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(34, 1, 1, 2400)
  camera.rotation.order = 'YXZ'

  const U = {
    uTop: { value: raw('#fff') }, uMid: { value: raw('#fff') }, uLow: { value: raw('#fff') }, uGlow: { value: raw('#fff') },
    uSun: { value: new T.Vector3(0, 1, 0) }, uTime: { value: 0 }, uDusk: { value: 0 }, uCut: { value: 1e5 },
    uGrow: { value: 0 }, uAir: { value: 0.00155 },
  }
  const hemi = new T.HemisphereLight(0xffffff, 0xffffff, 0.7)
  const sun = new T.DirectionalLight(0xffffff, 1)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(small ? 2048 : 4096)
  Object.assign(sun.shadow.camera, { left: -160, right: 160, top: 120, bottom: -120, near: 10, far: 560 })
  sun.shadow.bias = -0.0006
  sun.shadow.normalBias = 0.09
  sun.target.position.set(18, 0, 12)
  scene.add(hemi, sun, sun.target)
  let freshShadow = true

  /* ---------- materials ---------- */
  const matte = (o = {}, { head = '', move = '', tint = '', paint = '', vary = '', shine = '', whole = false } = {}) => {
    const m = new T.MeshStandardMaterial({ roughness: 0.9, vertexColors: true, ...o })
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U, o.userData?.u || {})
      s.vertexShader = s.vertexShader
        .replace('#include <common>', `#include <common>\nvarying vec3 vW; attribute float aPart; varying float vPart; uniform float uTime, uDusk, uGrow;\n${vary}\n${head}`)
        .replace('#include <color_vertex>', `${tint || '#include <color_vertex>'}\nvPart = aPart;`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>\n${move}`)
        .replace(
          '#include <project_vertex>',
          `#include <project_vertex>
          vec4 w4 = vec4(transformed, 1.);
          #ifdef USE_INSTANCING
            w4 = instanceMatrix * w4;
          #endif
          vW = (modelMatrix * w4).xyz;`,
        )
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', `#include <common>\nvarying vec3 vW; varying float vPart; ${vary}\n${NOISE}${AIR}`)
        .replace('#include <clipping_planes_fragment>', whole ? '' : 'if(vW.x > uCut) discard;')
        .replace('#include <color_fragment>', `#include <color_fragment>\n${paint}`)
        .replace(
          '#include <dithering_fragment>',
          `gl_FragColor.rgb *= shade(vW.xz);
           if(vPart > .5 && vPart < 1.5) gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1.,.8,.45), uDusk*step(.35, hash(floor(vW.xz*.9) + floor(vW.y))));
           ${shine}
           // the brightest light gets softer but keeps its colour (gold stays gold in the sun)
           float hi = max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b));
           if(hi > .84) gl_FragColor.rgb *= (.84 + .13*(1. - exp((.84 - hi)/.2)))/hi;
           gl_FragColor.rgb = far(gl_FragColor.rgb, vW, cameraPosition);`,
        )
    }
    m.customProgramCacheKey = () => head + move + tint + paint + shine + whole
    return m
  }
  const plain = matte()
  const painted = matte() // for copies that have their own colours
  const whole = matte({}, { whole: true })

  /* ---------- small geometry kit ---------- */
  const BOX = new T.BoxGeometry(1, 1, 1)
  const BALL = new T.IcosahedronGeometry(1, 1)
  const cyl = (a, b, h, n = 8) => new T.CylinderGeometry(a, b, h, n)
  const kit = () => {
    const pos = []
    const nor = []
    const col = []
    const tag = []
    const api = {
      add: (g, color, { at = [0, 0, 0], turn = [0, 0, 0], size = [1, 1, 1], part = 0 } = {}) => {
        const n = g.index ? g.toNonIndexed() : g.clone()
        const o = new T.Object3D()
        o.position.set(...at)
        o.rotation.set(...turn)
        o.scale.set(...size)
        o.updateMatrix()
        n.applyMatrix4(o.matrix)
        const c = lin(color)
        const [p, q] = [n.attributes.position, n.attributes.normal]
        for (let i = 0; i < p.count; i++) {
          pos.push(p.getX(i), p.getY(i), p.getZ(i))
          nor.push(q.getX(i), q.getY(i), q.getZ(i))
          col.push(c.r, c.g, c.b)
          tag.push(part)
        }
        return api
      },
      box: (color, w, h, d, x = 0, y = 0, z = 0, more) => api.add(BOX, color, { at: [x, y, z], size: [w, h, d], ...more }),
      /** A flat band along points [x, z], for roads and paths. aPart = how far along (0…1) when `run` */
      band: (color, pts, w, up, { close = false, run = false } = {}) => {
        const c = lin(color)
        const p = close ? [...pts, pts[0]] : pts
        const side = p.map((_, i) => {
          const a = close ? p[(i - 1 + pts.length) % pts.length] : p[Math.max(0, i - 1)]
          const b = close ? p[(i + 1) % pts.length] : p[Math.min(p.length - 1, i + 1)]
          const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
          return [(-(b[1] - a[1]) / l) * (w / 2), ((b[0] - a[0]) / l) * (w / 2)]
        })
        const at = (i, s) => {
          const [x, z] = [p[i][0] + side[i][0] * s, p[i][1] + side[i][1] * s]
          return [x, landY(p[i][0], p[i][1]) + up, z]
        }
        for (let i = 0; i < p.length - 1; i++) {
          const q = [at(i, -1), at(i, 1), at(i + 1, 1), at(i, -1), at(i + 1, 1), at(i + 1, -1)]
          const flip = (q[1][0] - q[0][0]) * (q[2][2] - q[0][2]) - (q[1][2] - q[0][2]) * (q[2][0] - q[0][0]) > 0
          const order = flip ? [0, 2, 1, 3, 5, 4] : [0, 1, 2, 3, 4, 5]
          for (const k of order) {
            pos.push(...q[k])
            nor.push(0, 1, 0)
            col.push(c.r, c.g, c.b)
            tag.push(run ? (k === 0 || k === 1 || k === 3 ? i : i + 1) / (p.length - 1) + 2 : 0)
          }
        }
        return api
      },
      done: () => {
        const g = new T.BufferGeometry()
        g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
        g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3))
        g.setAttribute('color', new T.Float32BufferAttribute(col, 3))
        g.setAttribute('aPart', new T.Float32BufferAttribute(tag, 1))
        return g
      },
    }
    return api
  }
  const o3 = new T.Object3D()
  const many = (g, m, n, { shadow = true, colors } = {}) => {
    const mesh = new T.InstancedMesh(g, m, Math.max(1, n))
    mesh.frustumCulled = false
    mesh.castShadow = mesh.receiveShadow = shadow
    const phase = new Float32Array(Math.max(1, n)).map(() => rnd(100))
    g.setAttribute('aPhase', new T.InstancedBufferAttribute(phase, 1))
    if (colors) for (let i = 0; i < n; i++) mesh.setColorAt(i, lin(colors(i)))
    scene.add(mesh)
    return mesh
  }
  const put = (mesh, i, x, y, z, turn = 0, s = 1, tiltX = 0, tiltZ = 0) => {
    o3.position.set(x, y, z)
    o3.rotation.set(tiltX, turn, tiltZ)
    if (typeof s === 'number') o3.scale.setScalar(Math.max(s, 0.0001))
    else o3.scale.set(...s)
    o3.updateMatrix()
    mesh.setMatrixAt(i, o3.matrix)
  }
  const one = (g, m = plain, { cast = true, get = true } = {}) => {
    const mesh = new T.Mesh(g, m)
    mesh.castShadow = cast
    mesh.receiveShadow = get
    scene.add(mesh)
    return mesh
  }
  const shader = (o, uniforms = {}) => new T.ShaderMaterial({ ...o, uniforms: { ...U, ...uniforms } })
  const ring = (rx, rz, n = 72, x = LAKE.x, z = 0) =>
    Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * 2 * Math.PI) * rx, z + Math.sin((i / n) * 2 * Math.PI) * rz])
  const line = (x1, z1, x2, z2, gap = 4) => {
    const n = Math.max(1, Math.round(Math.hypot(x2 - x1, z2 - z1) / gap))
    return Array.from({ length: n + 1 }, (_, i) => [mix(x1, x2, i / n), mix(z1, z2, i / n)])
  }

  /* ---------- sky ---------- */
  const dome = new T.Mesh(
    new T.SphereGeometry(1800, 32, 20),
    shader({
      side: T.BackSide,
      depthWrite: false,
      vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec3 vD; ${NOISE}${AIR}
      void main(){ vec3 d = normalize(vD); vec3 c = skyBase(d);
        vec2 q = d.xz/(max(d.y, .015) + .13);
        float n = fbm(q*1.1 + vec2(uTime*.01, 0.)), m = fbm(q*3. + n*1.4);
        float cl = smoothstep(.5, .84, n*.72 + m*.36)*smoothstep(.02, .22, d.y);
        float s = max(dot(d, uSun), 0.);
        c = mix(c, mix(vec3(1.), uGlow, .25 + .6*pow(s, 3.)), cl*.85);
        c = mix(c, vec3(1.,.97,.86), smoothstep(.9994, .9998, s));
        gl_FragColor = vec4(c, 1.); }`,
    }),
  )
  dome.renderOrder = -10
  dome.frustumCulled = false
  scene.add(dome)

  /* ---------- the land: fields around, lawns inside ---------- */
  {
    const g = new T.PlaneGeometry(2200, 1700, 260, 170)
    g.rotateX(-Math.PI / 2)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      // more points near the town, fewer far away
      const sq = (v, m) => Math.sign(v) * Math.pow(Math.abs(v) / m, 1.7) * m
      const x = sq(p.getX(i), 1100)
      const z = sq(p.getZ(i), 850)
      p.setXYZ(i, x, landY(x, z), z)
    }
    g.computeVertexNormals()
    const white = new Float32Array(p.count * 3).fill(1)
    g.setAttribute('color', new T.BufferAttribute(white, 3))
    g.setAttribute('aPart', new T.BufferAttribute(new Float32Array(p.count), 1))
    one(g, matte({ roughness: 1 }, {
      paint: `
      vec2 p = vW.xz; vec2 q = mat2(.96,.28,-.28,.96)*p*vec2(.036,.052) + fbm(p*.012)*.9;
      vec2 ip = floor(q), fp = fract(q); float d1 = 9., d2 = 9.; vec2 id = vec2(0.);
      for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 b = vec2(float(i),float(j)); vec2 r = b + .5 + (hash2(ip+b)-.5)*.62 - fp;
        float d = max(abs(r.x), abs(r.y)); if(d<d1){ d2=d1; d1=d; id=ip+b; } else if(d<d2) d2=d; }
      float k = hash(id + 3.3);
      vec3 f = k<.3 ? vec3(.115,.27,.05) : k<.5 ? vec3(.20,.36,.07) : k<.62 ? vec3(.74,.46,.025) : k<.76 ? vec3(.27,.18,.09) : k<.9 ? vec3(.075,.20,.05) : vec3(.36,.40,.13);
      float a = hash(id + 8.1)*3.1; float rows = sin(dot(p, vec2(cos(a), sin(a)))*3.2);
      f *= 1. + rows*.09 + (noise(p*1.7)-.5)*.22;
      f *= 1. + .16*smoothstep(.55,.8, noise(p*.05 + vec2(uTime*.35, uTime*.1)));   // wind in the rice
      f = mix(vec3(.25,.31,.10), f, smoothstep(.015,.055, d2-d1));
      // mown grass inside the town
      vec2 b1 = abs(p - vec2(20., 0.)) - vec2(150., 57.); float ins = max(b1.x, b1.y);
      vec3 l = mix(vec3(.13,.28,.05), vec3(.22,.38,.085), noise(p*.11)) * (1. + (noise(p*2.3)-.5)*.2);
      vec2 s1 = abs(p - vec2(100., 84.)) - vec2(26., 15.); ins = min(ins, max(s1.x, s1.y));
      f = mix(l, f, smoothstep(-1.5, 1.5, ins + (noise(p*.3)-.5)*3.));
      diffuseColor.rgb = f;`,
    }), { cast: false })
  }

  /* ---------- water: the lake and the river ---------- */
  {
    const water = shader({
      vertexShader: 'varying vec3 vW; varying vec2 vUv; void main(){ vUv = uv; vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
      fragmentShader: `varying vec3 vW; varying vec2 vUv; ${NOISE}${AIR}
      void main(){ if(vW.x > uCut) discard;
        vec2 p = vW.xz; float e = .12; float t = uTime*.55;
        #define W(q) (fbm((q)*.55 + vec2(t*.5, t*.22)) + .5*noise((q)*2.1 - vec2(t, 0.)))
        float h = W(p); vec3 n = normalize(vec3((h - W(p+vec2(e,0.)))*.55, 1.*e*4., (h - W(p+vec2(0.,e)))*.55));
        vec3 v = normalize(cameraPosition - vW); float fr = pow(1. - max(dot(n, v), 0.), 3.);
        vec3 c = mix(vec3(.05,.36,.42), vec3(.10,.52,.55), noise(p*.07 + 3.));
        c = mix(c, skyBase(reflect(-v, n)), .22 + .7*fr);
        c += vec3(1.,.95,.8)*pow(max(dot(reflect(-v, n), uSun), 0.), 90.)*.9;
        c = far(c*shade(p), vW, cameraPosition);
        gl_FragColor = vec4(c, 1.); }`,
    })
    const s = new T.Shape(ring(LAKE.rx, LAKE.rz, 90, 0).map(([x, z], i) => {
      const w = 1 + 0.07 * Math.sin((i / 90) * 6.283 * 3 + 1) // not a perfect ellipse
      return new T.Vector2(x * w, z * w)
    }))
    const lake = new T.Mesh(new T.ShapeGeometry(s, 4).rotateX(-Math.PI / 2), water)
    lake.position.set(LAKE.x, 0.09, 0)
    const pts = Array.from({ length: 80 }, (_, i) => {
      const x = -900 + i * 23
      return [x, -128 - 26 * Math.sin(x * 0.0085) - 10 * Math.sin(x * 0.021 + 1)]
    })
    const river = new T.Mesh(kit().band('#ffffff', pts, 30, 0.12).done(), water)
    one(kit().band('#8d8450', pts, 35, 0.06).done(), plain, { cast: false })
    scene.add(lake, river)
    keep.river = pts
  }

  /* ---------- the plots from the admin ---------- */
  const SIZE = { small: 4.3, wide: 50 } // a plot is 5 units (50 ft) wide, its depth follows its size
  const plots = []
  const roads = kit()
  const ASPHALT = '#54534f'
  const WALK = '#cfc6b2'
  {
    const groups = new Map()
    list.forEach((p, id) => {
      const key = `${p.project}/${p.tab}`
      if (!groups.has(key)) groups.set(key, [])
      groups.get(key).push({ ...p, id })
    })
    for (const g of groups.values()) {
      const place = PLACES[g[0].project]?.[g[0].tab]
      if (!place) continue
      const [mx, edge, dir] = place
      const rows = Math.max(...g.map((p) => p.row)) + 1
      const order = Array.from({ length: rows }, (_, r) => (dir > 0 ? r : rows - 1 - r))
      let z = edge
      let last = null
      for (const r of order) {
        const cells = g.filter((p) => p.row === r)
        const isRoad = cells.length === 0
        if (isRoad) {
          roads.band(ASPHALT, line(mx - WIDE / 2, dir * (z + 1.5), mx + WIDE / 2, dir * (z + 1.5)), 3, 0.07)
          for (let x = mx - WIDE / 2 + 1; x < mx + WIDE / 2; x += 2.4) roads.band('#f4efe0', [[x, dir * (z + 1.5)], [x + 1, dir * (z + 1.5)]], 0.12, 0.1)
          z += 3
          last = 'road'
          continue
        }
        // a lane, so the plots of the fourth and fifth row can be reached too
        if (last === 1) {
          roads.band(ASPHALT, line(mx - WIDE / 2, dir * (z + 0.9), mx + WIDE / 2, dir * (z + 0.9)), 1.8, 0.07)
          z += 1.8
        }
        last = last === 'road' ? 1 : last === 1 ? 2 : 0
        const depth = Math.max(...cells.map((p) => clamp((p.size || 3600) / (SIZE.wide * 10), SIZE.small, 14.4)))
        for (const p of cells) {
          const w = WIDE / p.cols
          const x = mx - WIDE / 2 + (p.col + 0.5) * w
          plots.push({ ...p, x, z: dir * (z + depth / 2), w, d: depth, y: landY(x, 0), lit: 0, up: 0 })
        }
        z += depth
      }
      // the road around the block
      const [a, b] = [edge, z + 1.25]
      const c = [mx - WIDE / 2 - 1.25, mx + WIDE / 2 + 1.25]
      roads.band(ASPHALT, line(c[0], dir * a, c[0], dir * (b + 1.25)), 2.5, 0.065)
      roads.band(ASPHALT, line(c[1], dir * a, c[1], dir * (b + 1.25)), 2.5, 0.065)
      roads.band(ASPHALT, line(c[0], dir * b, c[1], dir * b), 2.5, 0.068)
    }
  }
  const byId = new Map(plots.map((p) => [p.id, p]))
  /** true when something may stand here (no plot, road or lake) */
  const free = (x, z, r = 0.8) => {
    if (Math.abs(z) < 3.4 + r && x > -130 && x < 170) return false
    if (Math.abs(x - 158) < 5 + r) return false
    if (((x - LAKE.x) / (LAKE.rx + 7 + r)) ** 2 + (z / (LAKE.rz + 7 + r)) ** 2 < 1) return false
    if (Math.abs(x - STAGE.x) < 20 && Math.abs(z - 85) < 14) return false
    for (const pr of PLACES) for (const [mx, e, d] of pr) if (Math.abs(x - mx) < WIDE / 2 + 2.6 + r && z * d > e - 1 && z * d < e + 38) return false
    const k = clamp(Math.round((x + 900) / 23), 0, 79)
    return Math.abs(z - keep.river[k][1]) > 19
  }

  /* numbers of the plots, painted on the ground */
  const names = document.createElement('canvas')
  names.width = 2048
  names.height = 2048
  {
    const c = names.getContext('2d')
    c.fillStyle = '#fff'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    const face = getComputedStyle(canvas).fontFamily || 'sans-serif'
    plots.forEach((p, i) => {
      const text = bn ? p.label.replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]) : p.label
      c.font = `800 50px ${face}`
      c.fillText(text, (i % 16) * 128 + 64, Math.floor(i / 16) * 64 + 36, 118)
    })
  }
  const nameMap = new T.CanvasTexture(names)
  nameMap.anisotropy = 4
  const land = (() => {
    const g = kit().box('#ffffff', 1, 1, 1).done()
    const n = plots.length
    const lit = new T.InstancedBufferAttribute(new Float32Array(Math.max(1, n)), 1)
    const info = new T.InstancedBufferAttribute(new Float32Array(Math.max(1, n) * 4), 4)
    plots.forEach((p, i) => info.setXYZW(i, i, p.status === 'available' ? 0 : p.status === 'reserved' ? 1 : 2, p.w - 0.3, p.d - 0.3))
    g.setAttribute('aLit', lit)
    g.setAttribute('aInfo', info)
    const m = many(g, matte({ userData: { u: { uNames: { value: nameMap } } } }, {
      head: 'attribute float aLit; attribute vec4 aInfo;',
      vary: 'varying float vLit; varying vec4 vInfo; varying vec3 vQ;',
      tint: 'vColor = color; vLit = aLit; vInfo = aInfo; vQ = vec3(position.x*aInfo.z, position.y, position.z*aInfo.w);',
      paint: `
      vec3 lawn = mix(vec3(.17,.32,.07), vec3(.25,.41,.10), noise(vW.xz*1.6));
      vec3 base = vInfo.y > 1.5 ? lawn : vInfo.y > .5 ? mix(lawn, vec3(.62,.55,.38), .55) : mix(lawn*1.08, vec3(.86,.42,.022), clamp(vLit,0.,1.));
      if(vQ.y < .49) base *= .62;
      vec2 e = vInfo.zw*.5 - abs(vQ.xz); float rim = 1. - smoothstep(.1, .17, min(e.x, e.y));
      base = mix(base, vec3(1.,.97,.88), rim*(vInfo.y > 1.5 ? .35 : .9));
      diffuseColor.rgb = base;`,
      shine: `
      if(vInfo.y < .5 && vQ.y > .49){
        float wave = .5 + .5*sin(uTime*1.6 - (vW.x*.07 + vW.z*.05));
        gl_FragColor.rgb += vec3(.13,.085,.0)*clamp(vLit,0.,1.5)*(.2 + .9*wave*wave*wave);
      }`,
    }), n, { shadow: true })
    // the number: its own thin sheet of ink over the gold
    const ink = kit()
    const g2 = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)
    g2.setAttribute('color', new T.Float32BufferAttribute(new Array(12).fill(1), 3))
    g2.setAttribute('aInfo', info)
    g2.setAttribute('aLit', lit)
    void ink
    const words = new T.InstancedMesh(
      g2,
      shader({
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
        vertexShader: `attribute vec4 aInfo; attribute float aLit; varying vec2 vUv; varying vec3 vW; varying float vL;
          void main(){ float i = aInfo.x; vUv = (vec2(mod(i,16.), 31. - floor(i/16.)) + uv)/vec2(16.,32.); vL = aInfo.y < .5 ? 1. : 0.;
            vec4 w = instanceMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
        fragmentShader: `uniform sampler2D uNames; uniform float uCut; varying vec2 vUv; varying vec3 vW; varying float vL;
          void main(){ if(vW.x > uCut || vL < .5) discard; float a = texture2D(uNames, vUv).a; float far = 1. - smoothstep(120., 210., distance(vW, cameraPosition));
            if(a*far < .02) discard; gl_FragColor = vec4(.17,.10,.03, a*.82*far); }`,
      }, { uNames: { value: nameMap } }),
      Math.max(1, n),
    )
    words.frustumCulled = false
    words.renderOrder = 2
    scene.add(words)
    const place = () => {
      plots.forEach((p, i) => {
        put(m, i, p.x, p.y + 0.14 + p.up / 2, p.z, 0, [p.w - 0.3, 0.2 + p.up, p.d - 0.3])
        const s = Math.min(p.w * 0.72, 3.6)
        put(words, i, p.x, p.y + 0.26 + p.up, p.z, 0, [s, 1, s / 2])
        lit.setX(i, p.lit)
      })
      m.instanceMatrix.needsUpdate = words.instanceMatrix.needsUpdate = lit.needsUpdate = true
    }
    place()
    m.count = words.count = n
    return { place }
  })()

  /* ---------- roads, walks, gate ---------- */
  {
    const end = -112
    const ringR = [LAKE.rx + 5, LAKE.rz + 5]
    const [e1, e2] = [LAKE.x + ringR[0], LAKE.x - ringR[0]]
    for (const [a, b] of [[158, e1], [e2, end]]) {
      roads.band(WALK, line(a > 150 ? 152 : a, 0, b, 0, 3), 11, 0.05)
      roads.band(ASPHALT, line(a, 0, b, 0, 3), 6, 0.085)
      roads.band('#7fae52', line(a > 150 ? 138 : a - 1.5, 0, b + (b > 0 ? 1.5 : 7), 0, 3), 0.9, 0.12)
      for (let x = Math.min(a, 150); x > b; x -= 3) for (const s of [-1.75, 1.75]) roads.band('#f4efe0', [[x, s], [x - 1.4, s]], 0.13, 0.115)
    }
    roads.band(WALK, ring(...ringR), 8.4, 0.05, { close: true })
    roads.band(ASPHALT, ring(...ringR), 3.6, 0.088, { close: true })
    roads.band('#e8dfca', ring(LAKE.rx + 1.5, LAKE.rz + 1.5), 2, 0.1, { close: true })
    roads.band(ASPHALT, ring(6.2, 6.2, 40, end - 2), 3.4, 0.09, { close: true })
    roads.band('#d9b04a', ring(2.2, 2.2, 24, end - 2), 1.2, 0.13, { close: true })
    // roads from the lake to the blocks north and south of it
    for (const s of [-1, 1]) for (const x of [LAKE.x - 16.25, LAKE.x + 16.25]) roads.band(ASPHALT, line(x, s * 16, x, s * 25, 2), 2.5, 0.075)
    // the highway
    roads.band('#a99f86', line(158, -700, 158, 700, 40), 14, 0.03)
    roads.band('#4b4a48', line(158, -700, 158, 700, 40), 9.6, 0.1)
    for (let z = -260; z < 260; z += 4) for (const x of [155.6, 160.4]) roads.band('#f4efe0', [[x, z], [x, z + 1.8]], 0.16, 0.13)
    roads.band('#e2b53f', line(158, -260, 158, 260, 40), 0.3, 0.13)
    // the road of the plot for "how big is it"
    roads.band(ASPHALT, line(STAGE.x - 60, STAGE.z + 2.1, 154, STAGE.z + 2.1), 3, 0.08)
    roads.band(WALK, line(STAGE.x - 60, STAGE.z + 0.35, 150, STAGE.z + 0.35), 0.5, 0.09)
    for (let x = STAGE.x - 58; x < 150; x += 2.4) roads.band('#f4efe0', [[x, STAGE.z + 2.1], [x + 1, STAGE.z + 2.1]], 0.12, 0.11)
    one(roads.done(), plain, { cast: false })

    // the gate: two towers, a beam and the golden heart of the logo
    const k = kit()
    for (const s of [-1, 1]) {
      k.box('#2b2824', 2.2, 7.4, 2, 139, 3.7, s * 5.2)
      k.box('#d9a521', 2.3, 0.18, 2.1, 139, 7.2, s * 5.2)
      k.box('#d9a521', 2.3, 0.12, 2.1, 139, 1.1, s * 5.2)
      k.box('#f3ead6', 1.4, 2.2, 9, 139, 1.1, s * 10.7)
      k.box('#2b2824', 1.6, 0.18, 9.2, 139, 2.25, s * 10.7)
      for (let i = 0; i < 6; i++) k.box('#ffe6a6', 0.06, 1.2, 0.5, 139.73, 1.15, s * (7.2 + i * 1.4), { part: 1 })
      k.box('#fff0c4', 0.1, 4.6, 0.3, 140.12, 4, s * 5.2, { part: 1 })
    }
    k.box('#2b2824', 1.5, 1.7, 12.4, 139, 8.1, 0)
    k.box('#d9a521', 1.6, 0.14, 12.5, 139, 7.3, 0)
    k.box('#d9a521', 1.6, 0.14, 12.5, 139, 8.95, 0)
    k.box('#f3ead6', 1.6, 0.9, 1.1, 139, 0.6, 0)
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    path.setAttribute('d', 'M338 288 L240 386 L104 250 C62 208 70 106 175 106 C225 106 255 130 290 165 L540 386 L676 250 C718 208 708 98 600 98 C550 98 510 128 462 172')
    const l = path.getTotalLength()
    const pts = Array.from({ length: 60 }, (_, i) => {
      const p = path.getPointAtLength((l * i) / 59)
      return new T.Vector3(0, (246 - p.y) * 0.0092, (390 - p.x) * 0.0092)
    })
    const heart = new T.TubeGeometry(new T.CatmullRomCurve3(pts, false, 'catmullrom', 0.1), 130, 0.3, 8)
    k.add(heart, '#f0b323', { at: [139.3, 10.6, 0] })
    one(k.done())
    const board = document.createElement('canvas')
    board.width = 1536
    board.height = 160
    const c = board.getContext('2d')
    c.fillStyle = '#f7d774'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = `800 ${bn ? 104 : 96}px ${getComputedStyle(canvas).fontFamily}`
    c.fillText(bn ? 'ঢাকা ওয়েস্টার্ন ভ্যালি' : 'DHAKA WESTERN VALLEY', 768, 88, 1480)
    const sign = new T.Mesh(new T.PlaneGeometry(11.4, 1.19), new T.MeshBasicMaterial({ map: new T.CanvasTexture(board), transparent: true }))
    sign.position.set(139.8, 8.1, 0)
    sign.rotation.y = Math.PI / 2
    sign.material.map.encoding = T.sRGBEncoding
    scene.add(sign)
    keep.sign = sign
  }

  /* ---------- houses ---------- */
  const GLASS = '#36566b'
  const houses = {
    // white duplex with wood and a terrace
    duplex: (k = kit(), s = 1) => {
      k.box('#d8d0c0', 3.5, 0.1, 3, 0, 0.05, 0)
      k.box('#f6f1e8', 3.2, 1.1, 2.4, 0, 0.65, -0.15).box('#a9683a', 1.2, 1.1, 0.16, -0.95, 0.65, 1.1)
      k.box(GLASS, 1.5, 0.75, 0.06, 0.65, 0.62, 1.07, { part: 1 }).box('#ffffff', 3.5, 0.13, 3, 0, 1.24, 0)
      k.box('#efe8db', 2.2, 1.05, 2.3, -0.5, 1.82, -0.25).box(GLASS, 1.5, 0.7, 0.06, -0.5, 1.8, 0.93, { part: 1 })
      k.box('#a9683a', 0.5, 1.05, 0.08, 0.5, 1.82, 0.92).box('#ffffff', 2.6, 0.12, 2.75, -0.5, 2.4, -0.15)
      k.box('#bfe0e4', 1.15, 0.36, 0.04, 1.1, 1.5, 1.4).box('#bfe0e4', 0.04, 0.36, 2.6, 1.68, 1.5, 0.1)
      k.box(GLASS, 0.05, 0.6, 1.2, 1.62, 0.7, -0.3, { part: 1 }).box('#25384a', 1.1, 0.05, 0.8, -0.6, 2.56, -0.5, { turn: [0.18, 0, 0] })
      k.add(cyl(0.24, 0.24, 0.42, 10), '#1f1d1a', { at: [-1.4, 2.68, -1] })
      return s && k
    },
    // red tiled roof, columns
    villa: (k = kit()) => {
      k.box('#d8d0c0', 3.5, 0.1, 3, 0, 0.05, 0).box('#fbe9c8', 2.9, 2.1, 2.2, 0, 1.15, -0.2)
      for (const x of [-0.95, 0, 0.95]) for (const y of [0.65, 1.7]) k.box(GLASS, 0.52, 0.62, 0.06, x, y, 0.92, { part: 1 })
      for (const z of [-0.7, 0.3]) for (const y of [0.65, 1.7]) k.box(GLASS, 0.06, 0.6, 0.5, 1.46, y, z, { part: 1 })
      for (const x of [-1.35, -0.45, 0.45, 1.35]) k.box('#ffffff', 0.13, 1.1, 0.13, x, 0.65, 1.4)
      k.box('#ffffff', 3, 0.1, 0.75, 0, 1.22, 1.15).box('#ffffff', 3.2, 0.1, 2.5, 0, 2.2, -0.2)
      k.add(new T.ConeGeometry(2.35, 1.05, 4, 1), '#b8432b', { at: [0, 2.75, -0.2], turn: [0, Math.PI / 4, 0], size: [1, 1, 0.8] })
      return k
    },
    // brick flats with balconies
    flats: (k = kit()) => {
      k.box('#cfc6b4', 3.4, 0.1, 2.9, 0, 0.05, 0)
      for (let f = 0; f < 4; f++) {
        const y = 0.1 + f * 1.05
        k.box(f ? '#bd6443' : '#efe6d6', 3, 0.95, 2.3, 0, y + 0.48, -0.15).box('#f6efe2', 3.15, 0.12, 2.45, 0, y + 1, -0.15)
        if (f) for (const x of [-0.8, 0.8]) k.box('#f6efe2', 1.05, 0.1, 0.5, x, y + 0.05, 1.2).box('#d7e8ea', 1.05, 0.34, 0.04, x, y + 0.26, 1.44).box(GLASS, 0.8, 0.66, 0.05, x, y + 0.48, 1.03, { part: 1 })
        for (const z of [-0.7, 0.35]) k.box(GLASS, 0.05, 0.5, 0.5, 1.52, y + 0.55, z, { part: 1 })
      }
      k.box('#efe6d6', 1, 0.7, 0.9, -0.7, 4.65, -0.5).add(BALL, '#5f9a45', { at: [0.8, 4.5, 0.2], size: [0.4, 0.3, 0.4] }).add(BALL, '#6fab4c', { at: [0.3, 4.45, -0.6], size: [0.3, 0.25, 0.3] })
      return k
    },
    // grey and gold, three floors
    modern: (k = kit()) => {
      k.box('#cfc6b4', 3.4, 0.1, 2.9, 0, 0.05, 0).box('#3b3833', 2.9, 1, 2.2, 0, 0.6, -0.2)
      k.box('#f4efe6', 3.2, 1.05, 2.5, 0, 1.65, 0).box(GLASS, 2.4, 0.7, 0.05, 0, 1.65, 1.27, { part: 1 }).box('#e0a93a', 0.3, 2.2, 0.1, 1.35, 2.2, 1.28)
      k.box('#8f877b', 2.4, 1, 2, -0.3, 2.7, -0.2).box(GLASS, 1.6, 0.62, 0.05, -0.3, 2.7, 0.83, { part: 1 }).box('#ffffff', 2.8, 0.12, 2.5, -0.2, 3.26, 0)
      k.box(GLASS, 1.2, 0.7, 0.05, -0.5, 0.6, 0.93, { part: 1 }).box(GLASS, 0.05, 0.7, 1.4, 1.62, 1.65, 0, { part: 1 })
      return k
    },
    // still being built
    frame: (k = kit()) => {
      for (let f = 0; f < 3; f++) {
        k.box('#a9a49a', 3, 0.14, 2.4, 0, 0.1 + f * 1.05, 0)
        for (const x of [-1.35, 0, 1.35]) for (const z of [-1.05, 1.05]) k.box('#b7b2a7', 0.16, 1, 0.16, x, 0.6 + f * 1.05, z)
      }
      k.box('#b9603f', 1.3, 0.9, 0.1, -0.7, 0.6, 1.05).box('#b9603f', 0.1, 0.9, 2, -1.35, 0.6, 0).box('#b9603f', 0.1, 0.9, 1.1, -1.35, 1.65, -0.5)
      for (const x of [-1.35, 0, 1.35]) for (const z of [-1.05, 1.05]) for (const e of [-0.04, 0.04]) k.box('#7a4a33', 0.02, 0.5, 0.02, x + e, 3.45, z)
      for (let i = 0; i < 5; i++) k.add(cyl(0.025, 0.025, 3.5, 4), '#c89b52', { at: [-1.6 + i * 0.8, 1.75, 1.45] })
      for (const y of [0.9, 1.9, 2.9]) k.add(cyl(0.025, 0.025, 3.4, 4), '#c89b52', { at: [0, y, 1.45], turn: [0, 0, Math.PI / 2] })
      return k
    },
  }
  {
    const kinds = Object.keys(houses)
    const where = Object.fromEntries(kinds.map((k) => [k, []]))
    plots.forEach((p) => {
      if (p.status !== 'sold') return
      const kind = p.project === 0 ? pick(['duplex', 'villa', 'flats', 'modern', 'duplex', 'villa']) : pick(['frame', 'frame', 'duplex', 'villa', 'modern'])
      where[kind].push(p)
    })
    for (const k of kinds) {
      const m = many(houses[k]().done(), plain, where[k].length)
      where[k].forEach((p, i) => {
        const s = Math.min((p.w - 1) / 3.5, (p.d - 0.6) / 3.1)
        const q = clamp((p.d - 1) / 3.1, s, s * 1.5)
        put(m, i, p.x, p.y + 0.22, p.z - Math.min(1, (p.d - 3.1 * q) / 4), 0, [s, s * rnd(0.95, 1.08), q])
      })
      m.count = where[k].length
    }
    // reserved: a white fence all around
    const held = plots.filter((p) => p.status === 'reserved')
    const f = kit()
    for (const s of [-1, 1]) f.box('#ffffff', 1, 0.5, 0.03, 0, 0.25, s * 0.485).box('#ffffff', 0.03, 0.5, 1, s * 0.485, 0.25, 0)
    const fence = many(f.done(), plain, held.length)
    held.forEach((p, i) => put(fence, i, p.x, p.y + 0.2, p.z, 0, [p.w - 0.5, 1, p.d - 0.5]))
    fence.count = held.length
    // free plots: four boundary pillars, as in reality
    const posts = many(kit().box('#fffaf0', 0.24, 0.85, 0.24, 0, 0.42, 0).box('#b0222b', 0.26, 0.2, 0.26, 0, 0.76, 0).done(), plain, plots.length * 4)
    let n = 0
    plots.forEach((p) => {
      if (p.status === 'available')
        for (const a of [-1, 1]) for (const b of [-1, 1]) put(posts, n++, p.x + a * (p.w / 2 - 0.28), p.y + 0.15, p.z + b * (p.d / 2 - 0.28))
    })
    posts.count = n
  }

  /* ---------- trees, lamps ---------- */
  {
    const sway = 'float k = max(0., position.y - .9); transformed.x += sin(uTime*1.3 + aPhase)*.035*k; transformed.z += cos(uTime*1.1 + aPhase)*.03*k;'
    const leaf = matte({ roughness: 1 }, { head: 'attribute float aPhase;', move: sway })
    const crown = (cols, fl) => {
      const k = kit().add(cyl(0.09, 0.14, 1.1, 5), '#6d4e35', { at: [0, 0.5, 0] })
      ;[[0, 1.7, 0, 0.95], [0.6, 1.45, 0.25, 0.68], [-0.55, 1.5, -0.2, 0.7], [0.1, 1.45, -0.6, 0.62], [-0.1, 2.2, 0.15, 0.6]].forEach(([x, y, z, s], i) =>
        k.add(BALL, cols[i % cols.length], { at: [x, y, z], size: [s, s * fl, s], turn: [i, i * 2, 0] }),
      )
      return k.done()
    }
    const palm = () => {
      const k = kit()
      for (let i = 0; i < 5; i++) k.add(cyl(0.09, 0.11, 0.75, 5), '#8b7152', { at: [Math.pow(i / 5, 2) * 0.5, 0.35 + i * 0.7, 0], turn: [0, 0, -i * 0.05] })
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * 6.28
        const g = new T.PlaneGeometry(1.9, 0.34, 4, 1).rotateX(-Math.PI / 2).translate(0.95, 0, 0)
        const p = g.attributes.position
        for (let j = 0; j < p.count; j++) p.setY(j, 0.35 * Math.sin(p.getX(j) * 1.3) - p.getX(j) * p.getX(j) * 0.26 - Math.abs(p.getZ(j)) * 0.4)
        g.computeVertexNormals()
        k.add(g, i % 2 ? '#4f8a3a' : '#6aa346', { at: [0.45, 3.55, 0], turn: [0, a, 0] })
      }
      return k.done()
    }
    const lots = { green: [], dark: [], red: [], gold: [], palm: [] }
    const add = (kind, x, z, s) => lots[kind].push([x, landY(x, z), z, rnd(6.3), s])
    // the boulevard: red krishnachura and golden shonalu in turns
    for (let x = 134, i = 0; x > -106; x -= 5.2, i++) {
      if (Math.abs(x - LAKE.x) < LAKE.rx + 9) continue
      for (const s of [-1, 1]) add(i % 3 === 0 ? 'gold' : i % 3 === 1 ? 'red' : 'green', x + rnd(-0.4, 0.4), s * 4.5, rnd(0.8, 1.05))
    }
    ring(LAKE.rx + 3.1, LAKE.rz + 3.1, 40).forEach(([x, z], i) => add(i % 5 === 0 ? 'red' : i % 4 === 0 ? 'palm' : 'green', x, z, rnd(0.75, 1.05)))
    plots.forEach((p) => {
      if (p.status === 'sold' && p.d > 5) add(pick(['green', 'dark', 'palm', 'green']), p.x + pick([-1, 1]) * (p.w / 2 - 0.7), p.z + p.d / 2 - 0.8, rnd(0.45, 0.68))
    })
    const n = small ? 620 : 1300
    for (let i = 0; i < n * 3 && lots.green.length + lots.dark.length + lots.palm.length < n; i++) {
      const near = i % 3 === 0
      const x = near ? rnd(-165, 200) : rnd(-520, 480)
      const z = near ? pick([-1, 1]) * rnd(44, 82) : rnd(-420, 260)
      if (!free(x, z) || (!near && Math.sin(x * 0.05 + 2) * Math.sin(z * 0.06) < 0.5)) continue
      add(rnd() < 0.5 ? 'green' : rnd() < 0.72 ? 'dark' : 'palm', x, z, rnd(0.95, 1.7))
    }
    for (let i = 0; i < 16; i++) add(i % 3 ? 'green' : 'dark', STAGE.x - 21 + i * 2.9 + rnd(-0.7, 0.7), STAGE.z - 11.5 - rnd(3), rnd(1, 1.5))
    for (let i = 0; i < 34; i++) add(pick(['green', 'dark', 'palm']), 146 + rnd(-3, 3), pick([-1, 1]) * rnd(18, 80), rnd(1, 1.6))
    const make = {
      green: crown(['#6da53f', '#7fb548', '#5c9438'], 0.85), dark: crown(['#4b8436', '#5a953c', '#3f7531'], 1),
      red: crown(['#d8402a', '#e2572f', '#c22f26'], 0.7), gold: crown(['#f0b81f', '#f7cc44', '#dda312'], 0.8), palm: palm(),
    }
    for (const k of Object.keys(lots)) {
      const m = many(make[k], k === 'palm' ? matte({ side: T.DoubleSide, roughness: 1 }, { head: 'attribute float aPhase;', move: sway }) : leaf, lots[k].length, { shadow: true })
      lots[k].forEach(([x, y, z, a, s], i) => put(m, i, x, y, z, a, s))
    }
    const lamp = kit().add(cyl(0.05, 0.07, 3, 5), '#2b2824', { at: [0, 1.5, 0] }).box('#2b2824', 0.08, 0.08, 1.1, 0, 3, 0.5).box('#fff2c8', 0.18, 0.08, 0.5, 0, 2.94, 0.95, { part: 1 })
    const spots = []
    for (let x = 131; x > -106; x -= 10.4) if (Math.abs(x - LAKE.x) > LAKE.rx + 8) for (const s of [-1, 1]) spots.push([x, s * 3.4, s > 0 ? Math.PI : 0])
    ring(LAKE.rx + 7.2, LAKE.rz + 7.2, 22).forEach(([x, z], i) => spots.push([x, z, -(i / 22) * 6.283 - Math.PI / 2]))
    const lamps = many(lamp.done(), plain, spots.length)
    spots.forEach(([x, z, a], i) => put(lamps, i, x, landY(x, z), z, a))
    // villages between the fields
    const homes = many(kit().box('#e9dcc3', 2.4, 1, 1.6, 0, 0.5, 0).add(new T.CylinderGeometry(0.01, 1.35, 0.8, 4, 1), '#9b6b4c', { at: [0, 1.4, 0], turn: [0, Math.PI / 4, 0], size: [1.4, 1, 1] }).done(), painted, 110, { colors: () => pick(['#ffffff', '#ffe9d2', '#e2efff', '#ffd9c9']) })
    let c = 0
    for (let i = 0; i < 3000 && c < 110; i++) {
      const [cx, cz] = pick([[-230, -60], [210, -90], [230, 70], [-60, -190], [110, -200], [-210, 110], [40, 150], [200, 170]])
      const [x, z] = [cx + rnd(-34, 34), cz + rnd(-22, 22)]
      if (free(x, z, 3)) put(homes, c++, x, landY(x, z), z, rnd(6.3), rnd(0.9, 1.5))
    }
    homes.count = c
  }

  /* ---------- everything that moves ---------- */
  const body = (len, h, cab) => {
    const k = kit().box('#2c2f33', 0.72, 0.03, len + 0.16, 0, 0.1, 0)
    k.box('#ffffff', 0.62, h, len, 0, 0.16 + h / 2, 0)
    if (cab) k.box('#24333d', 0.56, 0.26, len * 0.55, 0, 0.16 + h + 0.12, -0.05).box('#ffffff', 0.5, 0.04, len * 0.42, 0, 0.16 + h + 0.27, -0.05)
    else k.box('#24333d', 0.64, h * 0.34, len * 0.9, 0, 0.16 + h * 0.68, 0)
    for (const s of [-1, 1]) k.box('#fff3cf', 0.14, 0.08, 0.04, s * 0.2, 0.3, len / 2, { part: 1 })
    return k.done()
  }
  const CAR = () => pick(['#f4f1ea', '#c2282f', '#2f3135', '#e8b32c', '#d9dee2', '#6b8fa8', '#f4f1ea'])
  const loop = (() => {
    const s = 1.55
    const [rx, rz] = [LAKE.rx + 5, LAKE.rz + 5]
    const e1 = LAKE.x + rx
    const e2 = LAKE.x - rx
    const end = -114
    const arc = (a, b, x, r1, r2, n) => Array.from({ length: n }, (_, i) => {
      const t = (a + ((b - a) * i) / (n - 1)) * rad
      return [x + Math.cos(t) * r1, Math.sin(t) * r2]
    })
    const p = [
      ...line(156, s, e1 + 3, s, 8), ...arc(9, 171, LAKE.x, rx, rz, 22), ...line(e2 - 3, s, end + 9, s, 8),
      ...arc(24, 336, end, 6.2, 6.2, 14), ...line(end + 9, -s, e2 - 3, -s, 8), ...arc(189, 351, LAKE.x, rx, rz, 22), ...line(e1 + 3, -s, 156, -s, 8),
    ].map(([x, z]) => new T.Vector3(x, landY(x, z) + 0.05, z))
    const c = new T.CatmullRomCurve3(p, true, 'catmullrom', 0.2)
    const n = 700
    c.arcLengthDivisions = 1200
    const pts = c.getSpacedPoints(n)
    return (k, out) => {
      const f = (((k % 1) + 1) % 1) * n
      const i = Math.floor(f)
      out.lerpVectors(pts[i], pts[(i + 1) % n], f - i)
      const q = pts[(i + 2) % n]
      return Math.atan2(q.x - out.x, q.z - out.z)
    }
  })()
  const N1 = small ? 16 : 26
  const cars = many(body(1.5, 0.3, true), painted, N1, { colors: CAR })
  const road = many(body(1.6, 0.32, true), painted, 26, { colors: CAR })
  const buses = many(body(3.4, 0.86, false), painted, 14, { colors: () => pick(['#c2282f', '#e8b32c', '#3f7f6a', '#f4f1ea', '#35689a']) })
  const walkers = many(kit().add(cyl(0.09, 0.12, 0.34, 6), '#ffffff', { at: [0, 0.3, 0] }).add(BALL, '#8a5a3c', { at: [0, 0.55, 0], size: [0.075, 0.085, 0.075] }).box('#3b3833', 0.13, 0.16, 0.1, 0, 0.08, 0).done(), painted, 70, { colors: () => pick(['#d8402a', '#f0b323', '#3f7fa8', '#ffffff', '#7a4a9a', '#3f8f63']) })
  const sails = many(
    kit().add(new T.CylinderGeometry(0.5, 0.28, 0.35, 10), '#5d3b26', { at: [0, 0.16, 0], size: [0.9, 1, 3.6] }).add(cyl(0.04, 0.04, 3.2, 5), '#5d3b26', { at: [0, 1.7, 0.3] })
      .add(new T.PlaneGeometry(2.2, 2.3, 4, 4), '#ffffff', { at: [0, 2, 0.36] }).done(),
    matte({ side: T.DoubleSide }), 9, { colors: () => pick(['#d8402a', '#f0b323', '#fff6e2']) })
  const pedal = many(kit().box('#ffffff', 0.9, 0.24, 1.5, 0, 0.14, 0).box('#f7f1e4', 0.95, 0.06, 1.1, 0, 0.95, 0).box('#3b3833', 0.05, 0.75, 0.05, 0.4, 0.6, 0.4).box('#3b3833', 0.05, 0.75, 0.05, -0.4, 0.6, -0.4).done(), painted, 7, { colors: () => pick(['#d8402a', '#f0b323', '#3f8fa8', '#ffffff']) })
  const birds = (() => {
    const g = new T.BufferGeometry()
    // two wings; aPart = -1 left, 1 right
    g.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0.5, 0, 0, -0.35, 1.5, 0, -0.15, 0, 0, 0.5, -1.5, 0, -0.15, 0, 0, -0.35], 3))
    g.setAttribute('normal', new T.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3))
    g.setAttribute('color', new T.Float32BufferAttribute(new Array(18).fill(1), 3))
    g.setAttribute('aPart', new T.Float32BufferAttribute([0, 0, 0, 0, 0, 0], 1))
    return many(g, matte({ side: T.DoubleSide, emissive: 0x888888 }, { head: 'attribute float aPhase;', move: 'transformed.y += abs(position.x)*sin(uTime*7. + aPhase)*.5;' }), 22, { shadow: false })
  })()
  // the building site of Phase 2: a digger and trucks; flags on Phase 3
  const digger = new T.Group()
  {
    const base = new T.Mesh(kit().box('#33302b', 0.5, 0.4, 2, -0.6, 0.2, 0).box('#33302b', 0.5, 0.4, 2, 0.6, 0.2, 0).box('#f0b323', 1.5, 0.3, 1.4, 0, 0.55, 0).done(), plain)
    const top = new T.Mesh(kit().box('#f0b323', 1.4, 0.7, 1.6, 0, 1.05, -0.2).box('#24333d', 0.7, 0.75, 0.7, -0.35, 1.5, 0.35)
      .box('#f0b323', 0.22, 0.24, 2.4, 0.3, 2, 1.5, { turn: [-0.6, 0, 0] }).box('#f0b323', 0.2, 0.2, 1.8, 0.3, 1.9, 3, { turn: [0.95, 0, 0] }).box('#33302b', 0.7, 0.5, 0.5, 0.3, 1, 3.5).done(), plain)
    digger.add(base, top)
    digger.userData.top = top
    digger.position.set(-52, 0, 24)
    digger.scale.setScalar(1.25)
    scene.add(digger)
    one(kit().add(new T.ConeGeometry(3, 1.5, 9), '#c9a866', { at: [-51, 0.7, 31] }).add(new T.ConeGeometry(2, 1.1, 8), '#b9603f', { at: [-54, 0.5, 35] }).add(new T.ConeGeometry(2.4, 1.2, 9), '#d8bd82', { at: [-49, 0.5, 37] }).done())
  }
  const flags = (() => {
    const g = new T.PlaneGeometry(1.5, 0.8, 8, 2).translate(0.78, 3.1, 0)
    const k = kit().add(g, '#d8402a').add(cyl(0.04, 0.05, 3.5, 5), '#fffaf0', { at: [0, 1.75, 0] })
    const spots = [[-71, 5, -1], [-71, 5, 1], [-105, 5, -1], [-105, 5, 1], [-71, 30, -1], [-71, 30, 1], [-105, 30, 1], [-105, 30, -1], [141.5, 14, -1], [141.5, 14, 1]]
    const m = many(k.done(), matte({ side: T.DoubleSide }, { head: 'attribute float aPhase;', move: 'float f = step(.06, position.x)*position.x; transformed.z += sin(position.x*4.2 - uTime*6. + aPhase)*.16*f;' }), spots.length, { colors: (i) => (i % 2 ? '#ffffff' : '#ffd9a0') })
    spots.forEach(([x, z, s], i) => put(m, i, x, landY(x, 0), z * s, 0.5))
    return m
  })()
  void flags
  // the shadows are drawn once, so nothing that drives or swims may leave one behind
  for (const m of [cars, road, buses, walkers, sails, pedal]) m.castShadow = false
  const at = new T.Vector3()
  const traffic = (t) => {
    for (let i = 0; i < N1; i++) {
      const a = loop((i + 0.3 * Math.sin(i * 7)) / N1 + t * 0.0046, at)
      put(cars, i, at.x, at.y, at.z, a, 1.15)
    }
    for (let i = 0; i < 26; i++) {
      const s = i % 2 ? 1 : -1
      const z = ((((i * 41.3 + t * (13 + (i % 3))) % 640) + 640) % 640) - 320
      put(road, i, 158 - s * (i % 4 < 2 ? 1.5 : 3.6), 0.1, z * s, s > 0 ? 0 : Math.PI, 1.2)
    }
    for (let i = 0; i < 14; i++) {
      const s = i % 2 ? 1 : -1
      const z = ((((i * 77.7 + 30 + t * 10) % 640) + 640) % 640) - 320
      put(buses, i, 158 - s * 3.6, 0.1, z * s, s > 0 ? 0 : Math.PI, 1.2)
    }
    for (let i = 0; i < 70; i++) {
      const s = i % 2 ? 1 : -1
      if (i < 46) {
        const a = i * 1.71 + s * t * 0.014 * (1 + (i % 5) * 0.12)
        const r = 1.2 + (i % 4) * 0.4
        put(walkers, i, LAKE.x + Math.cos(a) * (LAKE.rx + r), 0.1, Math.sin(a) * (LAKE.rz + r), -a + (s > 0 ? Math.PI : 0), 1.25)
      } else {
        const x = ((((i * 29 + t * 0.42 * s) % 70) + 70) % 70) + 66
        put(walkers, i, x, 0.06, (i % 4 < 2 ? 1 : -1) * (4.9 + (i % 3) * 0.2), s > 0 ? Math.PI / 2 : -Math.PI / 2, 1.25)
      }
    }
    for (let i = 0; i < 9; i++) {
      const x = ((((i * 83 + t * 2.1) % 720) + 720) % 720) - 360
      const k = Math.floor((x + 900) / 23)
      const f = (x + 900) / 23 - k
      put(sails, i, x, 0.1, mix(keep.river[k][1], keep.river[k + 1][1], f) + ((i % 3) - 1) * 6, Math.PI / 2, 1.7, 0, Math.sin(t + i) * 0.04)
    }
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9 + t * 0.02 * (i % 2 ? 1 : -1)
      const r = 0.35 + (i % 3) * 0.22
      put(pedal, i, LAKE.x + Math.cos(a) * LAKE.rx * r, 0.12 + Math.sin(t * 1.4 + i) * 0.03, Math.sin(a) * LAKE.rz * r, -a + (i % 2 ? Math.PI : 0), 1.15)
    }
    for (let i = 0; i < 22; i++) {
      const g = i < 13 ? 0 : 1
      const k = i - g * 13
      const side = k % 2 ? 1 : -1
      const x = 190 - (((t * (g ? 5.2 : 6) + g * 170) % 420) - 0) + Math.ceil(k / 2) * 2.6
      put(birds, i, x, 30 + g * 13 + Math.sin(t * 0.5 + k) * 0.7, 6 - g * 46 + side * Math.ceil(k / 2) * 2.1 + Math.sin(x * 0.03) * 12, -Math.PI / 2, 0.9)
    }
    for (const m of [cars, road, buses, walkers, sails, pedal, birds]) m.instanceMatrix.needsUpdate = true
    digger.userData.top.rotation.y = Math.sin(t * 0.35) * 1.3 + 0.6
  }

  /* ---------- the town cut open: what lies under a plot ---------- */
  const cut = new T.Group()
  {
    const g = new T.PlaneGeometry(1200, 90, 1, 1)
    const face = new T.Mesh(g, shader({
      side: T.DoubleSide,
      vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
      fragmentShader: `varying vec3 vW; ${NOISE}${AIR}
      void main(){ float z = vW.z, y = vW.y; float az = abs(z);
        float w1 = fbm(vec2(z*.22, 1.))*.9, w2 = fbm(vec2(z*.13, 5.))*1.6, w3 = fbm(vec2(z*.1, 9.))*2.4;
        vec3 top = vec3(.27,.17,.10)*(.85 + .4*noise(vec2(z,y)*5.));
        vec3 sand = vec3(.80,.62,.36)*(.9 + .16*noise(vec2(z*9., y*16.)));
        vec3 clay = vec3(.50,.27,.16)*(.88 + .24*fbm(vec2(z*1.2, y*4.)));
        vec3 deep = vec3(.122,.114,.102);
        vec3 c = top;
        c = mix(c, sand, smoothstep(-.02, .02, -1.0 - w1*.5 - y));
        // layers of rolled sand
        c *= 1. - .1*step(.5, fract(y*1.6 + w1*.2))*step(y, -1.4)*step(-4.4, y);
        c = mix(c, clay, smoothstep(-.03, .03, -3.6 - w2*.5 - y));
        vec2 sp = vec2(z,y)*1.4; float st = length(fract(sp) - .5 - (hash2(floor(sp)) - .5)*.5); // stones
        c = mix(c, clay*1.55, (1. - smoothstep(.1,.13, st))*step(.72, hash(floor(sp)+2.))*step(y, -4.6));
        c = mix(c, deep, smoothstep(-4.4, -7.6, y + w3*.5));
        if(y > -.1 && az > 5.5) c = vec3(.30,.50,.15);
        // the road: asphalt, stone, brick
        float r = step(az, 3.0);
        if(r > .5){ if(y > -.32) c = vec3(.16,.16,.16)*(.9+.3*noise(vec2(z,y)*30.));
          else if(y > -.85){ vec2 q = vec2(z,y)*vec2(7.,8.); c = vec3(.62,.60,.56)*(.62 + .5*smoothstep(.55,.2,length(fract(q)-.5)) ); }
          else if(y > -1.25){ vec2 b = vec2(z*2.4 + floor(y*5.)*.5, y*5.); vec2 f = fract(b); c = mix(vec3(.72,.66,.58), vec3(.66,.29,.18), step(.07,f.x)*step(.12,f.y)); } }
        else if(az < 5.5 && y > -.22) c = vec3(.80,.77,.70);
        gl_FragColor = vec4(c, 1.); }`,
    }))
    face.rotation.y = Math.PI / 2
    face.position.set(0, -45 + 0.06, 0)
    const pipes = matte({ roughness: 0.55 }, {
      whole: true,
      shine: `if(vPart > 1.8){ float run = fract((vPart > 2.5 ? vW.z*sign(vW.z)*.28 : -vW.x*.28) + uTime*-.55); gl_FragColor.rgb += vec3(.9,.97,1.)*smoothstep(.72,.86,run)*(1.-smoothstep(.86,1.,run))*.55; }`,
    })
    const k = kit()
    const along = (r, z, y, color, len = 2.6, part = 2) => {
      k.add(cyl(r, r, len, 20), color, { at: [len / 2 - 0.2, y, z], turn: [0, 0, Math.PI / 2], part })
      k.add(new T.TorusGeometry(r, r * 0.13, 8, 22), '#ffffff', { at: [len - 0.22, y, z], turn: [0, Math.PI / 2, 0] })
      k.add(cyl(r * 0.86, r * 0.86, 0.03, 20), '#1c1a18', { at: [len - 0.2, y, z], turn: [0, 0, Math.PI / 2] })
    }
    for (const s of [-1, 1]) {
      // drains on both sides, open at the front
      k.box('#bdb8ac', 1.6, 0.16, 1.7, 0.6, -1.62, s * 4.2).box('#bdb8ac', 1.6, 1.5, 0.16, 0.6, -0.86, s * 3.42).box('#bdb8ac', 1.6, 1.5, 0.16, 0.6, -0.86, s * 4.98)
      k.box('#d7d1c2', 1.7, 0.14, 1.75, 0.6, -0.06, s * 4.2).box('#4d8fa3', 1.5, 0.34, 1.4, 0.62, -1.4, s * 4.2, { part: 2 })
      along(0.34, s * 1.9, -2.25, '#2f86c9', 2.4)
      // a branch to the plots
      k.add(cyl(0.17, 0.17, 7.6, 14), '#2f86c9', { at: [0.5, -2.25, s * 5.9], turn: [Math.PI / 2, 0, 0], part: 3 })
      k.add(cyl(0.17, 0.17, 2.4, 14), '#2f86c9', { at: [0.5, -1.1, s * 9.7], part: 3 }).add(BALL, '#2f86c9', { at: [0.5, -2.25, s * 9.7], size: [0.2, 0.2, 0.2] })
      for (const j of [0, 1, 2]) along(0.15, s * (6.7 + j * 0.46), -1.25, '#f0b323', 1.8 - j * 0.15)
      k.add(cyl(0.05, 0.07, 3.4, 8), '#2b2824', { at: [-0.6, 1.7, s * 3.3] }).box('#2b2824', 0.1, 0.1, 1.2, -0.6, 3.4, s * 2.8).box('#fff2c8', 0.2, 0.08, 0.6, -0.6, 3.34, s * 2.35)
    }
    along(0.62, 0, -3.05, '#8d8a83', 2, 0)
    const parts = new T.Mesh(k.done(), pipes)
    cut.add(face, parts)
    scene.add(cut)
  }

  /* ---------- the border of the town, drawn in gold ---------- */
  const border = one(
    kit().band('#f0b323', [...line(146, -52, 146, 52), ...line(146, 52, -10, 66), ...line(-10, 66, -122, 48), ...line(-122, 48, -122, -48), ...line(-122, -48, -10, -66), ...line(-10, -66, 146, -52)], 1.5, 1, { run: true }).done(),
    matte({ transparent: true, side: T.DoubleSide }, { paint: 'if(vPart - 2. > uDraw) discard;', vary: 'uniform float uDraw;', shine: 'gl_FragColor.rgb = vec3(.93,.62,.06);' }),
    { cast: false, get: false },
  )
  U.uDraw = { value: 0 }

  /* ---------- the chosen plot: a pin of light and your house ---------- */
  const yours = new T.Mesh(houses.duplex().done(), whole)
  yours.castShadow = yours.receiveShadow = true
  yours.visible = false
  const beam = new T.Mesh(
    new T.CylinderGeometry(1, 1, 1, 4, 1, true).rotateY(Math.PI / 4),
    shader({
      transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
      vertexShader: 'varying float vY; void main(){ vY = position.y + .5; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'varying float vY; uniform float uTime; void main(){ gl_FragColor = vec4(1.,.5,.06, pow(1. - vY, 2.2)*(.24 + .08*sin(uTime*3.))); }',
    }),
  )
  beam.visible = false
  scene.add(yours, beam)

  /* ---------- one plot, to real scale ---------- */
  const stage = (() => {
    const g = new T.Group()
    g.position.set(STAGE.x, 0.05, STAGE.z)
    scene.add(g)
    const lawn = new T.Mesh(kit().box('#8fc05a', 1, 0.16, 1, 0, 0.08, -0.5).done(), plain)
    const edge = new T.Mesh(kit().box('#ffffff', 1, 0.3, 0.012, 0, 0.17, -1).box('#ffffff', 0.012, 0.3, 1, -0.5, 0.17, -0.5).box('#ffffff', 0.012, 0.3, 1, 0.5, 0.17, -0.5).box('#ffffff', 0.62, 0.3, 0.012, 0.19, 0.17, 0).done(), plain)
    const posts = many(kit().box('#fffaf0', 0.34, 0.95, 0.34, 0, 0.47, 0).box('#b0222b', 0.37, 0.24, 0.37, 0, 0.84, 0).done(), plain, 4)
    g.add(lawn, edge)
    for (const m of [lawn, edge]) m.castShadow = m.receiveShadow = true
    const green = (k, spots) => spots.forEach(([x, z, s]) => k.add(cyl(0.07 * s, 0.1 * s, s, 5), '#6d4e35', { at: [x, 0.5 * s, z] }).add(BALL, '#6da53f', { at: [x, 1.35 * s, z], size: [0.7 * s, 0.75 * s, 0.7 * s] }).add(BALL, '#7fb548', { at: [x + 0.35 * s, 1.1 * s, z + 0.2 * s], size: [0.45 * s, 0.45 * s, 0.45 * s] }))
    const car = (k, x, z, color) => k.box(color, 0.62, 0.32, 1.5, x, 0.42, z).box('#24333d', 0.56, 0.26, 0.85, x, 0.7, z).box(color, 0.5, 0.04, 0.6, x, 0.85, z)
    const man = (k, x, z, color) => k.add(cyl(0.08, 0.1, 0.3, 7), color, { at: [x, 0.5, z] }).box('#3b3833', 0.13, 0.22, 0.1, x, 0.26, z).add(BALL, '#8a5a3c', { at: [x, 0.72, z], size: [0.07, 0.08, 0.07] })
    /** build on the plot; z = 0 is the road side */
    const put3 = (src, at3, size) => (k) => {
      const p = src().done()
      const o = new T.Object3D()
      o.position.set(...at3)
      o.scale.set(...size)
      o.updateMatrix()
      p.applyMatrix4(o.matrix)
      return { k, p }
    }
    const sets = [
      [put3(houses.modern, [-0.1, 0.15, -3.2], [0.78, 1, 1.05]), (k) => { green(k, [[-1.2, -0.7, 0.55], [1.2, -5.4, 0.7]]); car(k, 0.95, -0.95, '#c2282f'); man(k, -0.3, -0.7, '#f0b323') }],
      [put3(houses.duplex, [-0.25, 0.15, -4], [1.05, 1.05, 1.2]), (k) => { green(k, [[-1.8, -0.9, 0.7], [1.7, -6.7, 0.9], [-1.6, -6.8, 0.75], [0, -6.9, 0.6]]); car(k, 1.6, -1.1, '#f4f1ea'); man(k, 0.2, -0.9, '#d8402a'); man(k, -0.2, -0.85, '#3f7fa8') }],
      [put3(houses.villa, [-1, 0.15, -4.6], [1.45, 1.15, 1.35]), (k) => {
        green(k, [[-3.4, -1, 0.9], [-3.4, -7.9, 1.1], [0, -8.2, 0.9], [3.2, -8, 1.1], [3.3, -1.1, 0.7], [1.9, -1.2, 0.6]])
        k.box('#e8dfca', 2.3, 0.12, 4, 2.6, 0.2, -4.6).box('#35a3b8', 1.8, 0.05, 3.4, 2.6, 0.27, -4.6)
        car(k, 0.9, -1.3, '#2f3135'); man(k, -1.1, -1, '#d8402a'); man(k, 1.6, -2.6, '#f0b323'); man(k, -1.5, -1.1, '#3f8f63')
      }],
      [put3(houses.flats, [-0.2, 0.15, -4.6], [1.2, 0.95, 1.5]), (k) => { green(k, [[-2.2, -1, 0.7], [2.1, -7.9, 0.9], [-2, -8.1, 0.8]]); car(k, 1.95, -1.3, '#e8b32c'); man(k, 0.2, -1, '#d8402a'); k.box('#c2282f', 3.5, 0.1, 0.7, -0.2, 1.2, -2.1, { turn: [0.3, 0, 0] }) }],
    ].map(([house, more]) => {
      const k = kit()
      const { p } = house(k)
      more(k)
      const m = new T.Group()
      for (const geo of [p, k.done()]) {
        const mesh = new T.Mesh(geo, plain)
        mesh.castShadow = mesh.receiveShadow = true
        m.add(mesh)
      }
      g.add(m)
      return m
    })
    // the road on the second side, only for the corner plot
    const side = new T.Mesh(kit().box(ASPHALT, 3, 0.05, 22, 0, 0.02, -11).done(), plain)
    side.receiveShadow = true
    g.add(side)
    let kind = 'medium'
    const now = { w: 4.8, h: 7.5, grow: 1 }
    let shown = 1
    let still = 0
    return {
      set: (k) => {
        if (SHAPES[k]) kind = k
      },
      now,
      draw: (dt) => {
        const s = SHAPES[kind]
        if (still > 2 && shown === s.house) return
        const f = calm ? 1 : 1 - Math.exp(-dt * 6)
        now.w += (s.w / 10 - now.w) * f
        now.h += (s.h / 10 - now.h) * f
        if (shown !== s.house) {
          now.grow = calm ? 0 : Math.max(0, now.grow - dt * 5)
          if (now.grow === 0) shown = s.house
          still = 0
        } else now.grow = calm ? 1 : Math.min(1, now.grow + dt * 1.9)
        const e = now.grow === 1 ? 1 : 1 + 2.4 * Math.pow(now.grow - 1, 3) + 1.4 * Math.pow(now.grow - 1, 2) // a little jump
        sets.forEach((m, i) => {
          m.visible = i === shown && now.grow > 0.01
          m.scale.set(1, Math.max(0.01, e), 1)
        })
        lawn.scale.set(now.w, 1, now.h)
        edge.scale.set(now.w, 1, now.h)
        ;[[-1, 0], [1, 0], [-1, -1], [1, -1]].forEach(([a, b], i) => put(posts, i, STAGE.x + (a * now.w) / 2, 0.05, STAGE.z + b * now.h))
        posts.instanceMatrix.needsUpdate = true
        side.visible = kind === 'corner'
        side.position.x = now.w / 2 + 2
        if (now.grow === 1 && Math.abs(now.w - s.w / 10) + Math.abs(now.h - s.h / 10) < 0.002) still++
        freshShadow = true
      },
    }
  })()

  /* ---------- the picture: glow, clouds between you and the town ---------- */
  const lens = (() => {
    const flatCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
    const quad = new T.Mesh(new T.PlaneGeometry(2, 2))
    quad.frustumCulled = false
    const flat = new T.Scene()
    flat.add(quad)
    const pass = (uniforms, f) =>
      new T.ShaderMaterial({
        uniforms, depthTest: false, depthWrite: false, blending: T.NoBlending,
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
        fragmentShader: `varying vec2 vUv; ${f}`,
      })
    const main = new T.WebGLMultisampleRenderTarget(4, 4, { encoding: T.sRGBEncoding })
    const soft = [0, 1].map(() => new T.WebGLRenderTarget(4, 4, { depthBuffer: false }))
    const bright = pass({ map: { value: main.texture } }, `uniform sampler2D map; void main(){ vec3 c = texture2D(map, vUv).rgb; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c*smoothstep(.86, 1., l), 1.); }`)
    const blur = pass({ map: { value: null }, go: { value: new T.Vector2() } }, `uniform sampler2D map; uniform vec2 go;
      void main(){ vec3 s = vec3(0.); float n = 0.; for(int i=-5;i<=5;i++){ float w = exp(-float(i*i)/11.); s += texture2D(map, vUv + go*float(i)*1.4).rgb*w; n += w; } gl_FragColor = vec4(s/n, 1.); }`)
    const last = pass(
      { map: { value: main.texture }, a: { value: soft[0].texture }, uTime: U.uTime, uDusk: U.uDusk, uAsp: { value: 1 }, uBank: { value: 1 }, uAll: { value: 1 }, uMove: { value: new T.Vector2() } },
      `uniform sampler2D map, a; uniform float uTime, uAsp, uBank, uAll, uDusk; uniform vec2 uMove; ${NOISE}
      void main(){ vec3 c = texture2D(map, vUv).rgb + texture2D(a, vUv).rgb*mix(.16, .5, uDusk);
        c = mix(vec3(dot(c, vec3(.3,.59,.11))), c, 1.05);
        // the cloud bank: left on a wide screen, on top on a phone
        vec2 p = vec2(vUv.x*uAsp, vUv.y)*1.35 + uMove;
        float n = fbm(p*1.25 + vec2(uTime*.022, uTime*.006));
        float m = fbm(p*2.9 + n*1.6 - vec2(uTime*.03, 0.));
        float puff = n*.66 + m*.44;
        float edge = uAsp > 1. ? smoothstep(.70, .06, vUv.x + (vUv.y - .5)*.12) : smoothstep(.36, .72, vUv.y);
        float k = smoothstep(.62, 1.04, puff*.72 + edge*1.02)*uBank;
        float all = smoothstep(1.15 - uAll*1.75, 1.75 - uAll*1.75, puff + .3*length(vUv - vec2(.62,.45)));
        k = clamp(max(k, all*step(.001, uAll)), 0., 1.);
        vec3 lit = mix(vec3(.885,.92,.95), vec3(1.), smoothstep(.28, .66, puff + (fbm(p*2.9 + n*1.6 + vec2(-.12,.16)) - .45)*.8));
        lit = mix(lit, mix(vec3(.98,.80,.66), vec3(1.,.93,.82), smoothstep(.3,.72,puff)), uDusk);
        c = mix(c, lit, k*.97);
        c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898,78.233)))*43758.5453) - .5)*.012;
        gl_FragColor = vec4(c, 1.); }`,
    )
    const draw = (m, to) => {
      quad.material = m
      renderer.setRenderTarget(to)
      renderer.render(flat, flatCam)
    }
    return {
      main,
      u: last.uniforms,
      size: (w, h) => {
        main.setSize(w, h)
        soft.forEach((t) => t.setSize(Math.max(2, w >> 2), Math.max(2, h >> 2)))
        last.uniforms.uAsp.value = w / h
      },
      show: () => {
        draw(bright, soft[0])
        const [w, h] = [soft[0].width, soft[0].height]
        blur.uniforms.map.value = soft[0].texture
        blur.uniforms.go.value.set(1 / w, 0)
        draw(blur, soft[1])
        blur.uniforms.map.value = soft[1].texture
        blur.uniforms.go.value.set(0, 1 / h)
        draw(blur, soft[0])
        draw(last, null)
      },
      destroy: () => [main, ...soft, bright, blur, last, quad.geometry].forEach((o) => o.dispose()),
    }
  })()

  /* ---------- light of the day ---------- */
  const DAY = [
    { top: '#3f8fdc', mid: '#a8d3f2', low: '#dcecf5', glow: '#fff6dc', sun: [148, 47], light: 1.02, sky: 0.72 },
    { top: '#5c78bd', mid: '#f4a98a', low: '#ff9d5c', glow: '#ffc98a', sun: [232, 21], light: 1.05, sky: 0.66 },
  ].map((d) => ({ ...d, c: ['top', 'mid', 'low', 'glow'].map((k) => raw(d[k])) }))
  let dusk = -1
  const setDusk = (t) => {
    if (Math.abs(t - dusk) < 0.0005) return
    dusk = t
    const [a, b] = DAY
    ;[U.uTop, U.uMid, U.uLow, U.uGlow].forEach((u, j) => u.value.copy(a.c[j]).lerp(b.c[j], t))
    // sun: degrees from north over east; 180 = south, 270 = west
    const az = mix(a.sun[0], b.sun[0], t) * rad
    const el = mix(a.sun[1], b.sun[1], t) * rad
    U.uSun.value.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el))
    U.uDusk.value = t
    sun.position.copy(sun.target.position).addScaledVector(U.uSun.value, 280)
    sun.color.copy(U.uGlow.value).convertSRGBToLinear().lerp(new T.Color(1, 1, 1), 0.25 * (1 - t))
    sun.intensity = mix(a.light, b.light, t)
    hemi.color.copy(U.uMid.value).convertSRGBToLinear().lerp(new T.Color(1, 1, 1), 0.4)
    hemi.groundColor.copy(lin('#c9b98a'))
    hemi.intensity = mix(a.sky, b.sky, t) * 0.78
    freshShadow = true
  }
  setDusk(0)

  /* ---------- camera ---------- */
  let width = 1
  let height = 1
  let slow = 0
  let frames = 0
  let avg = 0.016
  const pointer = { x: 0, y: 0 }
  const lean = { x: 0, y: 0 }
  const shotOf = (i) => {
    const s = SHOTS[clamp(i, 0, SHOTS.length - 1)]
    return width < height && s.tall ? { ...s, ...s.tall } : s
  }
  const NUMS = ['far', 'turn', 'tilt', 'fov', 'side', 'up', 'cloud']
  const blend = (a, b, f) => {
    const o = { to: a.to.map((x, i) => mix(x, b.to[i], f)), dusk: mix(a.dusk || 0, b.dusk || 0, f) }
    NUMS.forEach((k) => (o[k] = mix(a[k], b[k], f)))
    o.far = Math.exp(mix(Math.log(a.far), Math.log(b.far), f))
    return o
  }
  let shot = shotOf(0)
  const aim = (v, t) => {
    const i = clamp(Math.floor(v), 0, SHOTS.length - 2)
    const [a, b] = [shotOf(i), shotOf(i + 1)]
    const x = clamp((v - i - 0.04) / 0.92)
    const f = x * x * x * (x * (x * 6 - 15) + 10)
    shot = blend(a, b, f)
    // on a long way the camera rises
    const way = Math.hypot(a.to[0] - b.to[0], a.to[2] - b.to[2])
    shot.far += Math.sin(f * Math.PI) * way * 0.42
    if (chosen.k > 0.001 && chosen.p) {
      const p = chosen.p
      const e = chosen.k * chosen.k * (3 - 2 * chosen.k)
      const tall = width < height
      shot = blend(shot, { ...shot, to: [p.x, p.y + 1.2, p.z], far: tall ? 50 : 34, turn: 24, tilt: 43, fov: 32, side: tall ? 0 : -0.16, up: tall ? -0.2 : 0, cloud: 0 }, e)
    }
    const drift = calm ? 0 : 1
    const flat = step(60, 80, shot.tilt)
    const turn = (shot.turn + drift * (Math.sin(t * 0.07) * 2.6 - lean.x * 3) * (1 - flat)) * rad
    const tilt = (shot.tilt + drift * (Math.sin(t * 0.09) * 0.7 + lean.y * 1.6) * (1 - flat)) * rad
    const wide = width < height ? 1 : clamp(1.62 / (width / height), 1, 1.35)
    const far = shot.far * wide
    camera.position.set(
      shot.to[0] + Math.sin(turn) * Math.cos(tilt) * far,
      Math.max(1.2, shot.to[1] + Math.sin(tilt) * far),
      shot.to[2] + Math.cos(turn) * Math.cos(tilt) * far,
    )
    camera.rotation.y = turn
    camera.rotation.x = -Math.atan2(camera.position.y - shot.to[1], Math.cos(tilt) * far)
    camera.fov = shot.fov
    camera.setViewOffset(width, height, -shot.side * width, -shot.up * height, width, height)
    camera.updateMatrixWorld()
  }

  /* ---------- choosing ---------- */
  const chosen = { p: null, k: 0, want: false, grow: 0 }
  let hover = -1
  let want = { project: null, size: null }
  const fits = (p) => p.status === 'available' && (want.size === null || p.kind === want.size) && (want.project === null || p.project === want.project)
  const ray = new T.Raycaster()
  const hit = (x, y) => {
    ray.setFromCamera({ x, y }, camera)
    const { origin: o, direction: d } = ray.ray
    if (d.y > -0.01) return -1
    let best = -1
    for (const h of [HILL, 0]) {
      const k = (h + 0.3 - o.y) / d.y
      const px = o.x + d.x * k
      const pz = o.z + d.z * k
      const p = plots.find((q) => Math.abs(q.y - h) < 0.1 && Math.abs(q.x - px) < q.w / 2 && Math.abs(q.z - pz) < q.d / 2)
      if (p) {
        best = p.id
        break
      }
    }
    return best
  }

  const size = () => {
    width = canvas.clientWidth || 1
    height = canvas.clientHeight || 1
    const pixel = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.6) * (slow ? 0.72 : 1)
    renderer.setPixelRatio(pixel)
    renderer.setSize(width, height, false)
    lens.size(Math.round(width * pixel), Math.round(height * pixel))
    camera.aspect = width / height
  }
  size()
  const v3 = new T.Vector3()
  let born = -1

  return {
    size,
    point: (x, y) => {
      if (!calm) Object.assign(pointer, { x, y })
    },
    /** Which plot is under the pointer (its number in the list, or -1) */
    hit: (x, y) => hit(x, y),
    hover: (id) => (hover = id),
    filter: (f) => (want = f),
    /** Fly down to a plot; null = back up */
    choose: (id) => {
      const p = id === null ? null : byId.get(id)
      chosen.want = !!p
      if (p && p !== chosen.p) {
        chosen.p = p
        chosen.grow = 0
      }
    },
    plan: (kind) => stage.set(kind),
    /** Place on the screen of a point of the town; null = behind the camera */
    screen: (x, y, z) => {
      v3.set(x, y, z).project(camera)
      return v3.z > 1 ? null : [((v3.x + 1) / 2) * width, ((1 - v3.y) / 2) * height]
    },
    plotAt: (id) => {
      const p = byId.get(id)
      return p ? [p.x, p.y + 1.6 + p.up, p.z] : null
    },
    stageSize: () => [stage.now.w, stage.now.h],
    draw: ({ time, dt, v }) => {
      const t = calm ? 40 : time
      U.uTime.value = t
      if (born < 0) born = time
      const age = calm ? 99 : time - born
      lean.x += (pointer.x - lean.x) * Math.min(1, dt * 2)
      lean.y += (pointer.y - lean.y) * Math.min(1, dt * 2)
      // the plots: the ones that fit are gold and stand up
      const inPhase = v > 2.5 && v < 5.5 ? Math.round(v) - 3 : null
      const bend = 1 - Math.exp(-dt * 7)
      let moved = false
      plots.forEach((p) => {
        const ok = fits(p) && (inPhase === null || p.project === inPhase)
        const on = p.id === hover || (chosen.want && chosen.p === p)
        const arrive = clamp((age - 1.2 - (150 - p.x) * 0.007) * 2.4)
        const lit = (p.status === 'available' ? (ok ? 1 : 0.12) : 0) * arrive + (on && p.status === 'available' ? 0.35 : 0)
        const up = p.status === 'available' ? (ok && (want.size !== null || inPhase !== null) ? 0.45 : 0) * arrive + (on ? 0.45 : 0) : 0
        const a = lit - p.lit
        const b = up - p.up
        if (Math.abs(a) + Math.abs(b) > 0.002) {
          p.lit += a * bend
          p.up += b * bend
          moved = true
        }
      })
      if (moved) land.place()
      // the chosen plot
      chosen.k = clamp(chosen.k + (chosen.want ? 1 : -1) * dt * (calm ? 99 : 0.75))
      const p = chosen.p
      const show = !!p && chosen.k > 0.02
      if (show !== yours.visible) freshShadow = true
      yours.visible = beam.visible = show
      if (show) {
        const before = chosen.grow
        chosen.grow = calm ? 1 : clamp(chosen.grow + (chosen.k > 0.8 && chosen.want ? dt * 0.8 : chosen.want ? 0 : -dt * 2))
        const g = chosen.grow
        const e = g < 1 ? 1 - Math.pow(1 - g, 3) : 1
        const s = Math.min((p.w - 1) / 3.5, (p.d - 0.6) / 3.1)
        yours.position.set(p.x, p.y + 0.25 + p.up, p.z)
        yours.scale.set(s, Math.max(0.001, s * e), s)
        yours.visible = g > 0.01
        beam.position.set(p.x, p.y + 0.2 + 6, p.z)
        beam.scale.set((p.w - 0.3) * 0.7071, 12, (p.d - 0.3) * 0.7071)
        if (g !== before) freshShadow = true
      }
      traffic(t)
      aim(v, t)
      setDusk(shot.dusk || 0)
      U.uAir.value = 0.00155 * Math.min(1, 250 / shot.far)
      if (v > 5.05 && v < 6.95) stage.draw(dt)
      // the ground opens
      const open = step(1.42, 1.96, v) * (1 - step(2.08, 2.6, v))
      cut.visible = open > 0.001
      U.uCut.value = cut.visible ? mix(190, CUT, open) : 1e5
      cut.position.x = U.uCut.value
      if (keep.sign) keep.sign.visible = U.uCut.value > 141
      U.uDraw.value = calm ? 1 : step(0.35, 1, v) * 1.02
      border.visible = v > 0.36 && v < 1.75
      dome.position.copy(camera.position)
      // clouds: on the first look they cover all and then open
      lens.u.uAll.value = calm ? 0 : 1 - step(0.2, 3.4, age)
      lens.u.uBank.value = shot.cloud
      lens.u.uMove.value.set(-shot.turn * 0.012 + shot.to[0] * 0.004, shot.tilt * 0.01 + v * 0.2)
      if (freshShadow) {
        renderer.shadowMap.needsUpdate = true
        freshShadow = false
      }
      renderer.setRenderTarget(lens.main)
      renderer.render(scene, camera)
      lens.show()
      frames++
      if (frames > 40 && !slow && dt > 0) {
        avg = avg * 0.95 + dt * 0.05
        if (avg > 0.03 && frames > 120) {
          slow = 1
          size()
        }
      }
    },
    destroy: () => {
      scene.traverse((o) => {
        o.geometry?.dispose()
        o.material?.dispose?.()
      })
      nameMap.dispose()
      lens.destroy()
      renderer.dispose()
    },
  }
}
