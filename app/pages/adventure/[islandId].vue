<template>
  <!-- Adventure Page: Island Intro Story, Stage Trail & Relaxed Interactive Quiz Runner -->
  <div class="flex-1 flex flex-col relative">
    <!-- Loading / Not Found -->
    <div v-if="!island" class="flex-1 flex items-center justify-center p-6">
      <div class="kid-card text-center space-y-4 max-w-md">
        <span class="text-6xl block">🏝️</span>
        <p class="text-xl font-black text-gray-600">
          {{ isEn ? 'Island not found...' : 'Pulau tidak ditemukan...' }}
        </p>
        <NuxtLink to="/" class="kid-btn-primary">
          🏠 {{ isEn ? 'Back to Map' : 'Kembali ke Peta' }}
        </NuxtLink>
      </div>
    </div>

    <template v-else>
      <!-- Stage Selector (Before Playing) -->
      <div v-if="gameState === 'selecting'" class="max-w-3xl mx-auto w-full px-4 py-7 space-y-6">
        <!-- Colorful Island Hero & Opening Mini-Story -->
        <section
          class="kid-card border-2 bg-gradient-to-br p-6 md:p-7 space-y-5 relative overflow-hidden"
          :class="[island.softBg, island.borderColor]"
        >
          <div class="absolute -right-4 -top-4 text-8xl opacity-10 pointer-events-none select-none">
            {{ island.bgEmoji }}
          </div>

          <div class="relative z-10 flex flex-col sm:flex-row items-center gap-5">
            <ClientOnly>
              <FloatingMascot
                :animal="island.mascotAnimal"
                mood="waving"
                size="lg"
                mode="inline"
                :floating="true"
                :greeting-id="`Selamat datang di ${island.nameId}! Ayo bermain!`"
                :greeting-en="`Welcome to ${island.name}! Let us play!`"
              />
            </ClientOnly>

            <div class="text-center sm:text-left space-y-2 flex-1">
              <div class="inline-flex items-center gap-2 bg-white/90 border border-sky-200 px-3 py-1 rounded-full text-xs font-black text-sky-700">
                <span>{{ island.emoji }}</span>
                <span>{{ isEn ? `Grade ${grade} Expedition` : `Ekspedisi Kelas ${grade}` }}</span>
              </div>
              <h1 class="text-3xl md:text-4xl font-black text-gray-800">
                {{ isEn ? island.name : island.nameId }}
              </h1>
              <p class="text-sm md:text-base font-bold text-gray-700 leading-relaxed">
                {{ isEn ? island.introStory : island.introStoryId }}
              </p>

              <div class="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                <button
                  type="button"
                  class="kid-btn-sky text-xs md:text-sm py-2 px-4"
                  @click="readIntroStory"
                >
                  <span>{{ isSpeaking ? '⏹️' : '🔊' }}</span>
                  <span>{{ isSpeaking ? (isEn ? 'Stop' : 'Stop') : (isEn ? 'Hear Story' : 'Dengar Cerita') }}</span>
                </button>

                <NuxtLink
                  :to="`/materi/${island.id}`"
                  class="kid-btn-warning text-xs md:text-sm py-2 px-4"
                >
                  📖 {{ isEn ? 'Study Lesson First' : 'Baca Materi Dulu' }}
                </NuxtLink>
              </div>
            </div>
          </div>
        </section>

        <!-- Stage Trail Cards -->
        <section class="space-y-3">
          <div class="flex items-center justify-between">
            <h2 class="text-xl font-black text-gray-800">
              🧭 {{ isEn ? 'Choose Your Stage' : 'Pilih Tahap Petualangan' }}
            </h2>
            <span class="text-xs font-black text-grape-700 bg-grape-100 px-3 py-1 rounded-full">
              {{ completedStage }} / {{ island.stagesCount }} {{ isEn ? 'Cleared' : 'Selesai' }}
            </span>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              v-for="stage in stages"
              :key="stage.stageNumber"
              type="button"
              class="kid-card text-center space-y-2.5 transition-all border-2 relative overflow-hidden"
              :class="stage.unlocked
                ? stage.isBonusChallenge
                  ? 'cursor-pointer hover:scale-[1.03] active:scale-[0.98] bg-gradient-to-br from-sunny-50 via-white to-coral-50 border-sunny-400'
                  : 'cursor-pointer hover:scale-[1.03] active:scale-[0.98] bg-white border-sky-200 hover:border-grape-300'
                : 'opacity-55 cursor-not-allowed grayscale border-gray-200'"
              :disabled="!stage.unlocked"
              @click="startStage(stage)"
            >
              <div class="flex items-center justify-between">
                <span class="w-8 h-8 rounded-xl bg-sky-100 text-sky-700 font-black text-xs flex items-center justify-center">
                  #{{ stage.stageNumber }}
                </span>
                <span
                  v-if="stage.stageNumber <= completedStage"
                  class="text-xs font-black bg-mint-100 text-mint-700 px-2.5 py-0.5 rounded-full"
                >
                  ✅ {{ isEn ? 'Done' : 'Tuntas' }}
                </span>
                <span
                  v-else-if="stage.unlocked"
                  class="text-xs font-black bg-sunny-200 text-sunny-800 px-2.5 py-0.5 rounded-full"
                >
                  ▶ {{ isEn ? 'Play' : 'Main' }}
                </span>
              </div>

              <div class="text-4xl">
                {{ stage.isBonusChallenge ? '🌟' : stage.unlocked ? '🧭' : '🔒' }}
              </div>
              <h3 class="font-black text-lg text-gray-800">
                {{ isEn ? stage.title : stage.titleId }}
              </h3>
              <p class="text-xs md:text-sm font-bold text-gray-500">
                {{ stage.questionsCount }} {{ isEn ? 'questions' : 'soal' }}
                {{ stage.isBonusChallenge
                  ? (isEn ? '• 🔥 Extra Combo Gems!' : '• 🔥 Bonus Berlian Combo!')
                  : ''
                }}
              </p>

              <div class="flex justify-center gap-1 pt-1">
                <span
                  v-for="s in 3"
                  :key="s"
                  class="text-xl"
                  :class="stage.stageNumber <= completedStage ? 'star-icon' : 'text-gray-300'"
                >
                  ★
                </span>
              </div>
            </button>
          </div>
        </section>

        <div class="text-center pt-2">
          <NuxtLink to="/" class="kid-btn bg-white border-2 border-gray-200 text-gray-600 hover:bg-gray-50 text-sm">
            ← {{ isEn ? 'Back to Adventure Map' : 'Kembali ke Peta Petualangan' }}
          </NuxtLink>
        </div>
      </div>

      <!-- Playing a Stage -->
      <div v-else-if="gameState === 'playing'" class="flex-1 pb-24">
        <ClientOnly>
          <QuestionStage
            :questions="questions"
            :island-id="island.id"
            :is-bonus-challenge="currentStageIsBonus"
            @complete="onStageComplete"
          />
        </ClientOnly>

        <!-- Gentle floating animal buddy cheering in the corner -->
        <ClientOnly>
          <FloatingMascot
            mode="corner"
            size="sm"
            mood="happy"
            :greeting-id="`Kamu pasti bisa di ${island.nameId}! Klik petunjuk jika perlu bantuan ya! 💡`"
            :greeting-en="`You can do it at ${island.name}! Tap hint anytime if you need help! 💡`"
          />
        </ClientOnly>
      </div>
    </template>

    <!-- Reward Modal with Closing Mini-Story -->
    <ClientOnly>
      <RewardModal
        :visible="showReward"
        :correct="lastResult.correct"
        :total="lastResult.total"
        :perfect="lastResult.perfect"
        :had-mistakes="lastResult.hadMistakes"
        :outro-story="island ? (isEn ? island.outroStory : island.outroStoryId) : ''"
        :new-badge="newBadge"
        :is-last-stage="isLastStage"
        @close="onRewardClose"
        @retry="retryStage"
      />
    </ClientOnly>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useGameProgress } from '~/composables/useGameProgress'
import { useKidAudio } from '~/composables/useKidAudio'
import { useMathGenerator } from '~/composables/useMathGenerator'
import { ALL_BADGES, getIsland, getIslandStages } from '~/data/islands'
import type { MathQuestion, QuestStage, IslandId, Badge } from '~~/shared/types/math'

definePageMeta({
  layout: 'adventure',
})

const route = useRoute()
const { grade, language, completeStage, getIslandCompletedStage, awardBadge } = useGameProgress()
const { playSfx, speak, stopSpeaking, isSpeaking } = useKidAudio()
const { generateBatch } = useMathGenerator()

const isEn = computed(() => language.value === 'en')

// Island data
const islandId = computed(() => route.params.islandId as string)
const island = computed(() => getIsland(islandId.value))
const completedStage = ref(0)
const stages = ref<QuestStage[]>([])

// Game state
const gameState = ref<'selecting' | 'playing'>('selecting')
const questions = ref<MathQuestion[]>([])
const currentStageNumber = ref(0)
const currentStageIsBonus = ref(false)
const showReward = ref(false)
const lastResult = ref({ correct: 0, total: 0, perfect: false, hadMistakes: false, maxCombo: 0 })
const newBadge = ref<Badge | null>(null)

const isLastStage = computed(() => {
  if (!island.value) return false
  return currentStageNumber.value >= island.value.stagesCount
})

function refreshStages() {
  if (island.value) {
    completedStage.value = getIslandCompletedStage(island.value.id)
    stages.value = getIslandStages(island.value.id as IslandId, completedStage.value)
  }
}

onMounted(() => {
  refreshStages()
})

// If user switches language during selection, stop any story audio cleanly
watch(language, () => {
  stopSpeaking()
})

function readIntroStory() {
  if (!island.value) return
  if (isSpeaking.value) {
    stopSpeaking()
    return
  }
  const text = isEn.value ? island.value.introStory : island.value.introStoryId
  speak(text, language.value)
}

function startStage(stage: QuestStage) {
  if (!stage.unlocked || !island.value) return

  stopSpeaking()
  playSfx('whoosh')
  currentStageNumber.value = stage.stageNumber
  currentStageIsBonus.value = stage.isBonusChallenge
  questions.value = generateBatch(island.value.topics, grade.value, stage.questionsCount, language.value)
  gameState.value = 'playing'
}

function onStageComplete(results: { correct: number; total: number; perfect: boolean; hadMistakes: boolean; maxCombo: number }) {
  lastResult.value = results
  newBadge.value = null

  if (island.value) {
    completeStage(island.value.id as IslandId, currentStageNumber.value)
  }

  if (results.perfect) {
    const awarded = awardBadge('perfect-stage')
    if (awarded) {
      newBadge.value = ALL_BADGES.find(b => b.id === 'perfect-stage') || null
    }
  }

  if (currentStageIsBonus.value && results.correct >= Math.ceil(results.total * 0.6)) {
    const awarded = awardBadge('combo-champion')
    if (awarded && !newBadge.value) {
      newBadge.value = ALL_BADGES.find(b => b.id === 'combo-champion') || null
    }
  }

  if (island.value && currentStageNumber.value >= island.value.stagesCount) {
    const awarded = awardBadge('island-clear')
    if (awarded && !newBadge.value) {
      newBadge.value = ALL_BADGES.find(b => b.id === 'island-clear') || null
    }
  }

  playSfx('complete')
  showReward.value = true
}

function onRewardClose() {
  showReward.value = false
  gameState.value = 'selecting'
  refreshStages()
}

function retryStage() {
  showReward.value = false
  const stage = stages.value.find(s => s.stageNumber === currentStageNumber.value)
  if (stage) {
    startStage(stage)
  }
}
</script>
