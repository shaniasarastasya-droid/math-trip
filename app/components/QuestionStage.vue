<template>
  <!-- QuestionStage: Tactile, stress-free quiz interaction with Combo Streak & step-by-step hints -->
  <div class="max-w-2xl mx-auto w-full px-3 sm:px-4 py-4 sm:py-6 space-y-4 sm:space-y-5">
    <!-- Top Progress & Mode Banner -->
    <div class="space-y-3">
      <div class="flex items-center gap-3">
        <div class="progress-bar flex-1">
          <div
            class="progress-fill bg-gradient-to-r from-mint-400 via-sky-400 to-grape-500"
            :style="{ width: `${progressPercent}%` }"
          />
        </div>
        <span class="text-sm font-black text-grape-700 bg-white/90 px-3 py-1 rounded-full border border-grape-200 whitespace-nowrap shadow-xs">
          {{ currentIndex + 1 }} / {{ questions.length }}
        </span>
      </div>

      <!-- Mode Pill + Live Combo Streak Banner (NO stressful timer!) -->
      <div class="flex flex-wrap items-center justify-center gap-2">
        <span
          v-if="isBonusChallenge"
          class="inline-flex items-center gap-1.5 bg-sunny-200 text-sunny-800 border-2 border-sunny-400 px-3.5 py-1 rounded-full text-xs font-black shadow-xs"
        >
          <span>🌟</span>
          <span>{{ isEn ? 'Bonus Combo Mode • Relaxed Pace, Extra Gems!' : 'Tantangan Combo • Santai Tanpa Timer, Berlian Ekstra!' }}</span>
        </span>

        <span
          v-if="reviewMode"
          class="inline-flex items-center gap-1.5 bg-coral-100 text-coral-700 border-2 border-coral-300 px-3.5 py-1 rounded-full text-xs font-black shadow-xs"
        >
          <span>🎯</span>
          <span>{{ isEn ? 'Mistake Practice • +2 ⭐ & +5 💎 per Mastered Question!' : 'Latihan Soal Keliru • Bonus +2 ⭐ & +5 💎 per Soal!' }}</span>
        </span>

        <Transition name="pop-in">
          <span
            v-if="streak >= 2"
            class="inline-flex items-center gap-1.5 bg-gradient-to-r from-coral-400 to-sunny-400 text-white px-4 py-1 rounded-full text-xs md:text-sm font-black shadow-md animate-pop"
          >
            <span>🔥</span>
            <span>
              {{ isEn
                ? `Combo ×${streak}!${streak >= 3 ? ' +Bonus Gems 💎' : ''}`
                : `Combo ×${streak}!${streak >= 3 ? ' +Bonus Berlian 💎' : ''}`
              }}
            </span>
          </span>
        </Transition>
      </div>
    </div>

    <!-- Collapsible Mini Scratchpad for Kid Calculations -->
    <MiniScratchpad />

    <!-- Question Card -->
    <Transition name="slide" mode="out-in">
      <div
        v-if="currentQuestion"
        :key="`${currentQuestion.id}-${attemptKey}`"
        class="kid-card border-2 border-sky-200 bg-white/95 shadow-lg space-y-5"
        :class="{ 'animate-shake': shakeCard }"
      >
        <!-- Question Text + Read Aloud -->
        <div class="text-center space-y-3">
          <span class="inline-block text-xs font-black uppercase tracking-wider px-3 py-1 rounded-full bg-sky-100 text-sky-700">
            {{ topicLabel(currentQuestion.topic) }}
          </span>
          <h2 class="text-xl sm:text-2xl md:text-3xl font-black text-gray-800 leading-snug sm:leading-relaxed break-words">
            {{ activeQuestionText }}
          </h2>
          <div class="flex items-center justify-center gap-2 flex-wrap">
            <button
              type="button"
              class="kid-btn text-xs md:text-sm py-2 px-4 shadow-xs transition-all"
              :class="isSpeaking
                ? 'bg-coral-100 text-coral-700 border-2 border-coral-300'
                : 'bg-sky-100 text-sky-700 hover:bg-sky-200 border-2 border-sky-200'"
              @click="toggleReadAloud"
            >
              <span>{{ isSpeaking ? '⏹️' : '🔊' }}</span>
              <span>
                {{ isSpeaking
                  ? (isEn ? 'Stop Audio' : 'Hentikan Suara')
                  : (isEn ? 'Read Question' : 'Bacakan Soal')
                }}
              </span>
            </button>

            <!-- Pre-answer Hint Button if student needs help right away -->
            <button
              v-if="!isAnswered && activeHints.length > 0 && revealedHints < activeHints.length"
              type="button"
              class="kid-btn bg-sunny-100 hover:bg-sunny-200 text-sunny-800 border-2 border-sunny-300 text-xs md:text-sm py-2 px-4 shadow-xs"
              @click="revealNextHint"
            >
              <span>💡</span>
              <span>
                {{ revealedHints === 0
                  ? (isEn ? 'Need a Hint?' : 'Butuh Petunjuk?')
                  : (isEn ? `Next Hint (${revealedHints}/${activeHints.length})` : `Petunjuk Lanjut (${revealedHints}/${activeHints.length})`)
                }}
              </span>
            </button>
          </div>
        </div>

        <!-- Visual Manipulative -->
        <VisualManipulative
          v-if="currentQuestion.manipulativeType !== 'none'"
          :type="currentQuestion.manipulativeType"
          :data="currentQuestion.manipulativeData"
        />

        <!-- Progressive Step-by-Step Hints Box -->
        <Transition name="slide">
          <div
            v-if="revealedHints > 0"
            class="bg-sunny-50 border-2 border-sunny-300 rounded-2xl p-4 text-left space-y-2.5"
          >
            <div class="flex items-center justify-between">
              <h4 class="font-black text-sm text-sunny-800 flex items-center gap-1.5">
                <span>💡</span>
                <span>{{ isEn ? 'Step-by-Step Hint:' : 'Petunjuk Langkah demi Langkah:' }}</span>
              </h4>
              <span class="text-xs font-extrabold text-sunny-700">
                {{ revealedHints }} / {{ activeHints.length }}
              </span>
            </div>
            <div
              v-for="(hint, i) in activeHints.slice(0, revealedHints)"
              :key="i"
              class="flex gap-2.5 items-start bg-white/90 rounded-xl p-2.5 border border-sunny-200 animate-slide-up"
            >
              <span class="w-6 h-6 rounded-full bg-grape-500 text-white text-xs font-black flex items-center justify-center shrink-0">
                {{ i + 1 }}
              </span>
              <span class="text-sm font-bold text-gray-700 leading-snug">{{ hint.text }}</span>
            </div>
          </div>
        </Transition>

        <!-- Tactile Answer Choices -->
        <div class="grid grid-cols-2 gap-2.5 sm:gap-3.5 pt-1">
          <button
            v-for="(choice, idx) in currentQuestion.choices"
            :key="idx"
            type="button"
            class="kid-btn text-lg sm:text-xl md:text-2xl py-3.5 sm:py-4 px-2.5 sm:px-3 transition-all duration-200 relative justify-start sm:justify-center gap-2 sm:gap-3"
            :class="getChoiceClass(choice, idx)"
            :disabled="isAnswered"
            @click="submitAnswer(choice)"
          >
            <span
              class="w-7 h-7 sm:w-8 sm:h-8 rounded-xl text-xs font-black flex items-center justify-center shrink-0"
              :class="getBadgeClass(choice, idx)"
            >
              {{ choiceLetters[idx] }}
            </span>
            <span class="font-black truncate">{{ choice }}</span>
          </button>
        </div>

        <!-- Feedback Area -->
        <Transition name="slide">
          <div v-if="isAnswered" class="pt-2 space-y-4">
            <!-- Correct Answer Feedback -->
            <div
              v-if="isCorrect"
              class="bg-mint-50 border-2 border-mint-300 rounded-3xl p-4 space-y-3 animate-pop"
            >
              <div class="flex justify-center">
                <MascotGuide
                  mood="celebrating"
                  :message="correctCheerMsg"
                />
              </div>

              <div class="flex flex-wrap items-center justify-center gap-2 text-sm md:text-base font-black">
                <span class="bg-sunny-100 border border-sunny-300 text-sunny-800 px-3 py-1 rounded-full">
                  ⭐ +{{ reviewMode ? 2 : 1 }} {{ isEn ? (reviewMode ? 'Stars' : 'Star') : 'Bintang' }}
                </span>
                <span class="bg-grape-100 border border-grape-300 text-grape-700 px-3 py-1 rounded-full">
                  💎 +{{ lastGemsGained }} {{ isEn ? 'Gems' : 'Berlian' }}
                </span>
                <span
                  v-if="lastComboBonus > 0"
                  class="bg-coral-100 border border-coral-300 text-coral-700 px-3 py-1 rounded-full animate-bounce-slow"
                >
                  🔥 +{{ lastComboBonus }} {{ isEn ? 'Combo Bonus!' : 'Bonus Combo!' }}
                </span>
              </div>

              <div class="text-center pt-1">
                <button type="button" class="kid-btn-primary text-base md:text-lg px-8" @click="nextQuestion">
                  {{ isLastQuestion
                    ? (isEn ? '🏁 Finish Quest!' : '🏁 Selesaikan Petualangan!')
                    : (isEn ? '➡️ Next Question' : '➡️ Soal Berikutnya')
                  }}
                </button>
              </div>
            </div>

            <!-- Encouraging Incorrect Feedback -->
            <div
              v-else
              class="bg-coral-50/70 border-2 border-coral-200 rounded-3xl p-4 space-y-4"
            >
              <div class="flex justify-center">
                <MascotGuide mood="encouraging" :message="encourageMsg" />
              </div>

              <div class="flex flex-wrap gap-3 justify-center">
                <button
                  v-if="revealedHints < activeHints.length"
                  type="button"
                  class="kid-btn-warning text-sm md:text-base"
                  @click="revealNextHint"
                >
                  💡 {{ revealedHints === 0
                    ? (isEn ? 'Show Step-by-Step Hint' : 'Lihat Petunjuk')
                    : (isEn ? 'Next Hint Step' : 'Petunjuk Berikutnya')
                  }}
                </button>

                <button
                  v-if="!hasRetried"
                  type="button"
                  class="kid-btn-sky text-sm md:text-base"
                  @click="retryQuestion"
                >
                  🔄 {{ isEn ? 'Try Again' : 'Coba Lagi' }}
                </button>

                <button
                  v-else
                  type="button"
                  class="kid-btn-success text-sm md:text-base"
                  @click="nextQuestion"
                >
                  ➡️ {{ isLastQuestion ? (isEn ? 'See Results' : 'Lihat Hasil') : (isEn ? 'Continue' : 'Lanjut') }}
                </button>
              </div>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import type { MathQuestion, MathTopic, IslandId } from '~~/shared/types/math'
import { useGameProgress } from '~/composables/useGameProgress'
import { useKidAudio } from '~/composables/useKidAudio'

const props = withDefaults(defineProps<{
  questions: MathQuestion[]
  islandId?: IslandId
  isBonusChallenge?: boolean
  isMinigame?: boolean
  reviewMode?: boolean
}>(), {
  isBonusChallenge: false,
  isMinigame: false,
  reviewMode: false,
})

const emit = defineEmits<{
  (e: 'complete', results: { correct: number; total: number; perfect: boolean; hadMistakes: boolean; maxCombo: number }): void
}>()

const {
  recordCorrect,
  recordIncorrect,
  resolveMistake,
  recordHintUsed,
  streak,
  language,
} = useGameProgress()
const { playSfx, speak, stopSpeaking, isSpeaking } = useKidAudio()

const isEn = computed(() => language.value === 'en')
const choiceLetters = ['A', 'B', 'C', 'D']

// Quiz State
const currentIndex = ref(0)
const isAnswered = ref(false)
const isCorrect = ref(false)
const selectedAnswer = ref<number | null>(null)
const revealedHints = ref(0)
const hasRetried = ref(false)
const correctCount = ref(0)
const mistakesInSession = ref(0)
const maxComboInSession = ref(0)
const lastComboBonus = ref(0)
const lastGemsGained = ref(2)
const shakeCard = ref(false)
const attemptKey = ref(0)

// Reset cleanly if question batch changes
watch(() => props.questions, () => {
  currentIndex.value = 0
  isAnswered.value = false
  isCorrect.value = false
  selectedAnswer.value = null
  revealedHints.value = 0
  hasRetried.value = false
  correctCount.value = 0
  mistakesInSession.value = 0
  maxComboInSession.value = 0
})

const currentQuestion = computed(() => props.questions[currentIndex.value])
const activeQuestionText = computed(() => {
  const q = currentQuestion.value
  if (!q) return ''
  return isEn.value ? (q.questionTextEn || q.questionText) : q.questionText
})
const activeNarrationText = computed(() => {
  const q = currentQuestion.value
  if (!q) return ''
  return isEn.value ? (q.narrationTextEn || q.narrationText) : q.narrationText
})
const activeHints = computed(() => {
  const q = currentQuestion.value
  if (!q) return []
  return isEn.value ? (q.hintsEn || q.hints) : q.hints
})
const isLastQuestion = computed(() => currentIndex.value >= props.questions.length - 1)
const progressPercent = computed(() =>
  props.questions.length > 0 ? Math.round((currentIndex.value / props.questions.length) * 100) : 0
)

const encourageMessagesId = [
  'Hampir tepat! Yuk lihat petunjuknya dan coba lagi ya! 💪',
  'Tidak apa-apa kok! Dari mencoba kita jadi makin pintar! 🌟',
  'Semangat! Coba buka petunjuk langkah demi langkah! ✨',
  'Kamu pasti bisa menaklukkan soal ini! 🎯',
]

const encourageMessagesEn = [
  'Almost there! Check the hint and try again! 💪',
  'No worries! Every try makes your math brain stronger! 🌟',
  'Keep going! Tap the step-by-step hint to see how it works! ✨',
  'You have got this! Let us give it another go! 🎯',
]

const encourageMsg = computed(() => {
  const pool = isEn.value ? encourageMessagesEn : encourageMessagesId
  return pool[currentIndex.value % pool.length] ?? pool[0]!
})

const correctCheerMsg = computed(() => {
  if (props.reviewMode) {
    return isEn.value
      ? 'Woohoo! You conquered this tricky question! 💪✨'
      : 'Wuhu! Kamu berhasil menaklukkan soal yang kemarin keliru! 💪✨'
  }
  if (streak.value >= 5) {
    return isEn.value
      ? `Unstoppable! ${streak.value}× Combo Streak! 🔥🎉`
      : `Luar biasa! Combo ×${streak.value} beruntun! 🔥🎉`
  }
  if (streak.value >= 3) {
    return isEn.value
      ? `Awesome Combo ×${streak.value}! Bonus gems unlocked! ✨`
      : `Keren! Combo ×${streak.value}! Kamu dapat berlian bonus! ✨`
  }
  return isEn.value ? 'Brilliant! You got it right! 🎉' : 'Hebat! Jawabanmu tepat sekali! 🎉'
})

function topicLabel(topic: MathTopic): string {
  const labels: Record<MathTopic, { id: string; en: string }> = {
    'counting': { id: 'Berhitung', en: 'Counting' },
    'place-value': { id: 'Nilai Tempat', en: 'Place Value' },
    'addition': { id: 'Penjumlahan', en: 'Addition' },
    'subtraction': { id: 'Pengurangan', en: 'Subtraction' },
    'multiplication': { id: 'Perkalian', en: 'Multiplication' },
    'division': { id: 'Pembagian', en: 'Division' },
    'fractions': { id: 'Pecahan', en: 'Fractions' },
    'geometry': { id: 'Geometri', en: 'Geometry' },
    'patterns': { id: 'Pola Angka', en: 'Patterns' },
    'measurement': { id: 'Pengukuran', en: 'Measurement' },
  }
  const entry = labels[topic]
  return isEn.value ? entry.en : entry.id
}

const idleChoiceThemes = [
  'bg-sky-50/70 border-2 border-sky-200 border-b-4 border-b-sky-300 text-gray-800 hover:bg-sky-100 hover:border-sky-400',
  'bg-sunny-50/80 border-2 border-sunny-300 border-b-4 border-b-sunny-400 text-gray-800 hover:bg-sunny-100 hover:border-sunny-500',
  'bg-mint-50/80 border-2 border-mint-200 border-b-4 border-b-mint-300 text-gray-800 hover:bg-mint-100 hover:border-mint-400',
  'bg-grape-50/80 border-2 border-grape-200 border-b-4 border-b-grape-300 text-gray-800 hover:bg-grape-100 hover:border-grape-400',
]

const idleBadgeThemes = [
  'bg-sky-200 text-sky-800',
  'bg-sunny-300 text-sunny-900',
  'bg-mint-200 text-mint-800',
  'bg-grape-200 text-grape-800',
]

function getChoiceClass(choice: number, idx: number): string {
  if (!isAnswered.value) {
    return idleChoiceThemes[idx % 4] ?? idleChoiceThemes[0]!
  }
  if (choice === currentQuestion.value?.correctAnswer) {
    return 'bg-mint-400 text-white border-2 border-mint-500 border-b-4 border-b-mint-600 scale-[1.03] shadow-lg'
  }
  if (choice === selectedAnswer.value && !isCorrect.value) {
    return 'bg-coral-100 text-coral-700 border-2 border-coral-400'
  }
  return 'bg-gray-100 text-gray-400 border-2 border-gray-200 opacity-65'
}

function getBadgeClass(choice: number, idx: number): string {
  if (!isAnswered.value) {
    return idleBadgeThemes[idx % 4] ?? idleBadgeThemes[0]!
  }
  if (choice === currentQuestion.value?.correctAnswer) {
    return 'bg-white text-mint-700'
  }
  if (choice === selectedAnswer.value && !isCorrect.value) {
    return 'bg-coral-300 text-white'
  }
  return 'bg-gray-200 text-gray-400'
}

function revealNextHint() {
  if (!currentQuestion.value) return
  if (revealedHints.value < activeHints.value.length) {
    revealedHints.value++
    recordHintUsed()
    playSfx('click')
  }
}

function submitAnswer(choice: number) {
  if (isAnswered.value || !currentQuestion.value) return

  stopSpeaking()
  selectedAnswer.value = choice
  isAnswered.value = true
  isCorrect.value = choice === currentQuestion.value.correctAnswer

  if (isCorrect.value) {
    correctCount.value++
    playSfx('correct')

    if (props.reviewMode) {
      resolveMistake(currentQuestion.value.id)
      lastGemsGained.value = 5
      lastComboBonus.value = 0
    } else {
      const baseGems = props.isBonusChallenge || props.isMinigame ? 3 : 2
      const { comboBonusGems } = recordCorrect(currentQuestion.value.topic, 1, baseGems)
      lastComboBonus.value = comboBonusGems
      lastGemsGained.value = baseGems + comboBonusGems
      if (streak.value > maxComboInSession.value) {
        maxComboInSession.value = streak.value
      }
    }
  } else {
    mistakesInSession.value++
    playSfx('incorrect')
    shakeCard.value = true
    setTimeout(() => { shakeCard.value = false }, 450)

    // Automatically reveal first hint so student immediately learns
    if (revealedHints.value === 0 && currentQuestion.value.hints.length > 0) {
      revealedHints.value = 1
    }

    if (!props.reviewMode) {
      recordIncorrect(currentQuestion.value.topic, currentQuestion.value, props.islandId)
    }
  }
}

function retryQuestion() {
  hasRetried.value = true
  isAnswered.value = false
  isCorrect.value = false
  selectedAnswer.value = null
  attemptKey.value++
  playSfx('click')
}

function nextQuestion() {
  stopSpeaking()
  if (isLastQuestion.value) {
    playSfx('complete')
    emit('complete', {
      correct: correctCount.value,
      total: props.questions.length,
      perfect: correctCount.value === props.questions.length && mistakesInSession.value === 0,
      hadMistakes: mistakesInSession.value > 0,
      maxCombo: maxComboInSession.value,
    })
    return
  }

  currentIndex.value++
  isAnswered.value = false
  isCorrect.value = false
  selectedAnswer.value = null
  revealedHints.value = 0
  hasRetried.value = false
  lastComboBonus.value = 0
  playSfx('whoosh')
}

function toggleReadAloud() {
  if (isSpeaking.value) {
    stopSpeaking()
    return
  }
  if (activeNarrationText.value) {
    speak(activeNarrationText.value, language.value)
  }
}
</script>

<style scoped>
.slide-enter-active,
.slide-leave-active {
  transition: all 0.28s ease;
}
.slide-enter-from {
  opacity: 0;
  transform: translateX(24px);
}
.slide-leave-to {
  opacity: 0;
  transform: translateX(-24px);
}
.pop-in-enter-active,
.pop-in-leave-active {
  transition: all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.pop-in-enter-from,
.pop-in-leave-to {
  opacity: 0;
  transform: scale(0.8);
}
</style>
