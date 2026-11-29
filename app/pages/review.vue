<template>
  <!-- Mistake Practice Page (/review): "Latihan Ulang Soal Keliru" -->
  <div class="max-w-4xl mx-auto px-4 py-7 space-y-7 pb-24">
    <!-- Practice Mode Running -->
    <template v-if="isPracticing">
      <div class="flex items-center justify-between">
        <button
          type="button"
          class="kid-btn bg-white border-2 border-gray-200 text-gray-600 text-sm py-2 px-4"
          @click="stopPractice"
        >
          ← {{ isEn ? 'Back to List' : 'Kembali ke Daftar' }}
        </button>
        <span class="text-xs sm:text-sm font-black bg-coral-100 text-coral-700 px-3.5 py-1.5 rounded-full border border-coral-300">
          🎯 {{ isEn ? 'Conquer Mode' : 'Mode Penaklukan' }}
        </span>
      </div>

      <ClientOnly>
        <QuestionStage
          :questions="practiceQuestions"
          :review-mode="true"
          @complete="onPracticeComplete"
        />
      </ClientOnly>
    </template>

    <!-- Overview & List of Missed Questions -->
    <template v-else>
      <!-- Hero Banner -->
      <section class="kid-card bg-gradient-to-br from-coral-50 via-sunny-50 to-sky-50 border-2 border-coral-300 p-6 md:p-8 flex flex-col sm:flex-row items-center gap-6">
        <ClientOnly>
          <FloatingMascot
            animal="owl"
            mood="encouraging"
            size="lg"
            mode="inline"
            :floating="true"
            :greeting-id="'Salah itu tanda kita sedang belajar! Yuk taklukkan lagi pelan-pelan! 💪'"
            :greeting-en="'Mistakes help our brains grow! Let us conquer them together! 💪'"
          />
        </ClientOnly>

        <div class="space-y-2.5 text-center sm:text-left flex-1">
          <span class="inline-flex items-center gap-1.5 bg-coral-100 text-coral-700 px-3 py-1 rounded-full text-xs font-black">
            🎯 {{ isEn ? 'Bounce-Back Practice' : 'Latihan Ulang Soal Keliru' }}
          </span>
          <h1 class="text-3xl md:text-4xl font-black text-gray-800">
            {{ isEn ? 'Turn Mistakes into Superpowers!' : 'Ubah Soal Sulit Jadi Kekuatan!' }}
          </h1>
          <p class="text-sm md:text-base font-bold text-gray-600 leading-relaxed">
            {{ isEn
              ? 'Every tricky question you solve here disappears from the list and gives you +2 ⭐ & +5 💎 bonus!'
              : 'Setiap soal yang berhasil kamu jawab benar di sini akan hilang dari daftar dan memberimu bonus +2 ⭐ & +5 💎!'
            }}
          </p>

          <ClientOnly>
            <div v-if="mistakes.length > 0" class="pt-2">
              <button
                type="button"
                class="kid-btn-coral text-base px-6 py-3 shadow-md"
                @click="startPracticeAll"
              >
                🚀 {{ isEn ? `Practice ${Math.min(mistakes.length, 6)} Questions Now!` : `Mulai Latihan (${Math.min(mistakes.length, 6)} Soal)` }}
              </button>
            </div>
          </ClientOnly>
        </div>
      </section>

      <!-- Completion Banner -->
      <div
        v-if="lastPracticeSummary"
        class="kid-card bg-gradient-to-r from-mint-100 to-sunny-100 border-2 border-mint-400 text-center space-y-2 animate-pop"
      >
        <p class="text-3xl">🏆✨</p>
        <h3 class="font-black text-xl text-mint-800">
          {{ isEn ? 'Fantastic Bounce-Back!' : 'Hebat! Kamu Pantang Menyerah!' }}
        </h3>
        <p class="text-sm font-bold text-gray-700">
          {{ lastPracticeSummary }}
        </p>
      </div>

      <!-- Empty State vs Saved Mistakes List -->
      <ClientOnly>
        <section
          v-if="mistakes.length === 0"
          class="kid-card bg-gradient-to-br from-mint-50 via-white to-sky-50 border-2 border-mint-300 text-center py-10 space-y-4"
        >
          <span class="text-6xl block animate-bounce-slow">🌟</span>
          <h2 class="text-2xl font-black text-gray-800">
            {{ isEn ? 'All Clear! Zero Tricky Questions Left!' : 'Mantap! Belum Ada Soal Keliru!' }}
          </h2>
          <p class="text-sm md:text-base font-bold text-gray-600 max-w-md mx-auto">
            {{ isEn
              ? 'Whenever you miss a question on any adventure island, it will appear right here so you can master it later.'
              : 'Setiap kali ada soal yang belum tepat saat bermain di pulau petualangan, soalnya akan tersimpan di sini untuk dilatih ulang!'
            }}
          </p>
          <div class="flex flex-wrap justify-center gap-3 pt-2">
            <NuxtLink to="/" class="kid-btn-primary text-sm md:text-base">
              🗺️ {{ isEn ? 'Explore Adventure Map' : 'Jelajahi Peta Petualangan' }}
            </NuxtLink>
            <NuxtLink to="/materi" class="kid-btn-warning text-sm md:text-base">
              📖 {{ isEn ? 'Read Lessons' : 'Buka Ruang Materi' }}
            </NuxtLink>
          </div>
        </section>

        <section v-else class="space-y-4">
          <div class="flex items-center justify-between">
            <h2 class="text-xl font-black text-gray-800">
              📝 {{ isEn ? `Questions to Conquer (${mistakes.length})` : `Daftar Soal untuk Ditaklukkan (${mistakes.length})` }}
            </h2>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div
              v-for="item in mistakes"
              :key="item.id"
              class="kid-card border-2 border-coral-200 bg-white flex flex-col justify-between gap-3"
            >
              <div class="space-y-2">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-xs font-black bg-sky-100 text-sky-700 px-2.5 py-0.5 rounded-full">
                    {{ isEn ? `Grade ${item.question.grade}` : `Kelas ${item.question.grade}` }} • {{ topicLabel(item.question.topic) }}
                  </span>
                  <span class="text-xs font-extrabold text-coral-600">
                    {{ isEn ? `Missed ${item.wrongCount}×` : `Keliru ${item.wrongCount}×` }}
                  </span>
                </div>
                <p class="font-black text-base md:text-lg text-gray-800">
                  {{ isEn ? (item.question.questionTextEn || item.question.questionText) : item.question.questionText }}
                </p>
              </div>

              <button
                type="button"
                class="kid-btn-sky text-xs md:text-sm py-2 px-4 self-start"
                @click="startSinglePractice(item.question)"
              >
                💪 {{ isEn ? 'Try This Question' : 'Latih Soal Ini' }}
              </button>
            </div>
          </div>
        </section>
      </ClientOnly>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useGameProgress } from '~/composables/useGameProgress'
import { useKidAudio } from '~/composables/useKidAudio'
import type { MathQuestion, MathTopic } from '~~/shared/types/math'

const { mistakes, language } = useGameProgress()
const { playSfx, stopSpeaking } = useKidAudio()

const isEn = computed(() => language.value === 'en')
const isPracticing = ref(false)
const practiceQuestions = ref<MathQuestion[]>([])
const lastPracticeStats = ref<{ correct: number; total: number } | null>(null)

const lastPracticeSummary = computed(() => {
  if (!lastPracticeStats.value) return ''
  const { correct, total } = lastPracticeStats.value
  return isEn.value
    ? `You conquered ${correct} out of ${total} tricky questions and earned bonus stars & gems!`
    : `Kamu berhasil menaklukkan ${correct} dari ${total} soal dan meraih bonus bintang & berlian!`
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

function startPracticeAll() {
  if (mistakes.value.length === 0) return
  playSfx('whoosh')
  lastPracticeStats.value = null
  practiceQuestions.value = mistakes.value.slice(0, 6).map(m => m.question)
  isPracticing.value = true
}

function startSinglePractice(q: MathQuestion) {
  playSfx('whoosh')
  lastPracticeStats.value = null
  practiceQuestions.value = [q]
  isPracticing.value = true
}

function stopPractice() {
  stopSpeaking()
  isPracticing.value = false
}

function onPracticeComplete(results: { correct: number; total: number }) {
  isPracticing.value = false
  lastPracticeStats.value = { correct: results.correct, total: results.total }
}
</script>
