<template>
  <!-- Detail Materi Interaktif per Pulau (Bilingual ID / EN) -->
  <div class="max-w-4xl mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-6 sm:space-y-8">
    <!-- Top Breadcrumb & Controls (wraps cleanly on narrow phones) -->
    <div class="flex flex-wrap items-center justify-between gap-2">
      <NuxtLink
        to="/materi"
        class="kid-btn bg-white text-gray-600 hover:bg-gray-100 border border-gray-200 text-xs sm:text-sm py-2 px-3"
      >
        {{ language === 'id' ? '← Daftar Materi' : '← All Lessons' }}
      </NuxtLink>

      <div class="flex items-center gap-2">
        <span class="text-xs font-black bg-grape-100 text-grape-700 px-2.5 sm:px-3 py-1.5 rounded-full">
          {{ language === 'id' ? `Kelas ${grade}` : `Grade ${grade}` }}
        </span>
        <NuxtLink
          :to="`/adventure/${islandId}`"
          class="kid-btn-success text-xs sm:text-sm py-2 px-3.5 sm:px-4 shadow-sm"
        >
          {{ language === 'id' ? '⚔️ Mulai Kuis' : '⚔️ Start Quiz' }}
        </NuxtLink>
      </div>
    </div>

    <!-- Island Header Hero -->
    <section class="kid-card bg-gradient-to-r from-grape-50 via-white to-sky-50 border-white/80 p-6 md:p-8 space-y-4">
      <div class="flex flex-col sm:flex-row items-center sm:items-start gap-5">
        <span class="text-6xl md:text-7xl animate-float">{{ lesson.emoji }}</span>
        <div class="space-y-2 text-center sm:text-left flex-1">
          <div class="inline-flex items-center gap-2 bg-sunny-300/30 text-sunny-700 px-3 py-1 rounded-full text-xs font-black">
            <span>🏝️ {{ language === 'id' ? (island?.nameId || 'Pulau Petualangan') : (island?.name || 'Adventure Island') }}</span>
          </div>
          <h1 class="text-2xl md:text-4xl font-black text-gray-800 leading-tight">
            {{ lesson.title }}
          </h1>
          <p class="text-gray-600 text-sm md:text-base font-semibold">
            {{ lesson.subtitle }}
          </p>
        </div>
      </div>

      <!-- Quick Audio Narration & Mascot -->
      <div class="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-gray-100">
        <ClientOnly>
          <MascotGuide
            :mood="isDone ? 'celebrating' : 'thinking'"
            :message="isDone
              ? (language === 'id'
                  ? 'Keren! Kamu sudah mempelajari materi ini. Siap beraksi di kuis? 🚀'
                  : 'Awesome! You have mastered this lesson. Ready for the adventure quiz? 🚀')
              : (language === 'id'
                  ? 'Ayo baca materinya perlahan dan coba contoh soalnya ya! 💡'
                  : 'Take your time to understand the concepts and test the interactive steps! 💡')
            "
          />
        </ClientOnly>

        <!-- Audio Button with Natural Voice -->
        <button
          class="kid-btn text-sm py-2 px-4 whitespace-nowrap shadow-sm transition-all"
          :class="isSpeaking
            ? 'bg-coral-100 text-coral-700 hover:bg-coral-200 animate-pulse'
            : 'bg-sky-100 text-sky-700 hover:bg-sky-200'"
          @click="toggleReadAloud"
        >
          <span class="text-lg">{{ isSpeaking ? '⏹️' : '🔊' }}</span>
          <span>
            {{ isSpeaking
              ? (language === 'id' ? 'Hentikan Suara' : 'Stop Audio')
              : (language === 'id' ? 'Dengarkan Materi' : 'Listen to Lesson')
            }}
          </span>
        </button>
      </div>
    </section>

    <!-- SECTION 1: Ringkasan Konsep (Concrete -> Pictorial) -->
    <section class="space-y-4">
      <div class="flex items-center gap-2">
        <span class="text-2xl">💡</span>
        <h2 class="text-2xl font-black text-gray-800">
          {{ language === 'id' ? '1. Konsep Kunci' : '1. Key Concepts' }}
        </h2>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div
          v-for="(concept, idx) in lesson.concepts"
          :key="idx"
          class="kid-card space-y-3 bg-white hover:border-grape-200 transition-all duration-200"
        >
          <div class="flex items-center gap-2 text-grape-600 font-black text-lg">
            <span class="w-7 h-7 rounded-full bg-grape-100 flex items-center justify-center text-sm">
              {{ idx + 1 }}
            </span>
            <h3>{{ concept.title }}</h3>
          </div>

          <p class="text-gray-700 font-medium leading-relaxed text-sm md:text-base">
            {{ concept.explanation }}
          </p>

          <!-- Formula / Rules Highlight Box -->
          <div
            v-if="concept.rulesOrFormulas && concept.rulesOrFormulas.length"
            class="bg-sunny-300/20 border border-sunny-300/40 rounded-xl p-3 space-y-1.5"
          >
            <span class="text-xs font-black text-sunny-700 block uppercase tracking-wider">
              {{ language === 'id' ? '⭐ Rumus / Aturan Penting:' : '⭐ Golden Rules & Formulas:' }}
            </span>
            <ul class="space-y-1 text-sm font-bold text-gray-800">
              <li v-for="(rule, rIdx) in concept.rulesOrFormulas" :key="rIdx" class="flex items-start gap-1.5">
                <span class="text-grape-500">📌</span>
                <span>{{ rule }}</span>
              </li>
            </ul>
          </div>

          <!-- Fun Tip -->
          <div
            v-if="concept.funTip"
            class="bg-mint-50 border border-mint-200 rounded-xl p-3 text-xs md:text-sm text-mint-800 font-semibold flex items-start gap-2"
          >
            <span class="text-base">💡</span>
            <span>
              <strong>{{ language === 'id' ? 'Tips Cepat:' : 'Quick Tip:' }}</strong> {{ concept.funTip }}
            </span>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 2: Alat Peraga Interaktif (Interactive Playground) -->
    <section v-if="lesson.manipulativeType !== 'none'" class="space-y-4">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-2">
          <span class="text-2xl">🧪</span>
          <h2 class="text-2xl font-black text-gray-800">
            {{ language === 'id' ? '2. Coba Alat Peraga Visual' : '2. Interactive Visual Playground' }}
          </h2>
        </div>
        <span class="text-xs md:text-sm font-bold text-sky-600 bg-sky-50 px-3 py-1 rounded-full border border-sky-100">
          {{ language === 'id' ? 'Klik untuk mencoba!' : 'Click to interact!' }}
        </span>
      </div>

      <div class="kid-card space-y-4 bg-gradient-to-b from-white to-sky-50/40">
        <p class="text-sm text-gray-600 font-semibold">
          {{ language === 'id'
            ? 'Eksplorasi konsep matematika di bawah ini dengan menyentuh atau mengeklik tombol interaktifnya:'
            : 'Explore the math concepts below by touching or clicking the interactive controls:'
          }}
        </p>

        <!-- Visual Manipulative Instance (100% Interactive Playground Mode) -->
        <VisualManipulative
          :key="`${islandId}-g${grade}-${playgroundResetTick}`"
          :type="lesson.manipulativeType"
          :data="playgroundData"
          :interactive="true"
        />

        <!-- Controls for playground customization -->
        <div class="flex flex-wrap gap-3 items-center justify-center pt-2 border-t border-gray-100">
          <!-- Quick adjuster for counters -->
          <div v-if="lesson.manipulativeType === 'counters'" class="flex items-center gap-2">
            <span class="text-xs font-bold text-gray-500">
              {{ language === 'id' ? 'Jumlah Benda:' : 'Item Count:' }}
            </span>
            <button
              type="button"
              class="w-8 h-8 rounded-lg bg-gray-100 font-bold hover:bg-gray-200 active:scale-95"
              @click="adjustPlaygroundCount(-1)"
            >
              −
            </button>
            <span class="font-black text-sm w-6 text-center">{{ playgroundData.count }}</span>
            <button
              type="button"
              class="w-8 h-8 rounded-lg bg-gray-100 font-bold hover:bg-gray-200 active:scale-95"
              @click="adjustPlaygroundCount(1)"
            >
              +
            </button>
          </div>

          <!-- Quick adjuster for fraction bar / circle -->
          <div v-if="lesson.manipulativeType === 'fraction-bar' || lesson.manipulativeType === 'fraction-circle'" class="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            <span class="text-xs font-bold text-gray-500">
              {{ language === 'id' ? 'Penyebut (Potongan):' : 'Denominator (Parts):' }}
            </span>
            <div class="flex flex-wrap justify-center gap-1.5">
              <button
                v-for="d in [2, 3, 4, 5, 6, 8]"
                :key="d"
                type="button"
                class="px-2.5 py-1 rounded-lg text-xs font-bold transition-all"
                :class="playgroundData.denominator === d
                  ? 'bg-grape-500 text-white'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-grape-50'"
                @click="setFractionDenominator(d)"
              >
                1/{{ d }}
              </button>
            </div>
          </div>

          <!-- Reset Playground Button -->
          <button
            type="button"
            class="text-xs font-bold text-gray-500 hover:text-gray-700 underline"
            @click="resetPlayground"
          >
            ↺ {{ language === 'id' ? 'Kembalikan Awal' : 'Reset Playground' }}
          </button>
        </div>
      </div>
    </section>

    <!-- Mini Scratchpad for Drawing & Counting While Studying -->
    <section class="space-y-2">
      <MiniScratchpad />
    </section>

    <!-- SECTION 3: Contoh Soal Terbimbing (Step-by-Step) -->
    <section v-if="lesson.examples && lesson.examples.length" class="space-y-4">
      <div class="flex items-center gap-2">
        <span class="text-2xl">🎯</span>
        <h2 class="text-2xl font-black text-gray-800">
          {{ language === 'id' ? '3. Contoh Soal Terbimbing' : '3. Guided Step-by-Step Examples' }}
        </h2>
      </div>

      <div
        v-for="(example, exIdx) in lesson.examples"
        :key="exIdx"
        class="kid-card space-y-5 border-2 border-grape-100 bg-white"
      >
        <!-- Problem Title & Question -->
        <div class="bg-gradient-to-r from-grape-50 to-sky-50 p-4 md:p-5 rounded-2xl border border-grape-100 space-y-2">
          <div class="flex items-center gap-2 text-grape-700 font-black text-sm uppercase tracking-wide">
            <span>{{ language === 'id' ? '📝 Soal Latihan' : '📝 Practice Problem' }}</span>
            <span>•</span>
            <span>{{ example.title }}</span>
          </div>
          <p class="font-bold text-gray-800 text-base md:text-lg leading-relaxed">
            {{ example.problem }}
          </p>
        </div>

        <!-- Step-by-Step Stepper -->
        <div class="space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs font-black text-gray-500 uppercase tracking-wide">
              {{ language === 'id' ? 'Langkah Penyelesaian (Klik langkah untuk melihat):' : 'Solution Steps (Click to reveal):' }}
            </span>
            <span class="text-xs font-bold text-grape-600">
              {{ language === 'id'
                ? `Langkah ${currentStepIndex + 1} dari ${example.steps.length}`
                : `Step ${currentStepIndex + 1} of ${example.steps.length}`
              }}
            </span>
          </div>

          <!-- Steps Accordion / Stepper -->
          <div class="space-y-2.5">
            <div
              v-for="(step, sIdx) in example.steps"
              :key="sIdx"
              class="rounded-2xl border-2 p-3 sm:p-4 transition-all duration-200 cursor-pointer"
              :class="sIdx <= currentStepIndex
                ? 'bg-white border-grape-300 shadow-sm'
                : 'bg-gray-50 border-gray-200 opacity-60'"
              @click="currentStepIndex = sIdx"
            >
              <div class="flex items-start gap-2.5 sm:gap-3">
                <span
                  class="w-7 h-7 rounded-full flex items-center justify-center text-xs font-black shrink-0 transition-colors"
                  :class="sIdx <= currentStepIndex
                    ? 'bg-gradient-to-r from-grape-500 to-sky-500 text-white'
                    : 'bg-gray-200 text-gray-500'"
                >
                  {{ step.stepNumber }}
                </span>

                <div class="flex-1 min-w-0 space-y-1">
                  <div class="flex flex-wrap items-center justify-between gap-1.5">
                    <h4 class="font-bold text-sm md:text-base text-gray-800">
                      {{ step.instruction }}
                    </h4>
                    <span
                      v-if="step.highlight"
                      class="text-xs font-black bg-sunny-300 text-gray-800 px-2.5 py-0.5 rounded-full shadow-xs"
                    >
                      {{ step.highlight }}
                    </span>
                  </div>
                  <p class="text-xs md:text-sm text-gray-600 font-medium leading-relaxed">
                    {{ step.explanation }}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <!-- Stepper Navigation Buttons -->
          <div class="flex flex-wrap items-center justify-between gap-2 pt-2">
            <button
              class="kid-btn bg-gray-100 text-gray-600 text-xs py-2 px-3 rounded-xl font-bold"
              :disabled="currentStepIndex === 0"
              :class="{ 'opacity-40 cursor-not-allowed': currentStepIndex === 0 }"
              @click="prevStep"
            >
              {{ language === 'id' ? '← Langkah Sebelumnya' : '← Previous Step' }}
            </button>

            <button
              v-if="currentStepIndex < example.steps.length - 1"
              class="kid-btn-primary text-xs py-2 px-4 rounded-xl"
              @click="nextStep"
            >
              {{ language === 'id' ? 'Langkah Berikutnya →' : 'Next Step →' }}
            </button>

            <!-- Final Answer Box -->
            <div
              v-else
              class="bg-mint-100 border border-mint-300 text-mint-800 font-black text-xs md:text-sm px-4 py-2 rounded-xl flex items-center gap-1.5 animate-pop"
            >
              <span>🎉</span>
              <span>{{ example.finalAnswer }}</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- SECTION 4: Tombol Aksi Akhir (Tandai Selesai & Mulai Kuis) -->
    <section class="kid-card bg-gradient-to-r from-grape-500 to-sky-600 text-white p-6 md:p-8 text-center space-y-5">
      <div class="space-y-2 max-w-lg mx-auto">
        <span class="text-4xl block">✨ 🚀 ✨</span>
        <h3 class="text-2xl md:text-3xl font-black">
          {{ language === 'id' ? 'Sudah Paham Konsepnya?' : 'Mastered the Concepts?' }}
        </h3>
        <p class="text-sky-100 font-semibold text-sm md:text-base">
          {{ language === 'id'
            ? 'Tandai materi ini sudah kamu pelajari untuk mengklaim bintang bonus, lalu buktikan kehebatanmu di kuis petualangan!'
            : 'Mark this lesson as completed to claim your bonus star and gems, then put your skills to the test in the adventure quiz!'
          }}
        </p>
      </div>

      <div class="flex flex-wrap items-center justify-center gap-4 pt-2">
        <!-- Mark as completed button -->
        <button
          class="kid-btn font-black text-base py-3 px-6 rounded-2xl shadow-lg transition-transform active:scale-95"
          :class="isDone
            ? 'bg-mint-400 text-white hover:bg-mint-500'
            : 'bg-white text-grape-700 hover:bg-gray-100'"
          @click="toggleCompleted"
        >
          <span>
            {{ isDone
              ? (language === 'id' ? '✅ Sudah Dipelajari (+1 ⭐)' : '✅ Studied & Claimed (+1 ⭐)')
              : (language === 'id' ? '⭐ Tandai Sudah Dipelajari' : '⭐ Mark as Studied')
            }}
          </span>
        </button>

        <!-- Start Quiz Button -->
        <NuxtLink
          :to="`/adventure/${islandId}`"
          class="kid-btn bg-sunny-400 text-gray-900 hover:bg-sunny-300 font-black text-base py-3 px-6 rounded-2xl shadow-lg"
        >
          <span>{{ language === 'id' ? '⚔️ Mulai Kuis Petualangan' : '⚔️ Start Adventure Quiz' }}</span>
          <span>→</span>
        </NuxtLink>
      </div>
    </section>

    <!-- Bottom Navigation -->
    <div class="flex items-center justify-between text-sm font-bold text-gray-500 pt-2 pb-16">
      <NuxtLink to="/materi" class="hover:text-grape-600 flex items-center gap-1">
        <span>←</span>
        <span>{{ language === 'id' ? 'Semua Materi' : 'All Lessons' }}</span>
      </NuxtLink>

      <NuxtLink to="/" class="hover:text-grape-600 flex items-center gap-1">
        <span>🏠 {{ language === 'id' ? 'Peta Petualangan' : 'Adventure Map' }}</span>
      </NuxtLink>
    </div>

    <!-- Floating Animal Companion in Corner -->
    <ClientOnly>
      <FloatingMascot
        mode="corner"
        size="sm"
        :mood="isDone ? 'celebrating' : 'happy'"
        :greeting-id="'Coba klik alat peraga & langkah contoh soalnya biar makin paham! 🧪💡'"
        :greeting-en="'Try tapping the visual playground & example steps to master this topic! 🧪💡'"
      />
    </ClientOnly>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ISLANDS } from '~/data/islands'
import { getLocalizedLesson } from '~/data/lessons'
import { useGameProgress } from '~/composables/useGameProgress'
import { useKidAudio } from '~/composables/useKidAudio'
import type { IslandId } from '~~/shared/types/math'

const route = useRoute()
const islandId = computed(() => route.params.islandId as IslandId)
const island = computed(() => ISLANDS.find(i => i.id === islandId.value))

const { grade, markLessonCompleted, isLessonCompleted, language } = useGameProgress()
const { speak, stopSpeaking, playSfx, isSpeaking } = useKidAudio()

// Localized lesson data reacting directly to language and grade
const lesson = computed(() => getLocalizedLesson(islandId.value, grade.value, language.value))
const isDone = computed(() => isLessonCompleted(islandId.value, grade.value))

// Playground reactive state (deterministically initialized + cleanly resets on lesson/grade switch)
const playgroundData = ref<Record<string, unknown>>(
  JSON.parse(JSON.stringify(lesson.value.manipulativeData || {}))
)
const playgroundResetTick = ref(0)

function syncPlaygroundData() {
  playgroundData.value = JSON.parse(JSON.stringify(lesson.value.manipulativeData || {}))
}

onMounted(() => {
  syncPlaygroundData()
})

watch(() => [islandId.value, grade.value], () => {
  syncPlaygroundData()
  currentStepIndex.value = 0
  playgroundResetTick.value++
})

watch(language, () => {
  stopSpeaking()
})

// Playground adjusters
function adjustPlaygroundCount(delta: number) {
  const current = Number(playgroundData.value.count) || 5
  playgroundData.value = {
    ...playgroundData.value,
    count: Math.max(1, Math.min(20, current + delta)),
  }
  playSfx('click')
}

function setFractionDenominator(d: number) {
  const curNum = Number(playgroundData.value.numerator) || 1
  playgroundData.value = {
    ...playgroundData.value,
    denominator: d,
    numerator: Math.min(curNum, d),
  }
  playSfx('click')
}

function resetPlayground() {
  syncPlaygroundData()
  playgroundResetTick.value++
  playSfx('click')
}

// Stepper state
const currentStepIndex = ref(0)

function nextStep() {
  const max = (lesson.value.examples?.[0]?.steps?.length ?? 1) - 1
  if (currentStepIndex.value < max) {
    currentStepIndex.value++
    playSfx('click')
  }
}

function prevStep() {
  if (currentStepIndex.value > 0) {
    currentStepIndex.value--
    playSfx('click')
  }
}

// Audio read-aloud handler with natural speech synthesis
function toggleReadAloud() {
  if (isSpeaking.value) {
    stopSpeaking()
  } else {
    speak(lesson.value.speechText, language.value)
  }
}

// Mark completed
function toggleCompleted() {
  const firstTime = markLessonCompleted(islandId.value, grade.value)
  if (firstTime) {
    playSfx('star')
  } else {
    playSfx('click')
  }
}
</script>
