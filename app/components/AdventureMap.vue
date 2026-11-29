<template>
  <!-- AdventureMap: Lively colorful island expedition path with visual stage progress & status markers -->
  <div class="relative">
    <!-- Decorative dotted trail connecting the island cards on desktop -->
    <div class="hidden lg:block absolute top-1/2 left-8 right-8 h-1 border-t-4 border-dashed border-sky-300/60 -translate-y-1/2 pointer-events-none z-0" />

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 relative z-10">
      <div
        v-for="(island, index) in visibleIslands"
        :key="island.id"
        class="island-card relative overflow-hidden group border-2 bg-gradient-to-br flex flex-col justify-between"
        :class="[
          island.softBg,
          isLocked(island)
            ? 'opacity-65 grayscale border-gray-200 cursor-not-allowed'
            : isIslandCleared(island)
              ? 'border-mint-400 ring-4 ring-mint-200/60'
              : island.borderColor,
        ]"
        @click="selectIsland(island)"
      >
        <!-- Top Milestone Step Badge + Status Pill -->
        <div class="flex items-center justify-between gap-2 mb-3 relative z-10">
          <span
            class="w-9 h-9 rounded-2xl font-black text-sm flex items-center justify-center shadow-sm text-white bg-gradient-to-br"
            :class="isLocked(island) ? 'from-gray-400 to-gray-500' : island.color"
          >
            {{ index + 1 }}
          </span>

          <span
            v-if="isLocked(island)"
            class="inline-flex items-center gap-1 text-xs font-extrabold px-2.5 py-1 rounded-full bg-gray-200 text-gray-600"
          >
            🔒 {{ lang === 'id' ? `Kelas ${island.minGrade}+` : `Grade ${island.minGrade}+` }}
          </span>
          <span
            v-else-if="isIslandCleared(island)"
            class="inline-flex items-center gap-1 text-xs font-black px-2.5 py-1 rounded-full bg-mint-100 text-mint-700 border border-mint-300"
          >
            🏆 {{ lang === 'id' ? 'Selesai!' : 'Cleared!' }}
          </span>
          <span
            v-else-if="getCompletedStages(island.id) > 0"
            class="inline-flex items-center gap-1 text-xs font-black px-2.5 py-1 rounded-full bg-sunny-200 text-sunny-800 border border-sunny-300"
          >
            🧭 {{ lang === 'id' ? 'Sedang Dijelajahi' : 'In Progress' }}
          </span>
          <span
            v-else
            class="inline-flex items-center gap-1 text-xs font-extrabold px-2.5 py-1 rounded-full bg-sky-100 text-sky-700 border border-sky-200"
          >
            ✨ {{ lang === 'id' ? 'Siap Main!' : 'Ready!' }}
          </span>
        </div>

        <!-- Subtle Background Decorative Emoji -->
        <div class="absolute -right-3 -bottom-3 opacity-15 text-7xl select-none pointer-events-none group-hover:scale-110 transition-transform duration-300">
          {{ island.bgEmoji }}
        </div>

        <!-- Main Card Content -->
        <div class="relative z-10 text-center space-y-2 my-1">
          <div class="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/90 shadow-inner border-2 border-white mb-1">
            <span class="text-5xl group-hover:animate-wiggle-once">{{ island.emoji }}</span>
          </div>
          <h3 class="font-black text-xl text-gray-800">
            {{ lang === 'id' ? island.nameId : island.name }}
          </h3>
          <p class="text-sm text-gray-600 font-semibold leading-snug">
            {{ lang === 'id' ? island.descriptionId : island.description }}
          </p>
        </div>

        <!-- Visual Stage Trail Dots & Progress Bar -->
        <div class="relative z-10 mt-4 space-y-3">
          <div class="space-y-1.5">
            <div class="progress-bar">
              <div
                class="progress-fill bg-gradient-to-r"
                :class="island.color"
                :style="{ width: `${getProgress(island.id)}%` }"
              />
            </div>

            <!-- Stage Markers -->
            <div class="flex items-center justify-between px-1">
              <div class="flex items-center gap-1">
                <span
                  v-for="s in island.stagesCount"
                  :key="s"
                  class="text-lg transition-transform"
                  :class="s <= getCompletedStages(island.id) ? 'star-icon scale-110' : 'text-gray-300'"
                >
                  ★
                </span>
              </div>
              <span class="text-xs font-extrabold text-gray-500">
                {{ getCompletedStages(island.id) }} / {{ island.stagesCount }} {{ lang === 'id' ? 'tahap' : 'stages' }}
              </span>
            </div>
          </div>

          <!-- Action Buttons -->
          <div v-if="!isLocked(island)" class="flex items-center gap-2 pt-1" @click.stop>
            <button
              type="button"
              class="flex-1 kid-btn text-xs md:text-sm py-2.5 px-3 text-white bg-gradient-to-r shadow-sm"
              :class="island.color"
              @click="selectIsland(island)"
            >
              🚀 {{ lang === 'id' ? 'Petualangan' : 'Play Quest' }}
            </button>

            <NuxtLink
              :to="`/materi/${island.id}`"
              class="kid-btn bg-white hover:bg-grape-50 text-grape-700 border-2 border-grape-200 text-xs md:text-sm py-2 px-3 shadow-xs"
              :title="lang === 'id' ? 'Pelajari materinya dulu' : 'Read lesson first'"
            >
              📖 {{ lang === 'id' ? 'Materi' : 'Lesson' }}
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useGameProgress } from '~/composables/useGameProgress'
import { useKidAudio } from '~/composables/useKidAudio'
import { ISLANDS } from '~/data/islands'
import type { Island, IslandId } from '~~/shared/types/math'

const emit = defineEmits<{
  (e: 'select', islandId: IslandId): void
}>()

const { grade, getIslandCompletedStage, language } = useGameProgress()
const { playSfx } = useKidAudio()

const lang = computed(() => language.value)
const visibleIslands = computed(() => ISLANDS)

function isLocked(island: Island): boolean {
  return grade.value < island.minGrade
}

function getCompletedStages(islandId: string): number {
  return getIslandCompletedStage(islandId)
}

function isIslandCleared(island: Island): boolean {
  return getCompletedStages(island.id) >= island.stagesCount
}

function getProgress(islandId: string): number {
  const island = ISLANDS.find(i => i.id === islandId)
  if (!island) return 0
  return Math.round((getCompletedStages(islandId) / island.stagesCount) * 100)
}

function selectIsland(island: Island) {
  if (isLocked(island)) return
  playSfx('click')
  emit('select', island.id as IslandId)
}
</script>
