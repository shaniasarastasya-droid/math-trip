<template>
  <!-- RewardModal: Bilingual celebration modal with floating mascot & closing mini-story -->
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="visible"
        class="fixed inset-0 z-[100] flex items-center justify-center p-4"
      >
        <!-- Backdrop -->
        <div class="absolute inset-0 bg-grape-900/35 backdrop-blur-sm" @click="close" />

        <!-- Modal Card -->
        <div class="relative kid-card max-w-md w-full text-center space-y-4 animate-pop z-10 border-4 border-sunny-300 bg-gradient-to-b from-sunny-50 via-white to-sky-50 max-h-[92vh] overflow-y-auto">
          <!-- Floating Mascot Celebration -->
          <div class="flex flex-col items-center space-y-1">
            <FloatingMascot
              :mood="correct >= Math.ceil(total / 2) ? 'celebrating' : 'encouraging'"
              size="lg"
              mode="inline"
              :floating="true"
            />
            <h2 class="text-2xl md:text-3xl font-black bg-gradient-to-r from-grape-600 via-coral-500 to-sky-600 bg-clip-text text-transparent">
              {{ headerTitle }}
            </h2>
          </div>

          <!-- Closing Mini-Story Dialog (2-3 encouraging sentences) -->
          <div
            v-if="outroStory"
            class="bg-mint-50 border-2 border-mint-200 rounded-2xl p-3.5 text-left space-y-2"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-black uppercase tracking-wide text-mint-700">
                📖 {{ isEn ? 'Story Complete!' : 'Cerita Penutup!' }}
              </span>
              <button
                type="button"
                class="min-h-[30px] min-w-[30px] px-2.5 py-0.5 rounded-full text-xs font-black bg-white text-sky-700 border border-sky-200 hover:bg-sky-50"
                @click="readOutro"
              >
                {{ isSpeaking ? '⏹️' : '🔊' }} {{ isEn ? 'Listen' : 'Dengar' }}
              </button>
            </div>
            <p class="text-xs md:text-sm font-bold text-gray-700 leading-relaxed">
              {{ outroStory }}
            </p>
          </div>

          <!-- Score Bar -->
          <div class="bg-white rounded-2xl p-4 border-2 border-sky-100 space-y-2.5">
            <div class="flex justify-between items-center text-sm font-extrabold">
              <span class="text-gray-600">{{ isEn ? 'Correct Answers' : 'Jawaban Benar' }}</span>
              <span class="font-black text-xl text-grape-600">{{ correct }} / {{ total }}</span>
            </div>
            <div class="progress-bar">
              <div
                class="progress-fill bg-gradient-to-r from-mint-400 to-sky-400"
                :style="{ width: `${total > 0 ? Math.round((correct / total) * 100) : 0}%` }"
              />
            </div>
          </div>

          <!-- Stars Earned -->
          <div class="flex justify-center gap-2">
            <span
              v-for="s in 3"
              :key="s"
              class="text-4xl transition-all duration-300"
              :class="s <= starsEarned ? 'star-icon animate-pop' : 'text-gray-300'"
              :style="{ animationDelay: `${s * 160}ms` }"
            >
              ★
            </span>
          </div>

          <!-- Rewards Pills -->
          <div class="flex justify-center gap-4 text-base font-black">
            <div class="flex items-center gap-1.5 bg-sunny-100 border border-sunny-300 text-sunny-800 px-3.5 py-1.5 rounded-full">
              <span>⭐</span>
              <span>+{{ starsEarned }}</span>
            </div>
            <div class="flex items-center gap-1.5 bg-grape-100 border border-grape-300 text-grape-700 px-3.5 py-1.5 rounded-full">
              <span>💎</span>
              <span>+{{ gemsEarned }}</span>
            </div>
          </div>

          <!-- New Badge Unlocked -->
          <div v-if="newBadge" class="bg-sunny-100/80 border-2 border-sunny-300 rounded-2xl p-3.5 animate-pop">
            <p class="text-xs text-sunny-800 font-black uppercase tracking-wide">
              🏅 {{ isEn ? 'New Badge Unlocked!' : 'Lencana Baru Terbuka!' }}
            </p>
            <p class="text-3xl mt-1">{{ newBadge.emoji }}</p>
            <p class="font-black text-gray-800">{{ isEn ? newBadge.name : newBadge.nameId }}</p>
            <p class="text-xs text-gray-600 font-semibold">{{ isEn ? newBadge.description : newBadge.descriptionId }}</p>
          </div>

          <!-- Actions -->
          <div class="flex flex-wrap gap-2.5 justify-center pt-1">
            <button type="button" class="kid-btn-primary text-sm md:text-base" @click="close">
              {{ isLastStage
                ? (isEn ? '🗺️ Adventure Map' : '🗺️ Kembali ke Peta')
                : (isEn ? '➡️ Continue' : '➡️ Lanjut')
              }}
            </button>

            <button v-if="!perfect" type="button" class="kid-btn-warning text-sm md:text-base" @click="$emit('retry')">
              🔄 {{ isEn ? 'Play Again' : 'Ulangi' }}
            </button>

            <NuxtLink
              v-if="hadMistakes"
              to="/review"
              class="kid-btn-coral text-sm py-2.5 px-4 w-full"
              @click="stopSpeaking"
            >
              🎯 {{ isEn ? 'Practice Missed Questions' : 'Latihan Ulang Soal Keliru' }}
            </NuxtLink>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Badge } from '~~/shared/types/math'
import { useGameProgress } from '~/composables/useGameProgress'
import { useKidAudio } from '~/composables/useKidAudio'

const props = defineProps<{
  visible: boolean
  correct: number
  total: number
  perfect: boolean
  hadMistakes?: boolean
  outroStory?: string
  newBadge?: Badge | null
  isLastStage?: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'retry'): void
}>()

const { language } = useGameProgress()
const { speak, stopSpeaking, isSpeaking } = useKidAudio()

const isEn = computed(() => language.value === 'en')

const headerTitle = computed(() => {
  if (props.perfect) return isEn.value ? 'PERFECT SCORE!' : 'SEMPURNA!'
  if (props.correct >= Math.ceil(props.total / 2)) return isEn.value ? 'Awesome Job!' : 'Hebat Sekali!'
  return isEn.value ? 'Great Try!' : 'Bagus Sudah Mencoba!'
})

const starsEarned = computed(() => {
  if (props.total <= 0) return 0
  const pct = props.correct / props.total
  if (pct >= 1) return 3
  if (pct >= 0.7) return 2
  if (pct >= 0.4) return 1
  return 1
})

const gemsEarned = computed(() => Math.max(2, props.correct * 2))

function readOutro() {
  if (isSpeaking.value) {
    stopSpeaking()
    return
  }
  if (props.outroStory) {
    speak(props.outroStory, language.value)
  }
}

function close() {
  stopSpeaking()
  emit('close')
}
</script>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: all 0.28s ease;
}
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
.modal-enter-from .kid-card {
  transform: scale(0.86);
}
</style>
