<template>
  <!-- Default Layout: Cheerful Student-Only Navigation Header + Content -->
  <div class="min-h-screen flex flex-col">
    <!-- Top Navigation Bar -->
    <header class="sticky top-0 z-50 bg-white/85 backdrop-blur-md border-b-2 border-sky-100 shadow-sm">
      <div class="max-w-6xl mx-auto px-3 sm:px-4 py-2 flex items-center justify-between gap-2 sm:gap-3">
        <!-- Logo / Home Link -->
        <NuxtLink to="/" class="flex items-center gap-2 group min-h-[44px] shrink-0" aria-label="Home">
          <span class="w-10 h-10 rounded-2xl bg-gradient-to-br from-sunny-300 via-coral-300 to-grape-400 flex items-center justify-center text-2xl shadow-sm group-hover:animate-wiggle-once">
            🧮
          </span>
          <span class="font-black text-lg md:text-xl bg-gradient-to-r from-grape-600 via-sky-500 to-mint-500 bg-clip-text text-transparent hidden md:inline">
            Let's Math-Trip!
          </span>
        </NuxtLink>

        <!-- Student Navigation Links -->
        <nav class="hidden sm:flex items-center gap-1.5 text-xs md:text-sm font-extrabold">
          <NuxtLink
            to="/"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl transition-all"
            active-class="bg-sky-100 text-sky-700 border border-sky-200 shadow-xs"
            exact-active-class="bg-sky-100 text-sky-700 border border-sky-200 shadow-xs"
            :class="$route.path === '/' ? '' : 'text-gray-600 hover:bg-sky-50'"
          >
            <span>🗺️</span>
            <span>{{ language === 'id' ? 'Peta' : 'Map' }}</span>
          </NuxtLink>

          <NuxtLink
            to="/materi"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl transition-all"
            :class="$route.path.startsWith('/materi') ? 'bg-grape-100 text-grape-700 border border-grape-200 shadow-xs' : 'text-gray-600 hover:bg-grape-50'"
          >
            <span>📚</span>
            <span>{{ language === 'id' ? 'Materi' : 'Lessons' }}</span>
          </NuxtLink>

          <NuxtLink
            to="/play"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl transition-all"
            :class="$route.path.startsWith('/play') ? 'bg-mint-100 text-mint-700 border border-mint-200 shadow-xs' : 'text-gray-600 hover:bg-mint-50'"
          >
            <span>🎮</span>
            <span>{{ language === 'id' ? 'Mini-Game' : 'Mini-Games' }}</span>
          </NuxtLink>

          <NuxtLink
            to="/shop"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl transition-all"
            :class="$route.path.startsWith('/shop') ? 'bg-sunny-200 text-sunny-800 border border-sunny-300 shadow-xs' : 'text-gray-600 hover:bg-sunny-100'"
          >
            <span>🛍️</span>
            <span>{{ language === 'id' ? 'Koleksi' : 'Album & Shop' }}</span>
          </NuxtLink>

          <NuxtLink
            to="/review"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl transition-all relative"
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

        <!-- Right: Student Stats + Grade + Sound + Language -->
        <div class="flex items-center gap-1.5 sm:gap-2">
          <ClientOnly>
            <!-- Stars & Gems -->
            <div class="flex items-center gap-1.5 text-xs sm:text-sm font-black">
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
              class="min-h-[40px] bg-sky-100 text-sky-800 font-extrabold text-xs sm:text-sm py-1.5 px-2.5 rounded-xl border-2 border-sky-200
                     focus:border-sky-400 focus:outline-none cursor-pointer"
              :aria-label="language === 'id' ? 'Pilih Kelas' : 'Select Grade'"
            >
              <option v-for="g in 6" :key="g" :value="g">
                {{ language === 'id' ? 'Kls' : 'Gr' }} {{ g }}
              </option>
            </select>
          </ClientOnly>

          <!-- Day / Night Eye-Friendly Theme Switch -->
          <ClientOnly>
            <button
              type="button"
              class="min-h-[40px] min-w-[40px] px-2.5 py-1.5 rounded-xl font-black transition-all border-2 flex items-center gap-1"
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
              <span class="text-lg">{{ isNightMode ? '🌙' : '☀️' }}</span>
            </button>
          </ClientOnly>

          <!-- Sound Toggle -->
          <button
            type="button"
            class="min-h-[40px] min-w-[40px] px-2.5 py-1.5 rounded-xl font-bold transition-all border-2"
            :class="isMuted
              ? 'bg-gray-100 border-gray-200 text-gray-500'
              : 'bg-mint-100 border-mint-300 text-mint-700 hover:bg-mint-200'"
            :aria-label="isMuted ? (language === 'id' ? 'Nyalakan suara' : 'Unmute sound') : (language === 'id' ? 'Matikan suara' : 'Mute sound')"
            @click="toggleSound"
          >
            <span class="text-lg">{{ isMuted ? '🔇' : '🔊' }}</span>
          </button>

          <!-- Language Toggle (strictly stops ongoing narration on switch) -->
          <ClientOnly>
            <button
              type="button"
              class="min-h-[40px] min-w-[44px] px-2.5 py-1.5 rounded-xl bg-sunny-100 hover:bg-sunny-200 border-2 border-sunny-300 text-gray-800 text-xs font-black transition-all flex items-center gap-1"
              :aria-label="language === 'id' ? 'Switch to English' : 'Ganti ke Bahasa Indonesia'"
              @click="toggleLanguage"
            >
              <span>{{ language === 'id' ? '🇮🇩' : '🇬🇧' }}</span>
              <span class="hidden sm:inline">{{ language.toUpperCase() }}</span>
            </button>
          </ClientOnly>
        </div>
      </div>

      <!-- Mobile Quick Student Nav Bar -->
      <div class="sm:hidden border-t border-sky-100/80 px-2 py-1.5 flex items-center justify-around text-xs font-extrabold bg-white/95">
        <NuxtLink to="/" class="flex items-center gap-1 px-2 py-1 rounded-xl" :class="$route.path === '/' ? 'bg-sky-100 text-sky-700' : 'text-gray-600'">
          <span>🗺️</span><span>{{ language === 'id' ? 'Peta' : 'Map' }}</span>
        </NuxtLink>
        <NuxtLink to="/materi" class="flex items-center gap-1 px-2 py-1 rounded-xl" :class="$route.path.startsWith('/materi') ? 'bg-grape-100 text-grape-700' : 'text-gray-600'">
          <span>📚</span><span>{{ language === 'id' ? 'Materi' : 'Learn' }}</span>
        </NuxtLink>
        <NuxtLink to="/play" class="flex items-center gap-1 px-2 py-1 rounded-xl" :class="$route.path.startsWith('/play') ? 'bg-mint-100 text-mint-700' : 'text-gray-600'">
          <span>🎮</span><span>{{ language === 'id' ? 'Game' : 'Play' }}</span>
        </NuxtLink>
        <NuxtLink to="/shop" class="flex items-center gap-1 px-2 py-1 rounded-xl" :class="$route.path.startsWith('/shop') ? 'bg-sunny-200 text-sunny-800' : 'text-gray-600'">
          <span>🛍️</span><span>{{ language === 'id' ? 'Koleksi' : 'Shop' }}</span>
        </NuxtLink>
        <NuxtLink to="/review" class="flex items-center gap-1 px-2 py-1 rounded-xl relative" :class="$route.path.startsWith('/review') ? 'bg-coral-100 text-coral-700' : 'text-gray-600'">
          <span>🎯</span>
          <ClientOnly>
            <span v-if="mistakes.length > 0" class="px-1.5 rounded-full bg-coral-500 text-white text-[10px]">{{ mistakes.length }}</span>
          </ClientOnly>
        </NuxtLink>
      </div>
    </header>

    <!-- Page Content -->
    <main class="flex-1">
      <slot />
    </main>

    <!-- Cheerful Student Footer -->
    <footer class="text-center py-5 text-xs sm:text-sm font-bold text-gray-500 safe-bottom">
      🧮 Let's Math-Trip! — {{ language === 'id' ? 'Belajar Matematika Sambil Bermain Penuh Ceria!' : 'Playful Math Adventures Every Day!' }} 🌈
    </footer>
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

// Stop audio gracefully on navigation so voices don't overlap across pages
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
  // Always cancel and reset active speech queue when switching language accent!
  stopSpeaking()
  language.value = language.value === 'id' ? 'en' : 'id'
  playSfx('click')
}
</script>
