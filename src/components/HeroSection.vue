<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { gsap, createEditorialContext, isFineHoverPointer } from '../composables/useGsap.js'
import { useI18n } from '../composables/useI18n.js'
import heroCanvas from '../assets/shots/hero-canvas.webp'

const { t, currentLang } = useI18n()

const docsHref = computed(() => (currentLang.value === 'en' ? '/docs/en/' : '/docs/'))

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
        '.hero-sub, .hero-actions, .hero-foot-rail',
        { y: 14, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.72, stagger: 0.06 },
        '-=0.52'
      )
      .fromTo(
        '.hero-plate-veil',
        { y: 16, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.85, ease: 'power3.out' },
        '-=0.62'
      )

    if (window.innerWidth > 960) {
      const scrubCfg = {
        trigger: heroRef.value,
        start: 'top top',
        end: 'bottom top',
        scrub: 0.9
      }

      gsap.to('.hero-copy', {
        y: -48,
        opacity: 0.25,
        ease: 'none',
        scrollTrigger: scrubCfg
      })

      if (stageRef.value) {
        gsap.to(stageRef.value, {
          y: 34,
          ease: 'none',
          scrollTrigger: scrubCfg
        })
      }

      gsap.to('.hero-foot-rail', {
        opacity: 0,
        y: -12,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.value,
          start: 'top top',
          end: '35% top',
          scrub: 0.6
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
    <div class="shell hero-shell">
      <div class="hero-grid">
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
            <a class="btn btn-quiet" :href="docsHref">{{ t('hero.docs') }}</a>
            <a class="btn btn-quiet" href="https://github.com/LanRhyme/ReveriePaint" target="_blank" rel="noopener">
              {{ t('hero.source') }}
            </a>
          </div>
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

      <div class="hero-foot-rail">
        <p class="hero-colophon">{{ t('hero.colophon') }}</p>
        <div class="hero-scroll-cue" aria-hidden="true">
          <span class="cue-line"><span></span></span>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  min-height: min(94svh, 940px);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding-top: calc(var(--nav-h) + clamp(36px, 6vh, 72px));
  padding-bottom: clamp(28px, 4.5vh, 48px);
  overflow-x: clip;
}

.hero-shell {
  display: flex;
  flex-direction: column;
  flex: 1 0 auto;
}

.hero-grid {
  display: grid;
  grid-template-columns: minmax(0, 0.88fr) minmax(0, 1.38fr);
  gap: clamp(36px, 4.5vw, 76px);
  align-items: center;
  margin-block: auto;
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
  font-size: clamp(2.35rem, 3.85vw, 4.1rem);
  line-height: 1.12;
  letter-spacing: -0.03em;
  font-weight: 400;
  color: var(--ink-soft);
}
.hero-title em {
  font-style: normal;
  font-weight: 600;
  color: var(--ink);
}

.hero-sub {
  margin-top: 22px;
  max-width: 36em;
  font-size: clamp(0.9375rem, 1.05vw, 1.0625rem);
  line-height: 1.84;
  color: var(--ink-mid);
}

.hero-actions {
  margin-top: 30px;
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

.hero-foot-rail {
  margin-top: clamp(32px, 5vh, 56px);
  padding-top: 18px;
  border-top: 1px solid var(--line);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
}

.hero-colophon {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  letter-spacing: 0.05em;
  line-height: 1.6;
  color: var(--ink-mid);
}

.hero-scroll-cue {
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

.cue-line {
  position: relative;
  display: block;
  width: 1px;
  height: 28px;
  background: var(--line-strong);
  overflow: hidden;
}

.cue-line span {
  position: absolute;
  inset: 0 0 auto 0;
  height: 12px;
  background: var(--ink);
  animation: cueDrop 2.2s var(--ease-out-expo) infinite;
}

@keyframes cueDrop {
  0% {
    transform: translateY(-100%);
    opacity: 0;
  }
  30% {
    opacity: 1;
  }
  100% {
    transform: translateY(240%);
    opacity: 0;
  }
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
  overflow: hidden;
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
  width: 100%;
  height: 100%;
  object-fit: contain;
  pointer-events: none;
  user-select: none;
  -webkit-user-select: none;
}

@media (max-width: 960px) {
  .hero {
    min-height: auto;
  }
  .hero-grid {
    grid-template-columns: minmax(0, 1fr);
    row-gap: 32px;
    margin-block: 0;
  }
  .hero-title {
    font-size: clamp(2rem, 5.8vw, 3rem);
  }
  .hero-sub {
    max-width: 44em;
  }
  .hero-scroll-cue {
    display: none;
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
