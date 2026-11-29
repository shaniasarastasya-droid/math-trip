<template>
  <!-- FloatingMascot: Cute interactive SVG animal companion with smooth floating & click reactions -->
  <div
    :class="[
      mode === 'corner'
        ? 'fixed bottom-20 right-3 md:bottom-4 md:right-4 z-40 pointer-events-none flex flex-col items-end gap-2'
        : 'inline-flex flex-col items-center relative max-w-full'
    ]"
  >
    <!-- Speech Bubble (appears above mascot on click or when custom message is active) -->
    <Transition name="bubble">
      <div
        v-if="showBubble && activeGreeting"
        class="pointer-events-auto relative bg-white/95 backdrop-blur-md border-2 border-sunny-300 shadow-lg rounded-2xl px-3.5 py-2.5 max-w-[min(230px,calc(100vw-2rem))] text-center"
        :class="mode === 'corner' ? 'mr-1' : 'mb-2'"
      >
        <p class="text-xs md:text-sm font-extrabold text-gray-700 leading-snug">
          {{ activeGreeting }}
        </p>
        <div class="flex items-center justify-center gap-2 mt-1.5">
          <button
            type="button"
            class="min-h-[28px] min-w-[28px] px-2 py-0.5 text-[11px] font-extrabold rounded-full bg-sky-100 text-sky-700 hover:bg-sky-200 transition-colors"
            @click.stop="readGreeting"
          >
            🔊 {{ language === 'id' ? 'Dengar' : 'Listen' }}
          </button>
          <button
            v-if="mode === 'corner'"
            type="button"
            class="min-h-[28px] min-w-[28px] px-2 py-0.5 text-[11px] font-bold rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200 transition-colors"
            @click.stop="showBubble = false"
          >
            ✕
          </button>
        </div>
        <!-- Speech bubble pointer -->
        <div
          class="absolute -bottom-2 w-3.5 h-3.5 bg-white border-r-2 border-b-2 border-sunny-300 rotate-45"
          :class="mode === 'corner' ? 'right-6' : 'left-1/2 -translate-x-1/2'"
        />
      </div>
    </Transition>

    <!-- Floating Animal Button -->
    <button
      type="button"
      class="pointer-events-auto relative group focus:outline-none focus:ring-4 focus:ring-sunny-300 rounded-full transition-transform"
      :class="[
        floating ? 'animate-float-gentle' : '',
        isWiggling ? 'animate-wiggle-once' : '',
        sizeClass,
      ]"
      :aria-label="language === 'id' ? 'Sapa maskot hewan' : 'Say hi to animal mascot'"
      @click="handleClick"
    >
      <!-- Soft sunlit aura behind mascot -->
      <span
        class="absolute inset-1 rounded-full bg-gradient-to-tr from-sunny-200/70 via-sky-200/60 to-coral-200/60 blur-md opacity-80 group-hover:opacity-100 transition-opacity pointer-events-none"
      />

      <!-- Cute Inline SVG Animal Character -->
      <svg
        viewBox="0 0 120 120"
        class="relative z-10 w-full h-full drop-shadow-md select-none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <!-- ============ FOX ============ -->
        <g v-if="resolvedAnimal === 'fox'">
          <!-- Ears -->
          <polygon points="24,48 30,14 52,36" fill="#fb7185" stroke="#be123c" stroke-width="2.5" stroke-linejoin="round" />
          <polygon points="30,42 33,22 46,35" fill="#fef08a" />
          <polygon points="96,48 90,14 68,36" fill="#fb7185" stroke="#be123c" stroke-width="2.5" stroke-linejoin="round" />
          <polygon points="90,42 87,22 74,35" fill="#fef08a" />
          <!-- Head -->
          <ellipse cx="60" cy="68" rx="40" ry="34" fill="#fb923c" stroke="#c2410c" stroke-width="2.5" />
          <!-- White Cheeks -->
          <path d="M23,72 Q42,60 60,82 Q78,60 97,72 Q90,100 60,101 Q30,100 23,72 Z" fill="#fffbeb" />
          <!-- Nose -->
          <ellipse cx="60" cy="77" rx="5.5" ry="4" fill="#1f2937" />
        </g>

        <!-- ============ BUNNY ============ -->
        <g v-else-if="resolvedAnimal === 'bunny'">
          <!-- Long Bunny Ears -->
          <ellipse cx="42" cy="28" rx="11" ry="26" transform="rotate(-10 42 28)" fill="#fff1f2" stroke="#f43f5e" stroke-width="2.5" />
          <ellipse cx="42" cy="29" rx="5.5" ry="17" transform="rotate(-10 42 29)" fill="#fda4af" />
          <ellipse cx="78" cy="28" rx="11" ry="26" transform="rotate(10 78 28)" fill="#fff1f2" stroke="#f43f5e" stroke-width="2.5" />
          <ellipse cx="78" cy="29" rx="5.5" ry="17" transform="rotate(10 78 29)" fill="#fda4af" />
          <!-- Head -->
          <circle cx="60" cy="72" r="35" fill="#ffffff" stroke="#fb7185" stroke-width="2.5" />
          <!-- Nose -->
          <ellipse cx="60" cy="75" rx="4.5" ry="3.2" fill="#fb7185" />
        </g>

        <!-- ============ OWL ============ -->
        <g v-else-if="resolvedAnimal === 'owl'">
          <!-- Ear Tufts -->
          <polygon points="26,44 22,22 44,34" fill="#8b5cf6" stroke="#5b21b6" stroke-width="2.5" stroke-linejoin="round" />
          <polygon points="94,44 98,22 76,34" fill="#8b5cf6" stroke="#5b21b6" stroke-width="2.5" stroke-linejoin="round" />
          <!-- Body/Head -->
          <ellipse cx="60" cy="68" rx="38" ry="37" fill="#a78bfa" stroke="#6d28d9" stroke-width="2.5" />
          <!-- Belly / Face Mask -->
          <ellipse cx="60" cy="83" rx="22" ry="18" fill="#ede9fe" />
          <circle cx="45" cy="60" r="14" fill="#ffffff" stroke="#7c3aed" stroke-width="2" />
          <circle cx="75" cy="60" r="14" fill="#ffffff" stroke="#7c3aed" stroke-width="2" />
          <!-- Beak -->
          <polygon points="55,68 65,68 60,78" fill="#facc15" stroke="#ca8a04" stroke-width="2" stroke-linejoin="round" />
        </g>

        <!-- ============ PANDA ============ -->
        <g v-else-if="resolvedAnimal === 'panda'">
          <!-- Round Black Ears -->
          <circle cx="30" cy="36" r="13" fill="#1f2937" />
          <circle cx="90" cy="36" r="13" fill="#1f2937" />
          <!-- Head -->
          <ellipse cx="60" cy="68" rx="39" ry="35" fill="#ffffff" stroke="#374151" stroke-width="2.5" />
          <!-- Eye Patches -->
          <ellipse cx="44" cy="63" rx="11" ry="9" transform="rotate(-15 44 63)" fill="#1f2937" />
          <ellipse cx="76" cy="63" rx="11" ry="9" transform="rotate(15 76 63)" fill="#1f2937" />
          <!-- Nose -->
          <ellipse cx="60" cy="76" rx="5.5" ry="3.8" fill="#1f2937" />
        </g>

        <!-- ============ TURTLE ============ -->
        <g v-else>
          <!-- Shell Peek -->
          <ellipse cx="60" cy="84" rx="42" ry="24" fill="#10b981" stroke="#047857" stroke-width="2.5" />
          <ellipse cx="60" cy="84" rx="32" ry="16" fill="#34d399" />
          <!-- Cute Head -->
          <circle cx="60" cy="62" r="32" fill="#6ee7b7" stroke="#059669" stroke-width="2.5" />
          <!-- Little Forehead Shine -->
          <ellipse cx="48" cy="44" rx="6" ry="3" fill="#d1fae5" opacity="0.8" />
        </g>

        <!-- ============ EYES (Expression-Aware) ============ -->
        <g v-if="effectiveMood === 'celebrating' || isWiggling">
          <!-- Happy curved ^ ^ eyes -->
          <path d="M38,63 Q44,55 50,63" fill="none" :stroke="resolvedAnimal === 'panda' ? '#ffffff' : '#1f2937'" stroke-width="3.5" stroke-linecap="round" />
          <path d="M70,63 Q76,55 82,63" fill="none" :stroke="resolvedAnimal === 'panda' ? '#ffffff' : '#1f2937'" stroke-width="3.5" stroke-linecap="round" />
        </g>
        <g v-else-if="winking">
          <circle cx="44" cy="62" r="5" :fill="resolvedAnimal === 'panda' ? '#ffffff' : '#1f2937'" />
          <circle cx="45.8" cy="60.2" r="1.8" :fill="resolvedAnimal === 'panda' ? '#1f2937' : '#ffffff'" />
          <path d="M70,63 Q76,57 82,63" fill="none" :stroke="resolvedAnimal === 'panda' ? '#ffffff' : '#1f2937'" stroke-width="3.5" stroke-linecap="round" />
        </g>
        <g v-else>
          <circle cx="44" cy="62" r="5.2" :fill="resolvedAnimal === 'panda' ? '#ffffff' : '#1f2937'" />
          <circle cx="45.8" cy="60" r="2" :fill="resolvedAnimal === 'panda' ? '#1f2937' : '#ffffff'" />
          <circle cx="76" cy="62" r="5.2" :fill="resolvedAnimal === 'panda' ? '#ffffff' : '#1f2937'" />
          <circle cx="77.8" cy="60" r="2" :fill="resolvedAnimal === 'panda' ? '#1f2937' : '#ffffff'" />
        </g>

        <!-- Rosy Cheeks -->
        <ellipse cx="32" cy="73" rx="6.5" ry="3.8" fill="#fda4af" opacity="0.7" />
        <ellipse cx="88" cy="73" rx="6.5" ry="3.8" fill="#fda4af" opacity="0.7" />

        <!-- Smile (non-owl) -->
        <path
          v-if="resolvedAnimal !== 'owl'"
          :d="effectiveMood === 'celebrating' ? 'M50,83 Q60,94 70,83' : 'M52,83 Q60,90 68,83'"
          fill="none"
          stroke="#1f2937"
          stroke-width="2.8"
          stroke-linecap="round"
        />

        <!-- ============ EQUIPPED ACCESSORIES ============ -->
        <!-- Star Crown -->
        <g v-if="resolvedAccessory === 'acc-crown'">
          <polygon points="40,34 45,16 54,26 60,12 66,26 75,16 80,34" fill="#facc15" stroke="#ca8a04" stroke-width="2" stroke-linejoin="round" />
          <circle cx="60" cy="24" r="3" fill="#f43f5e" />
        </g>

        <!-- Wizard Hat -->
        <g v-else-if="resolvedAccessory === 'acc-wizard'">
          <ellipse cx="60" cy="34" rx="28" ry="6" fill="#6d28d9" stroke="#4c1d95" stroke-width="2" />
          <polygon points="39,34 60,4 81,34" fill="#7c3aed" stroke="#4c1d95" stroke-width="2" stroke-linejoin="round" />
          <text x="53" y="27" font-size="11" fill="#fde047">★</text>
        </g>

        <!-- Smart Glasses -->
        <g v-else-if="resolvedAccessory === 'acc-glasses'">
          <circle cx="44" cy="62" r="10.5" fill="rgba(224,242,254,0.35)" stroke="#0284c7" stroke-width="2.8" />
          <circle cx="76" cy="62" r="10.5" fill="rgba(224,242,254,0.35)" stroke="#0284c7" stroke-width="2.8" />
          <line x1="54.5" y1="62" x2="65.5" y2="62" stroke="#0284c7" stroke-width="2.8" />
        </g>

        <!-- Cheerful Bow -->
        <g v-else-if="resolvedAccessory === 'acc-bow'">
          <polygon points="60,34 45,24 45,42" fill="#f43f5e" stroke="#be123c" stroke-width="1.8" stroke-linejoin="round" />
          <polygon points="60,34 75,24 75,42" fill="#f43f5e" stroke="#be123c" stroke-width="1.8" stroke-linejoin="round" />
          <circle cx="60" cy="34" r="4.5" fill="#fde047" stroke="#be123c" stroke-width="1.5" />
        </g>

        <!-- Groovy Headphones -->
        <g v-else-if="resolvedAccessory === 'acc-headphones'">
          <path d="M22,60 A38,38 0 0,1 98,60" fill="none" stroke="#0ea5e9" stroke-width="5" stroke-linecap="round" />
          <rect x="14" y="54" width="11" height="20" rx="5" fill="#38bdf8" stroke="#0369a1" stroke-width="2" />
          <rect x="95" y="54" width="11" height="20" rx="5" fill="#38bdf8" stroke="#0369a1" stroke-width="2" />
        </g>

        <!-- Explorer Scarf -->
        <g v-else-if="resolvedAccessory === 'acc-scarf'">
          <path d="M32,94 Q60,106 88,94 L85,104 Q60,114 35,104 Z" fill="#10b981" stroke="#047857" stroke-width="2" />
          <rect x="66" y="99" width="11" height="16" rx="3" fill="#34d399" stroke="#047857" stroke-width="2" />
        </g>
      </svg>

      <!-- Mini floating mood sparkle -->
      <span
        v-if="moodBadge"
        class="absolute -top-1 -right-1 text-base md:text-lg z-20 animate-sparkle pointer-events-none"
      >
        {{ moodBadge }}
      </span>
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { MascotAnimal, MascotMood } from '~~/shared/types/math'
import { useGameProgress } from '~/composables/useGameProgress'
import { useKidAudio } from '~/composables/useKidAudio'

const props = withDefaults(defineProps<{
  animal?: MascotAnimal
  accessory?: string | null
  mood?: MascotMood
  size?: 'sm' | 'md' | 'lg' | 'xl'
  mode?: 'inline' | 'corner'
  floating?: boolean
  greetingId?: string
  greetingEn?: string
  showInitialBubble?: boolean
}>(), {
  mood: 'happy',
  size: 'md',
  mode: 'inline',
  floating: true,
  showInitialBubble: false,
})

const { equippedMascot, equippedAccessory, language } = useGameProgress()
const { playSfx, speak } = useKidAudio()

const resolvedAnimal = computed<MascotAnimal>(() => props.animal ?? equippedMascot.value)
const resolvedAccessory = computed<string | null>(() =>
  props.accessory !== undefined ? props.accessory : equippedAccessory.value
)

const isWiggling = ref(false)
const winking = ref(false)
const showBubble = ref(props.showInitialBubble)
const clickIndex = ref(0)

const cheersId = [
  'Halo! Yuk kita berhitung bersama! ✨',
  'Kamu hebat sekali hari ini! Terus semangat ya! 🌟',
  'Kalau ada soal sulit, pakai tombol petunjuk ya! 💡',
  'Kumpulkan berlian untuk membuka aksesori lucu di Toko Hadiah! 💎',
  'Pelan-pelan saja, belajar matematika itu seru! 🚀',
]

const cheersEn = [
  'Hi there! Let us explore math together! ✨',
  'You are doing awesome today! Keep shining! 🌟',
  'Need help on a tricky question? Tap the hint button! 💡',
  'Collect gems to unlock cute buddies & accessories in the Shop! 💎',
  'Take your time — math adventures are super fun! 🚀',
]

const activeGreeting = computed(() => {
  if (clickIndex.value === 0 && (props.greetingId || props.greetingEn)) {
    return language.value === 'id'
      ? (props.greetingId || props.greetingEn || '')
      : (props.greetingEn || props.greetingId || '')
  }
  const pool = language.value === 'id' ? cheersId : cheersEn
  return pool[clickIndex.value % pool.length] ?? ''
})

const effectiveMood = computed<MascotMood>(() => props.mood)

const moodBadge = computed(() => {
  if (isWiggling.value) return '✨'
  switch (props.mood) {
    case 'celebrating': return '🎉'
    case 'encouraging': return '💖'
    case 'thinking': return '💡'
    case 'waving': return '⭐'
    default: return ''
  }
})

const sizeClass = computed(() => {
  switch (props.size) {
    case 'sm': return 'w-14 h-14'
    case 'md': return 'w-20 h-20'
    case 'lg': return 'w-28 h-28'
    case 'xl': return 'w-36 h-36'
    default: return 'w-20 h-20'
  }
})

function handleClick() {
  playSfx('star')
  isWiggling.value = true
  winking.value = !winking.value
  clickIndex.value++
  showBubble.value = true

  setTimeout(() => {
    isWiggling.value = false
  }, 600)
}

function readGreeting() {
  if (activeGreeting.value) {
    speak(activeGreeting.value, language.value)
  }
}
</script>

<style scoped>
.bubble-enter-active,
.bubble-leave-active {
  transition: all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.bubble-enter-from,
.bubble-leave-to {
  opacity: 0;
  transform: translateY(8px) scale(0.92);
}
</style>
