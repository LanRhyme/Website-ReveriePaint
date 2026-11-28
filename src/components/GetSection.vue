<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { gsap, createEditorialContext, isFineHoverPointer } from '../composables/useGsap.js'
import { useI18n } from '../composables/useI18n.js'

const { t, isZh } = useI18n()
const copied = ref(false)
const getRef = ref(null)
const panelRef = ref(null)
let ctx = null

const DISCORD_URL = 'https://discord.gg/METJeXY92t'
const QQ_ID = '729283213'
const QQ_URL = 'https://qm.qq.com/q/729283213'

const primaryLinks = computed(() => t('get.primaryLinks') || [])

function onPanelMouseMove(e) {
  if (!isFineHoverPointer(e) || !panelRef.value) return
  const rect = panelRef.value.getBoundingClientRect()
  const mx = `${Math.round(((e.clientX - rect.left) / rect.width) * 100)}%`
  const my = `${Math.round(((e.clientY - rect.top) / rect.height) * 100)}%`
  panelRef.value.style.setProperty('--mx', mx)
  panelRef.value.style.setProperty('--my', my)
}

function copyCommunity(e) {
  if (!navigator?.clipboard?.writeText) return
  navigator.clipboard.writeText(isZh.value ? QQ_ID : DISCORD_URL)
  copied.value = true
  if (e?.currentTarget) {
    gsap.fromTo(e.currentTarget, { scale: 0.97 }, { scale: 1, duration: 0.4, ease: 'back.out(2.5)' })
  }
  setTimeout(() => (copied.value = false), 2200)
}

function onBtnMouseMove(e) {
  if (!isFineHoverPointer(e)) return
  const el = e.currentTarget
  const rect = el.getBoundingClientRect()
  const dx = e.clientX - rect.left - rect.width / 2
  const dy = e.clientY - rect.top - rect.height / 2
  gsap.to(el, { x: dx * 0.1, y: dy * 0.1, duration: 0.28, ease: 'power2.out' })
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
  if (!getRef.value) return
  ctx = createEditorialContext(getRef.value, (reduced) => {
    if (reduced) return
    gsap.fromTo(
      '.dl-panel',
      { y: 24, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.75,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.dl-panel', start: 'top 88%', once: true }
      }
    )
  })
})

onUnmounted(() => {
  ctx?.revert()
})
</script>

<template>
  <section id="get" ref="getRef" class="get">
    <div class="shell">
      <div ref="panelRef" class="dl-panel" @mousemove="onPanelMouseMove">
        <div class="dl-top">
          <div class="dl-head">
            <h2 class="h-editorial dl-title">{{ t('get.title') }}</h2>
            <p class="dl-sub">{{ t('get.sub') }}</p>
            <p class="dl-spec">{{ t('get.specLine') }}</p>
          </div>

          <div class="dl-actions">
            <a
              v-for="(l, idx) in primaryLinks"
              :key="idx"
              :href="l.href"
              class="dl-btn"
              :class="{ 'is-primary': l.primary }"
              :target="l.href.startsWith('http') ? '_blank' : undefined"
              :rel="l.href.startsWith('http') ? 'noopener' : undefined"
              @mousemove="onBtnMouseMove"
              @mouseleave="onBtnMouseLeave"
            >
              <span>{{ l.text }}</span>
              <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
                <path d="M4 12 L12 4 M6 4 h6 v6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </a>
          </div>
        </div>

        <div class="dl-bottom">
          <div class="dl-cell">
            <div class="dl-cell-copy">
              <h3>{{ t('get.communityTitle') }}</h3>
              <p>{{ t('get.communityBody') }}</p>
            </div>
            <div class="dl-cell-links">
              <button type="button" class="dl-chip" @click="copyCommunity($event)">
                {{ copied ? t('get.copiedCommunity') : t('get.copyCommunity') }}
              </button>
              <a class="dl-chip" :href="isZh ? QQ_URL : DISCORD_URL" target="_blank" rel="noopener">
                {{ t('get.joinCommunity') }}
              </a>
            </div>
          </div>

          <div class="dl-cell">
            <div class="dl-cell-copy">
              <h3>{{ t('get.sourceTitle') }}</h3>
              <p>{{ t('get.sourceBody') }}</p>
            </div>
            <div class="dl-cell-links">
              <a class="dl-chip" href="https://github.com/LanRhyme/ReveriePaint" target="_blank" rel="noopener">
                {{ t('get.repoLink') }}
              </a>
              <a class="dl-chip" href="https://github.com/LanRhyme/ReveriePaint/issues" target="_blank" rel="noopener">
                {{ t('get.issueLink') }}
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.get {
  padding-top: clamp(56px, 8vh, 96px);
  padding-bottom: clamp(64px, 9vh, 112px);
}

.dl-panel {
  --mx: 12%;
  --my: 10%;
  position: relative;
  overflow: hidden;
  background: radial-gradient(110% 100% at var(--mx) var(--my), rgba(217, 197, 169, 0.08) 0%, transparent 54%),
    radial-gradient(120% 100% at 10% 0%, #241f1b 0%, #191613 68%, #15120f 100%);
  color: var(--ui-text);
  border-radius: 6px;
  padding: clamp(32px, 4.5vw, 60px);
  box-shadow: var(--shadow-l);
}

.dl-top {
  display: grid;
  grid-template-columns: minmax(0, 1.12fr) minmax(0, 1fr);
  gap: clamp(28px, 4.5vw, 68px);
  align-items: end;
}

.dl-head {
  max-width: 38em;
}

.dl-title {
  color: #f6f2eb;
}

.dl-sub {
  margin-top: 14px;
  font-size: 0.96875rem;
  line-height: 1.78;
  color: var(--ui-text-dim);
}

.dl-spec {
  margin-top: 18px;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  letter-spacing: 0.04em;
  color: #cbc2b4;
}

.dl-actions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.dl-btn {
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
  padding: 14px 18px;
  border-radius: 3px;
  font-size: 0.875rem;
  font-weight: 500;
  color: #efe9df;
  border: 1px solid rgba(239, 233, 223, 0.2);
  background: rgba(255, 255, 255, 0.04);
  will-change: transform;
  transition: background var(--dur-fast), border-color var(--dur-fast), color var(--dur-fast);
}
.dl-btn.is-primary {
  background: #efe9df;
  color: #191613;
  border-color: #efe9df;
}
@media (hover: hover) and (pointer: fine) {
  .dl-btn:hover {
    border-color: rgba(239, 233, 223, 0.48);
    background: rgba(255, 255, 255, 0.1);
  }
  .dl-btn.is-primary:hover {
    background: #ffffff;
    border-color: #ffffff;
  }
}

.dl-bottom {
  margin-top: clamp(28px, 4vh, 42px);
  padding-top: clamp(22px, 3vh, 30px);
  border-top: 1px solid rgba(239, 233, 223, 0.14);
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px 48px;
}

.dl-cell {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 14px;
}

.dl-cell-copy h3 {
  font-size: 0.9375rem;
  font-weight: 500;
  color: #efe9df;
}
.dl-cell-copy p {
  margin-top: 6px;
  font-size: 0.84375rem;
  line-height: 1.72;
  color: var(--ui-text-dim);
}

.dl-cell-links {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.dl-chip {
  appearance: none;
  display: inline-flex;
  align-items: center;
  padding: 7px 13px;
  border-radius: 2px;
  border: 1px solid rgba(239, 233, 223, 0.18);
  background: transparent;
  font-family: inherit;
  font-size: 0.78125rem;
  color: #e2dbd0;
  cursor: pointer;
  transition: border-color var(--dur-fast), color var(--dur-fast), background var(--dur-fast);
}
.dl-chip:hover {
  border-color: rgba(239, 233, 223, 0.45);
  color: #ffffff;
  background: rgba(255, 255, 255, 0.06);
}

@media (max-width: 900px) {
  .dl-top {
    grid-template-columns: minmax(0, 1fr);
    gap: 28px;
  }
}

@media (max-width: 760px) {
  .get {
    padding: 36px 0 56px;
  }
  .dl-panel {
    padding: 24px 20px;
  }
  .dl-bottom {
    grid-template-columns: minmax(0, 1fr);
    gap: 24px;
  }
  .dl-actions {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
