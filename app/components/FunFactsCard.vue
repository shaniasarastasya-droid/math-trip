<template>
  <!-- FunFactsCard: Cheerful bilingual Math & Nature Fun Fact card with Random & Next controls -->
  <section
    class="kid-card border-2 bg-gradient-to-br flex flex-col justify-between gap-4 relative overflow-hidden"
    :class="currentFact.colorClass"
  >
    <div class="absolute -right-3 -top-3 text-7xl opacity-15 pointer-events-none select-none">
      {{ currentFact.emoji }}
    </div>

    <div class="relative z-10 space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="inline-flex items-center gap-1.5 bg-white/90 border border-sunny-300 text-sunny-800 px-3 py-1 rounded-full text-xs font-black shadow-xs">
          <span>💡</span>
          <span>{{ isEn ? 'Fun Fact' : 'Fakta Seru' }} • {{ isEn ? currentFact.category : currentFact.categoryId }}</span>
        </span>
        <span class="text-xs font-extrabold text-gray-500">
          {{ currentIndex + 1 }} / {{ FUN_FACTS.length }}
        </span>
      </div>

      <Transition name="fact-fade" mode="out-in">
        <div :key="currentFact.id" class="space-y-2">
          <div class="flex items-center gap-3">
            <span class="text-4xl md:text-5xl animate-bounce-slow shrink-0">{{ currentFact.emoji }}</span>
            <h3 class="font-black text-xl md:text-2xl text-gray-800 leading-tight">
              {{ isEn ? currentFact.title : currentFact.titleId }}
            </h3>
          </div>
          <p class="text-sm md:text-base font-bold text-gray-700 leading-relaxed">
            {{ isEn ? currentFact.fact : currentFact.factId }}
          </p>
        </div>
      </Transition>
    </div>

    <!-- Controls: Random, Next, Listen (clean wrap on phones) -->
    <div class="relative z-10 grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 pt-2 border-t border-white/70">
      <button
        type="button"
        class="kid-btn-warning text-xs md:text-sm py-2 px-3 sm:px-4"
        @click="randomFact"
      >
        🎲 {{ isEn ? 'Random' : 'Acak' }}
      </button>

      <button
        type="button"
        class="kid-btn-sky text-xs md:text-sm py-2 px-3 sm:px-4"
        @click="nextFact"
      >
        ➡️ {{ isEn ? 'Next Fact' : 'Berikutnya' }}
      </button>

      <button
        type="button"
        class="col-span-2 sm:col-span-1 kid-btn bg-white border-2 border-sky-200 text-sky-700 hover:bg-sky-50 text-xs md:text-sm py-2 px-4 sm:ml-auto"
        @click="listenFact"
      >
        <span>{{ isSpeaking ? '⏹️' : '🔊' }}</span>
        <span>{{ isSpeaking ? (isEn ? 'Stop' : 'Stop') : (isEn ? 'Listen' : 'Dengar') }}</span>
      </button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { FUN_FACTS } from '~/data/funContent'
import { useGameProgress } from '~/composables/useGameProgress'
import { useKidAudio } from '~/composables/useKidAudio'

const { language, unlockSticker } = useGameProgress()
const { playSfx, speak, stopSpeaking, isSpeaking } = useKidAudio()

const isEn = computed(() => language.value === 'en')
const currentIndex = ref(0)

const currentFact = computed(() => FUN_FACTS[currentIndex.value] ?? FUN_FACTS[0]!)

function nextFact() {
  stopSpeaking()
  currentIndex.value = (currentIndex.value + 1) % FUN_FACTS.length
  unlockSticker('sticker-fact')
  playSfx('click')
}

function randomFact() {
  stopSpeaking()
  let nextIdx = currentIndex.value
  if (FUN_FACTS.length > 1) {
    while (nextIdx === currentIndex.value) {
      nextIdx = Math.floor(Math.random() * FUN_FACTS.length)
    }
  }
  currentIndex.value = nextIdx
  unlockSticker('sticker-fact')
  playSfx('star')
}

function listenFact() {
  if (isSpeaking.value) {
    stopSpeaking()
    return
  }
  unlockSticker('sticker-fact')
  const title = isEn.value ? currentFact.value.title : currentFact.value.titleId
  const body = isEn.value ? currentFact.value.fact : currentFact.value.factId
  speak(`${title}. ${body}`, language.value)
}
</script>

<style scoped>
.fact-fade-enter-active,
.fact-fade-leave-active {
  transition: all 0.22s ease;
}
.fact-fade-enter-from {
  opacity: 0;
  transform: translateY(8px);
}
.fact-fade-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
