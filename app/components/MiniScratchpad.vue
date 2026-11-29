<template>
  <!-- MiniScratchpad: Interactive collapsible <canvas> drawing board for kid calculations -->
  <ClientOnly>
    <div class="w-full">
      <!-- Open / Close Toggle Pill -->
      <div class="flex justify-center sm:justify-end">
        <button
          type="button"
          class="kid-btn text-xs md:text-sm py-2 px-4 shadow-sm border-2 transition-all"
          :class="isOpen
            ? 'bg-grape-100 border-grape-300 text-grape-800 hover:bg-grape-200'
            : 'bg-sunny-100 border-sunny-300 text-sunny-900 hover:bg-sunny-200'"
          @click="toggleOpen"
        >
          <span>{{ isOpen ? '✖️' : '✏️' }}</span>
          <span>
            {{ isOpen
              ? (isEn ? 'Close Scratchpad' : 'Tutup Papan Coretan')
              : (isEn ? 'Open Mini Scratchpad' : 'Buka Papan Coretan Mini')
            }}
          </span>
        </button>
      </div>

      <!-- Collapsible Canvas Panel -->
      <Transition name="pad">
        <div
          v-if="isOpen"
          class="mt-3 kid-card border-2 border-sky-300 bg-gradient-to-b from-sky-50/70 to-white p-3 sm:p-4 space-y-3 shadow-lg"
        >
          <!-- Header & Kid-Friendly Controls -->
          <div class="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2.5">
            <!-- Color Swatches -->
            <div class="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
              <span class="text-xs font-black text-gray-500 mr-1 hidden sm:inline">
                {{ isEn ? 'Color:' : 'Warna:' }}
              </span>
              <button
                v-for="swatch in colors"
                :key="swatch.hex"
                type="button"
                class="w-8 h-8 rounded-full border-2 transition-transform"
                :style="{ backgroundColor: swatch.hex }"
                :class="!isEraser && activeColor === swatch.hex
                  ? 'border-gray-900 scale-110 ring-2 ring-sunny-300'
                  : 'border-white shadow-sm hover:scale-105'"
                :aria-label="swatch.name"
                @click="pickColor(swatch.hex)"
              />
            </div>

            <!-- Stroke Thickness + Eraser + Clear -->
            <div class="flex items-center justify-center sm:justify-end gap-1.5 flex-wrap">
              <!-- Thickness options -->
              <button
                v-for="size in brushSizes"
                :key="size.value"
                type="button"
                class="h-9 w-9 rounded-xl border-2 flex items-center justify-center transition-all"
                :class="brushSize === size.value
                  ? 'bg-grape-100 border-grape-400'
                  : 'bg-white border-gray-200 hover:bg-gray-50'"
                :title="isEn ? size.labelEn : size.labelId"
                @click="brushSize = size.value"
              >
                <span
                  class="rounded-full bg-gray-700 dark:bg-sunny-300 block"
                  :style="{ width: `${size.dot}px`, height: `${size.dot}px` }"
                />
              </button>

              <!-- Eraser -->
              <button
                type="button"
                class="h-9 px-2.5 sm:px-3 rounded-xl text-xs font-black border-2 transition-all flex items-center gap-1"
                :class="isEraser
                  ? 'bg-coral-100 border-coral-400 text-coral-800 shadow-xs'
                  : 'bg-white border-gray-200 text-gray-600 hover:bg-coral-50'"
                @click="toggleEraser"
              >
                <span>🧽</span>
                <span>{{ isEn ? 'Eraser' : 'Hapus' }}</span>
              </button>

              <!-- Clear Board -->
              <button
                type="button"
                class="h-9 px-2.5 sm:px-3 rounded-xl text-xs font-black bg-white border-2 border-gray-200 text-gray-600 hover:bg-sunny-100 hover:border-sunny-300 transition-all flex items-center gap-1"
                @click="clearCanvas"
              >
                <span>🗑️</span>
                <span>{{ isEn ? 'Clear' : 'Bersihkan' }}</span>
              </button>
            </div>
          </div>

          <!-- Responsive Drawing Canvas with Subtle Dot-Grid Math Paper -->
          <div
            ref="containerRef"
            class="relative w-full h-48 sm:h-64 rounded-2xl border-2 border-dashed border-sky-300 bg-white overflow-hidden shadow-inner scratchpad-grid"
          >
            <canvas
              ref="canvasRef"
              class="w-full h-full block cursor-crosshair select-none"
              style="touch-action: none;"
              @pointerdown="startDrawing"
              @pointermove="draw"
              @pointerup="stopDrawing"
              @pointercancel="stopDrawing"
              @pointerleave="stopDrawing"
            />
            <span
              v-if="!hasDrawn"
              class="absolute inset-0 flex items-center justify-center text-xs sm:text-sm font-bold text-gray-400 pointer-events-none select-none px-4 text-center"
            >
              ✏️ {{ isEn
                ? 'Draw numbers, shapes, or counting dots right here!'
                : 'Coret-coret hitungan, gambar garis, atau titik bantu di sini!'
              }}
            </span>
          </div>
        </div>
      </Transition>
    </div>
  </ClientOnly>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { useGameProgress } from '~/composables/useGameProgress'
import { useKidAudio } from '~/composables/useKidAudio'

const props = withDefaults(defineProps<{
  defaultOpen?: boolean
}>(), {
  defaultOpen: false,
})

const { language, isNightMode, unlockSticker } = useGameProgress()
const { playSfx } = useKidAudio()

const isEn = computed(() => language.value === 'en')
const isOpen = ref(props.defaultOpen)
const containerRef = ref<HTMLDivElement | null>(null)
const canvasRef = ref<HTMLCanvasElement | null>(null)

const colors = computed(() => [
  { hex: isNightMode.value ? '#c4b5fd' : '#7c3aed', name: 'Grape' },
  { hex: isNightMode.value ? '#38bdf8' : '#0ea5e9', name: 'Sky' },
  { hex: isNightMode.value ? '#fb7185' : '#f43f5e', name: 'Coral' },
  { hex: isNightMode.value ? '#34d399' : '#10b981', name: 'Mint' },
  { hex: isNightMode.value ? '#fde047' : '#f59e0b', name: 'Sunny' },
  { hex: isNightMode.value ? '#f8fafc' : '#1f2937', name: isNightMode.value ? 'Chalk' : 'Ink' },
])

const brushSizes = [
  { value: 3, dot: 6, labelId: 'Tipis', labelEn: 'Thin' },
  { value: 6, dot: 10, labelId: 'Sedang', labelEn: 'Medium' },
  { value: 12, dot: 15, labelId: 'Tebal', labelEn: 'Thick' },
]

const activeColor = ref('#7c3aed')
watch(isNightMode, (dark) => {
  if (dark && (activeColor.value === '#1f2937' || activeColor.value === '#7c3aed')) {
    activeColor.value = '#fde047'
  } else if (!dark && (activeColor.value === '#f8fafc' || activeColor.value === '#fde047')) {
    activeColor.value = '#7c3aed'
  }
}, { immediate: true })
const brushSize = ref(6)
const isEraser = ref(false)
const isDrawing = ref(false)
const hasDrawn = ref(false)

let ctx: CanvasRenderingContext2D | null = null
let lastX = 0
let lastY = 0

function setupCanvas() {
  const canvas = canvasRef.value
  const container = containerRef.value
  if (!canvas || !container || typeof window === 'undefined') return

  const rect = container.getBoundingClientRect()
  const dpr = Math.min(window.devicePixelRatio || 1, 2)

  // Preserve previous drawing if resized
  let prevImage: HTMLCanvasElement | null = null
  if (canvas.width > 0 && canvas.height > 0 && hasDrawn.value) {
    prevImage = document.createElement('canvas')
    prevImage.width = canvas.width
    prevImage.height = canvas.height
    prevImage.getContext('2d')?.drawImage(canvas, 0, 0)
  }

  canvas.width = Math.max(1, Math.floor(rect.width * dpr))
  canvas.height = Math.max(1, Math.floor(rect.height * dpr))

  ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    if (prevImage) {
      ctx.drawImage(prevImage, 0, 0, rect.width, rect.height)
    }
  }
}

function getPointerCoords(e: PointerEvent): { x: number; y: number } {
  const canvas = canvasRef.value
  if (!canvas) return { x: 0, y: 0 }
  const rect = canvas.getBoundingClientRect()
  return {
    x: e.clientX - rect.left,
    y: e.clientY - rect.top,
  }
}

function startDrawing(e: PointerEvent) {
  if (!ctx) setupCanvas()
  if (!ctx || !canvasRef.value) return

  canvasRef.value.setPointerCapture?.(e.pointerId)
  const { x, y } = getPointerCoords(e)
  isDrawing.value = true
  lastX = x
  lastY = y

  if (!hasDrawn.value) {
    hasDrawn.value = true
    unlockSticker('sticker-doodle')
  }

  // Draw initial dot for quick taps
  ctx.save()
  ctx.globalCompositeOperation = isEraser.value ? 'destination-out' : 'source-over'
  ctx.fillStyle = activeColor.value
  ctx.beginPath()
  ctx.arc(x, y, (isEraser.value ? brushSize.value * 2.2 : brushSize.value) / 2, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function draw(e: PointerEvent) {
  if (!isDrawing.value || !ctx) return
  const { x, y } = getPointerCoords(e)

  ctx.save()
  ctx.globalCompositeOperation = isEraser.value ? 'destination-out' : 'source-over'
  ctx.strokeStyle = activeColor.value
  ctx.lineWidth = isEraser.value ? brushSize.value * 2.4 : brushSize.value
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.moveTo(lastX, lastY)
  ctx.lineTo(x, y)
  ctx.stroke()
  ctx.restore()

  lastX = x
  lastY = y
}

function stopDrawing(e: PointerEvent) {
  if (!isDrawing.value) return
  isDrawing.value = false
  canvasRef.value?.releasePointerCapture?.(e.pointerId)
}

function pickColor(hex: string) {
  activeColor.value = hex
  isEraser.value = false
  playSfx('click')
}

function toggleEraser() {
  isEraser.value = !isEraser.value
  playSfx('click')
}

function clearCanvas() {
  const canvas = canvasRef.value
  if (ctx && canvas) {
    ctx.save()
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.restore()
    hasDrawn.value = false
    playSfx('whoosh')
  }
}

async function toggleOpen() {
  isOpen.value = !isOpen.value
  playSfx('click')
  if (isOpen.value) {
    await nextTick()
    setupCanvas()
  }
}

function handleResize() {
  if (isOpen.value) {
    setupCanvas()
  }
}

onMounted(() => {
  if (isOpen.value) {
    nextTick(setupCanvas)
  }
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
.scratchpad-grid {
  background-image: radial-gradient(#cbd5e1 1.3px, transparent 1.3px);
  background-size: 20px 20px;
}

:global(html.dark) .scratchpad-grid {
  background-color: #19213a !important;
  background-image: radial-gradient(rgba(148, 163, 184, 0.3) 1.3px, transparent 1.3px);
}

.pad-enter-active,
.pad-leave-active {
  transition: all 0.25s ease;
}
.pad-enter-from,
.pad-leave-to {
  opacity: 0;
  transform: translateY(-8px) scale(0.98);
}
</style>
