<template>
  <!-- FreeMathExplorer: Playful interactive sandbox where kids tweak values & see live visual math -->
  <section class="kid-card bg-gradient-to-br from-mint-50 via-white to-sky-50 border-2 border-mint-300 space-y-5">
    <!-- Header & Lab Switcher -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div class="flex items-center gap-2.5">
        <span class="text-3xl animate-float">🧪</span>
        <div>
          <h3 class="font-black text-xl md:text-2xl text-gray-800">
            {{ isEn ? 'Free Math Playground' : 'Area Eksplorasi Bebas' }}
          </h3>
          <p class="text-xs md:text-sm font-bold text-gray-500">
            {{ isEn
              ? 'Slide, tap, and experiment freely to see how math comes alive!'
              : 'Geser, klik, dan coba-coba angkanya secara bebas untuk melihat perubahan langsung!'
            }}
          </p>
        </div>
      </div>

      <!-- Mode Pills (clean 3-col grid on phones) -->
      <div class="grid grid-cols-3 sm:flex gap-1.5">
        <button
          type="button"
          class="min-h-[38px] px-2 sm:px-3 py-1.5 rounded-xl text-xs font-black border-2 transition-all text-center"
          :class="activeLab === 'fraction'
            ? 'bg-coral-400 text-white border-coral-500 shadow-sm'
            : 'bg-white text-gray-700 border-gray-200 hover:bg-coral-50'"
          @click="selectLab('fraction')"
        >
          🍕 {{ isEn ? 'Fractions' : 'Pecahan' }}
        </button>

        <button
          type="button"
          class="min-h-[38px] px-2 sm:px-3 py-1.5 rounded-xl text-xs font-black border-2 transition-all text-center"
          :class="activeLab === 'array'
            ? 'bg-sky-400 text-white border-sky-500 shadow-sm'
            : 'bg-white text-gray-700 border-gray-200 hover:bg-sky-50'"
          @click="selectLab('array')"
        >
          🟦 {{ isEn ? 'Multiply' : 'Perkalian' }}
        </button>

        <button
          type="button"
          class="min-h-[38px] px-2 sm:px-3 py-1.5 rounded-xl text-xs font-black border-2 transition-all text-center"
          :class="activeLab === 'shape'
            ? 'bg-grape-500 text-white border-grape-600 shadow-sm'
            : 'bg-white text-gray-700 border-gray-200 hover:bg-grape-50'"
          @click="selectLab('shape')"
        >
          🔷 {{ isEn ? 'Shapes' : 'Bentuk' }}
        </button>
      </div>
    </div>

    <!-- ============ LAB 1: FRACTION PIZZA & BAR ============ -->
    <div v-if="activeLab === 'fraction'" class="grid grid-cols-1 md:grid-cols-12 gap-5 items-center bg-white/90 rounded-2xl p-4 sm:p-5 border border-mint-200">
      <!-- Live SVG Pizza Pie -->
      <div class="md:col-span-5 flex flex-col items-center gap-2">
        <svg viewBox="0 0 160 160" class="w-40 h-40 drop-shadow-md">
          <!-- Pizza crust -->
          <circle cx="80" cy="80" r="74" fill="#fde047" stroke="#eab308" stroke-width="5" />
          <!-- Interactive slices -->
          <path
            v-for="slice in pizzaSlices"
            :key="slice.index"
            :d="slice.path"
            :fill="slice.index <= fracNum ? '#fb7185' : '#fefce8'"
            stroke="#ffffff"
            stroke-width="2.5"
            class="cursor-pointer transition-all duration-200 hover:opacity-90"
            @click="setFractionNumerator(slice.index)"
          />
          <circle cx="80" cy="80" r="10" fill="#ffffff" stroke="#fde047" stroke-width="2" />
        </svg>

        <div class="text-center">
          <p class="text-2xl font-black text-coral-600">
            {{ fracNum }} / {{ fracDen }}
            <span class="text-sm font-extrabold text-gray-500">({{ Math.round((fracNum / fracDen) * 100) }}%)</span>
          </p>
        </div>
      </div>

      <!-- Sliders & Live Fraction Bar -->
      <div class="md:col-span-7 space-y-4">
        <div class="space-y-1.5">
          <label class="flex justify-between text-xs sm:text-sm font-black text-gray-700">
            <span>{{ isEn ? 'Shaded Slices (Numerator):' : 'Potongan Diambil (Pembilang):' }}</span>
            <span class="text-coral-600">{{ fracNum }}</span>
          </label>
          <input
            v-model.number="fracNum"
            type="range"
            :min="1"
            :max="fracDen"
            class="w-full accent-coral-500 cursor-pointer"
            @input="onInteract"
          >
        </div>

        <div class="space-y-1.5">
          <label class="flex justify-between text-xs sm:text-sm font-black text-gray-700">
            <span>{{ isEn ? 'Total Equal Slices (Denominator):' : 'Total Potongan Sama Besar (Penyebut):' }}</span>
            <span class="text-grape-600">{{ fracDen }}</span>
          </label>
          <input
            v-model.number="fracDen"
            type="range"
            min="2"
            max="10"
            class="w-full accent-grape-500 cursor-pointer"
            @input="onDenominatorChange"
          >
        </div>

        <!-- Matching Fraction Bar -->
        <div class="flex gap-1 pt-1">
          <div
            v-for="i in fracDen"
            :key="i"
            class="h-8 flex-1 rounded-lg border-2 transition-all cursor-pointer"
            :class="i <= fracNum ? 'bg-coral-400 border-coral-500' : 'bg-sunny-50 border-sunny-300'"
            @click="setFractionNumerator(i)"
          />
        </div>

        <button
          type="button"
          class="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-700 text-xs font-black"
          @click="speakFraction"
        >
          🔊 {{ isEn ? 'Hear Fraction Name' : 'Dengarkan Cara Bacanya' }}
        </button>
      </div>
    </div>

    <!-- ============ LAB 2: MULTIPLICATION ARRAY GRID ============ -->
    <div v-else-if="activeLab === 'array'" class="grid grid-cols-1 md:grid-cols-12 gap-5 items-center bg-white/90 rounded-2xl p-4 sm:p-5 border border-sky-200">
      <div class="md:col-span-6 flex flex-col items-center gap-3 overflow-x-auto max-w-full">
        <div class="flex flex-col gap-1 sm:gap-1.5 p-2.5 sm:p-3 rounded-2xl bg-sky-50 border-2 border-sky-200 min-w-fit">
          <div v-for="r in arrRows" :key="r" class="flex gap-1 sm:gap-1.5">
            <div
              v-for="c in arrCols"
              :key="c"
              class="w-5 h-5 sm:w-7 sm:h-7 rounded-md sm:rounded-lg bg-gradient-to-br from-sky-400 to-grape-400 shadow-xs transition-all duration-200"
            />
          </div>
        </div>
        <p class="text-xl sm:text-2xl font-black text-sky-700">
          {{ arrRows }} × {{ arrCols }} = {{ arrRows * arrCols }}
        </p>
      </div>

      <div class="md:col-span-6 space-y-4">
        <div class="space-y-1.5">
          <label class="flex justify-between text-xs sm:text-sm font-black text-gray-700">
            <span>{{ isEn ? 'Rows:' : 'Jumlah Baris:' }}</span>
            <span class="text-sky-600">{{ arrRows }}</span>
          </label>
          <input
            v-model.number="arrRows"
            type="range"
            min="1"
            max="7"
            class="w-full accent-sky-500 cursor-pointer"
            @input="onInteract"
          >
        </div>

        <div class="space-y-1.5">
          <label class="flex justify-between text-xs sm:text-sm font-black text-gray-700">
            <span>{{ isEn ? 'Columns:' : 'Jumlah Kolom:' }}</span>
            <span class="text-grape-600">{{ arrCols }}</span>
          </label>
          <input
            v-model.number="arrCols"
            type="range"
            min="1"
            max="7"
            class="w-full accent-grape-500 cursor-pointer"
            @input="onInteract"
          >
        </div>

        <p class="text-xs sm:text-sm font-bold text-gray-600 bg-sunny-50 border border-sunny-200 rounded-xl p-3">
          💡 {{ isEn
            ? `${arrRows} groups of ${arrCols} tiles makes ${arrRows * arrCols} colorful tiles in total!`
            : `${arrRows} baris berisi masing-masing ${arrCols} kotak sama dengan ${arrRows * arrCols} kotak seluruhnya!`
          }}
        </p>
      </div>
    </div>

    <!-- ============ LAB 3: GEOMETRY SHAPE EXPLORER ============ -->
    <div v-else class="grid grid-cols-1 md:grid-cols-12 gap-5 items-center bg-white/90 rounded-2xl p-4 sm:p-5 border border-grape-200">
      <div class="md:col-span-5 flex flex-col items-center gap-2">
        <svg viewBox="0 0 160 160" class="w-40 h-40 drop-shadow-md">
          <circle
            v-if="shapeSides === 0"
            cx="80"
            cy="80"
            r="60"
            fill="#a78bfa"
            stroke="#6d28d9"
            stroke-width="4"
          />
          <polygon
            v-else
            :points="polygonPoints"
            fill="#6ee7b7"
            stroke="#059669"
            stroke-width="4"
            stroke-linejoin="round"
          />
          <!-- Highlight vertices -->
          <circle
            v-for="(pt, i) in vertexCoords"
            :key="i"
            :cx="pt.x"
            :cy="pt.y"
            r="5"
            fill="#f43f5e"
            stroke="#ffffff"
            stroke-width="2"
          />
        </svg>
        <p class="text-xl font-black text-grape-700">
          {{ isEn ? currentShapeInfo.en : currentShapeInfo.id }}
        </p>
      </div>

      <div class="md:col-span-7 space-y-4">
        <p class="text-xs sm:text-sm font-black text-gray-700">
          {{ isEn ? 'Pick a shape to explore its sides & corners:' : 'Pilih bangun untuk melihat jumlah sisi & sudutnya:' }}
        </p>

        <div class="flex flex-wrap gap-2">
          <button
            v-for="s in shapeOptions"
            :key="s.sides"
            type="button"
            class="min-h-[40px] px-3.5 py-1.5 rounded-xl font-black text-xs sm:text-sm border-2 transition-all"
            :class="shapeSides === s.sides
              ? 'bg-grape-500 text-white border-grape-600 scale-105 shadow-sm'
              : 'bg-white text-gray-700 border-gray-200 hover:bg-grape-50'"
            @click="pickShape(s.sides)"
          >
            {{ isEn ? s.en : s.id }}
          </button>
        </div>

        <div class="bg-mint-50 border border-mint-200 rounded-xl p-3 text-xs sm:text-sm font-bold text-mint-900">
          ✨ {{ shapeSides === 0
            ? (isEn
                ? 'A circle is perfectly round with 0 straight sides and 0 sharp corners!'
                : 'Lingkaran berbentuk bulat sempurna dengan 0 sisi lurus dan 0 sudut tajam!')
            : (isEn
                ? `A ${currentShapeInfo.en.toLowerCase()} has ${shapeSides} straight sides and ${shapeSides} red corner dots!`
                : `${currentShapeInfo.id} memiliki ${shapeSides} sisi lurus dan ${shapeSides} titik sudut merah!`)
          }}
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useGameProgress } from '~/composables/useGameProgress'
import { useKidAudio } from '~/composables/useKidAudio'

const { language, unlockSticker } = useGameProgress()
const { playSfx, speak } = useKidAudio()

const isEn = computed(() => language.value === 'en')
const activeLab = ref<'fraction' | 'array' | 'shape'>('fraction')

// Fraction lab state
const fracNum = ref(3)
const fracDen = ref(4)

// Array lab state
const arrRows = ref(3)
const arrCols = ref(4)

// Shape lab state
const shapeSides = ref(6)

const shapeOptions = [
  { sides: 3, id: 'Segitiga (3)', en: 'Triangle (3)' },
  { sides: 4, id: 'Persegi (4)', en: 'Square (4)' },
  { sides: 5, id: 'Segi Lima (5)', en: 'Pentagon (5)' },
  { sides: 6, id: 'Segi Enam (6)', en: 'Hexagon (6)' },
  { sides: 8, id: 'Segi Delapan (8)', en: 'Octagon (8)' },
  { sides: 0, id: 'Lingkaran (0)', en: 'Circle (0)' },
]

const currentShapeInfo = computed(() =>
  shapeOptions.find(s => s.sides === shapeSides.value) ?? shapeOptions[0]!
)

function selectLab(lab: 'fraction' | 'array' | 'shape') {
  activeLab.value = lab
  unlockSticker('sticker-lab')
  playSfx('click')
}

function onInteract() {
  unlockSticker('sticker-lab')
}

function onDenominatorChange() {
  if (fracNum.value > fracDen.value) {
    fracNum.value = fracDen.value
  }
  unlockSticker('sticker-lab')
}

function setFractionNumerator(val: number) {
  fracNum.value = val
  unlockSticker('sticker-lab')
  playSfx('click')
}

function speakFraction() {
  const text = isEn.value
    ? `${fracNum.value}/${fracDen.value}, which is ${fracNum.value} out of ${fracDen.value} equal slices.`
    : `${fracNum.value}/${fracDen.value}, artinya ${fracNum.value} bagian dari ${fracDen.value} potongan sama besar.`
  speak(text, language.value)
}

function pickShape(sides: number) {
  shapeSides.value = sides
  unlockSticker('sticker-lab')
  playSfx('click')
}

// Compute SVG pie slices for Fraction Pizza
const pizzaSlices = computed(() => {
  const count = fracDen.value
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
    const path = `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`
    slices.push({ index: i + 1, path })
  }
  return slices
})

// Compute SVG polygon coordinates for Shape Explorer
const vertexCoords = computed(() => {
  const n = shapeSides.value
  if (n < 3) return []
  const cx = 80
  const cy = 80
  const r = 58
  const pts: { x: number; y: number }[] = []
  for (let i = 0; i < n; i++) {
    const angle = (i * 2 * Math.PI) / n - Math.PI / 2
    pts.push({
      x: Number((cx + r * Math.cos(angle)).toFixed(2)),
      y: Number((cy + r * Math.sin(angle)).toFixed(2)),
    })
  }
  return pts
})

const polygonPoints = computed(() =>
  vertexCoords.value.map(p => `${p.x},${p.y}`).join(' ')
)
</script>
