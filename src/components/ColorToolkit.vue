<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { gsap, ScrollTrigger, createEditorialContext, isFineHoverPointer } from '../composables/useGsap.js'
import { useI18n } from '../composables/useI18n.js'
import { headerDarkRef } from '../composables/useAtelierBus.js'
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
    rotationY: x * 2.5,
    rotationX: -y * 2.5,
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
        '.windows-stage .plate-veil',
        { clipPath: 'inset(0 0 12% 0)', opacity: 0.35 },
        {
          clipPath: 'inset(0 0 0% 0)',
          opacity: 1,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: { trigger: '.windows-stage', start: 'top 84%', once: true }
        }
      )

      gsap.fromTo(
        '.window-note',
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.07,
          ease: 'power3.out',
          scrollTrigger: { trigger: '.windows-notes', start: 'top 86%', once: true }
        }
      )

      gsap.fromTo(
        '.spec-cell',
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.05,
          ease: 'power3.out',
          scrollTrigger: { trigger: '.spec-grid', start: 'top 86%', once: true }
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
          <div class="plate" @mousemove="onPlateMouseMove" @mouseleave="onPlateMouseLeave">
            <div class="plate-img plate-veil showcase-img">
              <img :src="colorReferenceSrc" :alt="showcase.alt" loading="lazy" decoding="async" />
            </div>
          </div>

          <div class="windows-notes">
            <article v-for="(w, i) in windows" :key="i" class="window-note">
              <h3>{{ w.title }}</h3>
              <p>{{ w.desc }}</p>
            </article>
          </div>
        </div>
      </div>
    </div>

    <div class="shell">
      <div class="spec-section">
        <header class="atelier-head">
          <h2 class="h-editorial">{{ t('toolkit.specsTitle') }}</h2>
          <p class="atelier-sub lede">{{ t('toolkit.specsSub') }}</p>
        </header>

        <div class="spec-grid">
          <article v-for="(s, idx) in specs" :key="idx" class="spec-cell">
            <h3>{{ s.title }}</h3>
            <p>{{ s.desc }}</p>
          </article>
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

/* ── 居中 880px 悬浮快捷窗口主视觉 + 同宽 2×2 说明 ── */
.windows-stage {
  max-width: 880px;
  margin-inline: auto;
}

.windows-stage .plate::before {
  filter: invert(1);
  opacity: 0.2;
}
.showcase-img {
  aspect-ratio: 1024 / 724;
  background: #14110f;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
}
.showcase-img img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.windows-notes {
  margin-top: clamp(28px, 4vh, 44px);
  padding-top: 24px;
  border-top: 1px solid rgba(239, 233, 223, 0.2);
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px 44px;
}

.window-note h3 {
  font-size: 0.9375rem;
  font-weight: 500;
  color: #efe9df;
}
.window-note p {
  margin-top: 8px;
  font-size: 0.84375rem;
  line-height: 1.78;
  color: var(--ui-text-dim);
}

/* ── 3×2 紧凑发丝线规格矩阵 ─────────────────── */
.spec-section {
  padding-top: var(--sec-air);
  padding-bottom: clamp(40px, 5.5vh, 64px);
}

.spec-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  column-gap: clamp(24px, 3vw, 44px);
  row-gap: 0;
}

.spec-cell {
  padding-block: 22px;
  border-top: 1px solid var(--line);
}
.spec-cell:nth-child(-n + 3) {
  border-top-color: var(--ink);
}

.spec-cell h3 {
  font-size: 0.9375rem;
  font-weight: 500;
  color: var(--ink);
}
.spec-cell p {
  margin-top: 8px;
  font-size: 0.84375rem;
  line-height: 1.8;
  color: var(--ink-mid);
}

@media (max-width: 960px) {
  .spec-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .spec-cell:nth-child(-n + 3) {
    border-top-color: var(--line);
  }
  .spec-cell:nth-child(-n + 2) {
    border-top-color: var(--ink);
  }
}

@media (max-width: 680px) {
  .band-dark {
    padding: 48px 0 52px;
  }
  .windows-notes {
    grid-template-columns: minmax(0, 1fr);
    gap: 20px;
    padding-top: 20px;
  }
  .window-note + .window-note {
    padding-top: 18px;
    border-top: 1px solid rgba(239, 233, 223, 0.1);
  }
  .spec-section {
    padding: 44px 0 36px;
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
