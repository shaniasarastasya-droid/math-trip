<template>
  <!-- Mini-Games Page (/play): Relaxed Matching & Ordering Games with Personal Best -->
  <div class="max-w-5xl mx-auto px-3 sm:px-4 py-5 sm:py-7 space-y-5 sm:space-y-7 pb-10">
    <!-- Colorful Hero + Personal Best Trophy Strip -->
    <section class="kid-card bg-gradient-to-br from-sky-100 via-sunny-50 to-mint-100 border-2 border-sky-300 p-4 sm:p-6 md:p-8">
      <div class="flex flex-col md:flex-row items-center justify-between gap-5 sm:gap-6">
        <div class="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
          <ClientOnly>
            <FloatingMascot
              mood="happy"
              size="lg"
              mode="inline"
              :floating="true"
              :greeting-id="'Ayo main mini-game santai tanpa timer! Coba pecahkan rekor terbaikmu sendiri! 🎮'"
              :greeting-en="'Let us play relaxed timer-free mini-games and beat your own Personal Best! 🎮'"
            />
          </ClientOnly>
          <div class="space-y-1.5">
            <span class="inline-flex items-center gap-1.5 bg-white/90 border border-sky-200 text-sky-700 px-3 py-1 rounded-full text-xs font-black">
              🎮 {{ isEn ? `Grade ${grade} Relaxed Playroom` : `Arena Mini-Game Santai • Kelas ${grade}` }}
            </span>
            <h1 class="text-2xl sm:text-3xl md:text-4xl font-black text-gray-800">
              {{ isEn ? 'Math Mini-Games!' : 'Mini-Game Matematika!' }}
            </h1>
            <p class="text-xs sm:text-sm md:text-base font-bold text-gray-600 max-w-lg">
              {{ isEn
                ? 'No stressful countdown timers — play at your own happy pace and set your Personal Best!'
                : 'Tanpa hitung mundur yang menegangkan — bermainlah dengan santai dan lampaui rekor terbaikmu sendiri!'
              }}
            </p>
          </div>
        </div>

        <!-- Personal Best Summary Box -->
        <ClientOnly>
          <div class="bg-white/90 rounded-2xl border-2 border-sunny-300 p-3.5 sm:p-4 w-full md:w-auto md:min-w-[230px] space-y-2 shadow-xs">
            <p class="text-xs font-black uppercase tracking-wide text-sunny-800 flex items-center gap-1.5">
              <span>🏆</span>
              <span>{{ isEn ? 'Your Personal Best' : 'Rekor Terbaikmu' }}</span>
            </p>
            <div class="flex items-center justify-between text-xs font-extrabold text-gray-700">
              <span>🃏 {{ isEn ? 'Fewest Flips:' : 'Langkah Paling Sedikit:' }}</span>
              <span class="text-grape-700 font-black">
                {{ personalBest.bestMatchMoves !== null ? `${personalBest.bestMatchMoves}×` : '—' }}
              </span>
            </div>
            <div class="flex items-center justify-between text-xs font-extrabold text-gray-700">
              <span>🚂 {{ isEn ? 'Best Train Streak:' : 'Rekor Kereta Urutan:' }}</span>
              <span class="text-coral-600 font-black">{{ personalBest.bestOrderStreak }}×</span>
            </div>
          </div>
        </ClientOnly>
      </div>
    </section>

    <!-- Game Mode Switcher Tabs (clean 2-col on mobile) -->
    <div class="grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-center gap-2.5 sm:gap-3">
      <button
        type="button"
        class="kid-btn text-xs sm:text-sm md:text-base py-2.5 sm:py-3 px-3 sm:px-6 text-center"
        :class="activeGame === 'match'
          ? 'bg-gradient-to-r from-sky-400 to-grape-500 text-white shadow-md'
          : 'bg-white border-2 border-gray-200 text-gray-700 hover:bg-sky-50'"
        @click="switchGame('match')"
      >
        🃏 {{ isEn ? 'Match Cards' : 'Kartu Angka' }}
      </button>

      <button
        type="button"
        class="kid-btn text-xs sm:text-sm md:text-base py-2.5 sm:py-3 px-3 sm:px-6 text-center"
        :class="activeGame === 'order'
          ? 'bg-gradient-to-r from-mint-400 to-sky-500 text-white shadow-md'
          : 'bg-white border-2 border-gray-200 text-gray-700 hover:bg-mint-50'"
        @click="switchGame('order')"
      >
        🚂 {{ isEn ? 'Order Train' : 'Kereta Urutan' }}
      </button>
    </div>

    <!-- Optional Collapsible Mini Scratchpad -->
    <MiniScratchpad />

    <!-- ============================================================ -->
    <!-- MINI-GAME 1: MATH MATCH CARDS (COCOKKAN KARTU PASANGAN)      -->
    <!-- ============================================================ -->
    <ClientOnly>
      <section v-if="activeGame === 'match'" class="kid-card border-2 border-sky-200 bg-white/95 space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-xl md:text-2xl font-black text-gray-800">
              🃏 {{ isEn ? 'Match Every Math Pair!' : 'Cocokkan Pasangan Soal & Jawabannya!' }}
            </h2>
            <p class="text-xs md:text-sm font-bold text-gray-500">
              {{ isEn
                ? 'Flip two cards to match a math expression or concept with its twin!'
                : 'Buka dua kartu untuk menemukan pasangan operasi, pecahan, atau konsep yang cocok!'
              }}
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <span class="px-3 py-1 rounded-full bg-sky-100 text-sky-800 font-black text-xs sm:text-sm">
              🔄 {{ isEn ? 'Moves:' : 'Langkah:' }} {{ matchMoves }}
            </span>
            <span class="px-3 py-1 rounded-full bg-mint-100 text-mint-800 font-black text-xs sm:text-sm">
              ✅ {{ matchedPairsCount }} / 6
            </span>
            <button
              type="button"
              class="min-h-[36px] px-3 py-1 rounded-xl bg-sunny-100 hover:bg-sunny-200 border border-sunny-300 text-sunny-900 font-black text-xs"
              @click="resetMatchGame"
            >
              🔀 {{ isEn ? 'New Deck' : 'Acak Baru' }}
            </button>
          </div>
        </div>

        <!-- Win Celebration Banner -->
        <div
          v-if="matchWon"
          class="rounded-3xl bg-gradient-to-r from-mint-100 via-sunny-100 to-sky-100 border-2 border-mint-400 p-4 sm:p-5 text-center space-y-3 animate-pop"
        >
          <p class="text-4xl">🎉 🏆 🎉</p>
          <h3 class="text-xl sm:text-2xl font-black text-gray-800">
            {{ matchNewBest
              ? (isEn ? 'NEW PERSONAL BEST!' : 'REKOR PRIBADI BARU!')
              : (isEn ? 'All Pairs Matched!' : 'Semua Pasangan Cocok!')
            }}
          </h3>
          <p class="text-xs sm:text-sm md:text-base font-bold text-gray-700">
            {{ isEn
              ? `Finished in ${matchMoves} flips! You earned +${matchLastReward.stars} ⭐ & +${matchLastReward.gems} 💎!`
              : `Selesai dalam ${matchMoves} langkah! Kamu mendapat +${matchLastReward.stars} ⭐ & +${matchLastReward.gems} 💎!`
            }}
          </p>
          <button type="button" class="kid-btn-primary text-sm md:text-base" @click="resetMatchGame">
            🔄 {{ isEn ? 'Play Another Round' : 'Main Ronde Baru' }}
          </button>
        </div>

        <!-- 4x3 Card Grid (3-col mobile, 4-col tablet/desktop) -->
        <div class="grid grid-cols-3 sm:grid-cols-4 gap-2 sm:gap-4">
          <button
            v-for="card in matchCards"
            :key="card.uid"
            type="button"
            class="h-20 sm:h-28 rounded-xl sm:rounded-2xl border-2 font-black text-sm sm:text-xl flex flex-col items-center justify-center p-1.5 sm:p-2 transition-all duration-300 select-none"
            :class="card.matched
              ? 'bg-mint-100 border-mint-400 text-mint-800 scale-95 opacity-85 cursor-default'
              : card.flipped
                ? 'bg-sunny-100 border-sunny-400 text-gray-800 shadow-md scale-[1.03]'
                : 'bg-gradient-to-br from-sky-400 to-grape-500 border-grape-500 text-white shadow-md hover:scale-[1.03] active:scale-95 cursor-pointer'"
            :disabled="card.matched || card.flipped || matchBusy"
            @click="flipCard(card)"
          >
            <template v-if="card.flipped || card.matched">
              <span class="text-xs font-extrabold uppercase tracking-wide opacity-70 mb-0.5">
                {{ card.side === 'q' ? '❓' : '✨' }}
              </span>
              <span class="leading-tight text-center">{{ card.label }}</span>
            </template>
            <template v-else>
              <span class="text-3xl">🌟</span>
            </template>
          </button>
        </div>
      </section>

      <!-- ============================================================ -->
      <!-- MINI-GAME 2: NUMBER ORDER TRAIN (SUSUN URUTAN & POLA)        -->
      <!-- ============================================================ -->
      <section v-else class="kid-card border-2 border-mint-300 bg-white/95 space-y-6">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-xl md:text-2xl font-black text-gray-800">
              🚂 {{ isEn ? 'Build the Number Train!' : 'Susun Gerbong Kereta Angka!' }}
            </h2>
            <p class="text-xs md:text-sm font-bold text-gray-500">
              {{ orderModeHint }}
            </p>
          </div>

          <div class="flex items-center gap-2">
            <span class="px-3.5 py-1.5 rounded-full bg-coral-100 text-coral-700 font-black text-xs sm:text-sm">
              🔥 {{ isEn ? 'Streak:' : 'Beruntun:' }} {{ orderStreak }}×
            </span>
            <span class="px-3.5 py-1.5 rounded-full bg-sunny-100 text-sunny-800 font-black text-xs sm:text-sm">
              🏆 {{ isEn ? 'Best:' : 'Rekor:' }} {{ personalBest.bestOrderStreak }}×
            </span>
          </div>
        </div>

        <!-- Train Track Slots (Already Placed) -->
        <div class="bg-gradient-to-r from-sky-50 via-mint-50 to-sunny-50 rounded-2xl sm:rounded-3xl border-2 border-dashed border-sky-300 p-3 sm:p-5 space-y-3">
          <div class="flex items-center gap-1.5 sm:gap-2 pb-1 justify-center flex-wrap">
            <span class="text-2xl sm:text-4xl">🚂</span>
            <div
              v-for="(slotVal, idx) in orderTarget"
              :key="idx"
              class="w-12 h-12 sm:w-20 sm:h-20 rounded-xl sm:rounded-2xl border-2 flex items-center justify-center font-black text-lg sm:text-2xl transition-all"
              :class="idx < orderPlaced.length
                ? 'bg-mint-400 border-mint-500 text-white shadow-md animate-pop'
                : idx === orderPlaced.length
                  ? 'bg-white border-sunny-400 text-sunny-500 ring-2 sm:ring-4 ring-sunny-200'
                  : 'bg-white/70 border-gray-200 text-gray-300'"
            >
              {{ idx < orderPlaced.length ? orderPlaced[idx] : '?' }}
            </div>
          </div>
          <p class="text-center text-xs font-extrabold text-gray-500">
            {{ isEn
              ? 'Tap the smallest remaining number tile below to attach the next train car!'
              : 'Klik angka paling kecil yang tersisa di bawah untuk menyambung gerbong berikutnya!'
            }}
          </p>
        </div>

        <!-- Gentle Feedback Message -->
        <div
          v-if="orderFeedback"
          class="text-center py-2.5 px-4 rounded-2xl font-black text-xs sm:text-sm animate-pop"
          :class="orderFeedbackType === 'good'
            ? 'bg-mint-100 border-2 border-mint-300 text-mint-800'
            : 'bg-sunny-100 border-2 border-sunny-300 text-sunny-900'"
        >
          {{ orderFeedback }}
        </div>

        <!-- Shuffled Number Tiles to Tap -->
        <div class="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5 py-2">
          <button
            v-for="tile in orderTiles"
            :key="tile.uid"
            type="button"
            class="min-w-[56px] sm:min-w-[72px] h-14 sm:h-16 px-3 sm:px-4 rounded-xl sm:rounded-2xl font-black text-xl sm:text-2xl border-2 transition-all duration-200"
            :class="tile.used
              ? 'opacity-25 scale-90 bg-gray-100 border-gray-200 text-gray-400 cursor-default'
              : wrongTileUid === tile.uid
                ? 'bg-coral-100 border-coral-400 text-coral-700 animate-shake'
                : 'bg-gradient-to-b from-white to-sunny-50 border-sunny-400 text-gray-800 shadow-md hover:scale-105 hover:border-grape-400 active:scale-95 cursor-pointer'"
            :disabled="tile.used || orderRoundDone"
            @click="pickOrderTile(tile)"
          >
            {{ tile.value }}
          </button>
        </div>

        <!-- Next Train Button when finished -->
        <div v-if="orderRoundDone" class="text-center pt-2">
          <button type="button" class="kid-btn-success text-base px-7" @click="generateOrderRound">
            🚂 {{ isEn ? 'Next Number Train!' : 'Kereta Angka Berikutnya!' }}
          </button>
        </div>
      </section>
    </ClientOnly>

    <!-- Back Home -->
    <div class="text-center pt-2">
      <NuxtLink to="/" class="kid-btn bg-white border-2 border-gray-200 text-gray-600 hover:bg-gray-50 text-sm">
        🏠 {{ isEn ? 'Back to Adventure Map' : 'Kembali ke Peta Petualangan' }}
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useGameProgress } from '~/composables/useGameProgress'
import { useKidAudio } from '~/composables/useKidAudio'

const {
  grade,
  language,
  personalBest,
  recordMatchGameWin,
  recordOrderGameStreak,
} = useGameProgress()
const { playSfx } = useKidAudio()

const isEn = computed(() => language.value === 'en')
const activeGame = ref<'match' | 'order'>('match')

function shuffleArr<T>(arr: T[]): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const tmp = copy[i]!
    copy[i] = copy[j]!
    copy[j] = tmp
  }
  return copy
}

function switchGame(mode: 'match' | 'order') {
  activeGame.value = mode
  playSfx('click')
}

// ==================================================
// MINI-GAME 1: MATH MATCH CARDS
// ==================================================
interface MatchCard {
  uid: string
  pairId: number
  side: 'q' | 'a'
  label: string
  flipped: boolean
  matched: boolean
}

const matchCards = ref<MatchCard[]>([])
const matchMoves = ref(0)
const matchBusy = ref(false)
const matchWon = ref(false)
const matchNewBest = ref(false)
const matchLastReward = ref({ stars: 3, gems: 5 })
const flippedBuffer = ref<MatchCard[]>([])

const matchedPairsCount = computed(() =>
  Math.floor(matchCards.value.filter(c => c.matched).length / 2)
)

function buildPairsForGrade(): { q: string; a: string }[] {
  const g = grade.value
  const en = isEn.value

  if (g <= 2) {
    return [
      { q: '3 + 4', a: '7' },
      { q: '9 − 3', a: '6' },
      { q: '5 + 5', a: '10' },
      { q: '8 − 5', a: '3' },
      { q: '🔺', a: en ? '3 sides' : '3 sisi' },
      { q: '1/2', a: en ? 'Half' : 'Setengah' },
    ]
  }
  if (g <= 4) {
    return [
      { q: '6 × 4', a: '24' },
      { q: '36 ÷ 6', a: '6' },
      { q: '1/4', a: en ? 'Quarter' : 'Seperempat' },
      { q: '1 m', a: '100 cm' },
      { q: en ? '1 hour' : '1 jam', a: en ? '60 min' : '60 menit' },
      { q: '7 × 8', a: '56' },
    ]
  }
  return [
    { q: '12 × 5', a: '60' },
    { q: '3/4', a: '75%' },
    { q: '2.5 km', a: '2500 m' },
    { q: '144 ÷ 12', a: '12' },
    { q: '1/2 + 1/2', a: '1' },
    { q: '1.5 L', a: '1500 mL' },
  ]
}

function resetMatchGame() {
  const pairs = buildPairsForGrade()
  const deck: MatchCard[] = []
  pairs.forEach((p, idx) => {
    deck.push({ uid: `q_${idx}_${Math.random()}`, pairId: idx, side: 'q', label: p.q, flipped: false, matched: false })
    deck.push({ uid: `a_${idx}_${Math.random()}`, pairId: idx, side: 'a', label: p.a, flipped: false, matched: false })
  })
  matchCards.value = shuffleArr(deck)
  matchMoves.value = 0
  matchBusy.value = false
  matchWon.value = false
  matchNewBest.value = false
  flippedBuffer.value = []
}

function flipCard(card: MatchCard) {
  if (matchBusy.value || card.flipped || card.matched) return
  playSfx('click')
  card.flipped = true
  flippedBuffer.value.push(card)

  if (flippedBuffer.value.length === 2) {
    matchMoves.value++
    matchBusy.value = true
    const first = flippedBuffer.value[0]!
    const second = flippedBuffer.value[1]!

    if (first.pairId === second.pairId) {
      setTimeout(() => {
        first.matched = true
        second.matched = true
        flippedBuffer.value = []
        matchBusy.value = false
        playSfx('correct')

        if (matchedPairsCount.value === 6) {
          const res = recordMatchGameWin(matchMoves.value)
          matchWon.value = true
          matchNewBest.value = res.isNewBest
          matchLastReward.value = { stars: res.starsEarned, gems: res.gemsEarned }
          playSfx('complete')
        }
      }, 320)
    } else {
      setTimeout(() => {
        first.flipped = false
        second.flipped = false
        flippedBuffer.value = []
        matchBusy.value = false
        playSfx('incorrect')
      }, 750)
    }
  }
}

// ==================================================
// MINI-GAME 2: NUMBER ORDER TRAIN (SUSUN URUTAN & POLA)
// ==================================================
interface OrderTile {
  uid: string
  value: number
  used: boolean
}

const orderTarget = ref<number[]>([])
const orderTiles = ref<OrderTile[]>([])
const orderPlaced = ref<number[]>([])
const orderStreak = ref(0)
const orderRoundDone = ref(false)
const orderFeedback = ref('')
const orderFeedbackType = ref<'good' | 'hint'>('good')
const wrongTileUid = ref<string | null>(null)
const orderStepUsed = ref(2)

const orderModeHint = computed(() =>
  isEn.value
    ? `Sort these 5 numbers in order from SMALLEST to LARGEST (step +${orderStepUsed.value})!`
    : `Susun 5 angka ini dari yang TERKECIL ke TERBESAR (pola lompat +${orderStepUsed.value})!`
)

function generateOrderRound() {
  const g = grade.value
  const stepOptions = g <= 2 ? [1, 2, 3, 5] : g <= 4 ? [3, 4, 5, 6, 10] : [6, 8, 9, 12, 15, 25]
  const step = stepOptions[Math.floor(Math.random() * stepOptions.length)] ?? 2
  const start = Math.floor(Math.random() * (g * 8)) + 1
  const seq = Array.from({ length: 5 }, (_, i) => start + i * step)

  orderStepUsed.value = step
  orderTarget.value = seq
  orderTiles.value = shuffleArr(
    seq.map((val, idx) => ({ uid: `t_${idx}_${Math.random()}`, value: val, used: false }))
  )
  orderPlaced.value = []
  orderRoundDone.value = false
  orderFeedback.value = ''
  wrongTileUid.value = null
}

function pickOrderTile(tile: OrderTile) {
  if (tile.used || orderRoundDone.value) return
  const expected = orderTarget.value[orderPlaced.value.length]

  if (tile.value === expected) {
    tile.used = true
    orderPlaced.value.push(tile.value)
    orderFeedback.value = ''
    playSfx('click')

    if (orderPlaced.value.length === orderTarget.value.length) {
      orderRoundDone.value = true
      orderStreak.value++
      const { isNewBest } = recordOrderGameStreak(orderStreak.value)
      playSfx('complete')
      orderFeedbackType.value = 'good'
      orderFeedback.value = isNewBest
        ? (isEn.value
            ? `🏆 New Personal Best Streak (${orderStreak.value}×)! Choo-choo! +1 ⭐ & +4 💎!`
            : `🏆 Rekor Beruntun Baru (${orderStreak.value}×)! Tut-tut! +1 ⭐ & +4 💎!`)
        : (isEn.value
            ? `🎉 Great Train! Streak ${orderStreak.value}×! +1 ⭐ & +2 💎!`
            : `🎉 Kereta Tersusun Rapi! Beruntun ${orderStreak.value}×! +1 ⭐ & +2 💎!`)
    }
  } else {
    orderStreak.value = 0
    wrongTileUid.value = tile.uid
    playSfx('incorrect')
    orderFeedbackType.value = 'hint'
    orderFeedback.value = isEn.value
      ? `Almost! Look for a smaller number than ${tile.value} to place next! 💡`
      : `Hampir! Cari angka yang lebih kecil dari ${tile.value} untuk gerbong berikutnya ya! 💡`
    setTimeout(() => {
      wrongTileUid.value = null
    }, 500)
  }
}

onMounted(() => {
  resetMatchGame()
  generateOrderRound()
})

watch([grade, language], () => {
  resetMatchGame()
  generateOrderRound()
})
</script>
