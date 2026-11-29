<template>
  <div class="min-h-screen font-display">
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>

<script setup lang="ts">
// Let's Math-Trip! — Root App Component
// Hydrates progress strictly inside onMounted to prevent SSR hydration mismatches
// and keeps <html lang>, <html class="dark">, theme-color & tab title synced!
import { computed, onMounted, watch } from 'vue'
import { useGameProgress, hydrateProgress } from '~/composables/useGameProgress'

const { language, isNightMode } = useGameProgress()

useHead({
  htmlAttrs: {
    lang: computed(() => language.value),
    class: computed(() => (isNightMode.value ? 'dark' : '')),
  },
  title: computed(() =>
    language.value === 'en'
      ? "Let's Math-Trip! — Playful Math Adventure!"
      : "Let's Math-Trip! — Petualangan Matematika!"
  ),
  meta: [
    {
      name: 'theme-color',
      content: computed(() => (isNightMode.value ? '#161b30' : '#6366f1')),
    },
  ],
})

function syncDocumentDarkClass(dark: boolean) {
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', dark)
  }
}

watch(isNightMode, (dark) => {
  syncDocumentDarkClass(dark)
})

onMounted(() => {
  hydrateProgress()
  syncDocumentDarkClass(isNightMode.value)
})
</script>
