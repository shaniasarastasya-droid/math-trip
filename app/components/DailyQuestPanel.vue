<template>
  <!-- DailyQuestPanel: 3 light daily missions with client-safe claimable rewards -->
  <section class="kid-card bg-gradient-to-br from-sunny-50 via-white to-coral-50 border-2 border-sunny-300 space-y-4">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="flex items-center gap-2.5">
        <span class="text-3xl animate-bounce-slow">🎯</span>
        <div>
          <h2 class="font-black text-xl md:text-2xl text-gray-800">
            {{ isEn ? 'Daily Quests' : 'Tantangan Harian' }}
          </h2>
          <p class="text-xs md:text-sm font-bold text-gray-500">
            {{ isEn
              ? 'Finish fun little missions today to claim extra stars & gems!'
              : 'Selesaikan misi ringan hari ini untuk klaim bintang & berlian bonus!'
            }}
          </p>
        </div>
      </div>

      <span class="inline-flex items-center gap-1.5 bg-sunny-200/80 text-sunny-800 px-3.5 py-1.5 rounded-full text-xs font-black">
        <span>✨</span>
        <span>{{ claimedCount }} / {{ DAILY_QUESTS.length }} {{ isEn ? 'Claimed' : 'Diklaim' }}</span>
      </span>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-3.5">
      <div
        v-for="quest in DAILY_QUESTS"
        :key="quest.id"
        class="rounded-2xl p-4 border-2 flex flex-col justify-between gap-3 transition-all"
        :class="isClaimed(quest.id)
          ? 'bg-mint-50/90 border-mint-300'
          : isReadyToClaim(quest.id, quest.target)
            ? 'bg-sunny-100/80 border-sunny-400 shadow-md ring-2 ring-sunny-300/60'
            : 'bg-white border-gray-200/80'"
      >
        <div class="space-y-2.5">
          <div class="flex items-start justify-between gap-2">
            <span class="text-2xl">{{ quest.emoji }}</span>
            <span class="inline-flex items-center gap-1 text-xs font-black bg-grape-100 text-grape-700 px-2.5 py-1 rounded-full">
              +{{ quest.rewardStars }}⭐ +{{ quest.rewardGems }}💎
            </span>
          </div>

          <p class="font-extrabold text-sm text-gray-800 leading-snug">
            {{ isEn ? quest.title : quest.titleId }}
          </p>

          <!-- Progress Bar -->
          <div class="space-y-1">
            <div class="h-3 bg-gray-100 rounded-full overflow-hidden border border-gray-200/70">
              <div
                class="h-full rounded-full transition-all duration-500"
                :class="isClaimed(quest.id) ? 'bg-mint-400' : 'bg-gradient-to-r from-sunny-400 to-coral-400'"
                :style="{ width: `${getPercent(quest.id, quest.target)}%` }"
              />
            </div>
            <div class="flex justify-between text-[11px] font-bold text-gray-500">
              <span>{{ Math.min(getCurrent(quest.id), quest.target) }} / {{ quest.target }}</span>
              <span class="text-grape-600">+{{ quest.rewardXp }} XP</span>
            </div>
          </div>
        </div>

        <!-- Claim / Status Button -->
        <button
          v-if="isReadyToClaim(quest.id, quest.target) && !isClaimed(quest.id)"
          type="button"
          class="kid-btn-warning text-sm py-2 px-3 w-full animate-pop"
          @click="handleClaim(quest.id)"
        >
          🎁 {{ isEn ? 'Claim Reward!' : 'Klaim Hadiah!' }}
        </button>

        <div
          v-else-if="isClaimed(quest.id)"
          class="text-center py-2 px-3 rounded-xl bg-mint-200/70 text-mint-800 text-xs font-black"
        >
          ✅ {{ isEn ? 'Reward Claimed!' : 'Hadiah Diklaim!' }}
        </div>

        <div
          v-else
          class="text-center py-2 px-3 rounded-xl bg-gray-100 text-gray-500 text-xs font-bold"
        >
          🚀 {{ isEn ? 'Keep playing!' : 'Ayo selesaikan!' }}
        </div>
      </div>
    </div>

    <!-- Cheerful toast when claimed -->
    <Transition name="fade">
      <div
        v-if="justClaimedText"
        class="text-center bg-mint-100 border-2 border-mint-300 text-mint-800 font-black text-sm py-2.5 px-4 rounded-2xl animate-pop"
      >
        🎉 {{ justClaimedText }}
      </div>
    </Transition>
  </section>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { DAILY_QUESTS } from '~/data/shop'
import { useGameProgress } from '~/composables/useGameProgress'
import { useKidAudio } from '~/composables/useKidAudio'

const {
  language,
  getDailyQuestProgress,
  isDailyQuestClaimed,
  claimDailyQuest,
} = useGameProgress()
const { playSfx } = useKidAudio()

const isEn = computed(() => language.value === 'en')
const justClaimedReward = ref<{ stars: number; gems: number; xp: number } | null>(null)
const justClaimedText = computed(() => {
  const r = justClaimedReward.value
  if (!r) return ''
  return isEn.value
    ? `Awesome! You received +${r.stars} ⭐, +${r.gems} 💎, and +${r.xp} XP!`
    : `Hore! Kamu mendapat +${r.stars} ⭐, +${r.gems} 💎, dan +${r.xp} XP!`
})

const claimedCount = computed(() =>
  DAILY_QUESTS.filter(q => isDailyQuestClaimed(q.id)).length
)

function getCurrent(id: string): number {
  return getDailyQuestProgress(id)
}

function getPercent(id: string, target: number): number {
  return Math.min(100, Math.round((getCurrent(id) / target) * 100))
}

function isReadyToClaim(id: string, target: number): boolean {
  return getCurrent(id) >= target
}

function isClaimed(id: string): boolean {
  return isDailyQuestClaimed(id)
}

function handleClaim(id: string) {
  const reward = claimDailyQuest(id)
  if (reward) {
    playSfx('complete')
    justClaimedReward.value = reward
    setTimeout(() => {
      justClaimedReward.value = null
    }, 3500)
  }
}
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
