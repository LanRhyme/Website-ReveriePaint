<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { gsap, createEditorialContext, isFineHoverPointer } from '../composables/useGsap.js'
import { useI18n } from '../composables/useI18n.js'
import heroCanvas from '../assets/shots/hero-canvas.webp'

const { t } = useI18n()

const heroRef = ref(null)
const stageRef = ref(null)
const plateRef = ref(null)
const shineRef = ref(null)

let tiltX = null
let tiltY = null
let ctx = null

function onPlateMouseMove(e) {
  if (!isFineHoverPointer(e) || !plateRef.value) return
  const rect = plateRef.value.getBoundingClientRect()
  const x = (e.clientX - rect.left) / rect.width - 0.5
  const y = (e.clientY - rect.top) / rect.height - 0.5

  tiltX?.(x * 4)
  tiltY?.(-y * 4)

  if (shineRef.value) {
    const sx = Math.round(((e.clientX - rect.left) / rect.width) * 100)
    const sy = Math.round(((e.clientY - rect.top) / rect.height) * 100)
    shineRef.value.style.background = `radial-gradient(circle at ${sx}% ${sy}%, rgba(255,255,255,0.12) 0%, transparent 56%)`
  }
}

function onPlateMouseLeave(e) {
  if (!isFineHoverPointer(e)) return
  tiltX?.(0)
  tiltY?.(0)
  if (shineRef.value) {
    shineRef.value.style.background = 'radial-gradient(circle at 50% 30%, rgba(255,255,255,0.04) 0%, transparent 56%)'
  }
}

function onBtnMouseMove(e) {
  if (!isFineHoverPointer(e)) return
  const btn = e.currentTarget
  const rect = btn.getBoundingClientRect()
  const dx = e.clientX - rect.left - rect.width / 2
  const dy = e.clientY - rect.top - rect.height / 2
  gsap.to(btn, { x: dx * 0.14, y: dy * 0.14, duration: 0.28, ease: 'power2.out' })
}

function onBtnMouseLeave(e) {
  if (!e?.currentTarget) return
  if (!isFineHoverPointer(e)) {
    gsap.set(e.currentTarget, { x: 0, y: 0 })
    return
  }
  gsap.to(e.currentTarget, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.6)' })
}

onMounted(() => {
  if (!heroRef.value) return

  ctx = createEditorialContext(heroRef.value, (reduced) => {
    if (reduced) return

    if (plateRef.value) {
      tiltX = gsap.quickTo(plateRef.value, 'rotationY', { duration: 0.85, ease: 'power3.out' })
      tiltY = gsap.quickTo(plateRef.value, 'rotationX', { duration: 0.85, ease: 'power3.out' })
      gsap.set(plateRef.value, { transformPerspective: 1600, transformStyle: 'preserve-3d' })
    }

    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
    tl.fromTo(
      '.hero-title .hero-line',
      { yPercent: 105, opacity: 0 },
      { yPercent: 0, opacity: 1, duration: 0.85, stagger: 0.08 }
    )
      .fromTo(
        '.hero-sub, .hero-actions, .hero-colophon',
        { y: 14, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.72, stagger: 0.06 },
        '-=0.52'
      )
      .fromTo(
        '.hero-plate-veil',
        { clipPath: 'inset(0 0 10% 0)', scale: 1.02, opacity: 0.2 },
        { clipPath: 'inset(0 0 0% 0)', scale: 1, opacity: 1, duration: 0.95, ease: 'power4.out' },
        '-=0.68'
      )

    if (stageRef.value && window.innerWidth > 960) {
      gsap.to(stageRef.value, {
        y: 18,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.value,
          start: 'top top',
          end: 'bottom top',
          scrub: 1.1
        }
      })
    }
  })
})

onUnmounted(() => {
  ctx?.revert()
})
</script>

<template>
  <section id="top" ref="heroRef" class="hero">
    <div class="shell hero-grid">
      <div class="hero-copy">
        <h1 class="hero-title">
          <span class="line-clip"><span class="hero-line">{{ t('hero.titleLine1') }}</span></span>
          <span class="line-clip"><em class="hero-line">{{ t('hero.titleLine2') }}</em></span>
        </h1>

        <p class="hero-sub">{{ t('hero.sub') }}</p>

        <div class="hero-actions">
          <a class="btn btn-primary" href="/download/" @mousemove="onBtnMouseMove" @mouseleave="onBtnMouseLeave">
            {{ t('hero.downloadApk') }}
            <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true">
              <path d="M4 12 L12 4 M6 4 h6 v6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </a>
          <a class="btn btn-quiet" href="/docs/">{{ t('hero.docs') }}</a>
          <a class="btn btn-quiet" href="https://github.com/LanRhyme/ReveriePaint" target="_blank" rel="noopener">
            {{ t('hero.source') }}
          </a>
        </div>

        <p class="hero-colophon">{{ t('hero.colophon') }}</p>
      </div>

      <div ref="stageRef" class="hero-stage">
        <figure class="hero-plate">
          <div ref="plateRef" class="plate" @mousemove="onPlateMouseMove" @mouseleave="onPlateMouseLeave">
            <div class="plate-img hero-plate-img hero-plate-veil">
              <div ref="shineRef" class="plate-shine" aria-hidden="true"></div>
              <img :src="heroCanvas" :alt="t('hero.deviceAlt')" fetchpriority="high" decoding="async" />
            </div>
          </div>
        </figure>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  padding-top: calc(var(--nav-h) + clamp(36px, 6.5vh, 72px));
  padding-bottom: clamp(56px, 8vh, 96px);
  overflow: hidden;
}

.hero-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.24fr);
  gap: clamp(32px, 4.5vw, 64px);
  align-items: center;
}

.line-clip {
  display: block;
  overflow: hidden;
  padding-bottom: 0.08em;
  margin-bottom: -0.08em;
}

.hero-line {
  display: block;
}

.hero-title {
  font-family: var(--font-display);
  font-size: clamp(2rem, 3.1vw, 2.75rem);
  line-height: 1.18;
  letter-spacing: -0.025em;
  font-weight: 400;
  color: var(--ink-soft);
}
.hero-title em {
  font-style: normal;
  font-weight: 600;
  color: var(--ink);
}

.hero-sub {
  margin-top: 20px;
  max-width: 34em;
  font-size: 0.9375rem;
  line-height: 1.84;
  color: var(--ink-mid);
}

.hero-actions {
  margin-top: 28px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 0.875rem;
  font-weight: 500;
  padding: 12px 20px;
  border-radius: 3px;
  will-change: transform;
  transition: background var(--dur-fast), color var(--dur-fast), border-color var(--dur-fast);
}
.btn svg {
  transition: transform var(--dur-fast) var(--ease-out-expo);
}
.btn-primary {
  background: var(--ui-900);
  color: var(--paper);
}
.btn-quiet {
  color: var(--ink-soft);
  border: 1px solid var(--line-strong);
  background: rgba(255, 255, 255, 0.28);
}
@media (hover: hover) and (pointer: fine) {
  .btn-primary:hover {
    background: var(--ink-soft);
  }
  .btn-primary:hover svg {
    transform: translate(2px, -2px);
  }
  .btn-quiet:hover {
    color: var(--ink);
    border-color: var(--ink);
    background: rgba(255, 255, 255, 0.56);
  }
}

.hero-colophon {
  margin-top: 28px;
  padding-top: 16px;
  border-top: 1px solid var(--line);
  font-family: var(--font-mono);
  font-size: 0.6875rem;
  letter-spacing: 0.04em;
  line-height: 1.6;
  color: var(--ink-mid);
}

.hero-stage {
  will-change: transform;
}

.hero-plate-img {
  aspect-ratio: 1024 / 724;
  border-radius: 4px;
  background: var(--ui-900);
  box-shadow: var(--shadow-l);
  will-change: transform;
}
.plate-shine {
  position: absolute;
  inset: 0;
  z-index: 2;
  pointer-events: none;
  background: radial-gradient(circle at 50% 30%, rgba(255, 255, 255, 0.04) 0%, transparent 56%);
  transition: background 0.15s ease-out;
  mix-blend-mode: overlay;
}
.hero-plate-img img {
  pointer-events: none;
  user-select: none;
  -webkit-user-select: none;
}

@media (max-width: 960px) {
  .hero-grid {
    grid-template-columns: minmax(0, 1fr);
    row-gap: 32px;
  }
  .hero-title {
    font-size: clamp(2rem, 5.8vw, 3rem);
  }
  .hero-sub {
    max-width: 44em;
  }
}

@media (max-width: 680px) {
  .hero {
    padding-top: calc(var(--nav-h) + 24px);
    padding-bottom: 40px;
  }
  .hero-title {
    font-size: clamp(1.85rem, 8vw, 2.4rem);
    line-height: 1.22;
  }
  .hero-sub {
    font-size: 0.90625rem;
    line-height: 1.78;
  }
  .hero-actions .btn {
    justify-content: center;
    min-height: 44px;
    padding: 10px 15px;
  }
  .hero-actions .btn-primary {
    flex: 1 1 100%;
  }
  .hero-actions .btn-quiet {
    flex: 1 1 calc(50% - 4px);
  }
  .hero-plate-img {
    box-shadow: var(--shadow-m);
  }
}
</style>
