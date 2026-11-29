<template>
  <!-- MoodCheckIn: Light, warm kid-friendly mood picker with instant mascot cheer -->
  <ClientOnly>
    <section class="kid-card bg-gradient-to-r from-coral-50 via-sunny-50/70 to-sky-50 border-2 border-coral-200 space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div class="flex items-center gap-2.5">
          <span class="text-3xl">🌈</span>
          <div>
            <h3 class="font-black text-lg md:text-xl text-gray-800">
              {{ isEn ? 'How Are You Feeling Today?' : 'Bagaimana Perasaanmu Hari Ini?' }}
            </h3>
            <p class="text-xs md:text-sm font-bold text-gray-500">
              {{ isEn
                ? 'Tap a happy icon and tell your animal buddy!'
                : 'Pilih ekspresi di bawah untuk menyapa teman hewanmu!'
              }}
            </p>
          </div>
        </div>

        <span
          v-if="selectedOption"
          class="inline-flex items-center gap-1.5 text-xs font-black px-3 py-1 rounded-full bg-white border border-coral-200 text-coral-700 self-start sm:self-auto"
        >
          <span>{{ selectedOption.emoji }}</span>
          <span>{{ isEn ? selectedOption.label : selectedOption.labelId }}</span>
        </span>
      </div>

      <!-- Cheerful Mood Buttons -->
      <div class="flex flex-wrap items-center gap-2.5">
        <button
          v-for="opt in MOOD_OPTIONS"
          :key="opt.id"
          type="button"
          class="min-h-[46px] px-4 py-2 rounded-2xl border-2 font-extrabold text-xs sm:text-sm flex items-center gap-2 transition-all active:scale-95"
          :class="[
            opt.chipClass,
            activeMood === opt.id ? 'ring-4 ring-sunny-300 scale-105 shadow-md' : 'opacity-90 hover:opacity-100',
          ]"
          @click="pickMood(opt.id)"
        >
          <span class="text-xl">{{ opt.emoji }}</span>
          <span>{{ isEn ? opt.label : opt.labelId }}</span>
        </button>
      </div>

      <!-- Warm Mascot Reply -->
      <Transition name="mood-pop">
        <div
          v-if="selectedOption"
          class="bg-white/95 rounded-2xl border-2 border-sunny-300 p-4 flex flex-col sm:flex-row items-center gap-4"
        >
          <FloatingMascot
            size="sm"
            :mood="activeMood === 'tired' ? 'encouraging' : 'celebrating'"
            mode="inline"
            :floating="true"
          />

          <div class="flex-1 text-center sm:text-left space-y-1">
            <p class="text-sm md:text-base font-extrabold text-gray-700 leading-snug">
              {{ isEn ? selectedOption.reply : selectedOption.replyId }}
            </p>
            <p v-if="justUnlockedSticker" class="text-xs font-black text-mint-700">
              🎉 {{ isEn ? 'Sticker unlocked: 💛 Heart Buddy!' : 'Sticker baru terbuka: 💛 Sahabat Perasaan!' }}
            </p>
          </div>

          <button
            type="button"
            class="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-700 text-xs font-black shrink-0 transition-colors"
            @click="readReply"
          >
            {{ isSpeaking ? '⏹️' : '🔊' }} {{ isEn ? 'Listen' : 'Dengar' }}
          </button>
        </div>
      </Transition>
    </section>
  </ClientOnly>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { MOOD_OPTIONS } from '~/data/funContent'
import { useGameProgress } from '~/composables/useGameProgress'
import { useKidAudio } from '~/composables/useKidAudio'
import type { MoodType } from '~~/shared/types/math'

const { language, todayMood, setTodayMood } = useGameProgress()
const { playSfx, speak, stopSpeaking, isSpeaking } = useKidAudio()

const isEn = computed(() => language.value === 'en')
const localMood = ref<MoodType | null>(null)
const justUnlockedSticker = ref(false)

const activeMood = computed<MoodType | null>(() => localMood.value ?? todayMood.value)
const selectedOption = computed(() =>
  MOOD_OPTIONS.find(m => m.id === activeMood.value) ?? null
)

function pickMood(mood: MoodType) {
  stopSpeaking()
  localMood.value = mood
  const unlocked = setTodayMood(mood)
  if (unlocked) {
    justUnlockedSticker.value = true
    playSfx('star')
  } else {
    playSfx('click')
  }
}

function readReply() {
  if (!selectedOption.value) return
  if (isSpeaking.value) {
    stopSpeaking()
    return
  }
  const text = isEn.value ? selectedOption.value.reply : selectedOption.value.replyId
  speak(text, language.value)
}
</script>

<style scoped>
.mood-pop-enter-active,
.mood-pop-leave-active {
  transition: all 0.28s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.mood-pop-enter-from,
.mood-pop-leave-to {
  opacity: 0;
  transform: translateY(8px) scale(0.96);
}
</style>
