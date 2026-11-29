<template>
  <!-- VisualManipulative: Interactive math visual aids -->
  <div class="bg-white/80 rounded-2xl p-4 md:p-6 border-2 border-gray-100 shadow-sm">
    <!-- Counters / Dots -->
    <div v-if="type === 'counters'" class="flex flex-wrap gap-2 justify-center items-center">
      <button
        v-for="i in Math.min(totalCount, 20)"
        :key="i"
        class="w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center text-xl
               transition-all duration-200 hover:scale-110 active:scale-95"
        :class="i <= highlightedCount ? 'bg-sunny-300 shadow-md' : 'bg-gray-200'"
        @click="toggleCounter(i)"
      >
        {{ data.emoji || '●' }}
      </button>
      <p class="w-full text-center text-sm text-gray-500 mt-2 font-semibold">
        {{ isEn ? 'Counted:' : 'Dihitung:' }} {{ highlightedCount }} / {{ totalCount }}
      </p>
    </div>

    <!-- Place Value Blocks -->
    <div v-else-if="type === 'blocks'" class="space-y-3">
      <div class="flex items-center gap-4 justify-center flex-wrap">
        <div
          v-for="(digit, idx) in digits"
          :key="idx"
          class="text-center px-4 py-3 rounded-xl transition-all duration-200"
          :class="idx === highlightPos ? 'bg-grape-100 ring-2 ring-grape-400 scale-110' : 'bg-gray-100'"
        >
          <div class="text-2xl md:text-3xl font-black">{{ digit }}</div>
          <div class="text-xs text-gray-500 mt-1">{{ posLabels[digits.length - 1 - idx] }}</div>
        </div>
      </div>
    </div>

    <!-- Fraction Bar -->
    <div v-else-if="type === 'fraction-bar'" class="space-y-3">
      <div class="flex gap-1 justify-center">
        <div
          v-for="i in denominator"
          :key="i"
          class="h-12 md:h-16 flex-1 max-w-16 rounded-lg border-2 border-gray-300 transition-all duration-200
                 cursor-pointer hover:scale-105 active:scale-95"
          :class="i <= shadedParts ? 'bg-gradient-to-b from-grape-400 to-grape-500 border-grape-500' : 'bg-white'"
          @click="toggleFractionPart(i)"
        ></div>
      </div>
      <p class="text-center font-bold text-lg">
        <span class="text-grape-600">{{ shadedParts }}</span>
        <span class="text-gray-400"> / </span>
        <span class="text-gray-600">{{ denominator }}</span>
      </p>
    </div>

    <!-- Multiplication Array -->
    <div v-else-if="type === 'array'" class="space-y-3">
      <div class="flex flex-col items-center gap-1">
        <div v-for="r in Math.min(arrayRows, 12)" :key="r" class="flex gap-1">
          <div
            v-for="c in Math.min(arrayCols, 12)"
            :key="c"
            class="w-6 h-6 md:w-8 md:h-8 rounded-md bg-sky-300 border border-sky-400
                   transition-all duration-100 hover:bg-sky-400"
          ></div>
        </div>
      </div>
      <p class="text-center text-sm text-gray-500 font-semibold">
        {{ arrayRows }} × {{ arrayCols }} = {{ arrayRows * arrayCols }}
      </p>
    </div>

    <!-- Number Line -->
    <div v-else-if="type === 'number-line'" class="space-y-3">
      <div class="relative h-12 mx-4">
        <div class="absolute top-1/2 left-0 right-0 h-1 bg-gray-300 rounded-full -translate-y-1/2"></div>
        <div
          v-for="(val, idx) in numberLineValues"
          :key="idx"
          class="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 flex flex-col items-center"
          :style="{ left: `${(idx / Math.max(numberLineValues.length - 1, 1)) * 100}%` }"
        >
          <div
            class="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all"
            :class="val === null
              ? 'bg-sunny-300 border-sunny-500 animate-pulse text-gray-800'
              : 'bg-white border-gray-300 text-gray-700'"
          >
            {{ val ?? '?' }}
          </div>
        </div>
      </div>
    </div>

    <!-- No Manipulative -->
    <div v-else class="text-center py-4">
      <span class="text-4xl">{{ (data as any)?.emoji || '🎯' }}</span>
      <p v-if="localizedShape" class="text-sm text-gray-500 mt-2 font-bold capitalize">
        {{ localizedShape }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { ManipulativeType } from '~~/shared/types/math'
import { useGameProgress } from '~/composables/useGameProgress'

const props = defineProps<{
  type: ManipulativeType
  data: Record<string, unknown>
}>()

const { language } = useGameProgress()
const isEn = computed(() => language.value === 'en')

const posLabels = computed(() =>
  isEn.value
    ? ['Ones', 'Tens', 'Hundreds', 'Thousands', 'Ten Th.']
    : ['Satuan', 'Puluhan', 'Ratusan', 'Ribuan', 'P.Ribuan']
)

const localizedShape = computed(() => {
  const d = props.data as Record<string, string | undefined>
  if (!d) return ''
  return isEn.value ? (d.shapeEn || d.shape || '') : (d.shapeId || d.shape || '')
})

// --- Counters ---
const totalCount = computed(() => (props.data.count as number) || 10)
const highlightedCount = ref(0)

function toggleCounter(i: number) {
  highlightedCount.value = i
}

// --- Blocks ---
const digits = computed(() => {
  const num = (props.data.number as number) || 0
  return String(num).split('')
})
const highlightPos = computed(() => {
  const pos = (props.data.highlightPosition as number) ?? -1
  return digits.value.length - 1 - pos // convert from right-to-left to left-to-right index
})

// --- Fraction Bar ---
const denominator = computed(() => (props.data.denominator as number) || 4)
const shadedParts = ref((props.data.numerator as number) || 0)

function toggleFractionPart(i: number) {
  shadedParts.value = i
}

// --- Array ---
const arrayRows = computed(() => (props.data.rows as number) || 3)
const arrayCols = computed(() => (props.data.cols as number) || 3)

// --- Number Line ---
const numberLineValues = computed(() => {
  const seq = (props.data.sequence as number[]) || []
  const missingIdx = (props.data.missingIdx as number) ?? -1
  return seq.map((v, i) => i === missingIdx ? null : v)
})
</script>
