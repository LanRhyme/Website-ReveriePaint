<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { gsap, createEditorialContext } from '../composables/useGsap.js'
import { useI18n } from '../composables/useI18n.js'

const { t } = useI18n()
const pillars = computed(() => t('origin.pillars') || [])
const originRef = ref(null)
let ctx = null

onMounted(() => {
  if (!originRef.value) return
  ctx = createEditorialContext(originRef.value, (reduced) => {
    if (reduced) return
    gsap.fromTo(
      '.origin-pillar',
      { opacity: 0, y: 12 },
      {
        opacity: 1,
        y: 0,
        duration: 0.55,
        stagger: 0.06,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.origin-pillars', start: 'top 90%', once: true }
      }
    )
  })
})

onUnmounted(() => {
  ctx?.revert()
})
</script>

<template>
  <section id="origin" ref="originRef" class="origin">
    <div class="shell">
      <header class="atelier-head">
        <h2 class="h-editorial">{{ t('origin.title') }}</h2>
        <p class="atelier-sub lede">{{ t('origin.sub') }}</p>
      </header>

      <div class="origin-pillars">
        <article v-for="(p, i) in pillars" :key="i" class="origin-pillar">
          <span class="pillar-num tabular" aria-hidden="true">{{ String(i + 1).padStart(2, '0') }}</span>
          <h3>{{ p.title }}</h3>
          <p class="body-text">{{ p.desc }}</p>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.origin {
  position: relative;
  background: var(--paper-warm);
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
  padding-block: clamp(64px, 9vh, 112px);
}

.origin-pillars {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  column-gap: clamp(24px, 3vw, 42px);
}

.origin-pillar {
  padding-top: 4px;
}

.origin-pillar + .origin-pillar {
  border-left: 1px solid var(--line);
  padding-left: clamp(24px, 3vw, 42px);
}

.pillar-num {
  display: block;
  font-family: var(--font-display);
  font-size: clamp(2.25rem, 3.2vw, 3.25rem);
  line-height: 1;
  color: var(--ink-ghost);
  margin-bottom: 18px;
}

.origin-pillar h3 {
  font-size: 1.125rem;
  font-weight: 500;
  color: var(--ink);
}

.origin-pillar p {
  margin-top: 10px;
  font-size: 0.90625rem;
  line-height: 1.82;
  color: var(--ink-mid);
}

@media (max-width: 840px) {
  .origin {
    padding: 48px 0 56px;
  }
  .origin-pillars {
    grid-template-columns: minmax(0, 1fr);
    row-gap: 24px;
  }
  .origin-pillar {
    padding-top: 20px;
    border-top: 1px solid var(--line);
  }
  .origin-pillar:first-child {
    padding-top: 0;
    border-top: 0;
  }
  .origin-pillar + .origin-pillar {
    border-left: 0;
    padding-left: 0;
  }
  .pillar-num {
    margin-bottom: 12px;
  }
}
</style>
