/* global THREE */
/*
 * Western Valley: the green 3D town (home design "The town across the river").
 * Everything stands where the real master plan (17 March 2024) has it: public/model/town.json was
 * traced from the drawing: every plot with its size, the canals, the Turag, the commercial circle.
 * ground.webp = distance to water / distance to plots / inside the project, far.webp = the river and
 * the woods of the wide country around it. Houses, trees, cars and boats are only an idea.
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
/** the main roads (points of the drawing) */
const ROADS = [
  [
    [1300, 1253],
    [1862, 1253],
  ],
  [
    [1030, 1013],
    [1838, 1013],
  ],
  [
    [1205, 623],
    [1728, 623],
  ],
  [
    [1330, 338],
    [1888, 338],
  ],
  [
    [1602, 60],
    [1602, 640],
  ],
  [
    [1602, 988],
    [1602, 1248],
  ],
  [
    [1236, 640],
    [1236, 1788],
  ],
  [
    [1420, 84],
    [1346, 262],
    [1180, 640],
    [905, 1258],
    [738, 1700],
    [706, 1884],
  ],
  [
    [656, 520],
    [656, 1070],
  ],
  [
    [656, 1124],
    [656, 1616],
  ],
  [
    [448, 1096],
    [860, 1096],
  ],
  [
    [566, 718],
    [842, 718],
  ],
]

/** Where the camera stands: [look at x,y,z], distance, direction (0 = from the south), height angle, shift of the picture x/y */
export const SHOTS = [
  // 0 the whole town, seen from the Mirpur side: the river in front, the bridge leads in
  { at: [270, 0, 70], d: 1400, az: 73, el: 18, sx: -0.18, sy: -0.03 },
  // 1 the river and the canals
  { at: [-60, 0, -130], d: 680, az: 22, el: 33, sx: -0.19, sy: 0 },
  // 2 the bridge
  { at: [BRIDGE[0] - 36, 8, BRIDGE[1]], d: 325, az: 58, el: 14, sx: -0.19, sy: -0.02 },
  // 3 the commercial circle
  { at: [CIRCLE[0], 20, CIRCLE[1]], d: 468, az: -28, el: 30, sx: 0.18, sy: 0.02 },
  // 4 the lake and the duplex zones
  { at: [40, 0, -640], d: 355, az: -14, el: 27, sx: -0.19, sy: 0 },
  // 5 plots from close by
  { at: [548, 0, 88], d: 130, az: 40, el: 27, sx: 0.17, sy: 0.02 },
]
/** on a phone the picture is narrow: what the words are about stands in the middle */
const TALL = {
  2: { at: [BRIDGE[0], 6, BRIDGE[1]], d: 360, az: 50 },
  4: { at: [70, 0, -590] },
  5: { at: [566, 0, 97] },
}
const SHOTS_TALL = SHOTS.map((s, i) => ({ ...s, ...TALL[i] }))

const lerp = (a, b, t) => a + (b - a) * t
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const ease = (t) => t * t * (3 - 2 * t)

const NOISE = /* glsl */ `
float hash(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
vec2 hash2(vec2 p){ return vec2(hash(p), hash(p+17.17)); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float v=0.,a=.5; for(int i=0;i<4;i++){ v+=a*noise(p); p=mat2(1.62,1.22,-1.22,1.62)*p+7.1; a*=.5; } return v; }
`
/** the sky, the haze of the distance and the shadows of the clouds */
const AIR = /* glsl */ `
uniform vec3 uTop, uMid, uLow, uGlow, uSun; uniform float uTime, uDusk, uAir;
vec3 skyBase(vec3 d){
  float y = max(d.y, 0.);
  float side = .5 + .5*dot(normalize(d.xz + 1e-5), normalize(uSun.xz + 1e-5));
  vec3 c = mix(mix(uMid, uLow, .35 + .65*side*side), uMid, smoothstep(0., .2, y));
  c = mix(c, uTop, smoothstep(.05, .5, y));
  float s = max(dot(d, uSun), 0.);
  return mix(c, uGlow, clamp(pow(s, 7.)*.3 + pow(s, 80.)*.6, 0., 1.));
}
vec3 far(vec3 c, vec3 w, vec3 eye){
  vec3 v = w - eye; float l = length(v);
  float f = 1. - exp(-pow(l*uAir, 2.4));
  return mix(c, skyBase(normalize(vec3(v.x, max(v.y, 0.)*.5 + .02*l, v.z))), f);
}
float shade(vec2 p){ return 1. - .22*smoothstep(.5, .72, fbm(p*.0021 + vec2(uTime*.012, uTime*.005)))*(1. - uDusk); }
`

export function World(
  canvas,
  { small = false, calm = false, clear = false, town, ground: groundMap, far: farMap },
) {
  const T = THREE
  const lin = (hex) => new T.Color(hex).convertSRGBToLinear()
  const raw = (hex) => new T.Color(hex)
  const trash = []
  const own = (x) => (trash.push(x), x)
  let salt = 11
  const rnd = (a = 1, b) => {
    salt = (salt * 16807) % 2147483647
    const v = salt / 2147483647
    return b === undefined ? v * a : a + v * (b - a)
  }
  const pickOf = (l) => l[Math.floor(rnd(l.length))]

  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  })
  renderer.outputEncoding = T.sRGBEncoding
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(34, 1, 20, 9000)
  for (const m of [groundMap, farMap]) {
    m.flipY = false
    m.minFilter = T.LinearFilter
    m.generateMipmaps = false
    own(m)
  }

  const U = {
    uTop: { value: raw('#fff') },
    uMid: { value: raw('#fff') },
    uLow: { value: raw('#fff') },
    uGlow: { value: raw('#fff') },
    uSun: { value: new T.Vector3(0, 1, 0) },
    uTime: { value: 0 },
    uDusk: { value: 0 },
    uAir: { value: clear ? 0 : 0.00016 },
    uGround: { value: groundMap },
    uFar: { value: farMap },
    uPick: { value: 0 }, // chosen kind of plot
    uWave: { value: 0 }, // 0…1 how far the gold has travelled
    uOld: { value: 0 },
    uOldWave: { value: 0 },
    uFrom: { value: new T.Vector2(...CIRCLE) }, // the gold starts here
    uOne: { value: new T.Vector3(1e5, 1e5, 0) }, // one chosen plot (x, z, 0…1)
    uHover: { value: new T.Vector3(1e5, 1e5, 0) },
    uGrow: { value: calm ? 1 : 0 }, // the town rises when the page opens
  }
  const hemi = new T.HemisphereLight(0xffffff, 0xffffff, 0.7)
  const sun = new T.DirectionalLight(0xffffff, 1)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(small ? 2048 : 4096)
  sun.shadow.bias = -0.0005
  sun.shadow.normalBias = 0.5
  scene.add(hemi, sun, sun.target)

  /** how much a plot (centre `at`, size `kind`) is chosen: 0…1 */
  const CHOSEN = /* glsl */ `
    uniform float uPick,uWave,uOld,uOldWave,uGrow; uniform vec2 uFrom; uniform vec3 uOne,uHover;
    float reach(vec2 at,float k,float kind,float w){
      if(kind<.5||abs(k-kind)>.1) return 0.;
      return smoothstep(0.,.14,w*1.2-length(at-uFrom)/2000.);
    }
    float chosen(vec2 at,float k){
      float one=uOne.z*step(length(at-uOne.xy),.4);
      return max(max(reach(at,k,uPick,uWave),reach(at,k,uOld,uOldWave)),one);
    }
    float grown(vec2 at){ return smoothstep(0.,.3,uGrow*1.35-length(at-vec2(${CIRCLE.map((x) => x.toFixed(1)).join()}))/1900.); }`

  /** One material kit for all: sun, soft light, haze. vert = code after begin_vertex, paint = colour of the surface */
  const matte = (
    o = {},
    { head = '', vert = '', normal = '', paint = '', glow = '', key = '' } = {},
  ) => {
    const m = own(
      new T.MeshStandardMaterial({ roughness: 0.92, metalness: 0, vertexColors: true, ...o }),
    )
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U)
      s.vertexShader = s.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
          varying vec3 vW; varying vec3 vL; varying vec3 vN; varying float vPart; varying float vId; varying float vGold;
          attribute float aPart; uniform float uTime, uDusk; ${CHOSEN} ${head}`,
        )
        .replace(
          '#include <beginnormal_vertex>',
          `#include <beginnormal_vertex>\n${normal}\nvN = objectNormal;`,
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>\nvPart = aPart; vId = 0.; vGold = 0.; vL = position;\n${vert}`,
        )
        .replace(
          '#include <project_vertex>',
          `#include <project_vertex>
          vec4 w4 = vec4(transformed, 1.);
          #ifdef USE_INSTANCING
            w4 = instanceMatrix * w4;
            vL = position*vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
            vId = fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233)))*43758.5);
          #endif
          vW = (modelMatrix * w4).xyz;`,
        )
      s.fragmentShader = s.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          varying vec3 vW; varying vec3 vL; varying vec3 vN; varying float vPart; varying float vId; varying float vGold;
          uniform sampler2D uGround, uFar; ${NOISE}${AIR}`,
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>\nfloat lamp = 0.;\n${paint}`,
        )
        .replace(
          '#include <dithering_fragment>',
          `gl_FragColor.rgb *= shade(vW.xz);
           gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1.,.80,.46), lamp*uDusk);
           ${glow}
           float hi = max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b));
           if(hi > .86) gl_FragColor.rgb *= (.86 + .12*(1. - exp((.86 - hi)/.2)))/hi;
           gl_FragColor.rgb = far(gl_FragColor.rgb, vW, cameraPosition);`,
        )
    }
    m.customProgramCacheKey = () => key + head + vert + paint
    return m
  }
  /** the shadow of a mesh whose shape is changed in the vertex shader */
  const depthOf = (head, vert) => {
    const m = own(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }))
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U)
      s.vertexShader = s.vertexShader
        .replace('#include <common>', `#include <common>\nvarying float vGold; ${CHOSEN} ${head}`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>\n${vert}`)
    }
    m.customProgramCacheKey = () => 'd' + head + vert
    return m
  }
  const plain = matte()

  /* ---------- small geometry kit ---------- */
  const BOX = new T.BoxGeometry(1, 1, 1)
  const kit = () => {
    const pos = [],
      nor = [],
      col = [],
      tag = []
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
      /** standing on y */
      box: (color, w, h, d, x = 0, y = 0, z = 0, part = 0, turn) =>
        api.add(BOX, color, { at: [x, y + h / 2, z], size: [w, h, d], part, turn }),
      /** a flat band along points [x, z] */
      band: (color, pts, w, y, close = false, part = 0) => {
        const c = lin(color)
        const p = close ? [...pts, pts[0], pts[1]] : pts
        const side = p.map((_, i) => {
          const a = p[Math.max(0, i - 1)]
          const b = p[Math.min(p.length - 1, i + 1)]
          const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
          return [(-(b[1] - a[1]) / l) * (w / 2), ((b[0] - a[0]) / l) * (w / 2)]
        })
        const at = (i, s) => [p[i][0] + side[i][0] * s, y, p[i][1] + side[i][1] * s]
        for (let i = close ? 1 : 0; i < p.length - 1; i++)
          for (const [k, s] of [
            [i, -1],
            [i + 1, 1],
            [i, 1],
            [i, -1],
            [i + 1, -1],
            [i + 1, 1],
          ]) {
            pos.push(...at(k, s))
            nor.push(0, 1, 0)
            col.push(c.r, c.g, c.b)
            tag.push(part)
          }
        return api
      },
      done: () => {
        const g = own(new T.BufferGeometry())
        g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
        g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3))
        g.setAttribute('color', new T.Float32BufferAttribute(col, 3))
        g.setAttribute('aPart', new T.Float32BufferAttribute(tag, 1))
        return g
      },
    }
    return api
  }
  const mesh = (g, m, { cast = true, get = true } = {}) => {
    const x = new T.Mesh(g, m)
    x.castShadow = cast
    x.receiveShadow = get
    scene.add(x)
    return x
  }
  const o3 = new T.Object3D()
  /** list: [x, y, z, turn, scale (number or [x,y,z]), colour] */
  const many = (g, m, list, { cast = true, extra } = {}) => {
    const x = new T.InstancedMesh(g, m, Math.max(1, list.length))
    x.count = list.length
    x.frustumCulled = false
    x.castShadow = cast
    x.receiveShadow = true
    const c = new T.Color()
    list.forEach(([px, py, pz, a = 0, s = 1, color], i) => {
      o3.position.set(px, py, pz)
      o3.rotation.set(0, a, 0)
      if (typeof s === 'number') o3.scale.setScalar(s)
      else o3.scale.set(...s)
      o3.updateMatrix()
      x.setMatrixAt(i, o3.matrix)
      if (color) x.setColorAt(i, c.set(color).convertSRGBToLinear())
    })
    if (extra) g.setAttribute('aKind', new T.InstancedBufferAttribute(new Float32Array(extra), 1))
    scene.add(x)
    own(x)
    return x
  }

  /* ---------- sky ---------- */
  const dome = new T.Mesh(
    own(new T.SphereGeometry(8000, 32, 20)),
    own(
      new T.ShaderMaterial({
        uniforms: U,
        side: T.BackSide,
        depthWrite: false,
        vertexShader:
          'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); }',
        fragmentShader: `varying vec3 vD; ${NOISE}${AIR}
      void main(){ vec3 d = normalize(vD); vec3 c = skyBase(d);
        vec2 q = d.xz/(max(d.y, .015) + .07);
        float n = fbm(q*.8 + vec2(uTime*.01, 0.)), m = fbm(q*3. + n*1.4);
        float cl = smoothstep(.46, .80, n*.72 + m*.36)*smoothstep(.004, .06, d.y);
        c = mix(c, uTop, smoothstep(.02, .3, d.y)*.45);
        float s = max(dot(d, uSun), 0.);
        c = mix(c, mix(vec3(1.), uGlow, .25 + .6*pow(s, 3.)), cl*.8);
        gl_FragColor = vec4(c, 1.); }`,
      }),
    ),
  )
  dome.renderOrder = -10
  dome.frustumCulled = false
  scene.add(dome)

  /* ---------- the land: rice and mustard fields outside, roads and lawns inside ---------- */
  const LAND = /* glsl */ `
    vec2 p = vW.xz;
    vec2 uv = (p + vec2(${CX.toFixed(1)},${CZ.toFixed(1)}))/vec2(${W}.,${H}.);
    vec2 fuv = (p + vec2(${(CX + 2982).toFixed(1)},${(CZ + 3153).toFixed(1)}))/8192.;
    vec3 fr = texture2D(uFar, fuv).rgb;
    if(fuv.x<0.||fuv.y<0.||fuv.x>1.||fuv.y>1.) fr = vec3(0.);
    bool out_ = uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.;
    #ifdef OUT
      if(!out_ || fr.r > .5) discard;
    #endif
    vec3 g = out_ ? vec3((fr.r - .5)*2.66 + .5, 1., 0.) : texture2D(uGround, uv).rgb;
    float shore = (.5 - g.r)*60.;
    float gap = g.g*24.;
    // fields: rice, young rice, mustard, earth
    vec2 q = mat2(.96,.28,-.28,.96)*p*vec2(.019,.030) + fbm(p*.006)*.9;
    vec2 ip = floor(q), fp = fract(q); float d1 = 9., d2 = 9.; vec2 id = vec2(0.);
    for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 b = vec2(float(i),float(j)); vec2 r = b + .5 + (hash2(ip+b)-.5)*.62 - fp;
      float d = max(abs(r.x), abs(r.y)); if(d<d1){ d2=d1; d1=d; id=ip+b; } else if(d<d2) d2=d; }
    float k = hash(id + 3.3);
    vec3 f = k<.34 ? vec3(.115,.27,.05) : k<.58 ? vec3(.20,.36,.07) : k<.68 ? vec3(.70,.47,.03) : k<.74 ? vec3(.27,.20,.10) : k<.92 ? vec3(.075,.20,.05) : vec3(.34,.40,.12);
    float a = hash(id + 8.1)*3.1; float near_ = 1. - smoothstep(500., 1500., length(vW - cameraPosition));
    f *= 1. + sin(dot(p, vec2(cos(a), sin(a)))*1.7)*.09*near_ + (noise(p*.8)-.5)*.2*near_;
    f *= 1. + .14*smoothstep(.55,.8, noise(p*.02 + vec2(uTime*.35, uTime*.1)));
    f = mix(vec3(.25,.31,.10), f, smoothstep(.012,.05, d2-d1));
    f = mix(f, vec3(.045,.13,.035), smoothstep(.15,.6,fr.g)*.85);
    // the town: grass, then asphalt between the plots, then the footpath
    float ins = smoothstep(.35,.65, g.b);
    vec3 lawn = mix(vec3(.12,.28,.05), vec3(.22,.39,.085), noise(p*.05))*(1. + (noise(p*1.1)-.5)*.2);
    vec3 road = vec3(.135,.137,.145)*(1. + (noise(p*.35)-.5)*.16);
    road = mix(vec3(.50,.47,.41), road, smoothstep(.55, 1.0, gap));
    vec3 c = mix(f, lawn, ins);
    c = mix(c, road, ins*(1. - smoothstep(8.6, 9.4, gap))*smoothstep(4.2, 5., shore));
    c = mix(c, vec3(.52,.48,.38), ins*smoothstep(4.2,5.,shore)*(smoothstep(8.4,8.9,gap) - smoothstep(9.4,9.9,gap)));
    // the banks
    c = mix(vec3(.40,.33,.20), c, smoothstep(.2, 2.6, shore + (noise(p*.25)-.5)*1.6));
    c *= mix(1., .62, 1. - smoothstep(-8., -.2, vW.y));
    diffuseColor.rgb = c;`
  const ring = (flat, k) => {
    const p = []
    for (let i = 0; i < flat.length; i += 2)
      p.push(new T.Vector2(flat[i] / k - CX, -(flat[i + 1] / k - CZ)))
    return p
  }
  {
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
      const s = new T.Shape(o)
      s.holes = holes.filter((h) => inside(h[0], o)).map((h) => new T.Path(h))
      return s
    })
    const land = mesh(
      own(new T.ExtrudeGeometry(shapes, { depth: 9, bevelEnabled: false, curveSegments: 1 })),
      matte({ vertexColors: false, roughness: 1 }, { paint: LAND, key: 'land' }),
      { cast: false },
    )
    land.rotation.x = -Math.PI / 2
    land.position.y = -9
    const wide = mesh(
      own(new T.PlaneGeometry(18000, 18000).rotateX(-Math.PI / 2)),
      matte(
        { vertexColors: false, roughness: 1, defines: { STANDARD: '', OUT: '' } },
        { paint: LAND, key: 'out' },
      ),
      { cast: false },
    )
    wide.position.y = -0.02
    wide.renderOrder = 1
  }

  /* ---------- water ---------- */
  {
    const m = own(
      new T.ShaderMaterial({
        uniforms: U,
        vertexShader:
          'varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
        fragmentShader: `varying vec3 vW; uniform sampler2D uGround, uFar; ${NOISE}${AIR}
      void main(){
        vec2 p = vW.xz; float t = uTime*.5;
        vec2 uv = (p + vec2(${CX.toFixed(1)},${CZ.toFixed(1)}))/vec2(${W}.,${H}.);
        bool o = uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.;
        float deep = o ? (texture2D(uFar, (p + vec2(${(CX + 2982).toFixed(1)},${(CZ + 3153).toFixed(1)}))/8192.).r - .5)*2.66 : texture2D(uGround, uv).r - .5;
        deep = smoothstep(-.02, .42, deep);
        float l = length(cameraPosition - vW); float s = 1. - smoothstep(600., 3200., l)*.75;
        #define WV(q) (fbm((q)*.09 + vec2(t*.3, t*.5)) + .5*noise((q)*.42 - vec2(t, t*.4)))
        float e = .8; float h = WV(p); vec3 n = normalize(vec3((h - WV(p+vec2(e,0.)))*1.1*s, 1., (h - WV(p+vec2(0.,e)))*1.1*s));
        vec3 v = normalize(cameraPosition - vW); float fr = pow(1. - max(dot(n, v), 0.), 3.);
        vec3 c = mix(vec3(.30,.55,.47), vec3(.07,.38,.42), deep);
        c = mix(c, c*vec3(.55,.45,.6), uDusk);
        c = mix(c, skyBase(reflect(-v, n)), .16 + .62*fr);
        c += vec3(1.,.95,.8)*pow(max(dot(reflect(-v, n), uSun), 0.), 70.)*.6*(1. - smoothstep(500., 2200., l)*.85);
        c = mix(c, vec3(.78,.84,.76), (1. - smoothstep(.0,.05,deep))*.35);
        gl_FragColor = vec4(far(c*shade(p), vW, cameraPosition), 1.); }`,
      }),
    )
    const w = mesh(own(new T.PlaneGeometry(18000, 18000).rotateX(-Math.PI / 2)), m, {
      cast: false,
      get: false,
    })
    w.position.y = -4.2
  }

  /* ---------- the plots: lawns, each one the size it is sold in ---------- */
  const P = town.tiles
  const count = P.length / 6
  const DUPLEX = 12
  const plots = []
  for (let i = 0; i < P.length; i += 6)
    plots.push({
      x: P[i] / 4 - CX,
      z: P[i + 1] / 4 - CZ,
      w: P[i + 2] / 8,
      d: P[i + 3] / 8,
      a: (P[i + 4] * Math.PI) / 180,
      k: P[i + 5],
    })
  {
    const tile = own(new T.InstancedBufferGeometry())
    const pos = []
    const nor = []
    const quad = (a, b, c, d, n) => {
      for (const p of [a, b, c, a, c, d]) {
        pos.push(...p)
        nor.push(...n)
      }
    }
    quad([-1, 1, 0, 1], [1, 1, 0, 1], [1, -1, 0, 1], [-1, -1, 0, 1], [0, 1, 0])
    for (const [ax, az, bx, bz, nx, nz] of [
      [-1, 1, 1, 1, 0, 1],
      [1, 1, 1, -1, 1, 0],
      [1, -1, -1, -1, 0, -1],
      [-1, -1, -1, 1, -1, 0],
    ])
      quad([ax, az, 0, 0], [bx, bz, 0, 0], [bx, bz, 0, 1], [ax, az, 0, 1], [nx, 0, nz])
    tile.setAttribute('position', new T.BufferAttribute(new Float32Array((pos.length / 4) * 3), 3))
    tile.setAttribute('corner', new T.BufferAttribute(new Float32Array(pos), 4))
    tile.setAttribute('normal', new T.BufferAttribute(new Float32Array(nor), 3))
    tile.setAttribute(
      'aPlace',
      new T.InstancedBufferAttribute(
        new Float32Array(plots.flatMap((p) => [p.x, p.z, p.w, p.d])),
        4,
      ),
    )
    tile.setAttribute(
      'aMore',
      new T.InstancedBufferAttribute(new Float32Array(plots.flatMap((p) => [p.a, p.k])), 2),
    )
    tile.instanceCount = plots.length
    const head = 'attribute vec4 corner, aPlace; attribute vec2 aMore;'
    const build = `
      float g = chosen(aPlace.xy, aMore.y); vGold = g;
      float touch = uHover.z*step(length(aPlace.xy - uHover.xy), .4);
      float cs = cos(aMore.x), sn = sin(aMore.x);
      vec2 q = corner.xy*(aPlace.zw - .22);
      transformed = vec3(q.x*cs - q.y*sn + aPlace.x, corner.w > .5 ? .55 + g*1.5 + touch*1.4 : -.4, q.x*sn + q.y*cs + aPlace.y);`
    const m = matte(
      { vertexColors: false },
      {
        key: 'tile',
        head: head + ' varying vec4 vCell; varying vec2 vTone;',
        normal:
          '{ float cs = cos(aMore.x), sn = sin(aMore.x); objectNormal.xz = vec2(normal.x*cs - normal.z*sn, normal.x*sn + normal.z*cs); }',
        vert: `${build} vCell = vec4(corner.xy*aPlace.zw, aPlace.zw); vTone = vec2(fract(sin(dot(aPlace.xy, vec2(12.9898,78.233)))*43758.5), touch);`,
        paint: `
        float ed = min(vCell.z - abs(vCell.x), vCell.w - abs(vCell.y));
        float t = vTone.x;
        vec3 gr = t<.36 ? vec3(.155,.34,.06) : t<.68 ? vec3(.21,.40,.08) : t<.88 ? vec3(.27,.43,.10) : vec3(.42,.44,.19);
        gr *= 1. + (noise(vW.xz*1.4) - .5)*.3 + sin((vW.x + vW.z)*2.2)*.03;
        gr = mix(vec3(.62,.60,.50), gr, smoothstep(.34, .5, ed));
        gr += vTone.y*vec3(.3,.3,.2);
        vec3 au = vec3(.95,.55,.035)*(1. + (noise(vW.xz*.7) - .5)*.12);
        au = mix(vec3(1.,.93,.70), au, smoothstep(.36, .52, ed));
        diffuseColor.rgb = mix(gr, au, vGold);`,
        glow: 'gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1.,.77,.18), vGold*(.28 + .3*uDusk));',
      },
    )
    m.onBeforeCompile = ((old) => (s) => {
      old(s)
      s.fragmentShader = s.fragmentShader.replace(
        '#include <common>',
        '#include <common>\nvarying vec4 vCell; varying vec2 vTone;',
      )
    })(m.onBeforeCompile)
    const x = mesh(tile, m)
    x.frustumCulled = false
    x.customDepthMaterial = depthOf(head, build)
  }
  // to find the plot under the mouse
  const cells = new Map()
  const cellOf = (x, z) => Math.floor(x / 30) * 1000 + Math.floor(z / 30)
  plots.forEach((p) => {
    const c = cellOf(p.x, p.z)
    if (!cells.has(c)) cells.set(c, [])
    cells.get(c).push(p)
  })
  const plotAt = (x, z) => {
    for (let i = -1; i < 2; i++)
      for (let j = -1; j < 2; j++)
        for (const p of cells.get(cellOf(x + i * 30, z + j * 30)) || []) {
          const [dx, dz] = [x - p.x, z - p.z]
          const [c, s] = [Math.cos(p.a), Math.sin(p.a)]
          if (Math.abs(dx * c + dz * s) <= p.w && Math.abs(-dx * s + dz * c) <= p.d) return p
        }
    return null
  }
  /** where most plots of a size stand together */
  const best = new Map()
  const cluster = (kind) => {
    if (best.has(kind)) return best.get(kind)
    const n = new Map()
    const mine = plots.filter((p) => p.k === kind)
    const G = 110
    for (const p of mine) {
      const [i, j] = [Math.round(p.x / G), Math.round(p.z / G)]
      for (let a = -1; a < 2; a++)
        for (let b = -1; b < 2; b++)
          n.set(
            `${i + a},${j + b}`,
            (n.get(`${i + a},${j + b}`) || 0) + p.w * p.d * (a || b ? 0.5 : 1),
          )
    }
    const [key] = [...n].sort((a, b) => b[1] - a[1])[0] || ['0,0']
    const [cx, cz] = key.split(',').map((v) => v * G)
    const near = mine.filter((p) => Math.hypot(p.x - cx, p.z - cz) < 170)
    const at = near.length
      ? [
          near.reduce((s, p) => s + p.x, 0) / near.length,
          0,
          near.reduce((s, p) => s + p.z, 0) / near.length,
        ]
      : [cx, 0, cz]
    best.set(kind, at)
    return at
  }

  /* ---------- houses ---------- */
  const F = 1.6 // one floor
  /** walls with part 1 get windows, drawn in the shader; the lights go on in the evening */
  const WALL = /* glsl */ `
    if(vPart > .5 && abs(vN.y) < .5){
      float u = abs(vN.x) > .5 ? vL.z : vL.x; vec2 w = vec2(u/1.35 + .5, vL.y/${F.toFixed(2)});
      vec2 cell = floor(w); vec2 q = fract(w); vec2 aa = fwidth(w)*.8 + .001;
      float win = smoothstep(.17 - aa.x, .17 + aa.x, q.x)*(1. - smoothstep(.83 - aa.x, .83 + aa.x, q.x))
                *smoothstep(.26 - aa.y, .26 + aa.y, q.y)*(1. - smoothstep(.80 - aa.y, .80 + aa.y, q.y));
      win = mix(win, .36, smoothstep(.35, .8, max(aa.x, aa.y)));
      vec3 gl = mix(vec3(.05,.11,.15), vec3(.22,.36,.42), q.y*.7 + .3*hash(cell + vId*50.));
      diffuseColor.rgb = mix(diffuseColor.rgb, gl, win*.92);
      lamp = win*step(.38, hash(cell + floor(vN.xz*3.) + vId*90.));
    }`
  const hide = `
    vec2 hp = instanceMatrix[3].xz; float hg = chosen(hp, aKind); float hu = grown(hp);
    transformed *= vec3(1. - hg, (1. - hg)*hu, 1. - hg);`
  const houseMat = matte(
    {},
    { key: 'house', head: 'attribute float aKind;', vert: hide, paint: WALL },
  )
  const houseDepth = depthOf('attribute float aKind;', hide)
  {
    const roof = (k, color, w, d, y, h, x = 0, z = 0) =>
      k.add(new T.ConeGeometry(Math.SQRT1_2, 1, 4, 1).rotateY(Math.PI / 4), color, {
        at: [x, y + h / 2, z],
        size: [w, h, d],
      })
    // made 10 × 10 wide; the plot gives the real width and depth
    const make = {
      villa: () => {
        const k = kit()
          .box('#d6cdbb', 9.6, 0.25, 9.8)
          .box('#ffffff', 8, 2 * F, 7.4, 0, 0.2, -0.8, 1)
          .box('#ffffff', 4.2, F, 2.6, -1.4, 0.2, 3.6, 1)
        roof(k, '#b9502f', 9.2, 8.6, 2 * F + 0.2, 1.7, 0, -0.8)
        roof(k, '#b9502f', 5, 3.4, F + 0.2, 0.8, -1.4, 3.6)
        return k.box('#8f8a80', 1.8, 0.06, 3, 3, 0.22, 3.5)
      },
      duplex: () =>
        kit()
          .box('#d6cdbb', 9.6, 0.25, 9.8)
          .box('#ffffff', 8.4, F, 7.8, 0, 0.2, -0.6, 1)
          .box('#f3efe6', 9, 0.2, 8.4, 0, F + 0.2, -0.4)
          .box('#ffffff', 5.6, F, 6, -1.3, F + 0.4, -1.4, 1)
          .box('#9a6238', 0.5, 2 * F, 6.2, 1.7, 0.3, -1.3)
          .box('#f3efe6', 6.4, 0.2, 6.8, -1.2, 2 * F + 0.4, -1.3)
          .box('#6f9c4a', 2.4, 0.3, 2.2, 3, F + 0.4, 1.8)
          .box('#22384a', 3, 0.12, 2.2, -1.4, 2 * F + 0.7, -1.6),
      modern: () =>
        kit()
          .box('#d6cdbb', 9.6, 0.25, 9.8)
          .box('#5b6468', 7.6, F, 7, 0, 0.2, -0.8, 1)
          .box('#ffffff', 8.6, 1.9 * F, 7.6, 0, F + 0.2, -0.5, 1)
          .box('#d99a33', 0.9, 3.1 * F, 0.5, 3.4, 0.2, 3.4)
          .box('#e9e4d8', 9, 0.22, 8, 0, 2.9 * F + 0.2, -0.5)
          .box('#c9c3b5', 3, 0.9, 2.6, -1.8, 2.9 * F + 0.4, -1.6),
      flats: () => {
        const k = kit()
          .box('#cfc6b4', 9.6, 0.25, 9.8)
          .box('#ffffff', 8, 5 * F, 7.6, 0, 0.2, -0.4, 1)
        for (let f = 1; f < 6; f++) k.box('#f5f0e6', 8.5, 0.16, 8.2, 0, f * F + 0.1, -0.4)
        for (const x of [-2.3, 2.3])
          for (let f = 1; f < 5; f++) k.box('#f5f0e6', 2.4, 0.62, 0.9, x, f * F + 0.2, 3.7)
        return k
          .box('#e4dccb', 2.6, 1.5, 2.6, -1.6, 5 * F + 0.2, -1.6)
          .box('#5f9345', 3, 0.5, 2.4, 1.9, 5 * F + 0.2, 0.6)
      },
      tower: () => {
        const k = kit()
          .box('#cfc6b4', 9.8, 0.25, 9.8)
          .box('#8a5a3c', 8.6, F, 8.4, 0, 0.2, 0, 1)
          .box('#ffffff', 7, 9 * F, 6.6, 0, F + 0.2, 0, 1)
        for (const x of [-3.7, 3.7]) k.box('#f5f0e6', 0.5, 9.4 * F, 5.4, x, F + 0.2, 0)
        for (let f = 2; f < 11; f += 2) k.box('#f5f0e6', 7.5, 0.18, 7.1, 0, f * F + 0.1, 0)
        return k
          .box('#e4dccb', 3, 1.6, 3, 0, 10 * F + 0.2, 0)
          .box('#5f9345', 2.6, 0.5, 5, -2, 10 * F + 0.2, 0)
      },
    }
    const where = { villa: [], duplex: [], modern: [], flats: [], tower: [] }
    const wave = (x, z) =>
      0.5 +
      0.28 * Math.sin(x * 0.011 + 1.3) * Math.cos(z * 0.013) +
      0.22 * Math.sin(x * 0.027 - z * 0.019 + 2)
    const PAINT = [
      '#fffaf0',
      '#f7e7cf',
      '#f3d9c0',
      '#e9efe6',
      '#f6dcc9',
      '#ffffff',
      '#e8e2d6',
      '#f2e3b8',
    ]
    plots.forEach((p) => {
      if (p.k > 6 && p.k !== DUPLEX) return
      if (p.k !== DUPLEX && rnd() > wave(p.x, p.z) * (small ? 0.5 : 0.74)) return
      const kind =
        p.k === DUPLEX
          ? pickOf(['duplex', 'duplex', 'villa'])
          : p.k === 1
            ? pickOf(['villa', 'duplex', 'modern'])
            : p.k < 4
              ? pickOf(['villa', 'villa', 'duplex', 'modern', 'duplex', 'flats'])
              : p.k < 6
                ? pickOf(['villa', 'flats', 'villa', 'modern', 'duplex'])
                : pickOf(['tower', 'flats', 'flats'])
      where[kind].push(p)
    })
    for (const k of Object.keys(make)) {
      const x = many(
        make[k]().done(),
        houseMat,
        where[k].map((p) => [
          p.x,
          0.5,
          p.z,
          -p.a + (rnd() < 0.5 ? 0 : Math.PI),
          [(p.w * 2 - 1.1) / 10, rnd(0.92, 1.12), (p.d * 2 - 1.1) / 10],
          pickOf(PAINT),
        ]),
        { extra: where[k].map((p) => p.k) },
      )
      x.customDepthMaterial = houseDepth
    }
  }

  /* ---------- shops on the corners, schools and hospitals, parks ---------- */
  const merged = (list, colors) => {
    const n = list.reduce((s, x) => s + x.attributes.position.count, 0)
    const g = own(new T.BufferGeometry())
    const out = {
      position: new Float32Array(n * 3),
      normal: new Float32Array(n * 3),
      color: new Float32Array(n * 3).fill(1),
      aPart: new Float32Array(n).fill(1),
    }
    let at = 0
    list.forEach((x, i) => {
      out.position.set(x.attributes.position.array, at * 3)
      out.normal.set(x.attributes.normal.array, at * 3)
      const c = lin(colors[i])
      for (let j = at; j < at + x.attributes.position.count; j++)
        out.color.set([c.r, c.g, c.b], j * 3)
      at += x.attributes.position.count
      x.dispose()
    })
    for (const [k, v] of Object.entries(out))
      g.setAttribute(k, new T.BufferAttribute(v, k === 'aPart' ? 1 : 3))
    return g
  }
  // (these lie on their back: z of the shape = up)
  const OFFICE = /* glsl */ `
    float flr = vW.y/2.1; float ff = fract(flr); float aw = fwidth(flr) + .001;
    if(abs(vN.z) < .5){
      float gl = smoothstep(.12, .12 + aw, ff)*(1. - smoothstep(.72 - aw, .72, ff)); gl = mix(gl, .6, smoothstep(.4, .9, aw));
      float ang = (vL.x + vL.y)*.5; float mull = smoothstep(.0,.12, abs(fract(ang) - .5));
      vec3 glass = mix(vec3(.06,.18,.22), vec3(.25,.46,.52), .5 + .5*noise(vec2(floor(flr), floor(ang)*.7)));
      diffuseColor.rgb = mix(diffuseColor.rgb, glass, gl*(.55 + .45*mull));
      lamp = gl*step(.45, hash(vec2(floor(flr), floor(ang*.6))));
    } else diffuseColor.rgb *= .82 + .2*noise(vW.xz*.5);`
  const shopMat = matte({ roughness: 0.6 }, { key: 'office', paint: OFFICE })
  const up = (list, hs, colors, m = shopMat, k = 2) => {
    const x = mesh(
      merged(
        list.map((q, i) => {
          const g = new T.ExtrudeGeometry(new T.Shape(ring(q, k)), {
            depth: hs(i),
            bevelEnabled: false,
          })
          return g.index ? g.toNonIndexed() : g
        }),
        list.map(colors),
      ),
      m,
    )
    x.rotation.x = -Math.PI / 2
    return x
  }
  const grass = matte(
    { roughness: 1 },
    {
      key: 'grass',
      paint:
        'diffuseColor.rgb = mix(vec3(.10,.25,.045), vec3(.20,.38,.08), noise(vW.xz*.09))*(1. + (noise(vW.xz*1.2)-.5)*.2);',
    },
  )
  const paved = matte(
    {},
    {
      key: 'paved',
      paint: 'diffuseColor.rgb = vec3(.55,.52,.45)*(1. + (noise(vW.xz*.9)-.5)*.12);',
    },
  )
  const low = (list, h, m) =>
    (up(
      list,
      () => h,
      () => '#ffffff',
      m,
    ).castShadow = false)
  low(town.poly.park, 0.35, grass)
  low(town.poly.reserve, 0.3, grass)
  low(town.poly.civic, 0.4, grass)
  low(town.poly.pink, 0.4, grass)
  low(town.poly.corner, 0.4, paved)
  {
    const inPoly = (x, z, q) => {
      let c = false
      for (let i = 0, j = q.length - 1; i < q.length; j = i++)
        if (
          q[i].y > z !== q[j].y > z &&
          x < ((q[j].x - q[i].x) * (z - q[i].y)) / (q[j].y - q[i].y) + q[i].x
        )
          c = !c
      return c
    }
    /** places for buildings of this size inside the shapes */
    const spots = (list, w, d, chance) =>
      list.flatMap((flat, n) => {
        const q = ring(flat, 2).map((v) => new T.Vector2(v.x, -v.y))
        const xs = q.map((v) => v.x)
        const zs = q.map((v) => v.y)
        const out = []
        for (let x = Math.min(...xs) + w / 2 + 0.6; x < Math.max(...xs); x += w + 2.2)
          for (let z = Math.min(...zs) + d / 2 + 0.6; z < Math.max(...zs); z += d + 2.2) {
            if (rnd() > chance) continue
            if (
              [
                [-1, -1],
                [1, -1],
                [1, 1],
                [-1, 1],
                [0, 0],
              ].every(([i, j]) => inPoly(x + (i * w) / 2, z + (j * d) / 2, q))
            )
              out.push([x, z, n])
          }
        return out
      })
    const shop = kit()
      .box('#ffffff', 9.4, 2.4, 9.4, 0, 0, 0, 1)
      .box('#ffffff', 8.6, 10, 8.6, 0, 2.4, 0, 1)
      .box('#efe8da', 9.8, 0.3, 9.8, 0, 2.3, 0)
      .box('#efe8da', 9, 0.3, 9, 0, 12.4, 0)
      .box('#d8d0c0', 2.6, 1.3, 2.6, 1.4, 12.6, -1)
    many(
      shop.done(),
      matte({}, { key: 'house2', paint: WALL }),
      spots(town.poly.corner, 10, 10, small ? 0.6 : 0.86).map(([x, z]) => [
        x,
        0.4,
        z,
        pickOf([0, 1.5708]),
        [1, rnd(0.45, 1.25), 1],
        pickOf(['#ffffff', '#f4e3c9', '#dce6e4', '#eac7a8', '#fff6e4', '#d9a481']),
      ]),
    )
    // schools: three floors around a yard
    const school = kit()
      .box('#ffffff', 22, 3 * F, 5, 0, 0, -6, 1)
      .box('#ffffff', 5, 3 * F, 13, -8.5, 0, 3, 1)
      .box('#ffffff', 5, 2 * F, 13, 8.5, 0, 3, 1)
      .box('#b9502f', 22.6, 0.4, 5.6, 0, 3 * F, -6)
      .box('#b9502f', 5.6, 0.4, 13.6, -8.5, 3 * F, 3)
      .box('#b9502f', 5.6, 0.4, 13.6, 8.5, 2 * F, 3)
      .box('#c9b27c', 11, 0.1, 12, 0, 0, 3)
    many(
      school.done(),
      matte({}, { key: 'house2', paint: WALL }),
      spots([...town.poly.pink, ...town.poly.civic], 24, 19, 0.36).map(([x, z]) => [
        x,
        0.4,
        z,
        pickOf([0, Math.PI]),
        1,
        pickOf(['#fff1d2', '#ffffff', '#f7dcc6']),
      ]),
    )
    // mosques: a white hall, a dome and four minarets
    const mosque = kit()
      .box('#e8e2d4', 17, 0.5, 17)
      .box('#ffffff', 11, 4.6, 11, 0, 0.5, 0, 1)
      .box('#ffffff', 5, 3, 3, 0, 0.5, 6.6)
    const dome_ = new T.SphereGeometry(1, 20, 10, 0, 6.2832, 0, 1.75)
    mosque
      .add(dome_, '#3d8f7a', { at: [0, 6, 0], size: [3.6, 3.9, 3.6] })
      .add(new T.CylinderGeometry(3.5, 3.5, 1.2, 20), '#ffffff', { at: [0, 5.5, 0] })
    for (const x of [-7, 7])
      for (const z of [-7, 7])
        mosque
          .add(new T.CylinderGeometry(0.55, 0.7, 11, 10), '#ffffff', { at: [x, 6, z] })
          .add(dome_, '#3d8f7a', { at: [x, 11.8, z], size: [0.75, 1.5, 0.75] })
    const seen = new Set()
    const at = spots([...town.poly.reserve, ...town.poly.park], 18, 18, 0.5)
      .filter(([, , n]) => !seen.has(n) && seen.add(n))
      .slice(0, 16)
    U.halls = at
    many(
      mosque.done(),
      matte({}, { key: 'house2', paint: WALL }),
      at.map(([x, z]) => [x, 0.4, z, 0, 1]),
    )
  }

  /* ---------- the commercial circle: curved buildings that follow its rings ---------- */
  {
    const wedge = (r0, r1, a0, a1) => {
      const s = new T.Shape()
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
    const blocks = []
    const tops = []
    const rise = (shape, depth, z = 0) =>
      new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false }).translate(0, 0, z)
    ;[
      [30, 50, 2, 1, 78, 30],
      [60, 90, 3, 2, 40, 20],
      [100, 118, 4, 1, 20, 8],
      [132, 160, 6, 2, 11, 4],
    ].forEach(([r0, r1, n, rows, h, spread], k) => {
      for (let s = 0; s < 8; s++) {
        const a0 = (s * Math.PI) / 4
        const a1 = a0 + Math.PI / 4
        if (k === 3 && !(s >= 1 && s <= 4)) continue
        const gap = (a, r) => (Math.abs(Math.sin(a * 2)) < 0.01 ? 7 : 5) / r
        const b0 = a0 + gap(a0, (r0 + r1) / 2) + (k === 3 && s === 1 ? 0.13 : 0)
        const b1 = a1 - gap(a1, (r0 + r1) / 2) - (k === 3 && s === 4 ? 0.26 : 0)
        base.push(rise(wedge(r0, r1, b0, b1), 1))
        for (let row = 0; row < rows; row++) {
          const q0 = lerp(r0, r1, row / rows) + 1.4
          const q1 = lerp(r0, r1, (row + 1) / rows) - 1.4
          for (let i = 0; i < n; i++) {
            if (rnd() < (k > 1 ? 0.22 : k === 1 ? 0.16 : 0.06)) continue
            const c0 = lerp(b0, b1, i / n) + 0.9 / q1
            const c1 = lerp(b0, b1, (i + 1) / n) - 0.9 / q1
            const wv = 0.5 + 0.5 * Math.sin(((a0 + a1) / 2) * 2 + k)
            const tall = h + (rnd() - 0.3) * spread + wv * spread * 0.7 - row * h * 0.16
            blocks.push(rise(wedge(q0, q1, c0, c1), tall))
            tops.push(rise(wedge(q0 + 1.6, q1 - 1.6, c0 + 0.02, c1 - 0.02), 1.2, tall))
          }
        }
      }
    })
    const lay = (list, color, m) => {
      const x = mesh(merged(list, list.map(color)), m)
      x.rotation.x = -Math.PI / 2
      x.position.set(CIRCLE[0], 0, CIRCLE[1])
      return x
    }
    const flat = matte({ roughness: 0.9 }, { key: 'flat' })
    lay(base, () => '#cfc8b8', flat)
    const all = [
      lay(blocks, () => pickOf(['#ffffff', '#f6f1e6', '#dfe8e8', '#efe0c8']), shopMat),
      lay(tops, () => pickOf(['#6c9a4a', '#e9e3d6', '#e9e3d6']), flat),
    ]
    U.circle = all
  }

  /* ---------- main roads: a lane line on both sides, a green strip in the middle ---------- */
  {
    const k = kit()
    const dash = kit()
    const cut = (l) => {
      const out = []
      for (let i = 0; i < l.length - 1; i++) {
        const [a, b] = [l[i], l[i + 1]]
        const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 8))
        for (let j = 0; j < n; j++)
          out.push([lerp(a[0], b[0], j / n) - CX, lerp(a[1], b[1], j / n) - CZ])
      }
      return [...out, [l.at(-1)[0] - CX, l.at(-1)[1] - CZ]]
    }
    for (const r of ROADS) {
      const p = cut(r)
      k.band('#d8d2c3', p, 2.5, 0.16).band('#5c8f38', p, 2, 0.22)
      for (const s of [-1, 1])
        for (let i = 0; i < p.length - 1; i++) {
          const [a, b] = [p[i], p[i + 1]]
          const l = Math.hypot(b[0] - a[0], b[1] - a[1])
          const [nx, nz] = [(-(b[1] - a[1]) / l) * 3.6 * s, ((b[0] - a[0]) / l) * 3.6 * s]
          dash.band(
            '#f7f3e6',
            [
              [a[0] + nx, a[1] + nz],
              [lerp(a[0], b[0], 0.45) + nx, lerp(a[1], b[1], 0.45) + nz],
            ],
            0.28,
            0.14,
          )
        }
    }
    for (const [r, w] of [
      [24, 9],
      [55, 3],
      [95, 3],
      [125, 3],
    ])
      k.band(
        '#5c8f38',
        Array.from({ length: 72 }, (_, i) => [
          CIRCLE[0] + Math.cos((i / 72) * 6.2832) * r,
          CIRCLE[1] + Math.sin((i / 72) * 6.2832) * r,
        ]),
        w,
        0.24,
        true,
      )
    mesh(k.done(), plain, { cast: false })
    mesh(dash.done(), plain, { cast: false })
    // the border of the project
    const e = []
    for (let i = 0; i < town.edge.length; i += 2) e.push([town.edge[i] - CX, town.edge[i + 1] - CZ])
    const line = own(
      new T.MeshBasicMaterial({
        color: '#ffd23d',
        transparent: true,
        opacity: 0.95,
        toneMapped: false,
      }),
    )
    U.edge = mesh(kit().band('#ffffff', e, 5, 1.2, true).done(), line, { cast: false, get: false })
  }

  /* ---------- street lamps: small lights, only in the evening ---------- */
  {
    const at = []
    for (const r of ROADS)
      for (let i = 0; i < r.length - 1; i++) {
        const [a, b] = [r[i], r[i + 1]]
        const l = Math.hypot(b[0] - a[0], b[1] - a[1])
        for (let j = 0; j < l; j += 17)
          for (const s of [-1, 1])
            at.push(
              lerp(a[0], b[0], j / l) - CX - ((b[1] - a[1]) / l) * 7 * s,
              3.4,
              lerp(a[1], b[1], j / l) - CZ + ((b[0] - a[0]) / l) * 7 * s,
            )
      }
    for (const r of [56, 95, 125])
      for (let i = 0; i < r; i += 2)
        at.push(
          CIRCLE[0] + Math.cos((i / r) * 6.2832) * r,
          3.4,
          CIRCLE[1] + Math.sin((i / r) * 6.2832) * r,
        )
    for (let i = -6; i < 7; i++)
      for (const s of [-1, 1]) at.push(BRIDGE[0] + i * 17, 15, BRIDGE[1] + s * 5.6)
    for (const p of plots) if (rnd() < 0.2) at.push(p.x + p.w, 2.6, p.z + p.d)
    const g = own(new T.BufferGeometry())
    g.setAttribute('position', new T.Float32BufferAttribute(at, 3))
    const m = own(
      new T.ShaderMaterial({
        uniforms: { ...U, uPx: { value: 1 } },
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        vertexShader:
          'uniform float uPx; void main(){ vec4 p = modelViewMatrix*vec4(position,1.); gl_Position = projectionMatrix*p; gl_PointSize = clamp(9500./-p.z, 5., 46.)*uPx; }',
        fragmentShader:
          'uniform float uDusk; void main(){ float d = length(gl_PointCoord - .5)*2.; float a = pow(max(1. - d, 0.), 2.6) + smoothstep(.22, .1, d)*.8; gl_FragColor = vec4(vec3(1.,.74,.36)*a*uDusk*.8, 1.); }',
      }),
    )
    U.lamps = new T.Points(g, m)
    U.lamps.frustumCulled = false
    scene.add(U.lamps)
  }

  /* ---------- trees ---------- */
  {
    const BALL = new T.IcosahedronGeometry(1, 1) // 80 faces
    BALL.computeVertexNormals()
    const p = BALL.attributes.position
    const nn = new Float32Array(p.count * 3)
    for (let i = 0; i < p.count; i++) nn.set([p.getX(i), p.getY(i), p.getZ(i)], i * 3) // round, not facets
    BALL.setAttribute('normal', new T.BufferAttribute(nn, 3))
    // a crown is not a ball: the points go in and out a little
    const rough = (g, n) => {
      const q = g.attributes.position
      const part = g.attributes.aPart
      for (let i = 0; i < q.count; i++) {
        if (part.getX(i) < 0.5) continue
        const [x, y, z] = [q.getX(i), q.getY(i), q.getZ(i)]
        const f = 1 + n * Math.sin(x * 23.1 + y * 17.7) * Math.cos(z * 19.3 - y * 11.1)
        q.setXYZ(i, x * f, y * (1 + n * 0.5 * Math.sin(x * 31 + z * 27)), z * f)
      }
      return g
    }
    const leafy =
      'diffuseColor.rgb *= vPart > .5 ? (.62 + .42*smoothstep(-.5,.9,vN.y))*(.66 + .36*noise(vW.xz*2.1 + vW.y*1.7) + .36*noise(vW.xz*5.3 - vW.y*4.1)) : 1.;'
    const leaf = matte({ roughness: 1 }, { key: 'leaf', paint: leafy })
    const near = kit().add(new T.CylinderGeometry(0.1, 0.16, 1, 5), '#6d4e35', { at: [0, 0.4, 0] })
    for (const [x, y, z, s] of [
      [0, 1.25, 0, 0.72],
      [0.45, 1, 0.22, 0.52],
      [-0.42, 1.05, -0.18, 0.54],
    ])
      near.add(BALL, '#ffffff', {
        at: [x, y, z],
        size: [s, s * 0.85, s],
        turn: [x, x * 2, 0],
        part: 1,
      })
    const far = kit().add(BALL, '#ffffff', { at: [0, 0.75, 0], size: [0.85, 0.8, 0.85], part: 1 })
    const palm = kit()
    for (let i = 0; i < 4; i++)
      palm.add(new T.CylinderGeometry(0.06, 0.08, 0.56, 4), '#8b7152', {
        at: [(i / 4) ** 2 * 0.35, 0.25 + i * 0.5, 0],
        turn: [0, 0, -i * 0.06],
      })
    for (let i = 0; i < 8; i++) {
      const g = new T.PlaneGeometry(1.15, 0.22, 3, 1).rotateX(-Math.PI / 2).translate(0.57, 0, 0)
      const q = g.attributes.position
      for (let j = 0; j < q.count; j++)
        q.setY(j, 0.22 * Math.sin(q.getX(j) * 2) - q.getX(j) ** 2 * 0.42)
      g.computeVertexNormals()
      palm.add(g, '#ffffff', { at: [0.32, 2.05, 0], turn: [0, (i / 8) * 6.28, 0], part: 1 })
    }
    const TINT = [
      ['#6da53f', '#7fb548', '#5c9438'],
      ['#4b8436', '#5a953c', '#3f7531'],
      ['#6aa346', '#548f3b'],
      ['#cf5236', '#d9693f', '#b9452c'],
      ['#e3b437', '#edc75a', '#cf9d28'],
    ]
    const lots = { near: [], far: [], palm: [], yard: [] }
    const kinds = []
    const t = town.trees
    for (let i = 0; i < t.length; i += 4) {
      const out = t[i + 3] >= 10
      const k = t[i + 3] % 10
      if (small && i % 8 && out) continue
      const s = t[i + 2] / 10
      if (
        U.halls.some(
          ([x, z]) => Math.abs(t[i] / 2 - CX - x) < 11 && Math.abs(t[i + 1] / 2 - CZ - z) < 11,
        )
      )
        continue
      const at = [
        t[i] / 2 - CX,
        0,
        t[i + 1] / 2 - CZ,
        rnd(6.3),
        s * rnd(0.85, 1.1),
        pickOf(TINT[k]),
      ]
      if (k === 2) lots.palm.push(at)
      else lots[out || small ? 'far' : 'near'].push(at)
    }
    // small gardens of the houses
    if (!small)
      plots.forEach((q) => {
        if (rnd() < 0.5) return
        kinds.push(q.k)
        lots.yard.push([
          q.x + pickOf([-1, 1]) * (q.w - 1),
          0.5,
          q.z + pickOf([-1, 1]) * (q.d - 1),
          rnd(6.3),
          rnd(1.3, 2.4),
          pickOf(TINT[pickOf([0, 0, 1, 3, 4])]),
        ])
      })
    if (lots.near.length) many(rough(near.done(), 0.16), leaf, lots.near) // (an empty one takes the colours away from the others)
    many(rough(far.done(), 0.2), leaf, lots.far)
    many(
      rough(near.done(), 0.16),
      matte(
        { roughness: 1 },
        { key: 'yard', head: 'attribute float aKind;', vert: hide, paint: leafy },
      ),
      lots.yard,
      { extra: kinds },
    ).customDepthMaterial = houseDepth
    many(
      palm.done(),
      matte({ side: T.DoubleSide, roughness: 1 }, { key: 'leaf', paint: leafy }),
      lots.palm,
    )
  }

  /* ---------- the Mirpur side: the city behind the garden, seen from far ---------- */
  {
    const k = kit().box('#ffffff', 1, 1, 1, 0, 0, 0, 1)
    const list = []
    for (let i = 0; i < (small ? 160 : 420); i++) {
      const x = 1650 + Math.abs(rnd(-1, 1)) ** 1.4 * 1500
      const z = rnd(-2600, 2600)
      const uz = z + CZ
      if (uz > 100 && uz < 1450 && x < 1950) continue
      list.push([
        x,
        0,
        z,
        rnd(-0.2, 0.2),
        [rnd(16, 34), rnd(12, 44), rnd(16, 34)],
        pickOf(['#f3ece0', '#e6d6c4', '#d9dfdf', '#efe0d0', '#cfae98']),
      ])
    }
    many(
      k.done(),
      matte(
        {},
        {
          key: 'city',
          paint: WALL.replace('u/1.35', 'u/4.').replace(`vL.y/${F.toFixed(2)}`, 'vL.y/3.'),
        },
      ),
      list,
    )
  }

  /* ---------- the bridge: 407.5 m, a red arch over the middle of the river ---------- */
  {
    const g = new T.Group()
    const red = matte(
      { vertexColors: false, color: lin('#c2202e'), roughness: 0.45 },
      { key: 'red' },
    )
    const stone = matte({ vertexColors: false, color: lin('#e4ded1') }, { key: 'stone' })
    const steel = matte({ vertexColors: false, color: lin('#fff6dc') }, { key: 'stone' })
    const add = (geo, mat, x, y, z) => {
      const m = new T.Mesh(own(geo), mat)
      m.position.set(x, y, z)
      m.castShadow = m.receiveShadow = true
      g.add(m)
      return m
    }
    const high = (x) => 11 - 11 * clamp((Math.abs(x) - 62) / 60) ** 1.6
    const deck = (w, y, d, mat) => {
      const s = new T.Shape()
      const N = 40
      for (let i = 0; i <= N; i++)
        s[i ? 'lineTo' : 'moveTo'](lerp(-122, 122, i / N), high(lerp(-122, 122, i / N)) + y + 0.3)
      for (let i = N; i >= 0; i--)
        s.lineTo(lerp(-122, 122, i / N), high(lerp(-122, 122, i / N)) + y - d)
      add(new T.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }), mat, 0, 0, -w / 2)
    }
    deck(13, 0, 2, stone)
    deck(11, 0.12, 0.1, matte({ vertexColors: false, color: lin('#4b4d52') }, { key: 'stone' }))
    deck(0.3, 0.2, 0.1, steel)
    for (const s of [-1, 1]) {
      const [span, top] = [47, 30]
      class Arch extends T.Curve {
        getPoint(t) {
          const x = lerp(-span, span, t)
          const k = 1 - (x / span) ** 2
          return new T.Vector3(x, 10 + top * k, s * (7 - 2.6 * k))
        }
      }
      const arch = new Arch()
      add(new T.TubeGeometry(arch, 60, 1.15, 8), red, 0, 0, 0)
      for (let i = 1; i < 16; i++) {
        const p = arch.getPoint(i / 16)
        const l = p.y - 10
        add(
          new T.CylinderGeometry(0.16, 0.16, l, 5),
          steel,
          p.x,
          10 + l / 2,
          (p.z + s * 7) / 2,
        ).rotation.x = Math.atan2(p.z - s * 7, l)
      }
    }
    for (let i = 3; i < 14; i++) {
      const x = lerp(-47, 47, i / 16)
      const k = 1 - (x / 47) ** 2
      add(new T.BoxGeometry(0.7, 0.7, 2 * (7 - 2.6 * k)), red, x, 10 + 30 * k, 0)
    }
    for (const x of [-92, -48, 48, 92]) add(new T.BoxGeometry(5, 26, 11), stone, x, high(x) - 15, 0)
    g.position.set(BRIDGE[0], 0, BRIDGE[1])
    scene.add(g)
  }

  /* ---------- what moves: boats on the Turag, cars on the main roads ---------- */
  const alive = []
  {
    const s = new T.Shape()
    s.moveTo(-7, 0)
    s.quadraticCurveTo(-4, 2.4, 2, 2.1)
    s.quadraticCurveTo(6, 1.5, 9, 0)
    s.quadraticCurveTo(6, -1.5, 2, -2.1)
    s.quadraticCurveTo(-4, -2.4, -7, 0)
    const boat = kit()
      .add(
        new T.ExtrudeGeometry(s, { depth: 1.5, bevelEnabled: false }).rotateX(-Math.PI / 2),
        '#5a3a26',
      )
      .add(new T.CylinderGeometry(1.5, 1.5, 5, 8, 1, false, 0, Math.PI), '#c9964f', {
        at: [-1.4, 1.4, 0],
        turn: [0, 0, Math.PI / 2],
      })
      .add(new T.CylinderGeometry(0.12, 0.12, 9, 5), '#3f2a1c', { at: [3, 5.6, 0] })
    const sail = new T.PlaneGeometry(6, 6, 4, 4)
    const q = sail.attributes.position
    for (let i = 0; i < q.count; i++)
      q.setZ(i, 1.1 * Math.cos(q.getX(i) * 0.5) * Math.cos(q.getY(i) * 0.4))
    sail.computeVertexNormals()
    boat.add(sail, '#ffffff', { at: [2.6, 6.6, 0], turn: [0, Math.PI / 2.4, 0] })
    const way = new T.CatmullRomCurve3(
      [
        [1815, 20],
        [1850, 110],
        [1960, 210],
        [2010, 300],
        [1930, 400],
        [1800, 540],
        [1768, 640],
        [1840, 728],
        [1950, 745],
        [1925, 860],
        [1880, 1010],
        [1888, 1160],
        [1945, 1290],
        [2030, 1430],
        [2060, 1600],
        [2050, 1680],
      ].map(([x, z]) => new T.Vector3(x - CX, -4, z - CZ)),
    )
    way.getLengths(400)
    const boats = Array.from({ length: 9 }, (_, i) => ({
      at: i / 9 + 0.03,
      v: i % 2 ? 0.0019 : -0.0014,
      s: i % 3 ? 1 : 1.25,
    }))
    const bm = many(
      boat.done(),
      matte({ side: T.DoubleSide }, { key: 'boat' }),
      boats.map((_, i) => [0, 0, 0, 0, 1, ['#fff3da', '#ffd9b0', '#ffffff'][i % 3]]),
    )
    alive.push((dt) => {
      boats.forEach((b, i) => {
        b.at = (b.at + b.v * dt + 1) % 1
        const p = way.getPointAt(b.at)
        const q2 = way.getTangentAt(b.at)
        const side = b.v > 0 ? 7 : -7
        o3.position.set(p.x - q2.z * side, -4, p.z + q2.x * side)
        o3.rotation.set(0, -Math.atan2(q2.z, q2.x) + (b.v < 0 ? Math.PI : 0), 0)
        o3.scale.setScalar(b.s)
        o3.updateMatrix()
        bm.setMatrixAt(i, o3.matrix)
      })
      bm.instanceMatrix.needsUpdate = true
    })
    // cars
    const car = kit()
      .box('#ffffff', 2.3, 0.55, 1, 0, 0.18, 0)
      .box('#1d2a33', 1.25, 0.45, 0.88, -0.1, 0.72, 0)
    const list = []
    ROADS.forEach((r, k) => {
      for (let i = 0; i < r.length - 1; i++) {
        const [a, b] = [r[i], r[i + 1]]
        const l = Math.hypot(b[0] - a[0], b[1] - a[1])
        for (let j = 0; j < l / (small ? 90 : 34); j++)
          list.push({ a, b, l, at: rnd(), v: rnd(4.5, 7.5) / l, s: (j + k) % 2 ? 1 : -1 })
      }
    })
    const cm = many(
      car.done(),
      matte({ roughness: 0.5 }, { key: 'boat' }),
      list.map(() => [
        0,
        0,
        0,
        0,
        1,
        pickOf(['#ffffff', '#ffffff', '#c22a2a', '#23313a', '#e8b32c', '#8fa3ad', '#2f6f74']),
      ]),
    )
    alive.push((dt) => {
      list.forEach((c, i) => {
        c.at = (c.at + c.v * dt) % 1
        const t = c.s > 0 ? c.at : 1 - c.at
        const [ux, uz] = [(c.b[0] - c.a[0]) / c.l, (c.b[1] - c.a[1]) / c.l]
        o3.position.set(
          lerp(c.a[0], c.b[0], t) - CX + uz * 4.8 * -c.s,
          0.12,
          lerp(c.a[1], c.b[1], t) - CZ + ux * 4.8 * c.s,
        )
        o3.rotation.set(0, -Math.atan2(uz, ux) + (c.s < 0 ? Math.PI : 0), 0)
        o3.scale.setScalar(1)
        o3.updateMatrix()
        cm.setMatrixAt(i, o3.matrix)
      })
      cm.instanceMatrix.needsUpdate = true
    })
    alive.forEach((f) => f(0))
  }

  /* ---------- the chosen plot: a beam of light ---------- */
  const beam = new T.Mesh(
    own(
      new T.CylinderGeometry(1.36, 1.36, 1, 4, 1, true).rotateY(Math.PI / 4).translate(0, 0.5, 0),
    ),
    own(
      new T.ShaderMaterial({
        uniforms: { uOn: { value: 0 } },
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        blending: T.AdditiveBlending,
        vertexShader:
          'varying float vY; void main(){ vY = position.y; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader:
          'varying float vY; uniform float uOn; void main(){ gl_FragColor = vec4(vec3(1.,.82,.32), pow(1. - vY, 1.5)*.3*uOn); }',
      }),
    ),
  )
  beam.visible = false
  scene.add(beam)

  /* ---------- light: day and evening ---------- */
  const DAY = [
    {
      top: '#4a9be0',
      mid: '#b4daf3',
      low: '#e3f1f6',
      glow: '#fff6dc',
      sun: [0.5, 0.72, 0.48],
      light: 1.05,
      sky: 0.58,
    },
    {
      top: '#22356f',
      mid: '#a9708f',
      low: '#ff9c62',
      glow: '#ffc58a',
      sun: [-0.86, 0.26, 0.1],
      light: 0.5,
      sky: 0.4,
    },
  ].map((d) => ({
    ...d,
    c: ['top', 'mid', 'low', 'glow'].map((k) => raw(d[k])),
    s: new T.Vector3(...d.sun).normalize(),
  }))
  let dusk = -1
  let duskTo = 0
  const setDusk = (t) => {
    if (Math.abs(t - dusk) < 0.0005) return false
    dusk = t
    const [a, b] = DAY
    ;[U.uTop, U.uMid, U.uLow, U.uGlow].forEach((u, j) => u.value.copy(a.c[j]).lerp(b.c[j], t))
    U.uSun.value.copy(a.s).lerp(b.s, t).normalize()
    U.uDusk.value = t
    U.lamps.visible = t > 0.02
    sun.color
      .copy(U.uGlow.value)
      .convertSRGBToLinear()
      .lerp(new T.Color(1, 1, 1), 0.25 * (1 - t))
    sun.intensity = lerp(a.light, b.light, t)
    hemi.color
      .copy(U.uMid.value)
      .convertSRGBToLinear()
      .lerp(new T.Color(1, 1, 1), 0.4)
      .lerp(new T.Color(0.42, 0.5, 0.95), t * 0.7)
    hemi.groundColor.copy(lin('#c9b98a')).lerp(lin('#6d6a8c'), t)
    hemi.intensity = lerp(a.sky, b.sky, t)
    return true
  }
  setDusk(0)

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
  const look = new T.Vector3()
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 }
  const now = { turn: 0, tilt: 0, zoom: 1, focus: 0 }
  const to = { turn: 0, tilt: 0, zoom: 1, focus: 0 }
  let goal = null // the picture for a chosen size or plot
  let shown = null
  let hot = null
  let shadowKey = ''
  const between = (a, b, t) => {
    const m = (k) => lerp(a[k], b[k], t)
    return {
      at: a.at.map((x, k) => lerp(x, b.at[k], t)),
      d: Math.exp(lerp(Math.log(a.d), Math.log(b.d), t)),
      az: m('az'),
      el: m('el'),
      sx: m('sx'),
      sy: m('sy'),
    }
  }
  const shot = (v) => {
    const i = clamp(Math.floor(v), 0, SHOTS.length - 1)
    const list = width / height < 0.9 ? SHOTS_TALL : SHOTS
    return between(list[i], list[Math.min(list.length - 1, i + 1)], ease(clamp(v - i)))
  }
  // the last place shows one plot in gold
  const mine = (() => {
    const [x, , z] = SHOTS.at(-1).at
    const d = (p) => Math.hypot(p.x - x - 21, p.z - z - 9)
    return plots.filter((p) => p.k < 7).sort((a, b) => d(a) - d(b))[0]
  })()
  let one = 0
  const ray = new T.Raycaster()
  const floor = new T.Plane(new T.Vector3(0, 1, 0), -0.6)
  const hit = new T.Vector3()

  const api = {
    size,
    /** 1…6 = size of the plots that shine, 12 = duplex zone, 0 = none. The camera flies to them. */
    pick(kind, plot) {
      const p = plot && plots.find((q) => q.x === plot[0] && q.z === plot[1])
      if (kind !== U.uPick.value) {
        U.uOld.value = U.uPick.value
        U.uOldWave.value = U.uWave.value
        U.uPick.value = kind
        U.uWave.value = 0
      }
      if (!kind && !p) {
        to.focus = 0
        beam.visible = false
        U.uOne.value.z = 0
        return
      }
      const c = p ? [p.x, 0, p.z] : cluster(kind)
      U.uFrom.value.set(c[0], c[2])
      goal = p
        ? { at: [c[0], 4, c[2]], d: 185, az: 52, el: 32, sx: -0.17, sy: 0.02 }
        : { at: c, d: kind === DUPLEX ? 480 : 450, az: 52, el: 33, sx: -0.17, sy: 0.02 }
      if (!shown || now.focus < 0.02) shown = goal
      to.focus = 1
      to.turn = to.tilt = 0
      to.zoom = 1
      if (p) {
        U.uOne.value.set(p.x, p.z, 1)
        beam.position.set(p.x, 1, p.z)
        beam.rotation.y = -p.a
        beam.scale.set(p.w, 40, p.d)
      } else U.uOne.value.z = 0
      beam.visible = !!p
    },
    /** the whole town again; the chosen size keeps its gold */
    whole() {
      to.focus = 0
      to.turn = to.tilt = 0
      to.zoom = 1
      beam.visible = false
      U.uOne.value.z = 0
    },
    /** which plot is under this point of the picture */
    plot(x, y) {
      ray.setFromCamera({ x, y: -y }, camera)
      const p = ray.ray.intersectPlane(floor, hit) && plotAt(hit.x, hit.z)
      return p ? { at: [p.x, p.z], kind: p.k } : null
    },
    pointer(x, y, on) {
      mouse.tx = x
      mouse.ty = y
      if (!on) hot = null
    },
    hover(at) {
      hot = at
    },
    turn(dx, dy) {
      to.turn += dx
      to.tilt = clamp(to.tilt + dy, -18, 40)
    },
    zoom(f) {
      to.zoom = clamp(to.zoom * f, 0.32, 1.35)
    },
    home() {
      to.turn = to.tilt = 0
      to.zoom = 1
    },
    evening(on) {
      duskTo = on ? 1 : 0
    },
    screen(x, y, z) {
      const p = new T.Vector3(x, y, z).project(camera)
      return p.z < 1 ? [((p.x + 1) / 2) * width, ((1 - p.y) / 2) * height] : null
    },
    /** slower computers get a smaller picture */
    quality(q) {
      if (q === ratio) return
      ratio = q
      size()
    },
    draw({ time, dt, v }) {
      const k = 1 - Math.exp(-dt * (calm ? 60 : 4))
      const slow = 1 - Math.exp(-dt * (calm ? 60 : 2.1))
      mouse.x += (mouse.tx - mouse.x) * k
      mouse.y += (mouse.ty - mouse.y) * k
      for (const n of ['turn', 'tilt', 'zoom']) now[n] += (to[n] - now[n]) * k
      now.focus += (to.focus - now.focus) * slow
      if (goal && shown) shown = between(shown, goal, slow)
      let s = shot(v)
      if (shown && now.focus > 0.001) s = between(s, shown, ease(clamp(now.focus)))
      const tall = width / height < 0.9
      const d = s.d * now.zoom * (tall ? 1.3 : Math.max(1, 1.62 / (width / height)))
      const idle = calm ? 0 : 1
      const az =
        ((s.az + now.turn + idle * (mouse.x * 2.4 + Math.sin(time * 0.1) * 1.4)) * Math.PI) / 180
      const el = (clamp(s.el + now.tilt - idle * mouse.y * 1.2, 6, 89.9) * Math.PI) / 180
      look.set(...s.at)
      camera.position.set(
        look.x + Math.sin(az) * Math.cos(el) * d,
        look.y + Math.sin(el) * d,
        look.z + Math.cos(az) * Math.cos(el) * d,
      )
      camera.near = Math.max(8, d * 0.12)
      camera.far = 9000
      camera.lookAt(look)
      const sy = tall ? lerp(lerp(-0.2, -0.05, now.focus), 0.04, clamp(v)) : s.sy
      camera.setViewOffset(width, height, (tall ? 0 : s.sx) * width, sy * height, width, height)
      dome.position.copy(camera.position)

      const oneTo = ease(clamp((v - 4.45) / 0.5))
      const oneMoves = oneTo !== one
      if (oneMoves && now.focus < 0.3) {
        one = oneTo
        U.uOne.value.set(mine.x, mine.z, one)
        beam.visible = one > 0.02
        beam.position.set(mine.x, 1, mine.z)
        beam.rotation.y = -mine.a
        beam.scale.set(mine.w, 26 * one + 0.01, mine.d)
      }
      const h = U.uHover.value
      if (hot) h.set(hot[0], hot[1], h.z)
      const hz = h.z
      h.z += ((hot ? 1 : 0) - h.z) * k
      const speed = calm ? 9 : 0.75
      U.uWave.value = Math.min(1, U.uWave.value + dt * speed)
      U.uOldWave.value = Math.max(0, U.uOldWave.value - dt * speed * 1.7)
      U.uGrow.value = Math.min(1, U.uGrow.value + dt * 0.5)
      beam.material.uniforms.uOn.value = calm ? 1 : 0.8 + 0.2 * Math.sin(time * 2.4)
      for (const m of U.circle) m.scale.z = Math.max(0.01, ease(Math.min(1, U.uGrow.value * 1.5)))
      U.edge.material.opacity = clamp((d - 500) / 900) * (0.75 + 0.2 * Math.sin(time * 1.4))
      U.edge.visible = U.edge.material.opacity > 0.01
      U.uTime.value = calm ? 0 : time
      if (!calm) alive.forEach((f) => f(dt))
      const light = setDusk(
        calm
          ? duskTo
          : Math.abs(duskTo - dusk) < 0.004
            ? duskTo
            : dusk + (duskTo - dusk) * (1 - Math.exp(-dt * 1.8)),
      )

      // the shadows follow the view, so near pictures have sharp ones
      const r = Math.min(1500, Math.max(150, d * 0.8))
      const step = r / 5
      const lx = Math.round(look.x / step) * step
      const lz = Math.round(look.z / step) * step
      const q = Math.round(Math.log(r) * 6)
      const key = [lx, lz, q].join()
      const moving =
        light ||
        oneMoves ||
        U.uGrow.value < 1 ||
        U.uWave.value < 1 ||
        U.uOldWave.value > 0 ||
        (h.z > 0.02 && Math.abs(h.z - hz) > 0.002)
      if (key !== shadowKey || light) {
        const R = Math.exp(q / 6) * 1.2
        const c = sun.shadow.camera
        c.left = c.bottom = -R
        c.right = c.top = R
        c.near = 200
        c.far = 5200
        c.updateProjectionMatrix()
        sun.target.position.set(lx, 0, lz)
        sun.position.copy(U.uSun.value).multiplyScalar(2600).add(sun.target.position)
      }
      if (key !== shadowKey || moving) renderer.shadowMap.needsUpdate = true
      shadowKey = key
      renderer.render(scene, camera)
    },
    info: () => renderer.info.render,
    count,
    destroy() {
      trash.forEach((x) => x.dispose?.())
      renderer.dispose()
    },
  }
  return api
}
