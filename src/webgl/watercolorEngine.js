/**
 * Three.js Ping-Pong FBO 水彩纸感渲染引擎
 *
 * 架构要点：
 * 1. 动态 import('three')，不阻塞主包首屏解析。
 * 2. Ping-Pong 模拟纹理使用 UnsignedByteType + LinearFilter，兼容桌面/移动端 GPU 与 headless WebGL，
 *    并以 ~30fps 固定模拟步长运行，防止 8-bit 量化导致的干燥停滞。
 * 3. 页面隐藏或指针静止散尽后自动休眠 rAF 循环，有交互或章节切换时即时唤醒。
 */

const CHAPTER_PALETTES = {
  hero: [
    [0.62, 0.50, 0.40], // 暖砂褐
    [0.54, 0.58, 0.50], // 灰苔绿
    [0.72, 0.59, 0.52]  // 陶土粉
  ],
  features: [
    [0.53, 0.56, 0.60], // 灰石蓝
    [0.64, 0.50, 0.40], // 暖陶褐
    [0.54, 0.58, 0.50]
  ],
  toolkit: [
    [0.58, 0.47, 0.37],
    [0.53, 0.56, 0.60],
    [0.68, 0.58, 0.46]
  ],
  origin: [
    [0.70, 0.61, 0.47], // 暖麦砂
    [0.54, 0.58, 0.50],
    [0.64, 0.50, 0.40]
  ],
  get: [
    [0.62, 0.50, 0.40],
    [0.72, 0.59, 0.52],
    [0.53, 0.56, 0.60]
  ]
}

const POINTER_MORANDI = [
  [0.62, 0.50, 0.40],
  [0.53, 0.56, 0.60],
  [0.72, 0.59, 0.52],
  [0.54, 0.58, 0.50],
  [0.68, 0.58, 0.46],
  [0.58, 0.53, 0.60]
]

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

const SIM_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform sampler2D uPrev;
  uniform vec2 uTexel;
  uniform float uAspect;
  uniform float uTime;
  uniform float uBleed;
  uniform float uDry;
  uniform vec2 uMouse;
  uniform vec2 uPrevMouse;
  uniform float uSplatActive;
  uniform float uSplatRadius;
  uniform float uSplatStrength;
  uniform vec3 uSplatColor;

  varying vec2 vUv;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 3; i++) {
      v += a * noise(p);
      p *= 2.03;
      a *= 0.5;
    }
    return v;
  }

  float distToSegment(vec2 p, vec2 a, vec2 b) {
    vec2 pa = p - a;
    vec2 ba = b - a;
    float denom = max(dot(ba, ba), 1e-6);
    float h = clamp(dot(pa, ba) / denom, 0.0, 1.0);
    return length(pa - ba * h);
  }

  void main() {
    vec4 current = texture2D(uPrev, vUv);

    // 用纸纹 FBM 偏移采样邻域，让颜料沿着纸纤维自然渗开
    vec2 grainCoord = vec2(vUv.x * uAspect, vUv.y) * 9.5 + vec2(uTime * 0.03, -uTime * 0.02);
    float n1 = fbm(grainCoord);
    float n2 = fbm(grainCoord + vec2(4.2, 7.1));
    vec2 flow = (vec2(n1, n2) - 0.5) * uTexel * 3.4;

    vec4 s1 = texture2D(uPrev, vUv + vec2(uTexel.x, 0.0) + flow);
    vec4 s2 = texture2D(uPrev, vUv - vec2(uTexel.x, 0.0) + flow);
    vec4 s3 = texture2D(uPrev, vUv + vec2(0.0, uTexel.y) + flow);
    vec4 s4 = texture2D(uPrev, vUv - vec2(0.0, uTexel.y) + flow);

    // 邻域扩散取偏大湿地权重，同时混合周围色相
    float maxWet = max(max(s1.a, s2.a), max(s3.a, s4.a));
    vec3 avgColor = (s1.rgb * s1.a + s2.rgb * s2.a + s3.rgb * s3.a + s4.rgb * s4.a + current.rgb * current.a + 1e-5)
      / (s1.a + s2.a + s3.a + s4.a + current.a + 1e-5);

    float bleedStep = uBleed * (0.65 + 0.7 * n1);
    float diffusedAlpha = max(current.a, maxWet - bleedStep);
    // 干燥阶段：兼具乘法衰减与最小步长，确保 8-bit FBO 能干净收边
    float wet = max(0.0, min(diffusedAlpha * 0.986, diffusedAlpha - uDry));
    vec3 color = mix(current.rgb, avgColor, 0.24);

    if (uSplatActive > 0.5) {
      vec2 p = vec2(vUv.x * uAspect, vUv.y);
      vec2 a = vec2(uPrevMouse.x * uAspect, uPrevMouse.y);
      vec2 b = vec2(uMouse.x * uAspect, uMouse.y);
      float d = distToSegment(p, a, b);
      float jitter = (n1 - 0.5) * uSplatRadius * 0.42;
      float mask = smoothstep(uSplatRadius, 0.0, d + jitter);
      float inject = mask * uSplatStrength;
      if (inject > 0.001) {
        float total = wet + inject;
        color = mix(color, uSplatColor, clamp(inject / max(total, 0.001), 0.0, 1.0));
        wet = clamp(total, 0.0, 1.0);
      }
    }

    gl_FragColor = vec4(clamp(color, 0.0, 1.0), clamp(wet, 0.0, 1.0));
  }
`

const DISPLAY_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform sampler2D uFluid;
  uniform float uAspect;
  uniform float uTime;
  uniform float uScrollY;
  uniform vec3 uChapA;
  uniform vec3 uChapB;
  uniform vec3 uChapC;

  varying vec2 vUv;

  float hash(vec2 p) {
    p = fract(p * vec2(234.34, 567.21));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  void main() {
    // 1. 冷压水彩纸细腻肌理（极轻量纤维纹理）
    vec2 paperCoord = vec2(vUv.x * uAspect, vUv.y);
    float fineTooth = noise(paperCoord * 240.0);
    float coarseTooth = noise(paperCoord * 36.0 + vec2(1.3, 2.7));
    float tooth = (fineTooth * 0.65 + coarseTooth * 0.35) - 0.5;

    // 2. 章节环境角部淡彩晕染（随滚动视差缓移）
    float phase = uScrollY * 6.28318;
    vec2 cA = vec2(0.08 + sin(phase) * 0.04, 0.88 - uScrollY * 0.14);
    vec2 cB = vec2(0.92 - cos(phase * 0.8) * 0.04, 0.72 - (uScrollY - 0.5) * 0.16);
    vec2 cC = vec2(0.28 + sin(phase * 0.5) * 0.05, 0.16 + uScrollY * 0.14);

    float wA = smoothstep(0.95, 0.0, length((vUv - cA) * vec2(uAspect, 1.0)) * 0.85);
    float wB = smoothstep(0.92, 0.0, length((vUv - cB) * vec2(uAspect, 1.0)) * 0.9);
    float wC = smoothstep(0.98, 0.0, length((vUv - cC) * vec2(uAspect, 1.0)) * 0.85);

    vec3 ambientColor = vec3(0.956, 0.941, 0.910);
    float ambientAlpha = 0.0;
    ambientColor = mix(ambientColor, uChapA, wA * 0.75);
    ambientColor = mix(ambientColor, uChapB, wB * 0.65);
    ambientColor = mix(ambientColor, uChapC, wC * 0.6);
    ambientAlpha = clamp(wA * 0.12 + wB * 0.10 + wC * 0.09, 0.0, 0.16);

    // 3. Ping-Pong 实时交互水彩颜料与湿边沉淀（edge granulation）
    vec4 fluid = texture2D(uFluid, vUv);
    float wet = fluid.a;
    // 水彩干湿边界沉淀效果：中低浓度边界略深一点，真实水彩笔触感
    float edgePool = smoothstep(0.04, 0.25, wet) * (1.0 - smoothstep(0.28, 0.78, wet)) * 0.06;
    float pigmentAlpha = clamp(wet * 0.23 + edgePool, 0.0, 0.30);

    vec3 outColor = mix(ambientColor, fluid.rgb, clamp(pigmentAlpha / max(ambientAlpha + pigmentAlpha, 0.001), 0.0, 1.0));
    outColor += tooth * 0.022;
    float outAlpha = clamp(ambientAlpha + pigmentAlpha + abs(tooth) * 0.018, 0.0, 0.36);

    gl_FragColor = vec4(clamp(outColor, 0.0, 1.0), outAlpha);
  }
`

function hexToNormRgb(hex) {
  const clean = String(hex || '#5273b8').replace('#', '').trim()
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean.padEnd(6, '0').slice(0, 6)
  const n = parseInt(full, 16)
  if (Number.isNaN(n)) return [0.32, 0.45, 0.72]
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

export async function createWatercolorEngine(containerEl) {
  if (typeof window === 'undefined' || !containerEl) return null

  const THREE = await import('three')

  let width = window.innerWidth
  let height = window.innerHeight
  let dpr = Math.min(window.devicePixelRatio || 1, 1.5)

  let renderer = null
  try {
    renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance'
    })
  } catch (err) {
    console.warn('[watercolorEngine] WebGL init failed, falling back', err)
    return null
  }

  renderer.setPixelRatio(dpr)
  renderer.setSize(width, height)
  renderer.setClearColor(0x000000, 0)
  const canvas = renderer.domElement
  canvas.style.width = '100%'
  canvas.style.height = '100%'
  canvas.style.display = 'block'
  canvas.style.pointerEvents = 'none'
  containerEl.appendChild(canvas)

  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const quadGeo = new THREE.PlaneGeometry(2, 2)

  const rtScale = 0.45
  const rtOpts = {
    type: THREE.UnsignedByteType,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    format: THREE.RGBAFormat,
    depthBuffer: false,
    stencilBuffer: false
  }

  let rtA = new THREE.WebGLRenderTarget(
    Math.max(128, Math.round(width * rtScale)),
    Math.max(128, Math.round(height * rtScale)),
    rtOpts
  )
  let rtB = rtA.clone()

  const simUniforms = {
    uPrev: { value: rtA.texture },
    uTexel: { value: new THREE.Vector2(1 / rtA.width, 1 / rtA.height) },
    uAspect: { value: width / Math.max(1, height) },
    uTime: { value: 0 },
    uBleed: { value: 0.011 },
    uDry: { value: 0.0052 },
    uMouse: { value: new THREE.Vector2(0.5, 0.5) },
    uPrevMouse: { value: new THREE.Vector2(0.5, 0.5) },
    uSplatActive: { value: 0 },
    uSplatRadius: { value: 0.075 },
    uSplatStrength: { value: 0.55 },
    uSplatColor: { value: new THREE.Vector3(0.32, 0.45, 0.72) }
  }

  const targetChap = CHAPTER_PALETTES.hero.map((c) => new THREE.Vector3(...c))
  const currentChap = CHAPTER_PALETTES.hero.map((c) => new THREE.Vector3(...c))

  const displayUniforms = {
    uFluid: { value: rtB.texture },
    uAspect: { value: width / Math.max(1, height) },
    uTime: { value: 0 },
    uScrollY: { value: 0 },
    uChapA: { value: currentChap[0] },
    uChapB: { value: currentChap[1] },
    uChapC: { value: currentChap[2] }
  }

  const simMaterial = new THREE.ShaderMaterial({
    vertexShader: VERTEX_SHADER,
    fragmentShader: SIM_FRAGMENT_SHADER,
    uniforms: simUniforms,
    depthTest: false,
    depthWrite: false
  })

  const displayMaterial = new THREE.ShaderMaterial({
    vertexShader: VERTEX_SHADER,
    fragmentShader: DISPLAY_FRAGMENT_SHADER,
    uniforms: displayUniforms,
    transparent: true,
    depthTest: false,
    depthWrite: false
  })

  const simScene = new THREE.Scene()
  simScene.add(new THREE.Mesh(quadGeo, simMaterial))

  const displayScene = new THREE.Scene()
  displayScene.add(new THREE.Mesh(quadGeo, displayMaterial))

  let disposed = false
  let contextLost = false
  let rafId = 0
  let lastTime = performance.now()
  let simAcc = 0
  let activeUntil = performance.now() + 3600
  let pointerDirty = false
  let mouseX = 0.5
  let mouseY = 0.5
  let prevMouseX = 0.5
  let prevMouseY = 0.5
  let hasPointer = false
  let colorCursor = 0
  let chapterLerping = false
  let targetScrollY = 0
  let currentScrollY = 0
  let scrollLerping = false
  let lastScrollSplashAt = 0
  let marginSideToggle = false
  const splashQueue = []

  // 初次加载播撒 4 朵轻柔莫兰迪水彩晕染
  splashQueue.push(
    { x: 0.14, y: 0.84, rgb: POINTER_MORANDI[0], radius: 0.13, strength: 0.48 },
    { x: 0.86, y: 0.78, rgb: POINTER_MORANDI[1], radius: 0.11, strength: 0.42 },
    { x: 0.74, y: 0.24, rgb: POINTER_MORANDI[2], radius: 0.12, strength: 0.40 },
    { x: 0.22, y: 0.20, rgb: POINTER_MORANDI[3], radius: 0.11, strength: 0.36 }
  )

  function wake(durationMs = 3000) {
    if (disposed || contextLost) return
    const target = performance.now() + durationMs
    if (target > activeUntil) activeUntil = target
    if (!rafId && !document.hidden) {
      lastTime = performance.now()
      rafId = requestAnimationFrame(loop)
    }
  }

  function stepSimulation() {
    simUniforms.uPrev.value = rtA.texture

    if (splashQueue.length > 0) {
      const s = splashQueue.shift()
      simUniforms.uSplatActive.value = 1
      simUniforms.uPrevMouse.value.set(s.x, s.y)
      simUniforms.uMouse.value.set(s.x, s.y)
      simUniforms.uSplatRadius.value = s.radius
      simUniforms.uSplatStrength.value = s.strength
      simUniforms.uSplatColor.value.set(s.rgb[0], s.rgb[1], s.rgb[2])
    } else if (pointerDirty) {
      const dist = Math.hypot(mouseX - prevMouseX, mouseY - prevMouseY)
      const rad = Math.min(0.11, Math.max(0.042, 0.045 + dist * 0.45))
      const c = POINTER_MORANDI[colorCursor]
      simUniforms.uSplatActive.value = 1
      simUniforms.uPrevMouse.value.set(prevMouseX, prevMouseY)
      simUniforms.uMouse.value.set(mouseX, mouseY)
      simUniforms.uSplatRadius.value = rad
      simUniforms.uSplatStrength.value = 0.56
      simUniforms.uSplatColor.value.set(c[0], c[1], c[2])
      prevMouseX = mouseX
      prevMouseY = mouseY
      pointerDirty = false
      colorCursor = (colorCursor + 1) % POINTER_MORANDI.length
    } else {
      simUniforms.uSplatActive.value = 0
    }

    renderer.setRenderTarget(rtB)
    renderer.render(simScene, camera)
    renderer.setRenderTarget(null)

    const tmp = rtA
    rtA = rtB
    rtB = tmp
    displayUniforms.uFluid.value = rtA.texture
  }

  function loop(now) {
    rafId = 0
    if (disposed || contextLost || document.hidden) return

    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
    lastTime = now
    simUniforms.uTime.value += dt
    displayUniforms.uTime.value += dt
    simAcc += dt

    if (chapterLerping) {
      let maxDelta = 0
      for (let i = 0; i < 3; i++) {
        currentChap[i].lerp(targetChap[i], 1 - Math.exp(-dt * 3.5))
        maxDelta = Math.max(maxDelta, currentChap[i].distanceTo(targetChap[i]))
      }
      if (maxDelta < 0.002) chapterLerping = false
    }

    if (scrollLerping) {
      currentScrollY += (targetScrollY - currentScrollY) * (1 - Math.exp(-dt * 7))
      displayUniforms.uScrollY.value = currentScrollY
      if (Math.abs(targetScrollY - currentScrollY) < 0.001) {
        currentScrollY = targetScrollY
        displayUniforms.uScrollY.value = currentScrollY
        scrollLerping = false
      }
    }

    // 固定 ~30fps 步长推进水彩扩散，确保 8-bit 纹理衰减丝滑且不占满 GPU
    const stepInterval = 1 / 30
    if (simAcc >= stepInterval || splashQueue.length > 0 || pointerDirty) {
      simAcc = Math.min(simAcc, stepInterval * 2) - stepInterval
      if (simAcc < 0) simAcc = 0
      stepSimulation()
    }

    renderer.render(displayScene, camera)

    if (now < activeUntil || splashQueue.length > 0 || pointerDirty || chapterLerping || scrollLerping) {
      rafId = requestAnimationFrame(loop)
    }
  }

  function onPointerMove(clientX, clientY) {
    const nx = clientX / Math.max(1, width)
    const ny = 1 - clientY / Math.max(1, height)
    if (!hasPointer) {
      prevMouseX = nx
      prevMouseY = ny
      mouseX = nx
      mouseY = ny
      hasPointer = true
      return
    }
    if (Math.hypot(nx - mouseX, ny - mouseY) < 0.005) return
    mouseX = nx
    mouseY = ny
    pointerDirty = true
    wake(3200)
  }

  function splash(nx, ny, hexOrRgb, radius = 0.14, strength = 0.62) {
    const rgb = Array.isArray(hexOrRgb) ? hexOrRgb : hexToNormRgb(hexOrRgb)
    splashQueue.push({
      x: Math.min(0.95, Math.max(0.05, nx)),
      y: Math.min(0.95, Math.max(0.05, ny)),
      rgb,
      radius,
      strength
    })
    wake(3600)
  }

  function setChapter(name) {
    const pal = CHAPTER_PALETTES[name] || CHAPTER_PALETTES.hero
    for (let i = 0; i < 3; i++) {
      targetChap[i].set(pal[i][0], pal[i][1], pal[i][2])
    }
    chapterLerping = true
    wake(2400)
  }

  function setScrollProgress(progress, velocity = 0) {
    if (disposed || contextLost) return
    const clamped = Math.min(1, Math.max(0, Number(progress) || 0))
    if (Math.abs(clamped - targetScrollY) > 0.0005) {
      targetScrollY = clamped
      scrollLerping = true
      wake(1800)
    }

    const now = performance.now()
    if (Math.abs(velocity) > 6 && now - lastScrollSplashAt > 420) {
      lastScrollSplashAt = now
      marginSideToggle = !marginSideToggle
      const nx = marginSideToggle ? 0.06 : 0.94
      const ny = velocity > 0 ? 0.24 : 0.76
      const c = POINTER_MORANDI[colorCursor]
      colorCursor = (colorCursor + 1) % POINTER_MORANDI.length
      splash(nx, ny, c, 0.11, 0.24)
    }
  }

  function resize() {
    if (disposed || contextLost) return
    width = window.innerWidth
    height = window.innerHeight
    dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    renderer.setPixelRatio(dpr)
    renderer.setSize(width, height)

    const aspect = width / Math.max(1, height)
    simUniforms.uAspect.value = aspect
    displayUniforms.uAspect.value = aspect

    const rtw = Math.max(128, Math.round(width * rtScale))
    const rth = Math.max(128, Math.round(height * rtScale))
    rtA.setSize(rtw, rth)
    rtB.setSize(rtw, rth)
    simUniforms.uTexel.value.set(1 / rtw, 1 / rth)

    renderer.render(displayScene, camera)
    wake(1200)
  }

  function onVisibilityChange() {
    if (document.hidden) {
      if (rafId) {
        cancelAnimationFrame(rafId)
        rafId = 0
      }
    } else {
      wake(1800)
    }
  }

  function onContextLost(e) {
    e.preventDefault()
    contextLost = true
    if (rafId) {
      cancelAnimationFrame(rafId)
      rafId = 0
    }
  }

  function onContextRestored() {
    contextLost = false
    wake(2400)
  }

  canvas.addEventListener('webglcontextlost', onContextLost)
  canvas.addEventListener('webglcontextrestored', onContextRestored)
  document.addEventListener('visibilitychange', onVisibilityChange)

  // 首帧立即渲染
  stepSimulation()
  renderer.render(displayScene, camera)
  wake(3600)

  return {
    onPointerMove,
    splash,
    setChapter,
    setScrollProgress,
    resize,
    dispose() {
      disposed = true
      if (rafId) cancelAnimationFrame(rafId)
      canvas.removeEventListener('webglcontextlost', onContextLost)
      canvas.removeEventListener('webglcontextrestored', onContextRestored)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      quadGeo.dispose()
      simMaterial.dispose()
      displayMaterial.dispose()
      rtA.dispose()
      rtB.dispose()
      renderer.dispose()
      if (canvas.parentNode === containerEl) {
        containerEl.removeChild(canvas)
      }
    }
  }
}
