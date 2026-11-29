<template>
  <!-- Materi Hub: Daftar Materi Pembelajaran Interaktif Semua Pulau (Bilingual ID/EN) -->
  <div class="max-w-5xl mx-auto px-4 py-8 space-y-8">
    <!-- Top Header -->
    <header class="text-center space-y-3">
      <div class="inline-flex items-center gap-3 bg-grape-100/80 text-grape-700 px-5 py-2 rounded-full font-bold text-sm">
        <span>📚</span>
        <span>{{ language === 'id' ? 'Ruang Belajar Mandiri' : 'Self-Paced Learning Room' }}</span>
      </div>
      <h1 class="text-3xl md:text-5xl font-black bg-gradient-to-r from-grape-600 via-sky-600 to-mint-600 bg-clip-text text-transparent">
        {{ language === 'id' ? 'Pusat Materi Interaktif' : 'Interactive Learning Center' }}
      </h1>
      <p class="text-gray-600 font-semibold max-w-xl mx-auto text-base md:text-lg">
        {{ language === 'id'
          ? 'Pahami konsep dasar, lihat contoh cara pengerjaan langkah demi langkah, dan utak-atik alat peraga sebelum mulai bertualang!'
          : 'Master core math concepts, explore step-by-step examples, and experiment with interactive manipulatives before embarking on your adventure!'
        }}
      </p>
    </header>

    <!-- Grade Picker & Mascot Encouragement -->
    <section class="flex flex-col sm:flex-row items-center justify-between gap-4 kid-card bg-gradient-to-r from-sky-50 via-white to-grape-50 border-sky-200">
      <div class="flex items-center gap-3">
        <ClientOnly>
          <MascotGuide
            mood="happy"
            :message="language === 'id'
              ? `Kamu sedang membuka materi untuk Kelas ${grade}! Mau coba kelas lain? Pilih di samping ya!`
              : `You are viewing lessons for Grade ${grade}! Want to explore other grades? Pick on the side!`
            "
          />
        </ClientOnly>
      </div>

      <!-- Quick Grade Selector Pills (exact 44x44px precision squares on mobile & desktop!) -->
      <div class="flex flex-col sm:flex-row items-center gap-2.5 justify-center">
        <span class="text-xs font-black text-gray-500 uppercase tracking-wide shrink-0">
          {{ language === 'id' ? 'Pilih Kelas:' : 'Select Grade:' }}
        </span>
        <div class="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
          <button
            v-for="g in 6"
            :key="g"
            type="button"
            class="w-11 h-11 shrink-0 rounded-2xl font-black text-base transition-all duration-200 flex items-center justify-center active:scale-95"
            :class="grade === g
              ? 'bg-gradient-to-r from-grape-500 to-sky-500 text-white shadow-md scale-105'
              : 'bg-white border-2 border-gray-200 text-gray-600 hover:border-grape-300'"
            @click="selectGrade(g as GradeLevel)"
          >
            {{ g }}
          </button>
        </div>
      </div>
    </section>

    <!-- Islands Materi Grid -->
    <section class="space-y-4">
      <div class="flex items-center justify-between">
        <h2 class="text-2xl font-black text-gray-800 flex items-center gap-2">
          <span>🏝️</span>
          <span>
            {{ language === 'id'
              ? `Daftar Materi Pulau — Kelas ${grade}`
              : `Island Lesson Catalog — Grade ${grade}`
            }}
          </span>
        </h2>
        <span class="text-xs md:text-sm font-bold text-gray-400">
          {{ language === 'id' ? '6 Pulau Petualangan' : '6 Adventure Islands' }}
        </span>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div
          v-for="island in ISLANDS"
          :key="island.id"
          class="kid-card flex flex-col justify-between hover:shadow-xl transition-all duration-300 group relative overflow-hidden"
          :class="isCompleted(island.id) ? 'border-mint-300 ring-2 ring-mint-300/40' : 'border-gray-200'"
        >
          <!-- Background decoration -->
          <div class="absolute -right-2 -bottom-2 opacity-10 text-7xl select-none pointer-events-none group-hover:scale-110 transition-transform">
            {{ island.bgEmoji }}
          </div>

          <div class="space-y-4 relative z-10">
            <!-- Island & Status Pill -->
            <div class="flex items-start justify-between gap-2">
              <div class="flex items-center gap-3">
                <span class="text-4xl group-hover:animate-wiggle">{{ island.emoji }}</span>
                <div>
                  <h3 class="font-black text-lg text-gray-800">
                    {{ language === 'id' ? island.nameId : island.name }}
                  </h3>
                  <span class="text-xs font-bold text-gray-500">
                    {{ language === 'id' ? island.descriptionId : island.description }}
                  </span>
                </div>
              </div>

              <!-- Completion Badge -->
              <ClientOnly>
                <span
                  v-if="isCompleted(island.id)"
                  class="inline-flex items-center gap-1 bg-mint-100 text-mint-700 text-xs px-2.5 py-1 rounded-full font-bold whitespace-nowrap shadow-sm"
                >
                  {{ language === 'id' ? '✓ Selesai' : '✓ Completed' }}
                </span>
                <span
                  v-else
                  class="inline-flex items-center gap-1 bg-gray-100 text-gray-500 text-xs px-2.5 py-1 rounded-full font-semibold whitespace-nowrap"
                >
                  {{ language === 'id' ? '📖 Belum' : '📖 Not Read' }}
                </span>
              </ClientOnly>
            </div>

            <!-- Lesson Title & Brief for Current Grade -->
            <div class="bg-gradient-to-br from-gray-50 to-white p-3.5 rounded-2xl border border-gray-100 space-y-1.5">
              <div class="flex items-center gap-1.5 text-xs font-black text-grape-600">
                <span>{{ language === 'id' ? '📖 Materi Pokok:' : '📖 Key Topic:' }}</span>
              </div>
              <p class="font-bold text-gray-800 text-base leading-snug">
                {{ getLessonForIsland(island.id).title }}
              </p>
              <p class="text-xs text-gray-500 line-clamp-2">
                {{ getLessonForIsland(island.id).subtitle }}
              </p>
            </div>

            <!-- Concepts Peek Tags -->
            <div class="flex flex-wrap gap-1.5 pt-1">
              <span
                v-for="(concept, cIdx) in getLessonForIsland(island.id).concepts.slice(0, 2)"
                :key="cIdx"
                class="text-xs bg-sky-50 text-sky-700 border border-sky-100 px-2 py-0.5 rounded-lg font-semibold"
              >
                💡 {{ concept.title }}
              </span>
            </div>
          </div>

          <!-- Actions -->
          <div class="pt-6 flex items-center gap-2 relative z-10">
            <NuxtLink
              :to="`/materi/${island.id}`"
              class="flex-1 kid-btn-primary text-sm py-2.5 px-4 justify-center"
            >
              {{ language === 'id' ? '📖 Buka Materi' : '📖 Open Lesson' }}
            </NuxtLink>
            <NuxtLink
              :to="`/adventure/${island.id}`"
              class="kid-btn bg-sky-100 text-sky-700 hover:bg-sky-200 text-sm py-2.5 px-3.5 rounded-2xl font-bold"
              :title="language === 'id' ? 'Langsung Kuis Petualangan' : 'Direct to Adventure Quiz'"
            >
              ⚔️
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>

    <!-- Bottom Navigation -->
    <div class="text-center pt-4 pb-16">
      <NuxtLink to="/" class="kid-btn bg-white border-2 border-gray-200 text-gray-600 hover:bg-gray-50 font-bold">
        {{ language === 'id' ? '🏠 Kembali ke Peta Petualangan' : '🏠 Back to Adventure Map' }}
      </NuxtLink>
    </div>

    <!-- Floating Animal Companion in Corner -->
    <ClientOnly>
      <FloatingMascot
        mode="corner"
        size="sm"
        mood="thinking"
        :greeting-id="'Pilih pulau yang ingin kamu pelajari materinya dulu ya! 📖✨'"
        :greeting-en="'Pick any island to read its fun illustrated lesson first! 📖✨'"
      />
    </ClientOnly>
  </div>
</template>

<script setup lang="ts">
import { ISLANDS } from '~/data/islands'
import { getLocalizedLesson } from '~/data/lessons'
import { useGameProgress } from '~/composables/useGameProgress'
import { useKidAudio } from '~/composables/useKidAudio'
import type { IslandId, GradeLevel } from '~~/shared/types/math'

const { grade, setGrade, isLessonCompleted, language } = useGameProgress()
const { playSfx } = useKidAudio()

function selectGrade(newGrade: GradeLevel) {
  setGrade(newGrade)
  playSfx('click')
}

function getLessonForIsland(islandId: string) {
  return getLocalizedLesson(islandId as IslandId, grade.value, language.value)
}

function isCompleted(islandId: string): boolean {
  return isLessonCompleted(islandId as IslandId, grade.value)
}
</script>
