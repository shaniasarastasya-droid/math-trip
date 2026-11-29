<template>
  <!-- Default Layout: Mobile-First Student Navigation Header + Native-Style Mobile Bottom Bar -->
  <div class="min-h-screen flex flex-col overflow-x-clip">
    <!-- Top Navigation Bar -->
    <header class="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b-2 border-sky-100 shadow-sm">
      <div class="max-w-6xl mx-auto px-2.5 sm:px-4 py-2 flex items-center justify-between gap-1.5 sm:gap-3">
        <!-- Logo / Home Link -->
        <NuxtLink to="/" class="flex items-center gap-1.5 sm:gap-2 group shrink-0" aria-label="Home">
          <span class="w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-gradient-to-br from-sunny-300 via-coral-300 to-grape-400 flex items-center justify-center text-xl sm:text-2xl shadow-sm group-hover:animate-wiggle-once">
            🧮
          </span>
          <span class="font-black text-sm sm:text-lg md:text-xl bg-gradient-to-r from-grape-600 via-sky-500 to-mint-500 bg-clip-text text-transparent leading-tight truncate max-w-[115px] sm:max-w-none">
            Let's Math-Trip!
          </span>
        </NuxtLink>

        <!-- Desktop Student Navigation Links (md+) -->
        <nav class="hidden md:flex items-center gap-1 text-xs lg:text-sm font-extrabold">
          <NuxtLink
            to="/"
            class="inline-flex items-center gap-1.5 px-2.5 lg:px-3 py-1.5 rounded-2xl transition-all"
            active-class="bg-sky-100 text-sky-700 border border-sky-200 shadow-xs"
            exact-active-class="bg-sky-100 text-sky-700 border border-sky-200 shadow-xs"
            :class="$route.path === '/' ? '' : 'text-gray-600 hover:bg-sky-50'"
          >
            <span>🗺️</span>
            <span>{{ language === 'id' ? 'Peta' : 'Map' }}</span>
          </NuxtLink>

          <NuxtLink
            to="/materi"
            class="inline-flex items-center gap-1.5 px-2.5 lg:px-3 py-1.5 rounded-2xl transition-all"
            :class="$route.path.startsWith('/materi') ? 'bg-grape-100 text-grape-700 border border-grape-200 shadow-xs' : 'text-gray-600 hover:bg-grape-50'"
          >
            <span>📚</span>
            <span>{{ language === 'id' ? 'Materi' : 'Lessons' }}</span>
          </NuxtLink>

          <NuxtLink
            to="/play"
            class="inline-flex items-center gap-1.5 px-2.5 lg:px-3 py-1.5 rounded-2xl transition-all"
            :class="$route.path.startsWith('/play') ? 'bg-mint-100 text-mint-700 border border-mint-200 shadow-xs' : 'text-gray-600 hover:bg-mint-50'"
          >
            <span>🎮</span>
            <span>{{ language === 'id' ? 'Mini-Game' : 'Mini-Games' }}</span>
          </NuxtLink>

          <NuxtLink
            to="/shop"
            class="inline-flex items-center gap-1.5 px-2.5 lg:px-3 py-1.5 rounded-2xl transition-all"
            :class="$route.path.startsWith('/shop') ? 'bg-sunny-200 text-sunny-800 border border-sunny-300 shadow-xs' : 'text-gray-600 hover:bg-sunny-100'"
          >
            <span>🛍️</span>
            <span>{{ language === 'id' ? 'Koleksi' : 'Shop' }}</span>
          </NuxtLink>

          <NuxtLink
            to="/review"
            class="inline-flex items-center gap-1.5 px-2.5 lg:px-3 py-1.5 rounded-2xl transition-all relative"
            :class="$route.path.startsWith('/review') ? 'bg-coral-100 text-coral-700 border border-coral-200 shadow-xs' : 'text-gray-600 hover:bg-coral-50'"
          >
            <span>🎯</span>
            <span>{{ language === 'id' ? 'Ulangi' : 'Review' }}</span>
            <ClientOnly>
              <span
                v-if="mistakes.length > 0"
                class="ml-0.5 px-1.5 py-0.2 rounded-full text-[11px] font-black bg-coral-500 text-white shadow-xs"
              >
                {{ mistakes.length }}
              </span>
            </ClientOnly>
          </NuxtLink>
        </nav>

        <!-- Right Controls (compact on phone so NEVER overflows 320px–390px!) -->
        <div class="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <ClientOnly>
            <!-- Stars & Gems (Desktop inline, moved to clean slim sub-bar on phones) -->
            <div class="hidden sm:flex items-center gap-1.5 text-xs sm:text-sm font-black mr-0.5">
              <div class="flex items-center gap-1 bg-sunny-100 border border-sunny-300 text-sunny-800 px-2.5 py-1 rounded-full">
                <span>⭐</span>
                <span>{{ stars }}</span>
              </div>
              <div class="flex items-center gap-1 bg-grape-100 border border-grape-300 text-grape-700 px-2.5 py-1 rounded-full">
                <span>💎</span>
                <span>{{ gems }}</span>
              </div>
              <div
                v-if="streak > 0"
                class="hidden lg:flex items-center gap-1 bg-coral-100 border border-coral-300 text-coral-700 px-2.5 py-1 rounded-full animate-pulse"
              >
                <span>🔥</span>
                <span>{{ streak }}</span>
              </div>
            </div>

            <!-- Grade Selector (:key forces visible option label refresh on language switch) -->
            <select
              :key="language"
              v-model.number="currentGrade"
              class="h-9 sm:h-10 bg-sky-100 text-sky-800 font-extrabold text-xs sm:text-sm px-1.5 sm:px-2.5 rounded-xl border-2 border-sky-200
                     focus:border-sky-400 focus:outline-none cursor-pointer"
              :aria-label="language === 'id' ? 'Pilih Kelas' : 'Select Grade'"
            >
              <option v-for="g in 6" :key="g" :value="g">
                {{ language === 'id' ? 'Kls' : 'Gr' }} {{ g }}
              </option>
            </select>

            <!-- Day / Night Eye-Friendly Theme Switch -->
            <button
              type="button"
              class="h-9 w-9 sm:h-10 sm:w-10 rounded-xl font-black transition-all border-2 flex items-center justify-center shrink-0"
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

          <!-- Sound Toggle -->
          <button
            type="button"
            class="h-9 w-9 sm:h-10 sm:w-10 rounded-xl font-bold transition-all border-2 flex items-center justify-center shrink-0"
            :class="isMuted
              ? 'bg-gray-100 border-gray-200 text-gray-500'
              : 'bg-mint-100 border-mint-300 text-mint-700 hover:bg-mint-200'"
            :aria-label="isMuted ? (language === 'id' ? 'Nyalakan suara' : 'Unmute sound') : (language === 'id' ? 'Matikan suara' : 'Mute sound')"
            @click="toggleSound"
          >
            <span class="text-base sm:text-lg">{{ isMuted ? '🔇' : '🔊' }}</span>
          </button>

          <!-- Language Toggle (strictly stops ongoing narration on switch) -->
          <ClientOnly>
            <button
              type="button"
              class="h-9 sm:h-10 px-2 sm:px-2.5 rounded-xl bg-sunny-100 hover:bg-sunny-200 border-2 border-sunny-300 text-gray-800 text-xs font-black transition-all flex items-center justify-center gap-1 shrink-0"
              :aria-label="language === 'id' ? 'Switch to English' : 'Ganti ke Bahasa Indonesia'"
              @click="toggleLanguage"
            >
              <span class="text-base sm:text-sm">{{ language === 'id' ? '🇮🇩' : '🇬🇧' }}</span>
              <span class="hidden sm:inline">{{ language.toUpperCase() }}</span>
            </button>
          </ClientOnly>
        </div>
      </div>

      <!-- Mobile Slim Stats Bar (visible only on small phones <640px) -->
      <ClientOnly>
        <div class="sm:hidden border-t border-sky-100/80 px-3 py-1 flex items-center justify-center gap-2 text-xs font-black bg-white/75">
          <span class="inline-flex items-center gap-1 bg-sunny-100 border border-sunny-300 text-sunny-800 px-2.5 py-0.5 rounded-full">
            <span>⭐</span><span>{{ stars }}</span>
          </span>
          <span class="inline-flex items-center gap-1 bg-grape-100 border border-grape-300 text-grape-700 px-2.5 py-0.5 rounded-full">
            <span>💎</span><span>{{ gems }}</span>
          </span>
          <span
            v-if="streak > 0"
            class="inline-flex items-center gap-1 bg-coral-100 border border-coral-300 text-coral-700 px-2.5 py-0.5 rounded-full"
          >
            <span>🔥</span><span>{{ streak }}×</span>
          </span>
        </div>
      </ClientOnly>
    </header>

    <!-- Page Content -->
    <main class="flex-1">
      <slot />
    </main>

    <!-- Cheerful Student Footer (extra bottom padding on mobile so fixed bottom nav never covers it) -->
    <footer class="text-center pt-5 pb-24 md:pb-6 px-4 text-xs sm:text-sm font-bold text-gray-500">
      🧮 Let's Math-Trip! — {{ language === 'id' ? 'Belajar Matematika Sambil Bermain Penuh Ceria!' : 'Playful Math Adventures Every Day!' }} 🌈
    </footer>

    <!-- Native-Style Mobile Bottom Navigation Bar (< md screens) -->
    <nav
      class="md:hidden fixed bottom-0 inset-x-0 z-50 bg-white/95 backdrop-blur-md border-t-2 border-sky-100 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] safe-bottom"
      :aria-label="language === 'id' ? 'Navigasi Siswa' : 'Student Navigation'"
    >
      <div class="grid grid-cols-5 gap-0.5 px-1.5 pt-1.5 pb-1">
        <NuxtLink
          to="/"
          class="flex flex-col items-center justify-center py-1 rounded-2xl text-[11px] font-extrabold transition-all"
          :class="$route.path === '/' ? 'bg-sky-100 text-sky-700' : 'text-gray-600'"
        >
          <span class="text-lg leading-none">🗺️</span>
          <span class="mt-0.5 truncate">{{ language === 'id' ? 'Peta' : 'Map' }}</span>
        </NuxtLink>

        <NuxtLink
          to="/materi"
          class="flex flex-col items-center justify-center py-1 rounded-2xl text-[11px] font-extrabold transition-all"
          :class="$route.path.startsWith('/materi') ? 'bg-grape-100 text-grape-700' : 'text-gray-600'"
        >
          <span class="text-lg leading-none">📚</span>
          <span class="mt-0.5 truncate">{{ language === 'id' ? 'Materi' : 'Learn' }}</span>
        </NuxtLink>

        <NuxtLink
          to="/play"
          class="flex flex-col items-center justify-center py-1 rounded-2xl text-[11px] font-extrabold transition-all"
          :class="$route.path.startsWith('/play') ? 'bg-mint-100 text-mint-700' : 'text-gray-600'"
        >
          <span class="text-lg leading-none">🎮</span>
          <span class="mt-0.5 truncate">{{ language === 'id' ? 'Game' : 'Play' }}</span>
        </NuxtLink>

        <NuxtLink
          to="/shop"
          class="flex flex-col items-center justify-center py-1 rounded-2xl text-[11px] font-extrabold transition-all"
          :class="$route.path.startsWith('/shop') ? 'bg-sunny-200 text-sunny-800' : 'text-gray-600'"
        >
          <span class="text-lg leading-none">🛍️</span>
          <span class="mt-0.5 truncate">{{ language === 'id' ? 'Koleksi' : 'Shop' }}</span>
        </NuxtLink>

        <NuxtLink
          to="/review"
          class="flex flex-col items-center justify-center py-1 rounded-2xl text-[11px] font-extrabold transition-all relative"
          :class="$route.path.startsWith('/review') ? 'bg-coral-100 text-coral-700' : 'text-gray-600'"
        >
          <span class="text-lg leading-none">🎯</span>
          <span class="mt-0.5 truncate">{{ language === 'id' ? 'Ulangi' : 'Review' }}</span>
          <ClientOnly>
            <span
              v-if="mistakes.length > 0"
              class="absolute top-0.5 right-2 min-w-[16px] h-4 px-1 rounded-full bg-coral-500 text-white text-[10px] font-black flex items-center justify-center"
            >
              {{ mistakes.length }}
            </span>
          </ClientOnly>
        </NuxtLink>
      </div>
    </nav>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useGameProgress } from '~/composables/useGameProgress'
import { useKidAudio } from '~/composables/useKidAudio'
import type { GradeLevel } from '~~/shared/types/math'

const $route = useRoute()
const {
  stars,
  gems,
  streak,
  grade,
  language,
  isNightMode,
  toggleTheme,
  mistakes,
  setGrade,
  isMuted: progressMuted,
} = useGameProgress()
const { isMuted, toggleMute, playSfx, stopSpeaking } = useKidAudio()

const currentGrade = ref<GradeLevel>(grade.value)

watch(currentGrade, (g) => {
  setGrade(g as GradeLevel)
  playSfx('click')
})

watch(grade, (g) => {
  if (currentGrade.value !== g) {
    currentGrade.value = g
  }
})

watch(progressMuted, (m) => {
  isMuted.value = m
})

watch(() => $route.fullPath, () => {
  stopSpeaking()
})

onMounted(() => {
  currentGrade.value = grade.value
  isMuted.value = progressMuted.value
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
