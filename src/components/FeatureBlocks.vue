<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { gsap, createEditorialContext, isFineHoverPointer } from '../composables/useGsap.js'
import { useI18n } from '../composables/useI18n.js'
import brushStudio from '../assets/shots/brush-studio.webp'
import brushStudioEn from '../assets/shots/brush-studio-en.webp'
import stylusSettings from '../assets/shots/stylus-settings.webp'
import stylusSettingsEn from '../assets/shots/stylus-settings-en.webp'
import creationStats from '../assets/shots/creation-stats.webp'
import creationStatsEn from '../assets/shots/creation-stats-en.webp'

const { t, isZh } = useI18n()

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
    ...(list[idx] || {})
  }))
})

const sectionRef = ref(null)
let ctx = null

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

    gsap.fromTo(
      '.atelier-head',
      { y: 18, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.75,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.atelier-head', start: 'top 86%', once: true }
      }
    )

    sectionRef.value.querySelectorAll('.feat-row').forEach((row) => {
      const veil = row.querySelector('.plate-veil')
      const copy = row.querySelector('.feat-copy')

      if (veil) {
        gsap.fromTo(
          veil,
          { clipPath: 'inset(0 0 12% 0)', opacity: 0.3 },
          {
            clipPath: 'inset(0 0 0% 0)',
            opacity: 1,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: { trigger: row, start: 'top 84%', once: true }
          }
        )
      }

      if (copy) {
        gsap.fromTo(
          copy,
          { y: 18, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: { trigger: row, start: 'top 82%', once: true }
          }
        )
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
            <span class="feat-label">{{ b.label }}</span>
            <h3 class="h-block">{{ b.title }}</h3>
            <p class="body-text">{{ b.body }}</p>
            <ul class="tag-line">
              <li v-for="(tag, ti) in b.tags" :key="ti">{{ tag }}</li>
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
  gap: clamp(64px, 9.5vh, 112px);
}

.feat-row {
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
  gap: clamp(32px, 5vw, 68px);
  align-items: center;
}

.feat-row.is-flip {
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr);
}
.feat-row.is-flip .feat-plate {
  order: 2;
}
.feat-row.is-flip .feat-copy {
  order: 1;
}

.shot-ratio {
  aspect-ratio: 1024 / 724;
  background: var(--ui-900);
  box-shadow: var(--shadow-m);
}
.shot-ratio img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.feat-copy {
  max-width: 40ch;
}

.feat-label {
  display: block;
  font-family: var(--font-mono);
  font-size: 0.6875rem;
  letter-spacing: 0.08em;
  color: var(--accent);
  margin-bottom: 10px;
}

.feat-copy h3 {
  color: var(--ink);
}
.feat-copy .body-text {
  margin-top: 14px;
}

.tag-line {
  margin-top: 20px;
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
