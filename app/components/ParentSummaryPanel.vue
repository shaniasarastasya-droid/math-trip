<template>
  <!-- ParentSummaryPanel: Parent/Teacher overview behind a gate -->
  <div class="max-w-3xl mx-auto px-4 py-8 space-y-8">
    <!-- Parent Gate -->
    <div v-if="!isUnlocked" class="kid-card text-center space-y-6 max-w-md mx-auto">
      <div class="text-5xl">🔐</div>
      <h2 class="text-xl font-black text-gray-700">Area Orang Tua / Guru</h2>
      <p class="text-gray-500">Selesaikan soal ini untuk masuk:</p>

      <div class="bg-grape-50 rounded-2xl p-6">
        <p class="text-2xl font-black text-grape-700">{{ gateA }} × {{ gateB }} = ?</p>
        <input
          v-model="gateAnswer"
          type="number"
          class="mt-4 w-32 text-center text-2xl font-bold border-2 border-grape-200 rounded-xl p-3
                 focus:border-grape-500 focus:outline-none"
          placeholder="?"
          @keyup.enter="checkGate"
        />
      </div>

      <button class="kid-btn-primary" @click="checkGate">
        🔓 Buka
      </button>
      <p v-if="gateError" class="text-coral-500 text-sm font-semibold">
        Jawaban salah, coba lagi!
      </p>
    </div>

    <!-- Summary Content (after gate) -->
    <template v-if="isUnlocked">
      <div class="text-center">
        <h1 class="text-3xl font-black text-gray-800">📊 Ringkasan Belajar</h1>
        <p class="text-gray-500 mt-1">Kelas {{ grade }} — Terakhir bermain: {{ lastPlayedFormatted }}</p>
      </div>

      <!-- Overall Stats -->
      <div class="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div class="kid-card text-center">
          <span class="text-3xl">⭐</span>
          <p class="text-2xl font-black text-sunny-500">{{ stars }}</p>
          <p class="text-xs text-gray-400">Bintang</p>
        </div>
        <div class="kid-card text-center">
          <span class="text-3xl">💎</span>
          <p class="text-2xl font-black text-grape-500">{{ gems }}</p>
          <p class="text-xs text-gray-400">Permata</p>
        </div>
        <div class="kid-card text-center">
          <span class="text-3xl">📖</span>
          <p class="text-2xl font-black text-mint-600">{{ completedLessonsCount }}</p>
          <p class="text-xs text-gray-400">Materi Dibaca</p>
        </div>
        <div class="kid-card text-center">
          <span class="text-3xl">🎯</span>
          <p class="text-2xl font-black text-sky-600">{{ overallAccuracy }}%</p>
          <p class="text-xs text-gray-400">Ketepatan</p>
        </div>
        <div class="kid-card text-center">
          <span class="text-3xl">🔥</span>
          <p class="text-2xl font-black text-coral-500">{{ bestStreak }}</p>
          <p class="text-xs text-gray-400">Rekor Beruntun</p>
        </div>
      </div>

      <!-- Per-Topic Accuracy -->
      <div class="kid-card">
        <h3 class="font-bold text-lg text-gray-700 mb-4">📈 Ketepatan per Topik</h3>
        <div class="space-y-3">
          <div v-for="topic in topicStats" :key="topic.topic" class="flex items-center gap-3">
            <span class="text-xl w-8 text-center">{{ topicEmoji(topic.topic) }}</span>
            <span class="font-semibold text-gray-600 w-28 text-sm">{{ topicLabel(topic.topic) }}</span>
            <div class="progress-bar flex-1">
              <div
                class="progress-fill"
                :class="getAccuracyColor(topic.correct / topic.total)"
                :style="{ width: `${Math.round((topic.correct / topic.total) * 100)}%` }"
              ></div>
            </div>
            <span class="text-sm font-bold text-gray-500 w-20 text-right">
              {{ topic.correct }}/{{ topic.total }}
              ({{ Math.round((topic.correct / topic.total) * 100) }}%)
            </span>
          </div>
          <p v-if="topicStats.length === 0" class="text-gray-400 text-sm text-center py-4">
            Belum ada data. Ayo mulai bermain! 🎮
          </p>
        </div>
      </div>

      <!-- Weak Spots -->
      <div v-if="weakTopics.length > 0" class="kid-card border-coral-200">
        <h3 class="font-bold text-lg text-coral-600 mb-3">⚠️ Perlu Latihan Lagi</h3>
        <div class="flex flex-wrap gap-2">
          <span
            v-for="w in weakTopics"
            :key="w.topic"
            class="bg-coral-100 text-coral-700 px-3 py-1 rounded-full text-sm font-semibold"
          >
            {{ topicEmoji(w.topic) }} {{ topicLabel(w.topic) }}
          </span>
        </div>
      </div>

      <!-- Badges -->
      <div class="kid-card">
        <h3 class="font-bold text-lg text-gray-700 mb-4">🏅 Lencana Diraih</h3>
        <div class="flex flex-wrap gap-4">
          <div
            v-for="badge in earnedBadges"
            :key="badge.id"
            class="text-center w-20"
          >
            <span class="text-3xl">{{ badge.emoji }}</span>
            <p class="text-xs font-bold text-gray-600 mt-1">{{ badge.name }}</p>
          </div>
          <p v-if="earnedBadges.length === 0" class="text-gray-400 text-sm">
            Belum ada lencana. Terus bermain untuk mendapatkannya! 🌟
          </p>
        </div>
      </div>

      <!-- TiDB Cloud Database & Synchronization Card -->
      <div class="kid-card border-sky-200 bg-gradient-to-r from-sky-50/60 to-white space-y-4">
        <div class="flex items-center justify-between flex-wrap gap-2">
          <div class="flex items-center gap-2">
            <span class="text-2xl">☁️</span>
            <h3 class="font-bold text-lg text-gray-800">Database TiDB Cloud</h3>
          </div>
          <span
            class="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full border"
            :class="cloudStatus.connected ? 'bg-mint-100 text-mint-700 border-mint-300' : 'bg-gray-100 text-gray-500 border-gray-200'"
          >
            <span class="w-2 h-2 rounded-full" :class="cloudStatus.connected ? 'bg-mint-500 animate-pulse' : 'bg-gray-400'"></span>
            <span>{{ cloudStatus.connected ? 'Terhubung (AWS Serverless)' : 'Memeriksa TiDB...' }}</span>
          </span>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          <!-- Player Info -->
          <div class="bg-white p-3.5 rounded-2xl border border-gray-200 space-y-2">
            <span class="text-xs font-black text-gray-400 uppercase tracking-wider block">ID Pemain (Unik):</span>
            <div class="flex items-center gap-2">
              <code class="bg-gray-100 text-grape-700 font-mono text-sm px-2.5 py-1 rounded-lg select-all">
                {{ playerId }}
              </code>
              <span class="text-xs text-gray-400">Gunakan ID ini untuk sinkron di perangkat lain</span>
            </div>

            <div class="pt-2">
              <label class="text-xs font-bold text-gray-500 block mb-1">Nama Petualang:</label>
              <input
                v-model="playerName"
                type="text"
                class="w-full text-sm font-bold border border-gray-300 rounded-xl px-3 py-1.5 focus:border-sky-500 focus:outline-none"
                placeholder="Nama anak / siswa"
              />
            </div>
          </div>

          <!-- Cloud Sync Actions -->
          <div class="bg-white p-3.5 rounded-2xl border border-gray-200 space-y-3 flex flex-col justify-between">
            <div>
              <span class="text-xs font-black text-gray-400 uppercase tracking-wider block mb-1">Sinkronisasi Cloud:</span>
              <p class="text-xs text-gray-500">
                Terakhir disinkronkan: <strong>{{ lastCloudSync || 'Belum tersinkron' }}</strong>
              </p>
            </div>

            <div class="flex items-center gap-2">
              <button
                class="kid-btn-sky text-xs py-2 px-4 flex-1 justify-center"
                :disabled="isSyncing"
                @click="manualSync"
              >
                <span>{{ isSyncing ? '⏳ Menyimpan...' : '☁️ Simpan ke Cloud' }}</span>
              </button>
            </div>

            <!-- Restore from another ID -->
            <div class="pt-2 border-t border-gray-100 flex items-center gap-2">
              <input
                v-model="restoreIdInput"
                type="text"
                class="text-xs border border-gray-200 rounded-xl px-2.5 py-1.5 flex-1 focus:outline-none focus:border-grape-400 font-mono"
                placeholder="Masukkan ID perangkat lain..."
              />
              <button
                class="kid-btn bg-gray-100 text-gray-700 hover:bg-gray-200 text-xs py-1.5 px-3 rounded-xl font-bold whitespace-nowrap"
                @click="restoreProgress"
              >
                📥 Pulihkan
              </button>
            </div>
            <p v-if="restoreMsg" class="text-xs font-bold" :class="restoreMsgColor">
              {{ restoreMsg }}
            </p>
          </div>
        </div>
      </div>

      <!-- Actions -->
      <div class="flex flex-wrap gap-4 justify-center">
        <button class="kid-btn-primary" @click="exportData">
          📤 Ekspor Data
        </button>
        <button class="kid-btn-coral" @click="confirmReset">
          🗑️ Reset Semua
        </button>
        <NuxtLink to="/" class="kid-btn-sky">
          🏠 Kembali
        </NuxtLink>
      </div>

      <!-- Reset Confirmation -->
      <div v-if="showResetConfirm" class="kid-card border-coral-300 text-center space-y-4">
        <p class="font-bold text-coral-600">Yakin ingin menghapus semua data?</p>
        <p class="text-sm text-gray-500">Tindakan ini tidak bisa dibatalkan!</p>
        <div class="flex gap-3 justify-center">
          <button class="kid-btn-coral" @click="doReset">Ya, Reset</button>
          <button class="kid-btn bg-gray-200 text-gray-600" @click="showResetConfirm = false">Batal</button>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useGameProgress } from '~/composables/useGameProgress'
import type { MathTopic, TopicAccuracy } from '~~/shared/types/math'

const {
  progress, grade, stars, gems, getOverallAccuracy, getWeakTopics,
  getEarnedBadges, resetProgress, exportProgress, getCompletedLessonsCount,
  playerId, playerName, cloudSyncStatus, lastCloudSync, syncToCloud, loadFromCloud,
} = useGameProgress()

const completedLessonsCount = computed(() => getCompletedLessonsCount())
const isSyncing = ref(false)
const restoreIdInput = ref('')
const restoreMsg = ref('')
const restoreMsgColor = ref('text-sky-600')

// Cloud Connection Health
const cloudStatus = ref({
  connected: false,
  cluster: '',
  playersCount: 0,
})

async function checkCloudStatus() {
  try {
    const res = await $fetch<any>('/api/db/status')
    if (res?.status === 'connected') {
      cloudStatus.value = {
        connected: true,
        cluster: res.cluster || 'MathTrip',
        playersCount: res.playersCount || 0,
      }
    }
  } catch {
    cloudStatus.value.connected = false
  }
}

onMounted(() => {
  checkCloudStatus()
})

async function manualSync() {
  isSyncing.value = true
  const ok = await syncToCloud()
  isSyncing.value = false
  if (ok) {
    restoreMsg.value = '✓ Berhasil disimpan ke TiDB Cloud!'
    restoreMsgColor.value = 'text-mint-600'
    checkCloudStatus()
  } else {
    restoreMsg.value = 'Gagal menyimpan ke cloud, periksa internet.'
    restoreMsgColor.value = 'text-coral-500'
  }
  setTimeout(() => { restoreMsg.value = '' }, 4000)
}

async function restoreProgress() {
  if (!restoreIdInput.value.trim()) return
  isSyncing.value = true
  const ok = await loadFromCloud(restoreIdInput.value.trim())
  isSyncing.value = false
  if (ok) {
    restoreMsg.value = '✓ Progres berhasil dipulihkan dari TiDB Cloud!'
    restoreMsgColor.value = 'text-mint-600'
    restoreIdInput.value = ''
  } else {
    restoreMsg.value = 'ID Pemain tidak ditemukan di TiDB Cloud.'
    restoreMsgColor.value = 'text-coral-500'
  }
  setTimeout(() => { restoreMsg.value = '' }, 5000)
}

// Parent Gate
const isUnlocked = ref(false)
const gateA = ref(7)
const gateB = ref(8)
const gateAnswer = ref('')
const gateError = ref(false)

onMounted(() => {
  gateA.value = Math.floor(Math.random() * 5) + 6  // 6-10
  gateB.value = Math.floor(Math.random() * 5) + 6  // 6-10
})

function checkGate() {
  if (parseInt(gateAnswer.value) === gateA.value * gateB.value) {
    isUnlocked.value = true
    gateError.value = false
  } else {
    gateError.value = true
  }
}

// Summary Data
const overallAccuracy = computed(() => getOverallAccuracy())
const bestStreak = computed(() => progress.value.bestStreak)
const weakTopics = computed(() => getWeakTopics())
const earnedBadges = computed(() => getEarnedBadges())

const topicStats = computed((): TopicAccuracy[] => {
  return Object.values(progress.value.topicAccuracy).filter(t => t.total > 0)
})

const lastPlayedFormatted = computed(() => {
  if (!progress.value.lastPlayed) return 'Belum pernah'
  return new Date(progress.value.lastPlayed).toLocaleDateString('id-ID', {
    day: 'numeric', month: 'long', year: 'numeric',
  })
})

// Topic helpers
function topicEmoji(topic: MathTopic | string): string {
  const map: Record<string, string> = {
    'counting': '🔢',
    'place-value': '🧱',
    'addition': '➕',
    'subtraction': '➖',
    'multiplication': '✖️',
    'division': '➗',
    'fractions': '🍕',
    'geometry': '📐',
    'patterns': '🔮',
    'measurement': '📏',
  }
  return map[topic] || '📚'
}

function topicLabel(topic: MathTopic | string): string {
  const map: Record<string, string> = {
    'counting': 'Berhitung',
    'place-value': 'Nilai Tempat',
    'addition': 'Penjumlahan',
    'subtraction': 'Pengurangan',
    'multiplication': 'Perkalian',
    'division': 'Pembagian',
    'fractions': 'Pecahan',
    'geometry': 'Geometri',
    'patterns': 'Pola',
    'measurement': 'Pengukuran',
  }
  return map[topic] || topic
}

function getAccuracyColor(ratio: number): string {
  if (ratio >= 0.8) return 'bg-gradient-to-r from-mint-400 to-mint-500'
  if (ratio >= 0.6) return 'bg-gradient-to-r from-sunny-300 to-sunny-400'
  return 'bg-gradient-to-r from-coral-300 to-coral-400'
}

// Actions
const showResetConfirm = ref(false)

function confirmReset() {
  showResetConfirm.value = true
}

function doReset() {
  resetProgress()
  showResetConfirm.value = false
  isUnlocked.value = false
}

function exportData() {
  const data = exportProgress()
  const blob = new Blob([data], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `mathquest-progress-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(url)
}
</script>
