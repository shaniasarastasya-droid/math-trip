<template>
  <!-- Adventure Layout: Mobile-First Full-Focus Mode for Quest Stages -->
  <div class="min-h-screen flex flex-col overflow-x-clip">
    <!-- Top Focus Bar (fits cleanly even on 320px–360px phones) -->
    <header class="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b-2 border-grape-100 shadow-sm">
      <div class="max-w-5xl mx-auto px-2.5 sm:px-4 py-2 flex items-center justify-between gap-1.5 sm:gap-3">
        <!-- Back to Map -->
        <NuxtLink
          to="/"
          class="inline-flex items-center gap-1 h-9 sm:h-10 bg-sky-50 text-sky-700 hover:bg-sky-100 border-2 border-sky-200 text-xs sm:text-sm font-black px-2.5 sm:px-3 rounded-xl sm:rounded-2xl shadow-xs shrink-0"
          :aria-label="language === 'id' ? 'Kembali ke Peta' : 'Back to Map'"
        >
          <span>←</span>
          <span>🗺️</span>
          <span class="hidden sm:inline">{{ language === 'id' ? 'Peta' : 'Map' }}</span>
        </NuxtLink>

        <!-- Stars, Gems & Live Combo Streak -->
        <ClientOnly>
          <div class="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm font-black min-w-0">
            <div class="flex items-center gap-0.5 sm:gap-1 bg-sunny-100 border border-sunny-300 text-sunny-800 px-2 sm:px-3 py-1 rounded-full">
              <span>⭐</span>
              <span>{{ stars }}</span>
            </div>
            <div class="flex items-center gap-0.5 sm:gap-1 bg-grape-100 border border-grape-300 text-grape-700 px-2 sm:px-3 py-1 rounded-full">
              <span>💎</span>
              <span>{{ gems }}</span>
            </div>
            <div
              v-if="streak > 0"
              class="flex items-center gap-0.5 sm:gap-1 bg-coral-100 border border-coral-300 text-coral-700 px-2 sm:px-3 py-1 rounded-full animate-pulse"
            >
              <span>🔥</span>
              <span>{{ streak }}×</span>
            </div>
          </div>
        </ClientOnly>

        <!-- Theme, Audio & Language Controls -->
        <div class="flex items-center gap-1 sm:gap-2 shrink-0">
          <!-- Day / Night Switch -->
          <ClientOnly>
            <button
              type="button"
              class="h-9 w-9 sm:h-10 sm:w-10 rounded-xl border-2 transition-all flex items-center justify-center"
              :class="isNightMode
                ? 'bg-grape-100 border-grape-300 text-sunny-800 hover:bg-grape-200'
                : 'bg-sunny-100 border-sunny-300 text-sunny-800 hover:bg-sunny-200'"
              :title="isNightMode
                ? (language === 'id' ? 'Ganti ke Mode Siang ☀️' : 'Switch to Day Mode ☀️')
                : (language === 'id' ? 'Ganti ke Mode Malam 🌙' : 'Switch to Night Mode 🌙')"
              :aria-label="isNightMode
                ? (language === 'id' ? 'Ganti ke Mode Siang' : 'Switch to Day Mode')
                : (language === 'id' ? 'Ganti ke Mode Malam' : 'Switch to Night Mode')"
              @click="handleToggleTheme"
            >
              <span class="text-base sm:text-lg">{{ isNightMode ? '🌙' : '☀️' }}</span>
            </button>
          </ClientOnly>

          <button
            type="button"
            class="h-9 w-9 sm:h-10 sm:w-10 rounded-xl border-2 transition-all flex items-center justify-center"
            :class="isMuted
              ? 'bg-gray-100 border-gray-200 text-gray-500'
              : 'bg-mint-100 border-mint-300 text-mint-700 hover:bg-mint-200'"
            :aria-label="isMuted ? (language === 'id' ? 'Nyalakan suara' : 'Unmute sound') : (language === 'id' ? 'Matikan suara' : 'Mute sound')"
            @click="toggleSound"
          >
            <span class="text-base sm:text-lg">{{ isMuted ? '🔇' : '🔊' }}</span>
          </button>

          <ClientOnly>
            <button
              type="button"
              class="h-9 sm:h-10 px-2 sm:px-2.5 rounded-xl bg-sunny-100 hover:bg-sunny-200 border-2 border-sunny-300 text-gray-800 text-xs font-black transition-all flex items-center justify-center gap-1"
              :aria-label="language === 'id' ? 'Switch to English' : 'Ganti ke Bahasa Indonesia'"
              @click="toggleLanguage"
            >
              <span class="text-base sm:text-sm">{{ language === 'id' ? '🇮🇩' : '🇬🇧' }}</span>
              <span class="hidden sm:inline">{{ language.toUpperCase() }}</span>
            </button>
          </ClientOnly>
        </div>
      </div>
    </header>

    <!-- Adventure Content -->
    <main class="flex-1 flex flex-col">
      <slot />
    </main>
  </div>
</template>

<script setup lang="ts">
import { onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useGameProgress } from '~/composables/useGameProgress'
import { useKidAudio } from '~/composables/useKidAudio'

const route = useRoute()
const { stars, gems, streak, language, isNightMode, toggleTheme, isMuted: progressMuted } = useGameProgress()
const { isMuted, toggleMute, playSfx, stopSpeaking } = useKidAudio()

onMounted(() => {
  isMuted.value = progressMuted.value
})

watch(progressMuted, (m) => {
  isMuted.value = m
})

watch(() => route.fullPath, () => {
  stopSpeaking()
})

function toggleSound() {
  toggleMute()
  progressMuted.value = isMuted.value
}

function handleToggleTheme() {
  toggleTheme()
  playSfx('click')
}

function toggleLanguage() {
  stopSpeaking()
  language.value = language.value === 'id' ? 'en' : 'id'
  playSfx('click')
}
</script>
