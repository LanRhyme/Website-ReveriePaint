<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { gsap, createEditorialContext, isFineHoverPointer } from '../composables/useGsap.js'
import { emitPigmentSplash } from '../composables/useAtelierBus.js'
import { useI18n } from '../composables/useI18n.js'
import brushStudio from '../assets/shots/brush-studio.webp'
import brushStudioEn from '../assets/shots/brush-studio-en.webp'
import stylusSettings from '../assets/shots/stylus-settings.webp'
import stylusSettingsEn from '../assets/shots/stylus-settings-en.webp'
import creationStats from '../assets/shots/creation-stats.webp'
import creationStatsEn from '../assets/shots/creation-stats-en.webp'

const { t, isZh } = useI18n()

const TAG_SPLASH_COLORS = ['#8f6848', '#7f95a8', '#8e9c7f']

const blocks = computed(() => {
  const list = t('features.blocks') || []
  const zh = isZh.value
  const media = [
    { id: 'bench', img: zh ? brushStudio : brushStudioEn, flip: false },
    { id: 'pen', img: zh ? stylusSettings : stylusSettingsEn, flip: true },
    { id: 'stats', img: zh ? creationStats : creationStatsEn, flip: false }
  ]
  return media.map((m, idx) => ({
    ...m,
    num: String(idx + 1).padStart(2, '0'),
    splashColor: TAG_SPLASH_COLORS[idx % TAG_SPLASH_COLORS.length],
    ...(list[idx] || {})
  }))
})

const sectionRef = ref(null)
let ctx = null

function onTagEnter(e, color) {
  if (!isFineHoverPointer(e)) return
  const nx = e.clientX / Math.max(1, window.innerWidth)
  const ny = 1 - e.clientY / Math.max(1, window.innerHeight)
  emitPigmentSplash(nx, ny, color, 0.085, 0.28)
}

function onPlateMouseMove(e) {
  if (!isFineHoverPointer(e)) return
  const el = e.currentTarget
  const rect = el.getBoundingClientRect()
  const x = (e.clientX - rect.left) / rect.width - 0.5
  const y = (e.clientY - rect.top) / rect.height - 0.5
  gsap.to(el, {
    rotationY: x * 3,
    rotationX: -y * 3,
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
  if (!sectionRef.value) return

  ctx = createEditorialContext(sectionRef.value, (reduced) => {
    if (reduced) return

    const desktop = window.innerWidth > 960

    gsap.fromTo(
      '.atelier-head',
      { y: 18, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.65,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.atelier-head', start: 'top 90%', once: true }
      }
    )

    sectionRef.value.querySelectorAll('.feat-row').forEach((row) => {
      const veil = row.querySelector('.plate-veil')
      const plate = row.querySelector('.feat-plate')
      const copy = row.querySelector('.feat-copy')

      if (veil) {
        gsap.fromTo(
          veil,
          { y: 18, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            ease: 'power3.out',
            scrollTrigger: { trigger: row, start: 'top 88%', once: true }
          }
        )
      }

      if (copy) {
        gsap.fromTo(
          copy,
          { opacity: 0 },
          {
            opacity: 1,
            duration: 0.65,
            ease: 'power3.out',
            scrollTrigger: { trigger: row, start: 'top 88%', once: true }
          }
        )
      }

      if (desktop) {
        if (plate) {
          gsap.fromTo(
            plate,
            { y: 28 },
            {
              y: -28,
              ease: 'none',
              scrollTrigger: {
                trigger: row,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.85
              }
            }
          )
        }

        if (copy) {
          gsap.fromTo(
            copy,
            { y: -14 },
            {
              y: 14,
              ease: 'none',
              scrollTrigger: {
                trigger: row,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.9
              }
            }
          )
        }
      }
    })
  })
})

onUnmounted(() => {
  ctx?.revert()
})
</script>

<template>
  <section id="features" ref="sectionRef" class="features">
    <div class="shell">
      <header class="atelier-head">
        <h2 class="h-editorial">{{ t('features.title') }}</h2>
        <p class="lede atelier-sub">{{ t('features.sub') }}</p>
      </header>

      <div class="feat-list">
        <article
          v-for="b in blocks"
          :key="b.id"
          class="feat-row"
          :class="{ 'is-flip': b.flip }"
        >
          <div class="feat-plate">
            <div class="plate" @mousemove="onPlateMouseMove" @mouseleave="onPlateMouseLeave">
              <div class="plate-img plate-veil shot-ratio">
                <img :src="b.img" :alt="b.alt" loading="lazy" decoding="async" />
              </div>
            </div>
          </div>

          <div class="feat-copy">
            <div class="feat-meta">
              <span class="feat-num tabular">{{ b.num }}</span>
              <span class="feat-sep" aria-hidden="true">/</span>
              <span class="feat-label">{{ b.label }}</span>
            </div>
            <h3 class="h-block">{{ b.title }}</h3>
            <p class="body-text">{{ b.body }}</p>
            <ul class="tag-line">
              <li
                v-for="(tag, ti) in b.tags"
                :key="ti"
                @mouseenter="onTagEnter($event, b.splashColor)"
              >{{ tag }}</li>
            </ul>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.features {
  position: relative;
  padding-block: var(--sec-air);
}

.feat-list {
  display: flex;
  flex-direction: column;
  gap: clamp(80px, 11.5vh, 144px);
}

.feat-row {
  display: grid;
  grid-template-columns: minmax(0, 1.48fr) minmax(0, 0.92fr);
  gap: clamp(36px, 5vw, 84px);
  align-items: center;
}

.feat-row.is-flip {
  grid-template-columns: minmax(0, 0.92fr) minmax(0, 1.48fr);
}
.feat-row.is-flip .feat-plate {
  order: 2;
}
.feat-row.is-flip .feat-copy {
  order: 1;
}

.feat-plate {
  will-change: transform;
}

.shot-ratio {
  aspect-ratio: 1024 / 724;
  overflow: hidden;
  background: var(--ui-900);
  box-shadow: var(--shadow-m);
}
.shot-ratio img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.feat-copy {
  max-width: 44ch;
  will-change: transform;
}

.feat-meta {
  display: flex;
  align-items: baseline;
  gap: 10px;
  margin-bottom: 12px;
}

.feat-num {
  font-family: var(--font-display);
  font-size: 1.375rem;
  line-height: 1;
  color: var(--ink-ghost);
}

.feat-sep {
  font-family: var(--font-mono);
  font-size: 0.6875rem;
  color: var(--line-strong);
}

.feat-label {
  font-family: var(--font-mono);
  font-size: 0.6875rem;
  letter-spacing: 0.08em;
  color: var(--accent);
}

.feat-copy h3 {
  color: var(--ink);
}
.feat-copy .body-text {
  margin-top: 14px;
}

.tag-line {
  margin-top: 22px;
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.tag-line li {
  font-size: 0.78125rem;
  line-height: 1.4;
  color: var(--ink-soft);
  padding: 5px 11px;
  border-radius: 2px;
  border: 1px solid var(--line);
  background: rgba(255, 255, 255, 0.34);
  transition: border-color var(--dur-fast), background var(--dur-fast), color var(--dur-fast);
}
@media (hover: hover) and (pointer: fine) {
  .tag-line li:hover {
    border-color: var(--accent);
    background: rgba(255, 255, 255, 0.62);
    color: var(--ink);
  }
}

@media (max-width: 960px) {
  .feat-plate,
  .feat-copy {
    will-change: auto;
  }
}

@media (max-width: 860px) {
  .features {
    padding: 44px 0 60px;
  }
  .feat-list {
    gap: 52px;
  }
  .feat-row,
  .feat-row.is-flip {
    grid-template-columns: minmax(0, 1fr);
    row-gap: 20px;
  }
  .feat-row.is-flip .feat-plate {
    order: 0;
  }
  .feat-row.is-flip .feat-copy {
    order: 1;
  }
  .feat-copy {
    max-width: 100%;
  }
}
</style>
