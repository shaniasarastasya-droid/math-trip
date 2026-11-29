<template>
  <!-- MascotGuide: Equipped floating animal companion with friendly speech bubble -->
  <div class="flex items-center gap-3 sm:gap-4 max-w-xl">
    <FloatingMascot
      :animal="animal"
      :mood="mood"
      size="md"
      mode="inline"
      :floating="true"
    />

    <!-- Speech Bubble -->
    <div
      v-if="message"
      class="relative bg-white/95 rounded-3xl rounded-bl-md shadow-md border-2 border-sunny-300/80 px-4 py-3 flex-1 animate-slide-up"
    >
      <p class="text-sm md:text-base font-extrabold text-gray-700 leading-snug">
        {{ message }}
      </p>
      <button
        v-if="speakable"
        type="button"
        class="mt-1.5 min-h-[30px] min-w-[30px] inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-sky-100 text-sky-700 hover:bg-sky-200 transition-colors"
        @click="speakMessage"
      >
        <span>🔊</span>
        <span>{{ language === 'id' ? 'Bacakan' : 'Read Aloud' }}</span>
      </button>
      <!-- Bubble pointer -->
      <div class="absolute -left-2 bottom-4 w-3.5 h-3.5 bg-white border-l-2 border-b-2 border-sunny-300/80 rotate-45" />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { MascotAnimal, MascotMood } from '~~/shared/types/math'
import { useGameProgress } from '~/composables/useGameProgress'
import { useKidAudio } from '~/composables/useKidAudio'

const props = withDefaults(defineProps<{
  mood?: MascotMood
  message?: string
  animal?: MascotAnimal
  speakable?: boolean
}>(), {
  mood: 'happy',
  message: '',
  speakable: false,
})

const { language } = useGameProgress()
const { speak } = useKidAudio()

function speakMessage() {
  if (props.message) {
    speak(props.message, language.value)
  }
}
</script>
