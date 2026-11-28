<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { gsap, ScrollTrigger, createEditorialContext, isFineHoverPointer } from '../composables/useGsap.js'
import { headerDarkRef } from '../composables/useAtelierBus.js'
import { useI18n } from '../composables/useI18n.js'
import colorReference from '../assets/shots/color-reference.webp'
import colorReferenceEn from '../assets/shots/color-reference-en.webp'

const { t, isZh } = useI18n()

const colorReferenceSrc = computed(() => (isZh.value ? colorReference : colorReferenceEn))
const showcase = computed(() => t('toolkit.showcase') || {})
const windows = computed(() => t('toolkit.colors') || [])
const specs = computed(() => t('toolkit.specs') || [])

const sectionRef = ref(null)
const darkBandRef = ref(null)

let headerTrigger = null
let ctx = null

function onPlateMouseMove(e) {
  if (!isFineHoverPointer(e)) return
  const el = e.currentTarget
  const rect = el.getBoundingClientRect()
  const x = (e.clientX - rect.left) / rect.width - 0.5
  const y = (e.clientY - rect.top) / rect.height - 0.5
  gsap.to(el, {
    rotationY: x * 2.2,
    rotationX: -y * 2.2,
    duration: 0.55,
    ease: 'power2.out',
    transformPerspective: 1600
  })
}

function onPlateMouseLeave(e) {
  if (!e?.currentTarget) return
  if (!isFineHoverPointer(e)) {
    gsap.set(e.currentTarget, { rotationY: 0, rotationX: 0 })
    return
  }
  gsap.to(e.currentTarget, { rotationY: 0, rotationX: 0, duration: 0.8, ease: 'power3.out' })
}

onMounted(() => {
  if (darkBandRef.value) {
    headerTrigger = ScrollTrigger.create({
      trigger: darkBandRef.value,
      start: 'top 68px',
      end: 'bottom 68px',
      onEnter: () => { headerDarkRef.value = true },
      onEnterBack: () => { headerDarkRef.value = true },
      onLeave: () => { headerDarkRef.value = false },
      onLeaveBack: () => { headerDarkRef.value = false }
    })
  }

  if (sectionRef.value) {
    ctx = createEditorialContext(sectionRef.value, (reduced) => {
      if (reduced) return

      gsap.fromTo(
        '.windows-canvas-col .plate-veil',
        { y: 16, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: { trigger: '.windows-stage', start: 'top 86%', once: true }
        }
      )

      gsap.fromTo(
        '.window-note',
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.06,
          ease: 'power3.out',
          scrollTrigger: { trigger: '.windows-notes', start: 'top 88%', once: true }
        }
      )

      gsap.fromTo(
        '.spec-cell',
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          stagger: 0.05,
          ease: 'power3.out',
          scrollTrigger: { trigger: '.spec-grid', start: 'top 88%', once: true }
        }
      )
    })
  }
})

onUnmounted(() => {
  headerTrigger?.kill()
  headerDarkRef.value = false
  ctx?.revert()
})
</script>

<template>
  <section id="toolkit" ref="sectionRef" class="toolkit">
    <div ref="darkBandRef" class="band-dark">
      <div class="shell band-inner">
        <header class="atelier-head">
          <h2 class="h-editorial">{{ t('toolkit.title') }}</h2>
          <p class="atelier-sub lede">{{ t('toolkit.sub') }}</p>
        </header>

        <div class="windows-stage">
          <div class="windows-canvas-col">
            <div class="plate" @mousemove="onPlateMouseMove" @mouseleave="onPlateMouseLeave">
              <div class="plate-img plate-veil showcase-img">
                <img :src="colorReferenceSrc" :alt="showcase.alt" loading="lazy" decoding="async" />
              </div>
            </div>
          </div>

          <div class="windows-notes">
            <article v-for="(w, i) in windows" :key="i" class="window-note">
              <span class="note-index tabular">{{ String(i + 1).padStart(2, '0') }}</span>
              <div class="note-body">
                <h3>{{ w.title }}</h3>
                <p>{{ w.desc }}</p>
              </div>
            </article>
          </div>
        </div>
      </div>
    </div>

    <div class="shell">
      <div class="spec-section">
        <div class="spec-layout">
          <div class="spec-aside">
            <h2 class="h-editorial">{{ t('toolkit.specsTitle') }}</h2>
            <p class="lede spec-sub">{{ t('toolkit.specsSub') }}</p>
          </div>

          <div class="spec-grid">
            <article v-for="(s, idx) in specs" :key="idx" class="spec-cell">
              <span class="spec-index tabular">{{ String(idx + 1).padStart(2, '0') }}</span>
              <h3>{{ s.title }}</h3>
              <p>{{ s.desc }}</p>
            </article>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.toolkit {
  position: relative;
}

.band-dark {
  padding-block: var(--sec-air);
  background: radial-gradient(120% 90% at 50% -10%, #241f1b 0%, #191613 62%, #14110f 100%);
}
.band-inner {
  position: relative;
}

/* ── 宽屏暗房左右构图：左画布粘性停靠 + 右侧说明列表 ── */
.windows-stage {
  display: grid;
  grid-template-columns: minmax(0, 1.42fr) minmax(0, 0.88fr);
  gap: clamp(32px, 4vw, 64px);
  align-items: start;
}

.windows-canvas-col {
  position: sticky;
  top: calc(var(--nav-h) + 28px);
}

.windows-canvas-col .plate::before {
  filter: invert(1);
  opacity: 0.2;
}

.showcase-img {
  position: relative;
  aspect-ratio: 1024 / 724;
  background: #14110f;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.48);
}
.showcase-img img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.windows-notes {
  display: flex;
  flex-direction: column;
  border-top: 1px solid rgba(239, 233, 223, 0.16);
}

.window-note {
  border-bottom: 1px solid rgba(239, 233, 223, 0.12);
  display: grid;
  grid-template-columns: 34px minmax(0, 1fr);
  gap: 14px;
  align-items: baseline;
  padding: clamp(18px, 2.3vh, 26px) 4px;
}

.note-index {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  letter-spacing: 0.1em;
  color: var(--ui-text-dim);
}

.note-body h3 {
  font-size: 1rem;
  font-weight: 500;
  color: #efe9df;
}

.note-body p {
  margin-top: 8px;
  font-size: 0.875rem;
  line-height: 1.78;
  color: var(--ui-text-dim);
}

/* ── 左粘性导语 + 右 2×3 规格网格 ──────────────── */
.spec-section {
  padding-block: var(--sec-air);
}

.spec-layout {
  display: grid;
  grid-template-columns: minmax(0, 0.72fr) minmax(0, 1.28fr);
  gap: clamp(32px, 5vw, 84px);
  align-items: start;
  border-top: 1px solid var(--ink);
  padding-top: clamp(28px, 4vh, 44px);
}

.spec-aside {
  position: sticky;
  top: calc(var(--nav-h) + 40px);
}

.spec-aside .h-editorial {
  max-width: 11em;
}

.spec-sub {
  margin-top: 18px;
  max-width: 28em;
}

.spec-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: clamp(28px, 3.5vw, 52px);
  row-gap: 0;
}

.spec-cell {
  padding-block: 24px;
  border-top: 1px solid var(--line);
  transition: border-color var(--dur-fast);
}

.spec-cell:nth-child(-n + 2) {
  border-top-color: var(--ink);
}

@media (hover: hover) and (pointer: fine) {
  .spec-cell:hover {
    border-top-color: var(--ink);
  }
}

.spec-index {
  display: block;
  font-family: var(--font-mono);
  font-size: 0.6875rem;
  letter-spacing: 0.14em;
  color: var(--accent);
  margin-bottom: 10px;
}

.spec-cell h3 {
  font-size: 1rem;
  font-weight: 500;
  color: var(--ink);
}
.spec-cell p {
  margin-top: 8px;
  font-size: 0.875rem;
  line-height: 1.82;
  color: var(--ink-mid);
}

@media (max-width: 1024px) {
  .windows-stage {
    grid-template-columns: minmax(0, 1fr);
    gap: 28px;
  }
  .windows-canvas-col {
    position: static;
  }
  .spec-layout {
    grid-template-columns: minmax(0, 1fr);
    gap: 32px;
  }
  .spec-aside {
    position: static;
  }
  .spec-aside .h-editorial {
    max-width: 100%;
  }
}

@media (max-width: 680px) {
  .band-dark {
    padding: 48px 0 52px;
  }
  .window-note {
    padding: 16px 10px;
    grid-template-columns: 28px minmax(0, 1fr);
    gap: 10px;
  }
  .spec-section {
    padding: 48px 0 40px;
  }
  .spec-grid {
    grid-template-columns: minmax(0, 1fr);
  }
  .spec-cell {
    padding-block: 18px;
    border-top-color: var(--line);
  }
  .spec-cell:first-child {
    border-top-color: var(--ink);
  }
}
</style>
