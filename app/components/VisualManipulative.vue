<template>
  <!-- VisualManipulative: 100% Interactive Math Visual Aids (all 8 modes clickable & movable!) -->
  <div class="bg-white/90 rounded-2xl p-3.5 sm:p-5 border-2 border-sky-100 shadow-sm space-y-4">
    <!-- ==================== 1. COUNTERS / DOTS ==================== -->
    <div v-if="type === 'counters'" class="space-y-3">
      <div class="flex flex-wrap gap-2 justify-center items-center">
        <button
          v-for="i in counterMax"
          :key="i"
          type="button"
          class="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center text-lg sm:text-xl font-black
                 border-2 transition-all duration-200 hover:scale-110 active:scale-95 cursor-pointer select-none"
          :class="i <= highlightedCount
            ? 'bg-sunny-300 border-sunny-500 shadow-md scale-105 text-gray-900'
            : 'bg-gray-100 border-gray-200 opacity-75 hover:opacity-100'"
          :aria-label="`${i}`"
          @click="toggleCounter(i)"
        >
          {{ (data.emoji as string) || '⭐' }}
        </button>
      </div>

      <div class="flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm font-black">
        <span class="px-3 py-1 rounded-full bg-sunny-100 border border-sunny-300 text-sunny-900">
          {{ isEn ? 'Counted:' : 'Dihitung:' }} {{ highlightedCount }} / {{ counterMax }}
        </span>
        <button
          v-if="highlightedCount > 0"
          type="button"
          class="px-2.5 py-1 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-extrabold"
          @click="resetCounters"
        >
          ↺ {{ isEn ? 'Reset' : 'Ulang' }}
        </button>
      </div>
    </div>

    <!-- ==================== 2. PLACE VALUE BLOCKS (INTERACTIVE ODOMETER) ==================== -->
    <div v-else-if="type === 'blocks'" class="space-y-4">
      <div class="flex items-center gap-2 sm:gap-3 justify-center flex-wrap">
        <div
          v-for="(digit, idx) in blockDigits"
          :key="idx"
          class="flex flex-col items-center gap-1"
        >
          <!-- Increment digit button (playground / interactive mode) -->
          <button
            v-if="interactive"
            type="button"
            class="w-9 h-7 rounded-lg bg-sky-100 hover:bg-sky-200 text-sky-700 font-black text-xs flex items-center justify-center active:scale-95"
            :aria-label="isEn ? 'Increase digit' : 'Tambah angka'"
            @click="adjustPlaceDigit(idx, 1)"
          >
            ▲
          </button>

          <!-- Clickable Digit Card -->
          <button
            type="button"
            class="text-center px-3 sm:px-4 py-2.5 sm:py-3 rounded-2xl border-2 transition-all duration-200 cursor-pointer min-w-[60px] sm:min-w-[76px]"
            :class="idx === activeHighlightPos
              ? 'bg-grape-100 border-grape-400 ring-2 ring-grape-300 scale-105 shadow-md'
              : 'bg-gray-50 border-gray-200 hover:border-sky-300'"
            @click="selectDigitPos(idx)"
          >
            <div class="text-2xl sm:text-3xl font-black text-gray-800">{{ digit }}</div>
            <div class="text-[11px] sm:text-xs font-bold text-gray-500 mt-0.5">
              {{ posLabels[blockDigits.length - 1 - idx] || '' }}
            </div>
          </button>

          <!-- Decrement digit button (playground / interactive mode) -->
          <button
            v-if="interactive"
            type="button"
            class="w-9 h-7 rounded-lg bg-coral-100 hover:bg-coral-200 text-coral-700 font-black text-xs flex items-center justify-center active:scale-95"
            :aria-label="isEn ? 'Decrease digit' : 'Kurangi angka'"
            @click="adjustPlaceDigit(idx, -1)"
          >
            ▼
          </button>
        </div>
      </div>

      <!-- Live Place-Value Breakdown Readout -->
      <div class="bg-grape-50 border border-grape-200 rounded-2xl p-3 text-center space-y-1">
        <p class="text-xs sm:text-sm font-black text-grape-700">
          💡 {{ selectedDigitSummary }}
        </p>
        <p class="text-xs font-bold text-gray-500">
          {{ expandedFormText }} = <strong class="text-gray-800">{{ blockNumber }}</strong>
        </p>
      </div>
    </div>

    <!-- ==================== 3 & 4. FRACTION BAR & INTERACTIVE PIE CIRCLE ==================== -->
    <div v-else-if="type === 'fraction-bar' || type === 'fraction-circle'" class="space-y-4">
      <!-- Switch between Bar and Pizza/Circle view -->
      <div class="flex items-center justify-center gap-2">
        <button
          type="button"
          class="px-3 py-1 rounded-xl text-xs font-black border-2 transition-all"
          :class="fractionView === 'bar'
            ? 'bg-grape-500 text-white border-grape-600'
            : 'bg-white text-gray-600 border-gray-200 hover:bg-grape-50'"
          @click="setFractionView('bar')"
        >
          📊 {{ isEn ? 'Bar View' : 'Model Batang' }}
        </button>
        <button
          type="button"
          class="px-3 py-1 rounded-xl text-xs font-black border-2 transition-all"
          :class="fractionView === 'circle'
            ? 'bg-coral-500 text-white border-coral-600'
            : 'bg-white text-gray-600 border-gray-200 hover:bg-coral-50'"
          @click="setFractionView('circle')"
        >
          🍕 {{ isEn ? 'Circle View' : 'Model Lingkaran' }}
        </button>
      </div>

      <!-- Bar View -->
      <div v-if="fractionView === 'bar'" class="flex gap-1.5 justify-center px-1">
        <button
          v-for="i in denominator"
          :key="i"
          type="button"
          class="h-14 sm:h-16 flex-1 max-w-16 rounded-xl border-2 transition-all duration-200
                 cursor-pointer hover:scale-105 active:scale-95 flex items-center justify-center font-black text-xs"
          :class="i <= shadedParts
            ? 'bg-gradient-to-b from-grape-400 to-grape-500 border-grape-600 text-white shadow-sm'
            : 'bg-white border-gray-300 text-gray-400 hover:border-grape-300'"
          @click="toggleFractionPart(i)"
        >
          {{ i }}
        </button>
      </div>

      <!-- Circle / Pizza Pie SVG View -->
      <div v-else class="flex justify-center">
        <svg viewBox="0 0 160 160" class="w-36 h-36 sm:w-44 sm:h-44 drop-shadow-sm">
          <circle cx="80" cy="80" r="74" fill="#fde047" stroke="#eab308" stroke-width="4" />
          <path
            v-for="slice in fractionSlices"
            :key="slice.index"
            :d="slice.path"
            :fill="slice.index <= shadedParts ? '#8b5cf6' : '#ffffff'"
            stroke="#e2e8f0"
            stroke-width="2.2"
            class="cursor-pointer transition-all duration-200 hover:opacity-85"
            @click="toggleFractionPart(slice.index)"
          />
          <circle cx="80" cy="80" r="9" fill="#ffffff" stroke="#fde047" stroke-width="2" />
        </svg>
      </div>

      <!-- Live Fraction Value + Percentage + Spoken Audio -->
      <div class="flex flex-wrap items-center justify-center gap-2.5">
        <span class="px-4 py-1.5 rounded-full bg-grape-100 border border-grape-300 font-black text-base sm:text-lg">
          <span class="text-grape-700">{{ shadedParts }}</span>
          <span class="text-gray-400"> / </span>
          <span class="text-gray-700">{{ denominator }}</span>
          <span class="text-xs font-extrabold text-gray-500 ml-1.5">({{ Math.round((shadedParts / denominator) * 100) }}%)</span>
        </span>

        <button
          type="button"
          class="px-3 py-1.5 rounded-full bg-sky-100 hover:bg-sky-200 text-sky-700 text-xs font-black"
          @click="speakCurrentFraction"
        >
          🔊 {{ isEn ? 'Hear Fraction' : 'Dengar Pecahan' }}
        </button>
      </div>
    </div>

    <!-- ==================== 5. INTERACTIVE MULTIPLICATION ARRAY ==================== -->
    <div v-else-if="type === 'array'" class="space-y-4">
      <!-- Interactive Rows & Cols Adjusters (Playground Mode) -->
      <div v-if="interactive" class="flex flex-wrap items-center justify-center gap-3 text-xs font-black">
        <div class="flex items-center gap-1.5 bg-sky-50 border border-sky-200 px-3 py-1.5 rounded-xl">
          <span class="text-sky-700">{{ isEn ? 'Rows:' : 'Baris:' }}</span>
          <button
            type="button"
            class="w-7 h-7 rounded-lg bg-white border border-sky-200 hover:bg-sky-100 text-sky-800"
            @click="adjustArray('rows', -1)"
          >
            −
          </button>
          <span class="w-5 text-center text-gray-800">{{ localRows }}</span>
          <button
            type="button"
            class="w-7 h-7 rounded-lg bg-white border border-sky-200 hover:bg-sky-100 text-sky-800"
            @click="adjustArray('rows', 1)"
          >
            +
          </button>
        </div>

        <div class="flex items-center gap-1.5 bg-grape-50 border border-grape-200 px-3 py-1.5 rounded-xl">
          <span class="text-grape-700">{{ isEn ? 'Cols:' : 'Kolom:' }}</span>
          <button
            type="button"
            class="w-7 h-7 rounded-lg bg-white border border-grape-200 hover:bg-grape-100 text-grape-800"
            @click="adjustArray('cols', -1)"
          >
            −
          </button>
          <span class="w-5 text-center text-gray-800">{{ localCols }}</span>
          <button
            type="button"
            class="w-7 h-7 rounded-lg bg-white border border-grape-200 hover:bg-grape-100 text-grape-800"
            @click="adjustArray('cols', 1)"
          >
            +
          </button>
        </div>
      </div>

      <!-- Clickable Array Grid -->
      <div class="overflow-x-auto max-w-full pb-1">
        <div class="flex flex-col items-center gap-1 sm:gap-1.5 min-w-fit mx-auto">
          <div v-for="r in localRows" :key="r" class="flex gap-1 sm:gap-1.5">
            <button
              v-for="c in localCols"
              :key="c"
              type="button"
              class="w-6 h-6 sm:w-8 sm:h-8 rounded-lg border-2 transition-all duration-150 cursor-pointer active:scale-90 flex items-center justify-center text-[10px] font-black"
              :class="r <= selectedArrayR && c <= selectedArrayC
                ? 'bg-coral-400 border-coral-500 text-white shadow-sm scale-105'
                : 'bg-sky-200 border-sky-300 text-sky-800 hover:bg-sky-300'"
              :title="`${r} × ${c} = ${r * c}`"
              @click="selectArrayCell(r, c)"
            >
              <span v-if="r === selectedArrayR && c === selectedArrayC">{{ r * c }}</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Readout -->
      <div class="text-center space-y-1">
        <p class="text-sm sm:text-base font-black text-gray-800">
          <span class="text-sky-700">{{ localRows }} × {{ localCols }} = {{ localRows * localCols }}</span>
          <span v-if="selectedArrayR > 0 && (selectedArrayR !== localRows || selectedArrayC !== localCols)" class="ml-2 text-coral-600">
            ({{ isEn ? 'Selected:' : 'Dipilih:' }} {{ selectedArrayR }} × {{ selectedArrayC }} = {{ selectedArrayR * selectedArrayC }})
          </span>
        </p>
        <p class="text-xs font-bold text-gray-500">
          {{ isEn ? 'Tap any tile to highlight a rectangle!' : 'Klik kotak mana saja untuk menyorot persegi perkalian!' }}
        </p>
      </div>
    </div>

    <!-- ==================== 6. INTERACTIVE HOPPING NUMBER LINE ==================== -->
    <div v-else-if="type === 'number-line'" class="space-y-4">
      <!-- Interactive Hopping Track -->
      <div class="relative pt-8 pb-2 mx-4 sm:mx-6">
        <!-- Base horizontal line -->
        <div class="absolute top-[52px] left-0 right-0 h-1.5 bg-sky-200 rounded-full" />

        <!-- Highlighted progress line up to hopper -->
        <div
          class="absolute top-[52px] left-0 h-1.5 bg-gradient-to-r from-mint-400 to-sky-500 rounded-full transition-all duration-300"
          :style="{ width: `${hopperPercent}%` }"
        />

        <!-- Cute Hopping Frog Marker -->
        <div
          class="absolute top-0 -translate-x-1/2 transition-all duration-300 text-2xl select-none pointer-events-none"
          :style="{ left: `${hopperPercent}%` }"
        >
          🐸
        </div>

        <!-- Clickable Number Nodes -->
        <div class="relative flex items-center justify-between">
          <button
            v-for="(node, idx) in numberLineNodes"
            :key="idx"
            type="button"
            class="w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center text-xs sm:text-sm font-black border-2 transition-all duration-200 cursor-pointer active:scale-95 z-10"
            :class="idx === hopperIndex
              ? 'bg-mint-400 border-mint-600 text-white scale-115 shadow-md ring-4 ring-mint-200'
              : node.isHidden
                ? 'bg-sunny-300 border-sunny-500 text-gray-900 animate-pulse'
                : 'bg-white border-sky-300 text-gray-700 hover:border-grape-400'"
            @click="hopToIndex(idx)"
          >
            {{ node.display }}
          </button>
        </div>
      </div>

      <!-- Hop Controls + Step Adjuster -->
      <div class="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          class="px-3 py-1.5 rounded-xl bg-coral-100 hover:bg-coral-200 border border-coral-300 text-coral-800 text-xs font-black disabled:opacity-40"
          :disabled="hopperIndex <= 0"
          @click="hopStep(-1)"
        >
          ⬅️ {{ isEn ? 'Hop Back' : 'Lompat Mundur' }}
        </button>

        <span class="px-3 py-1.5 rounded-xl bg-mint-100 border border-mint-300 text-mint-800 text-xs sm:text-sm font-black">
          🐸 {{ isEn ? 'At:' : 'Di angka:' }} {{ currentHopperDisplay }}
          <span v-if="stepJumpText" class="text-grape-700 ml-1">({{ stepJumpText }})</span>
        </span>

        <button
          type="button"
          class="px-3 py-1.5 rounded-xl bg-sky-100 hover:bg-sky-200 border border-sky-300 text-sky-800 text-xs font-black disabled:opacity-40"
          :disabled="hopperIndex >= numberLineNodes.length - 1"
          @click="hopStep(1)"
        >
          {{ isEn ? 'Hop Forward' : 'Lompat Maju' }} ➡️
        </button>
      </div>

      <!-- Optional Step Size Adjuster in Playground Mode -->
      <div v-if="interactive" class="flex flex-wrap items-center justify-center gap-2 text-xs font-bold text-gray-500 pt-1">
        <span>{{ isEn ? 'Jump Step:' : 'Besar Lompatan:' }}</span>
        <button
          v-for="st in [1, 2, 3, 4, 5, 10]"
          :key="st"
          type="button"
          class="px-2.5 py-1 rounded-lg border font-black transition-all"
          :class="localStep === st
            ? 'bg-grape-500 text-white border-grape-600'
            : 'bg-white border-gray-200 text-gray-600 hover:bg-grape-50'"
          @click="changeLineStep(st)"
        >
          +{{ st }}
        </button>
      </div>
    </div>

    <!-- ==================== 7. INTERACTIVE GEOMETRY SHAPE EXPLORER ==================== -->
    <div v-else-if="type === 'shape'" class="space-y-4">
      <div class="flex flex-col sm:flex-row items-center justify-center gap-5">
        <svg viewBox="0 0 180 160" class="w-40 h-36 sm:w-48 sm:h-44 drop-shadow-sm shrink-0">
          <!-- Circle -->
          <circle
            v-if="localShapeSides === 0"
            cx="90"
            cy="80"
            r="58"
            fill="#a78bfa"
            stroke="#6d28d9"
            stroke-width="4"
            class="cursor-pointer transition-opacity hover:opacity-90"
            @click="tapCircle"
          />
          <!-- Rectangle or Regular Polygon -->
          <polygon
            v-else
            :points="shapePolygonPoints"
            fill="#6ee7b7"
            stroke="#059669"
            stroke-width="4"
            stroke-linejoin="round"
          />
          <!-- Interactive Clickable Corner Vertices -->
          <g
            v-for="(pt, idx) in shapeVertices"
            :key="idx"
            class="cursor-pointer"
            @click="toggleVertex(idx)"
          >
            <circle
              :cx="pt.x"
              :cy="pt.y"
              :r="tappedVertices.includes(idx) ? 12 : 9"
              :fill="tappedVertices.includes(idx) ? '#facc15' : '#f43f5e'"
              stroke="#ffffff"
              stroke-width="2.5"
              class="transition-all duration-200"
            />
            <text
              :x="pt.x"
              :y="pt.y + 4"
              text-anchor="middle"
              font-size="10"
              font-weight="900"
              :fill="tappedVertices.includes(idx) ? '#1e293b' : '#ffffff'"
              class="pointer-events-none select-none"
            >
              {{ idx + 1 }}
            </text>
          </g>
        </svg>

        <div class="space-y-2.5 text-center sm:text-left">
          <h4 class="text-xl font-black text-grape-700">{{ activeShapeLabel }}</h4>
          <p class="text-xs sm:text-sm font-bold text-gray-600">
            {{ localShapeSides === 0
              ? (isEn ? '0 straight sides & 0 sharp corners — smooth all around!' : '0 sisi lurus & 0 sudut tajam — melengkung sempurna!')
              : (isEn
                  ? `${localShapeSides} straight sides & ${localShapeSides} corners! Tap each dot to count (${tappedVertices.length}/${localShapeSides}).`
                  : `${localShapeSides} sisi lurus & ${localShapeSides} titik sudut! Klik titik sudut untuk menghitung (${tappedVertices.length}/${localShapeSides}).`)
            }}
          </p>

          <!-- Shape Switcher Pills in Playground Mode -->
          <div v-if="interactive" class="flex flex-wrap justify-center sm:justify-start gap-1.5 pt-1">
            <button
              v-for="opt in shapePresetList"
              :key="opt.key"
              type="button"
              class="px-2.5 py-1 rounded-xl text-xs font-black border-2 transition-all"
              :class="activeShapeKey === opt.key
                ? 'bg-grape-500 text-white border-grape-600'
                : 'bg-white border-gray-200 text-gray-700 hover:bg-grape-50'"
              @click="pickShapePreset(opt)"
            >
              {{ opt.emoji }} {{ isEn ? opt.en : opt.id }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ==================== 8. INTERACTIVE CENTIMETER RULER ==================== -->
    <div v-else-if="type === 'ruler'" class="space-y-4">
      <!-- Object being measured above the ruler -->
      <div class="px-2 sm:px-4 space-y-2">
        <div class="relative h-10 flex items-center">
          <div
            class="h-8 rounded-xl bg-gradient-to-r from-coral-400 via-sunny-400 to-coral-500 border-2 border-coral-600 shadow-sm flex items-center justify-end pr-2 text-base transition-all duration-200"
            :style="{ width: `${(rulerLength / rulerMax) * 100}%`, minWidth: '34px' }"
          >
            <span>{{ (data.emoji as string) || '✏️' }}</span>
          </div>
        </div>

        <!-- Clickable Centimeter Ruler Bar -->
        <div class="rounded-xl bg-sunny-100 border-2 border-sunny-400 p-2">
          <div class="grid gap-0.5" :style="{ gridTemplateColumns: `repeat(${rulerMax + 1}, minmax(0, 1fr))` }">
            <button
              v-for="cm in (rulerMax + 1)"
              :key="cm - 1"
              type="button"
              class="flex flex-col items-center py-1 rounded-md transition-colors cursor-pointer"
              :class="cm - 1 === rulerLength
                ? 'bg-coral-500 text-white font-black'
                : 'hover:bg-sunny-200 text-gray-700 font-bold'"
              @click="setRulerLength(cm - 1)"
            >
              <span class="w-0.5 bg-current" :class="(cm - 1) % 5 === 0 ? 'h-3.5' : 'h-2'" />
              <span class="text-[10px] sm:text-xs mt-0.5">{{ cm - 1 }}</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Slider & Live Measurement Pill -->
      <div class="flex flex-col sm:flex-row items-center justify-center gap-3 px-2">
        <input
          v-model.number="rulerLength"
          type="range"
          min="1"
          :max="rulerMax"
          class="w-full sm:w-56 accent-coral-500 cursor-pointer"
        >
        <span class="px-4 py-1.5 rounded-full bg-mint-100 border border-mint-300 text-mint-800 font-black text-sm whitespace-nowrap">
          📏 {{ isEn ? 'Length:' : 'Panjang:' }} {{ rulerLength }} cm
        </span>
      </div>
    </div>

    <!-- ==================== FALLBACK ==================== -->
    <div v-else class="text-center py-4">
      <span class="text-4xl">{{ (data as any)?.emoji || '🎯' }}</span>
      <p v-if="localizedShape" class="text-sm text-gray-500 mt-2 font-bold capitalize">
        {{ localizedShape }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import type { ManipulativeType } from '~~/shared/types/math'
import { useGameProgress } from '~/composables/useGameProgress'
import { useKidAudio } from '~/composables/useKidAudio'

const props = withDefaults(defineProps<{
  type: ManipulativeType
  data: Record<string, unknown>
  interactive?: boolean
}>(), {
  interactive: false,
})

const { language } = useGameProgress()
const { playSfx, speak } = useKidAudio()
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

// ==================== 1. COUNTERS ====================
const counterMax = computed(() => Math.max(1, Math.min(20, Number(props.data.count) || 10)))
const highlightedCount = ref(0)

watch(() => props.data.count, (newVal) => {
  const max = Math.max(1, Math.min(20, Number(newVal) || 10))
  if (highlightedCount.value > max) highlightedCount.value = max
})

watch(() => props.type, () => {
  highlightedCount.value = 0
})

function toggleCounter(i: number) {
  highlightedCount.value = highlightedCount.value === i ? i - 1 : i
  playSfx('click')
}

function resetCounters() {
  highlightedCount.value = 0
  playSfx('click')
}

// ==================== 2. PLACE VALUE BLOCKS ====================
const blockNumber = ref(Number(props.data.number) || 45)
const selectedRightPos = ref<number>(
  props.data.highlightPosition !== undefined ? Number(props.data.highlightPosition) : 0
)

watch(() => [props.data.number, props.data.highlightPosition], ([num, pos]) => {
  if (num !== undefined) blockNumber.value = Math.max(0, Math.min(99999, Number(num) || 0))
  if (pos !== undefined) selectedRightPos.value = Number(pos)
})

const blockDigits = computed(() => String(blockNumber.value).split(''))
const activeHighlightPos = computed(() => {
  const idx = blockDigits.value.length - 1 - selectedRightPos.value
  return Math.max(0, Math.min(blockDigits.value.length - 1, idx))
})

function selectDigitPos(leftIdx: number) {
  selectedRightPos.value = blockDigits.value.length - 1 - leftIdx
  playSfx('click')
}

function adjustPlaceDigit(leftIdx: number, delta: number) {
  const rightPos = blockDigits.value.length - 1 - leftIdx
  const power = Math.pow(10, rightPos)
  const next = blockNumber.value + delta * power
  if (next >= 0 && next <= 99999) {
    blockNumber.value = next
    selectedRightPos.value = Math.min(rightPos, String(next).length - 1)
    playSfx('click')
  }
}

const selectedDigitSummary = computed(() => {
  const digits = blockDigits.value
  const leftIdx = activeHighlightPos.value
  const digitVal = Number(digits[leftIdx] ?? 0)
  const rightPos = digits.length - 1 - leftIdx
  const placeName = posLabels.value[rightPos] ?? ''
  const trueValue = digitVal * Math.pow(10, rightPos)
  return isEn.value
    ? `Digit ${digitVal} in the ${placeName} place = ${trueValue}`
    : `Angka ${digitVal} di tempat ${placeName} bernilai ${trueValue}`
})

const expandedFormText = computed(() => {
  const digits = blockDigits.value
  return digits
    .map((d, i) => Number(d) * Math.pow(10, digits.length - 1 - i))
    .join(' + ')
})

// ==================== 3 & 4. FRACTIONS ====================
const denominator = computed(() => Math.max(2, Math.min(12, Number(props.data.denominator) || 4)))
const shadedParts = ref(Math.min(denominator.value, Math.max(0, Number(props.data.numerator) || 1)))
const fractionView = ref<'bar' | 'circle'>(props.type === 'fraction-circle' ? 'circle' : 'bar')

watch(() => [props.data.numerator, props.data.denominator, props.type], ([num, den, t]) => {
  const d = Math.max(2, Math.min(12, Number(den) || 4))
  if (num !== undefined) {
    shadedParts.value = Math.min(d, Math.max(0, Number(num)))
  } else if (shadedParts.value > d) {
    shadedParts.value = d
  }
  if (t === 'fraction-circle') fractionView.value = 'circle'
  else if (t === 'fraction-bar') fractionView.value = 'bar'
})

function setFractionView(view: 'bar' | 'circle') {
  fractionView.value = view
  playSfx('click')
}

function toggleFractionPart(i: number) {
  shadedParts.value = shadedParts.value === i ? i - 1 : i
  playSfx('click')
}

function speakCurrentFraction() {
  const text = isEn.value
    ? `${shadedParts.value}/${denominator.value}, which is ${shadedParts.value} out of ${denominator.value} equal parts.`
    : `${shadedParts.value}/${denominator.value}, artinya ${shadedParts.value} bagian dari ${denominator.value} bagian sama besar.`
  speak(text, language.value)
}

const fractionSlices = computed(() => {
  const count = denominator.value
  const cx = 80
  const cy = 80
  const r = 68
  const slices: { index: number; path: string }[] = []
  for (let i = 0; i < count; i++) {
    const startAngle = (i * 2 * Math.PI) / count - Math.PI / 2
    const endAngle = ((i + 1) * 2 * Math.PI) / count - Math.PI / 2
    const x1 = cx + r * Math.cos(startAngle)
    const y1 = cy + r * Math.sin(startAngle)
    const x2 = cx + r * Math.cos(endAngle)
    const y2 = cy + r * Math.sin(endAngle)
    const largeArc = endAngle - startAngle > Math.PI ? 1 : 0
    slices.push({
      index: i + 1,
      path: `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`,
    })
  }
  return slices
})

// ==================== 5. MULTIPLICATION ARRAY ====================
const localRows = ref(Math.max(1, Math.min(10, Number(props.data.rows) || 3)))
const localCols = ref(Math.max(1, Math.min(10, Number(props.data.cols) || 4)))
const selectedArrayR = ref(0)
const selectedArrayC = ref(0)

watch(() => [props.data.rows, props.data.cols], ([r, c]) => {
  localRows.value = Math.max(1, Math.min(10, Number(r) || 3))
  localCols.value = Math.max(1, Math.min(10, Number(c) || 4))
  selectedArrayR.value = 0
  selectedArrayC.value = 0
})

function adjustArray(axis: 'rows' | 'cols', delta: number) {
  if (axis === 'rows') {
    localRows.value = Math.max(1, Math.min(8, localRows.value + delta))
  } else {
    localCols.value = Math.max(1, Math.min(8, localCols.value + delta))
  }
  selectedArrayR.value = localRows.value
  selectedArrayC.value = localCols.value
  playSfx('click')
}

function selectArrayCell(r: number, c: number) {
  if (selectedArrayR.value === r && selectedArrayC.value === c) {
    selectedArrayR.value = 0
    selectedArrayC.value = 0
  } else {
    selectedArrayR.value = r
    selectedArrayC.value = c
  }
  playSfx('click')
}

// ==================== 6. NUMBER LINE ====================
const localSequence = ref<number[]>(Array.isArray(props.data.sequence) ? [...(props.data.sequence as number[])] : [0, 2, 4, 6, 8])
const localStep = ref<number>(Number(props.data.step) || 2)
const hopperIndex = ref(0)
const revealedMissing = ref(false)
const prevHopIndex = ref<number | null>(null)

watch(() => [props.data.sequence, props.data.step, props.data.missingIdx], ([seq, st]) => {
  localSequence.value = Array.isArray(seq) && seq.length > 0 ? [...(seq as number[])] : [0, 2, 4, 6, 8]
  localStep.value = Number(st) || 2
  hopperIndex.value = 0
  revealedMissing.value = false
  prevHopIndex.value = null
}, { deep: true })

const missingIdxVal = computed(() =>
  props.data.missingIdx !== undefined ? Number(props.data.missingIdx) : -1
)

const numberLineNodes = computed(() =>
  localSequence.value.map((val, idx) => {
    const isHidden = idx === missingIdxVal.value && !revealedMissing.value
    return {
      value: val,
      isHidden,
      display: isHidden ? '?' : String(val),
    }
  })
)

const hopperPercent = computed(() => {
  const maxIdx = Math.max(1, numberLineNodes.value.length - 1)
  return (hopperIndex.value / maxIdx) * 100
})

const currentHopperDisplay = computed(() =>
  numberLineNodes.value[hopperIndex.value]?.display ?? '0'
)

const stepJumpText = computed(() => {
  if (prevHopIndex.value === null) return ''
  const prevNode = numberLineNodes.value[prevHopIndex.value]
  const currNode = numberLineNodes.value[hopperIndex.value]
  if (!prevNode || !currNode || prevNode.isHidden || currNode.isHidden) return ''
  const diff = currNode.value - prevNode.value
  if (diff === 0) return ''
  return `${prevNode.value} ${diff > 0 ? '+' : '−'} ${Math.abs(diff)} = ${currNode.value}`
})

function hopToIndex(idx: number) {
  prevHopIndex.value = hopperIndex.value
  hopperIndex.value = idx
  if (props.interactive && idx === missingIdxVal.value && !revealedMissing.value) {
    revealedMissing.value = true
    playSfx('star')
  } else {
    playSfx('click')
  }
}

function hopStep(delta: number) {
  const next = Math.max(0, Math.min(numberLineNodes.value.length - 1, hopperIndex.value + delta))
  if (next !== hopperIndex.value) {
    hopToIndex(next)
  }
}

function changeLineStep(newStep: number) {
  const start = localSequence.value[0] ?? 0
  const len = Math.max(5, Math.min(7, localSequence.value.length || 5))
  localStep.value = newStep
  localSequence.value = Array.from({ length: len }, (_, i) => start + i * newStep)
  revealedMissing.value = true
  hopperIndex.value = 0
  prevHopIndex.value = null
  playSfx('click')
}

// ==================== 7. GEOMETRY SHAPE EXPLORER ====================
interface ShapePreset {
  key: string
  sides: number
  isRectangle?: boolean
  emoji: string
  id: string
  en: string
}

const shapePresetList: ShapePreset[] = [
  { key: 'tri', sides: 3, emoji: '🔺', id: 'Segitiga', en: 'Triangle' },
  { key: 'sq', sides: 4, emoji: '🟦', id: 'Persegi', en: 'Square' },
  { key: 'rect', sides: 4, isRectangle: true, emoji: '🟩', id: 'Persegi Panjang', en: 'Rectangle' },
  { key: 'pent', sides: 5, emoji: '⬠', id: 'Segi Lima', en: 'Pentagon' },
  { key: 'hex', sides: 6, emoji: '⬡', id: 'Segi Enam', en: 'Hexagon' },
  { key: 'circ', sides: 0, emoji: '🔵', id: 'Lingkaran', en: 'Circle' },
]

const localShapeSides = ref(props.data.sides !== undefined ? Number(props.data.sides) : 3)
const localIsRect = ref(Boolean(props.data.isRectangle))
const tappedVertices = ref<number[]>([])

watch(() => [props.data.sides, props.data.isRectangle], ([s, rect]) => {
  localShapeSides.value = s !== undefined ? Number(s) : 3
  localIsRect.value = Boolean(rect)
  tappedVertices.value = []
})

const activeShapeKey = computed(() => {
  if (localShapeSides.value === 4 && localIsRect.value) return 'rect'
  return shapePresetList.find(p => p.sides === localShapeSides.value && !p.isRectangle)?.key ?? 'tri'
})

const activeShapeLabel = computed(() => {
  const preset = shapePresetList.find(p => p.key === activeShapeKey.value)
  if (!preset) return localizedShape.value
  return isEn.value ? preset.en : preset.id
})

const shapeVertices = computed(() => {
  const n = localShapeSides.value
  if (n < 3) return []
  if (n === 4 && localIsRect.value) {
    return [
      { x: 25, y: 38 },
      { x: 155, y: 38 },
      { x: 155, y: 122 },
      { x: 25, y: 122 },
    ]
  }
  const cx = 90
  const cy = 80
  const r = 56
  const pts: { x: number; y: number }[] = []
  for (let i = 0; i < n; i++) {
    const angle = (i * 2 * Math.PI) / n - Math.PI / 2
    pts.push({
      x: Number((cx + r * Math.cos(angle)).toFixed(1)),
      y: Number((cy + r * Math.sin(angle)).toFixed(1)),
    })
  }
  return pts
})

const shapePolygonPoints = computed(() =>
  shapeVertices.value.map(p => `${p.x},${p.y}`).join(' ')
)

function toggleVertex(idx: number) {
  if (tappedVertices.value.includes(idx)) {
    tappedVertices.value = tappedVertices.value.filter(v => v !== idx)
  } else {
    tappedVertices.value = [...tappedVertices.value, idx]
  }
  playSfx(tappedVertices.value.length === localShapeSides.value ? 'star' : 'click')
}

function tapCircle() {
  playSfx('star')
}

function pickShapePreset(opt: ShapePreset) {
  localShapeSides.value = opt.sides
  localIsRect.value = Boolean(opt.isRectangle)
  tappedVertices.value = []
  playSfx('click')
}

// ==================== 8. INTERACTIVE CENTIMETER RULER ====================
const rulerMax = computed(() => Math.max(10, Math.min(20, Number(props.data.maxLength) || 15)))
const rulerLength = ref(Math.max(1, Math.min(15, Number(props.data.length) || 7)))

watch(() => props.data.length, (len) => {
  if (len !== undefined) {
    rulerLength.value = Math.max(1, Math.min(rulerMax.value, Number(len) || 7))
  }
})

function setRulerLength(val: number) {
  rulerLength.value = Math.max(1, Math.min(rulerMax.value, val))
  playSfx('click')
}
</script>
