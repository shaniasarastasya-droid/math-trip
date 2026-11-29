<template>
  <!-- Landing Page: Colorful, Kid-Friendly World Map Hub (100% Student Experience) -->
  <div class="max-w-6xl mx-auto px-3 sm:px-4 py-4 sm:py-6 md:py-8 space-y-6 sm:space-y-8 md:space-y-10 relative">
    <!-- ============ 1. COLORFUL HERO SECTION + FLOATING ANIMAL MASCOT ============ -->
    <section class="relative overflow-hidden rounded-3xl sm:rounded-[2rem] bg-gradient-to-br from-sky-100 via-sunny-100/85 to-coral-100/80 border-2 sm:border-4 border-white shadow-xl p-4 sm:p-6 md:p-10">
      <!-- Playful Floating Decorative Clouds & Sparkles (non-interactive) -->
      <div class="absolute top-3 left-4 text-2xl sm:text-3xl opacity-50 animate-float-slow pointer-events-none select-none">☁️</div>
      <div class="absolute top-4 right-5 text-xl sm:text-2xl opacity-55 animate-sparkle pointer-events-none select-none">✨</div>
      <div class="hidden sm:block absolute bottom-5 left-10 text-2xl opacity-50 animate-float pointer-events-none select-none">🌈</div>
      <div class="hidden sm:block absolute bottom-6 right-8 text-3xl opacity-50 animate-float-slow pointer-events-none select-none">⭐</div>

      <div class="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-center">
        <!-- Left: Cheerful Title, Grade Selector & Primary CTAs -->
        <div class="lg:col-span-7 space-y-4 sm:space-y-5 text-center lg:text-left">
          <div class="inline-flex items-center gap-1.5 sm:gap-2 bg-white/90 border-2 border-sunny-300 text-grape-700 px-3 sm:px-4 py-1 sm:py-1.5 rounded-full text-xs md:text-sm font-black shadow-xs">
            <span>🚀</span>
            <span>
              {{ isEn
                ? `Level ${level} Explorer • Grade ${grade}`
                : `Petualang Level ${level} • Kelas ${grade} SD`
              }}
            </span>
          </div>

          <h1 class="text-3xl sm:text-5xl md:text-6xl font-black leading-tight tracking-tight">
            <span class="bg-gradient-to-r from-grape-600 via-coral-500 to-sky-600 bg-clip-text text-transparent">
              Let's Math-Trip!
            </span>
          </h1>

          <p class="text-sm sm:text-base md:text-lg text-gray-700 font-bold max-w-xl mx-auto lg:mx-0 leading-relaxed">
            {{ isEn
              ? 'Explore sunny math islands, collect shining stars & gems, dress up your cute animal buddy, and become a Math Hero!'
              : 'Jelajahi pulau matematika penuh warna, kumpulkan bintang & berlian, dandani maskot hewanmu, dan jadilah Jagoan Matematika!'
            }}
          </p>

          <!-- XP Progress Pill -->
          <ClientOnly>
            <div class="max-w-md mx-auto lg:mx-0 bg-white/85 rounded-2xl p-2.5 sm:p-3 border-2 border-white shadow-xs space-y-1.5">
              <div class="flex items-center justify-between text-xs font-black text-gray-600">
                <span>🌟 Level {{ level }}</span>
                <span class="text-grape-600">{{ xp }} XP • {{ levelProgressPercent }}/100</span>
              </div>
              <div class="h-2.5 sm:h-3 bg-sky-100 rounded-full overflow-hidden">
                <div
                  class="h-full bg-gradient-to-r from-mint-400 via-sky-400 to-grape-500 rounded-full transition-all duration-500"
                  :style="{ width: `${levelProgressPercent}%` }"
                />
              </div>
            </div>
          </ClientOnly>

          <!-- Quick Grade Picker Pills (chunky, kid-friendly 44x44px squares on all screens!) -->
          <ClientOnly>
            <div class="space-y-2 pt-1">
              <div class="flex flex-col sm:flex-row sm:items-center justify-center lg:justify-start gap-2.5">
                <span class="text-xs sm:text-sm font-black text-gray-600 uppercase tracking-wide">
                  {{ isEn ? 'Grade:' : 'Kelas:' }}
                </span>
                <div class="grid grid-cols-6 gap-2 w-full max-w-[330px] mx-auto sm:mx-0 sm:w-auto sm:flex sm:gap-2.5">
                  <button
                    v-for="g in 6"
                    :key="g"
                    type="button"
                    class="w-full aspect-square sm:w-11 sm:h-11 min-h-[44px] rounded-2xl font-black text-base transition-all border-2 flex items-center justify-center shadow-xs active:scale-95"
                    :class="grade === g
                      ? 'bg-gradient-to-r from-grape-500 to-sky-500 text-white border-grape-600 shadow-md scale-105'
                      : 'bg-white/95 text-gray-700 border-white hover:border-sky-300'"
                    @click="pickGrade(g as GradeLevel)"
                  >
                    {{ g }}
                  </button>
                </div>
              </div>
            </div>
          </ClientOnly>

          <!-- Cheerful Main Action Buttons (clean 2x2 grid on phones, inline on tablet/desktop) -->
          <div class="grid grid-cols-2 sm:flex sm:flex-wrap items-stretch sm:items-center justify-center lg:justify-start gap-2.5 sm:gap-3 pt-1">
            <a
              href="#adventure-map"
              class="kid-btn-primary text-xs sm:text-base md:text-lg px-3 sm:px-6 py-3 sm:py-3.5 shadow-lg text-center"
            >
              🗺️ {{ isEn ? 'Adventure!' : 'Petualangan!' }}
            </a>
            <NuxtLink
              to="/play"
              class="kid-btn-success text-xs sm:text-base px-3 sm:px-5 py-3 sm:py-3.5 shadow-md text-center"
            >
              🎮 {{ isEn ? 'Mini-Games' : 'Mini-Game' }}
            </NuxtLink>
            <NuxtLink
              to="/materi"
              class="kid-btn-warning text-xs sm:text-base px-3 sm:px-5 py-3 sm:py-3.5 shadow-md text-center"
            >
              📖 {{ isEn ? 'Learn First' : 'Ruang Materi' }}
            </NuxtLink>
            <NuxtLink
              to="/shop"
              class="kid-btn-coral text-xs sm:text-base px-3 sm:px-5 py-3 sm:py-3.5 shadow-md text-center"
            >
              📒 {{ isEn ? 'Stickers & Shop' : 'Album & Hadiah' }}
            </NuxtLink>
          </div>
        </div>

        <!-- Right: Interactive Floating Animal Mascot Showcase -->
        <div class="lg:col-span-5 flex flex-col items-center justify-center gap-3">
          <ClientOnly>
            <div class="relative flex flex-col items-center">
              <FloatingMascot
                :mood="streak >= 3 ? 'celebrating' : 'waving'"
                size="xl"
                mode="inline"
                :floating="true"
                :show-initial-bubble="true"
                :greeting-id="welcomeMessageId"
                :greeting-en="welcomeMessageEn"
              />
              <p class="mt-2 text-xs font-extrabold text-grape-700 bg-white/80 px-3 py-1 rounded-full border border-grape-200 shadow-xs">
                👆 {{ isEn ? 'Tap your buddy to say hi!' : 'Klik teman hewanmu untuk menyapa!' }}
              </p>
            </div>
          </ClientOnly>

          <!-- Cute Mini Companion Preview Strip -->
          <div class="flex items-center gap-2 bg-white/85 backdrop-blur-sm px-4 py-2 rounded-2xl border-2 border-white shadow-sm">
            <span class="text-xs font-extrabold text-gray-500">
              {{ isEn ? 'Buddies:' : 'Teman Hewan:' }}
            </span>
            <NuxtLink
              to="/shop"
              class="flex items-center gap-1.5 text-xl hover:scale-105 transition-transform min-h-[32px] min-w-[32px]"
              :title="isEn ? 'Customize your buddy!' : 'Ganti maskot & aksesori!'"
            >
              <span>🦊</span>
              <span>🐰</span>
              <span>🦉</span>
              <span>🐼</span>
              <span>🐢</span>
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>

    <!-- ============ 1.5 LIGHT MOOD CHECK-IN ============ -->
    <MoodCheckIn />

    <!-- ============ 2. OPENING MINI-STORY DIALOG ============ -->
    <section class="kid-card bg-gradient-to-r from-mint-50 via-white to-sky-50 border-2 border-mint-300 flex flex-col md:flex-row items-center justify-between gap-4">
      <div class="flex items-start gap-4">
        <span class="text-4xl md:text-5xl shrink-0 animate-float">📜</span>
        <div class="space-y-1">
          <span class="inline-block text-xs font-black uppercase tracking-wider text-mint-700 bg-mint-100 px-2.5 py-0.5 rounded-full">
            {{ isEn ? 'Chapter 1 • The Starlight Expedition' : 'Cerita Mini • Ekspedisi Bintang Angka' }}
          </span>
          <p class="text-sm md:text-base font-bold text-gray-700 leading-relaxed">
            {{ isEn
              ? 'Six magical math islands are waiting for a brave explorer like you! Each island hides sparkling stars, colorful puzzles, and friendly animal guides. Pick an island below and let the adventure begin!'
              : 'Enam pulau matematika ajaib sedang menanti penjelajah hebat sepertimu! Di setiap pulau ada bintang berkilau, teka-teki seru, dan teman hewan yang siap membantumu. Pilih pulau di bawah dan ayo bertualang!'
            }}
          </p>
        </div>
      </div>

      <button
        type="button"
        class="kid-btn-sky text-sm py-2.5 px-4 whitespace-nowrap shrink-0"
        @click="readIntroStory"
      >
        <span>{{ isSpeaking ? '⏹️' : '🔊' }}</span>
        <span>{{ isSpeaking ? (isEn ? 'Stop' : 'Stop') : (isEn ? 'Hear Story' : 'Dengar Cerita') }}</span>
      </button>
    </section>

    <!-- ============ 3. DAILY QUESTS (TANTANGAN HARIAN) ============ -->
    <ClientOnly>
      <DailyQuestPanel />
    </ClientOnly>

    <!-- ============ 4. MISTAKE REVIEW BANNER (LATIHAN ULANG SOAL KELIRU) ============ -->
    <ClientOnly>
      <section
        v-if="mistakes.length > 0"
        class="kid-card bg-gradient-to-r from-coral-100/90 via-sunny-100/80 to-grape-100/80 border-2 border-coral-300 flex flex-col sm:flex-row items-center justify-between gap-4"
      >
        <div class="flex items-center gap-4 text-center sm:text-left">
          <span class="text-4xl md:text-5xl animate-bounce-slow">🎯</span>
          <div class="space-y-1">
            <div class="inline-flex items-center gap-1.5 bg-coral-500 text-white text-xs font-black px-2.5 py-0.5 rounded-full">
              <span>{{ mistakes.length }} {{ isEn ? 'Questions Waiting' : 'Soal Menunggu' }}</span>
            </div>
            <h3 class="font-black text-xl text-gray-800">
              {{ isEn ? 'Conquer Your Tricky Questions!' : 'Yuk Taklukkan Soal yang Kemarin Keliru!' }}
            </h3>
            <p class="text-sm font-bold text-gray-600">
              {{ isEn
                ? 'Practice them calmly with step-by-step hints and win +2 ⭐ & +5 💎 bonus for each one!'
                : 'Latih ulang pelan-pelan pakai petunjuk langkah demi langkah, dan raih bonus +2 ⭐ & +5 💎 tiap soal!'
              }}
            </p>
          </div>
        </div>

        <NuxtLink
          to="/review"
          class="kid-btn-coral text-sm md:text-base py-3 px-6 whitespace-nowrap shadow-md"
        >
          💪 {{ isEn ? 'Practice Mistakes' : 'Latihan Ulang Soal Keliru' }}
        </NuxtLink>
      </section>
    </ClientOnly>

    <!-- ============ 5. WORLD MAP (PETA PETUALANGAN) ============ -->
    <section id="adventure-map" class="space-y-5 scroll-mt-24">
      <div class="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div class="text-center sm:text-left">
          <h2 class="text-2xl md:text-3xl font-black text-gray-800 flex items-center justify-center sm:justify-start gap-2">
            <span>🗺️</span>
            <span>{{ isEn ? 'Adventure Island Map' : 'Peta Pulau Petualangan' }}</span>
          </h2>
          <p class="text-sm font-bold text-gray-500">
            {{ isEn
              ? 'Follow the island path, study the lessons, and collect all stage stars!'
              : 'Ikuti jalur pulau, baca materinya, dan kumpulkan semua bintang di tiap tahap!'
            }}
          </p>
        </div>

        <ClientOnly>
          <div class="inline-flex items-center gap-2 bg-white/95 border-2 border-sky-200 px-4 py-2 rounded-2xl text-xs md:text-sm font-black text-sky-700 shadow-xs">
            <span>🏆</span>
            <span>
              {{ totalStagesCleared }} / {{ totalAllStages }} {{ isEn ? 'Stages Cleared' : 'Tahap Selesai' }}
            </span>
          </div>
        </ClientOnly>
      </div>

      <ClientOnly>
        <AdventureMap @select="goToIsland" />
      </ClientOnly>
    </section>

    <!-- ============ 5.5 FUN FACTS + FREE MATH PLAYGROUND + MINI-GAMES CARD ============ -->
    <section class="space-y-6">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <!-- Fun Facts Card -->
        <div class="lg:col-span-7 flex">
          <FunFactsCard class="w-full" />
        </div>

        <!-- Relaxed Mini-Games & Personal Best Promo Card -->
        <div class="lg:col-span-5 kid-card bg-gradient-to-br from-sky-100 via-white to-grape-100 border-2 border-sky-300 flex flex-col justify-between gap-4">
          <div class="space-y-2.5">
            <span class="inline-flex items-center gap-1.5 bg-white/90 border border-sky-200 text-sky-700 px-3 py-1 rounded-full text-xs font-black">
              🎮 {{ isEn ? 'Timer-Free Playroom' : 'Arena Main Santai' }}
            </span>
            <h3 class="font-black text-2xl text-gray-800">
              {{ isEn ? 'Math Mini-Games!' : 'Mini-Game Seru!' }}
            </h3>
            <p class="text-sm font-bold text-gray-600 leading-relaxed">
              {{ isEn
                ? 'Match math cards or build the Number Order Train at your own pace and beat your Personal Best!'
                : 'Main Cocokkan Kartu Angka atau Susun Kereta Urutan dengan santai lalu pecahkan rekor terbaikmu!'
              }}
            </p>
            <ClientOnly>
              <div class="flex flex-wrap gap-2 pt-1">
                <span class="text-xs font-black bg-sunny-100 border border-sunny-300 text-sunny-900 px-3 py-1 rounded-full">
                  🃏 {{ isEn ? 'Best Flips:' : 'Rekor Kartu:' }} {{ personalBest.bestMatchMoves ?? '—' }}
                </span>
                <span class="text-xs font-black bg-coral-100 border border-coral-300 text-coral-700 px-3 py-1 rounded-full">
                  🚂 {{ isEn ? 'Best Train:' : 'Rekor Kereta:' }} {{ personalBest.bestOrderStreak }}×
                </span>
              </div>
            </ClientOnly>
          </div>

          <NuxtLink to="/play" class="kid-btn-sky text-sm md:text-base w-full">
            🚀 {{ isEn ? 'Play Mini-Games Now!' : 'Main Mini-Game Sekarang!' }}
          </NuxtLink>
        </div>
      </div>

      <!-- Free Interactive Math Explorer Lab -->
      <FreeMathExplorer />
    </section>

    <!-- ============ 6. BADGES, STICKER ALBUM & SHOP COLLECTION PREVIEW ============ -->
    <ClientOnly>
      <section class="kid-card bg-gradient-to-br from-grape-50 via-white to-sunny-50 border-2 border-grape-200 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-2.5">
            <span class="text-3xl">🏅</span>
            <div>
              <h3 class="font-black text-xl text-gray-800">
                {{ isEn ? 'My Badges & Treasure Collection' : 'Koleksi Lencana & Hadiahku' }}
              </h3>
              <p class="text-xs sm:text-sm font-bold text-gray-500">
                {{ isEn
                  ? `You have unlocked ${unlockedStickers.length} stickers, ${earnedBadges.length} badges & ${unlockedItems.length} shop items!`
                  : `Kamu sudah mengumpulkan ${unlockedStickers.length} sticker, ${earnedBadges.length} lencana & ${unlockedItems.length} koleksi seru!`
                }}
              </p>
            </div>
          </div>

          <NuxtLink to="/shop" class="kid-btn-primary text-sm py-2.5 px-5">
            🛍️ {{ isEn ? 'Open Reward Shop' : 'Buka Toko Hadiah' }}
          </NuxtLink>
        </div>

        <div v-if="earnedBadges.length > 0" class="flex flex-wrap gap-3">
          <div
            v-for="badge in earnedBadges.slice(0, 6)"
            :key="badge.id"
            class="flex items-center gap-2 bg-white border-2 border-sunny-200 rounded-2xl px-3.5 py-2 shadow-xs"
          >
            <span class="text-2xl">{{ badge.emoji }}</span>
            <span class="text-xs font-extrabold text-gray-700">{{ isEn ? badge.name : badge.nameId }}</span>
          </div>
        </div>
        <p v-else class="text-sm font-bold text-gray-500 bg-white/80 rounded-2xl p-4 border border-dashed border-grape-200 text-center">
          🌟 {{ isEn
            ? 'Answer your first math question or claim a Daily Quest to earn your very first shining badge!'
            : 'Jawab soal pertamamu atau klaim Tantangan Harian untuk mendapatkan lencana pertamamu!'
          }}
        </p>
      </section>
    </ClientOnly>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { ISLANDS } from '~/data/islands'
import { useGameProgress } from '~/composables/useGameProgress'
import { useKidAudio } from '~/composables/useKidAudio'
import type { GradeLevel, IslandId } from '~~/shared/types/math'

const router = useRouter()
const {
  streak,
  language,
  grade,
  setGrade,
  xp,
  level,
  levelProgressPercent,
  mistakes,
  unlockedItems,
  unlockedStickers,
  personalBest,
  getEarnedBadges,
  getIslandCompletedStage,
  progress,
} = useGameProgress()
const { playSfx, speak, stopSpeaking, isSpeaking } = useKidAudio()

const isEn = computed(() => language.value === 'en')
const earnedBadges = computed(() => getEarnedBadges())

const totalAllStages = computed(() => ISLANDS.reduce((sum, i) => sum + i.stagesCount, 0))
const totalStagesCleared = computed(() =>
  ISLANDS.reduce((sum, i) => sum + Math.min(getIslandCompletedStage(i.id), i.stagesCount), 0)
)

const welcomeMessageId = computed(() => {
  if (streak.value >= 5) return 'Wah, combo kamu membara! Terus semangat ya! 🔥'
  if (progress.value.totalQuestionsAnswered > 0) return 'Selamat datang kembali, Petualang Hebat! 🌟'
  return 'Halo! Aku teman belajarmu. Yuk bertualang di pulau angka! 🚀'
})

const welcomeMessageEn = computed(() => {
  if (streak.value >= 5) return 'Whoa, your combo is on fire! Keep going! 🔥'
  if (progress.value.totalQuestionsAnswered > 0) return 'Welcome back, Math Explorer! Ready for more stars? 🌟'
  return 'Hi! I am your animal buddy. Let us explore math islands! 🚀'
})

function pickGrade(g: GradeLevel) {
  setGrade(g)
  playSfx('click')
}

function goToIsland(islandId: IslandId) {
  router.push(`/adventure/${islandId}`)
}

function readIntroStory() {
  if (isSpeaking.value) {
    stopSpeaking()
    return
  }
  const text = isEn.value
    ? 'Six magical math islands are waiting for a brave explorer like you! Each island hides sparkling stars, colorful puzzles, and friendly animal guides. Pick an island below and let the adventure begin!'
    : 'Enam pulau matematika ajaib sedang menanti penjelajah hebat sepertimu! Di setiap pulau ada bintang berkilau, teka-teki seru, dan teman hewan yang siap membantumu. Pilih pulau di bawah dan ayo bertualang!'
  speak(text, language.value)
}
</script>
