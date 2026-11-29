<template>
  <!-- Reward Shop & Student Collection (/shop): Animal Mascots, Accessories & Badges -->
  <div class="max-w-5xl mx-auto px-3 sm:px-4 py-5 sm:py-7 space-y-6 sm:space-y-8 pb-10">
    <!-- Colorful Hero + Live Mascot Dressing Room -->
    <section class="kid-card bg-gradient-to-br from-sunny-100/90 via-white to-grape-100/80 border-2 border-sunny-300 p-4 sm:p-6 md:p-8">
      <div class="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        <!-- Left: Info & Balance -->
        <div class="md:col-span-7 space-y-3 text-center md:text-left">
          <span class="inline-flex items-center gap-1.5 bg-sunny-200 text-sunny-800 px-3.5 py-1 rounded-full text-xs font-black">
            🛍️ {{ isEn ? 'Student Reward Boutique' : 'Toko Hadiah & Koleksi Siswa' }}
          </span>
          <h1 class="text-3xl md:text-4xl font-black bg-gradient-to-r from-grape-600 via-coral-500 to-sky-600 bg-clip-text text-transparent">
            {{ isEn ? 'Customize Your Buddy!' : 'Dandani Maskot & Koleksimu!' }}
          </h1>
          <p class="text-sm md:text-base font-bold text-gray-600 leading-relaxed">
            {{ isEn
              ? 'Spend your shiny gems to adopt cute animal friends, wear fun accessories, and collect exclusive badges!'
              : 'Tukarkan berlian yang sudah kamu kumpulkan untuk membuka teman hewan lucu, aksesori keren, dan lencana spesial!'
            }}
          </p>

          <!-- Gem & Star Balance Pills -->
          <ClientOnly>
            <div class="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-1">
              <div class="inline-flex items-center gap-2 bg-grape-100 border-2 border-grape-300 text-grape-800 px-4 py-2 rounded-2xl font-black text-base shadow-xs">
                <span class="text-xl">💎</span>
                <span>{{ gems }} {{ isEn ? 'Gems' : 'Berlian' }}</span>
              </div>
              <div class="inline-flex items-center gap-2 bg-sunny-100 border-2 border-sunny-300 text-sunny-800 px-4 py-2 rounded-2xl font-black text-base shadow-xs">
                <span class="text-xl">⭐</span>
                <span>{{ stars }} {{ isEn ? 'Stars' : 'Bintang' }}</span>
              </div>
            </div>
          </ClientOnly>
        </div>

        <!-- Right: Live Floating Mascot Preview -->
        <div class="md:col-span-5 flex flex-col items-center justify-center bg-white/85 rounded-3xl p-5 border-2 border-white shadow-inner space-y-2">
          <ClientOnly>
            <FloatingMascot
              size="xl"
              mood="celebrating"
              mode="inline"
              :floating="true"
              :greeting-id="'Wah, gayaku keren sekali! Ayo pilih aksesori favoritmu! ✨'"
              :greeting-en="'Whoa, I look super cool! Pick your favorite accessory! ✨'"
            />
            <p class="text-xs font-black text-grape-700">
              {{ isEn ? 'Your Active Companion' : 'Maskot Aktifmu Saat Ini' }}
            </p>
            <button
              v-if="equippedAccessory"
              type="button"
              class="min-h-[32px] text-xs font-extrabold text-gray-500 hover:text-coral-600 underline"
              @click="removeAccessory"
            >
              {{ isEn ? 'Remove accessory' : 'Lepas aksesori' }}
            </button>
          </ClientOnly>
        </div>
      </div>
    </section>

    <!-- Feedback Toast -->
    <Transition name="fade">
      <div
        v-if="toastMessage"
        class="text-center py-3 px-5 rounded-2xl font-black text-sm border-2 shadow-sm animate-pop"
        :class="toastError
          ? 'bg-coral-50 border-coral-300 text-coral-700'
          : 'bg-mint-100 border-mint-300 text-mint-800'"
      >
        {{ toastMessage }}
      </div>
    </Transition>

    <!-- Category Tabs (clean 2x2 grid on phones, horizontal row on tablet/desktop) -->
    <div class="grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-center gap-2 sm:gap-3">
      <button
        type="button"
        class="kid-btn text-xs sm:text-sm md:text-base py-2.5 px-3 sm:px-5 text-center"
        :class="activeTab === 'stickers'
          ? 'bg-gradient-to-r from-sunny-400 to-coral-400 text-white shadow-md'
          : 'bg-white border-2 border-gray-200 text-gray-700 hover:bg-sunny-50'"
        @click="switchTab('stickers')"
      >
        🌟 {{ isEn ? `Stickers (${unlockedStickers.length}/${ALL_STICKERS.length})` : `Sticker (${unlockedStickers.length}/${ALL_STICKERS.length})` }}
      </button>

      <button
        type="button"
        class="kid-btn text-xs sm:text-sm md:text-base py-2.5 px-3 sm:px-5 text-center"
        :class="activeTab === 'mascot'
          ? 'bg-gradient-to-r from-coral-400 to-sunny-400 text-white shadow-md'
          : 'bg-white border-2 border-gray-200 text-gray-700 hover:bg-coral-50'"
        @click="switchTab('mascot')"
      >
        🦊 {{ isEn ? 'Buddies' : 'Teman Hewan' }}
      </button>

      <button
        type="button"
        class="kid-btn text-xs sm:text-sm md:text-base py-2.5 px-3 sm:px-5 text-center"
        :class="activeTab === 'accessory'
          ? 'bg-gradient-to-r from-sky-400 to-grape-500 text-white shadow-md'
          : 'bg-white border-2 border-gray-200 text-gray-700 hover:bg-sky-50'"
        @click="switchTab('accessory')"
      >
        👑 {{ isEn ? 'Accessories' : 'Aksesori' }}
      </button>

      <button
        type="button"
        class="kid-btn text-xs sm:text-sm md:text-base py-2.5 px-3 sm:px-5 text-center"
        :class="activeTab === 'badge'
          ? 'bg-gradient-to-r from-mint-400 to-sky-500 text-white shadow-md'
          : 'bg-white border-2 border-gray-200 text-gray-700 hover:bg-mint-50'"
        @click="switchTab('badge')"
      >
        🏅 {{ isEn ? 'Badges' : 'Lencana' }}
      </button>
    </div>

    <!-- ============ TAB 0: STICKER ALBUM ============ -->
    <ClientOnly>
      <section v-if="activeTab === 'stickers'" class="space-y-5">
        <div class="kid-card bg-gradient-to-r from-sunny-50 via-white to-coral-50 border-2 border-sunny-300 flex flex-col sm:flex-row items-center justify-between gap-3 p-5">
          <div class="space-y-1 text-center sm:text-left">
            <h2 class="text-xl md:text-2xl font-black text-gray-800">
              📒 {{ isEn ? 'My Sticker Album' : 'Album Sticker Petualanganku' }}
            </h2>
            <p class="text-xs sm:text-sm font-bold text-gray-600">
              {{ isEn
                ? 'Collect shiny stickers by exploring lessons, drawing on the scratchpad, playing mini-games, and sharing your mood!'
                : 'Kumpulkan semua sticker berkilau dengan membaca materi, menggambar di papan coretan, main mini-game, dan cek mood!'
              }}
            </p>
          </div>
          <span class="px-4 py-2 rounded-2xl bg-sunny-200 text-sunny-900 font-black text-sm whitespace-nowrap">
            ⭐ {{ unlockedStickers.length }} / {{ ALL_STICKERS.length }}
          </span>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          <button
            v-for="sticker in ALL_STICKERS"
            :key="sticker.id"
            type="button"
            class="kid-card border-2 text-center p-4 flex flex-col items-center justify-between gap-2.5 transition-all"
            :class="unlockedStickers.includes(sticker.id)
              ? `bg-gradient-to-br ${sticker.colorClass} hover:scale-105 active:scale-95 cursor-pointer`
              : 'bg-gray-50 border-dashed border-gray-300 opacity-75 cursor-default'"
            @click="tapSticker(sticker)"
          >
            <div class="w-full flex justify-end">
              <span
                class="text-[11px] font-black px-2 py-0.5 rounded-full"
                :class="unlockedStickers.includes(sticker.id)
                  ? 'bg-mint-500 text-white'
                  : 'bg-gray-200 text-gray-600'"
              >
                {{ unlockedStickers.includes(sticker.id)
                  ? (isEn ? '✓ Owned' : '✓ Dimiliki')
                  : (isEn ? '🔒 Locked' : '🔒 Terkunci')
                }}
              </span>
            </div>

            <span
              class="text-5xl block transition-transform"
              :class="[
                unlockedStickers.includes(sticker.id) ? 'drop-shadow-sm' : 'grayscale opacity-40',
                bouncingStickerId === sticker.id ? 'animate-wiggle-once scale-125' : '',
              ]"
            >
              {{ sticker.emoji }}
            </span>

            <div class="space-y-1">
              <h3 class="font-black text-sm md:text-base text-gray-800 leading-tight">
                {{ isEn ? sticker.name : sticker.nameId }}
              </h3>
              <p class="text-[11px] font-bold text-gray-600 leading-snug">
                {{ isEn ? sticker.howToUnlock : sticker.howToUnlockId }}
              </p>
            </div>
          </button>
        </div>
      </section>

      <!-- ============ TAB 1 & 2: MASCOTS & ACCESSORIES ============ -->
      <section v-else-if="activeTab !== 'badge'" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <div
          v-for="item in filteredShopItems"
          :key="item.id"
          class="kid-card border-2 bg-gradient-to-br flex flex-col justify-between gap-4 text-center"
          :class="[
            item.colorClass,
            isEquipped(item) ? 'ring-4 ring-mint-300/70' : '',
          ]"
        >
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <span
                v-if="isEquipped(item)"
                class="text-xs font-black bg-mint-500 text-white px-2.5 py-1 rounded-full"
              >
                ✓ {{ isEn ? 'Equipped' : 'Dipakai' }}
              </span>
              <span
                v-else-if="isItemUnlocked(item.id)"
                class="text-xs font-black bg-sky-100 text-sky-700 px-2.5 py-1 rounded-full"
              >
                🔓 {{ isEn ? 'Owned' : 'Dimiliki' }}
              </span>
              <span
                v-else
                class="text-xs font-black bg-white/90 text-grape-700 border border-grape-200 px-2.5 py-1 rounded-full"
              >
                💎 {{ item.costGems }}
              </span>
            </div>

            <!-- Live mini preview for Mascots, big emoji for Accessories -->
            <div class="flex justify-center py-1">
              <FloatingMascot
                v-if="item.category === 'mascot' && item.animal"
                :animal="item.animal"
                :accessory="equippedAccessory"
                size="md"
                mode="inline"
                :floating="false"
              />
              <span v-else class="text-6xl block py-2">{{ item.emoji }}</span>
            </div>

            <div>
              <h3 class="font-black text-lg text-gray-800">
                {{ isEn ? item.name : item.nameId }}
              </h3>
              <p class="text-xs sm:text-sm font-bold text-gray-600 mt-1">
                {{ isEn ? item.description : item.descriptionId }}
              </p>
            </div>
          </div>

          <!-- Action Button -->
          <div>
            <button
              v-if="isEquipped(item)"
              type="button"
              disabled
              class="kid-btn bg-mint-100 text-mint-700 border-2 border-mint-300 w-full text-sm py-2.5 cursor-default"
            >
              ✨ {{ isEn ? 'Currently Wearing' : 'Sedang Digunakan' }}
            </button>

            <button
              v-else-if="isItemUnlocked(item.id)"
              type="button"
              class="kid-btn-sky w-full text-sm py-2.5"
              @click="handleEquip(item)"
            >
              👕 {{ isEn ? 'Equip Now' : 'Pakai Sekarang' }}
            </button>

            <button
              v-else
              type="button"
              class="kid-btn w-full text-sm py-2.5"
              :class="gems >= item.costGems
                ? 'bg-gradient-to-r from-grape-500 to-coral-500 text-white border-b-4 border-grape-700 hover:brightness-105'
                : 'bg-gray-100 text-gray-400 border-2 border-gray-200 cursor-not-allowed'"
              @click="handleBuy(item)"
            >
              💎 {{ isEn ? `Unlock (${item.costGems} Gems)` : `Buka (${item.costGems} Berlian)` }}
            </button>
          </div>
        </div>
      </section>

      <!-- ============ TAB 3: BADGES (COLLECTOR SHOP + MILESTONE BADGES) ============ -->
      <section v-else class="space-y-8">
        <!-- Shop Collector Badges -->
        <div class="space-y-4">
          <h2 class="text-xl font-black text-gray-800">
            ✨ {{ isEn ? 'Special Collector Badges' : 'Lencana Kolektor Spesial' }}
          </h2>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div
              v-for="item in collectorBadges"
              :key="item.id"
              class="kid-card border-2 bg-gradient-to-br text-center flex flex-col justify-between gap-4"
              :class="item.colorClass"
            >
              <div class="space-y-2">
                <span class="text-5xl block">{{ item.emoji }}</span>
                <h3 class="font-black text-lg text-gray-800">{{ isEn ? item.name : item.nameId }}</h3>
                <p class="text-xs font-bold text-gray-600">{{ isEn ? item.description : item.descriptionId }}</p>
              </div>

              <div v-if="isItemUnlocked(item.id)" class="py-2 rounded-2xl bg-mint-100 text-mint-700 font-black text-xs border border-mint-300">
                ✅ {{ isEn ? 'Collected!' : 'Sudah Dikoleksi!' }}
              </div>
              <button
                v-else
                type="button"
                class="kid-btn text-sm py-2.5 w-full"
                :class="gems >= item.costGems
                  ? 'bg-gradient-to-r from-sunny-400 to-coral-400 text-white border-b-4 border-coral-500'
                  : 'bg-gray-100 text-gray-400 border-2 border-gray-200'"
                @click="handleBuy(item)"
              >
                💎 {{ item.costGems }} {{ isEn ? 'Gems' : 'Berlian' }}
              </button>
            </div>
          </div>
        </div>

        <!-- Milestone Adventure Badges -->
        <div class="space-y-4">
          <h2 class="text-xl font-black text-gray-800">
            🏆 {{ isEn ? 'Adventure Milestone Badges' : 'Lencana Prestasi Petualangan' }}
          </h2>
          <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            <div
              v-for="badge in ALL_BADGES"
              :key="badge.id"
              class="kid-card text-center p-4 space-y-2 border-2"
              :class="progress.badges.includes(badge.id)
                ? 'bg-gradient-to-b from-sunny-50 to-white border-sunny-300'
                : 'bg-gray-50 border-gray-200 opacity-60 grayscale'"
            >
              <span class="text-4xl block">{{ badge.emoji }}</span>
              <h4 class="font-black text-sm text-gray-800 leading-tight">
                {{ isEn ? badge.name : badge.nameId }}
              </h4>
              <p class="text-[11px] font-bold text-gray-500 leading-snug">
                {{ isEn ? badge.description : badge.descriptionId }}
              </p>
            </div>
          </div>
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
import { ref, computed, watch } from 'vue'
import { SHOP_ITEMS } from '~/data/shop'
import { ALL_BADGES } from '~/data/islands'
import { ALL_STICKERS } from '~/data/funContent'
import { useGameProgress } from '~/composables/useGameProgress'
import { useKidAudio } from '~/composables/useKidAudio'
import type { ShopItem, Sticker } from '~~/shared/types/math'

const {
  gems,
  stars,
  language,
  progress,
  equippedMascot,
  equippedAccessory,
  unlockedStickers,
  isItemUnlocked,
  buyShopItem,
  equipMascot,
  equipAccessory,
} = useGameProgress()
const { playSfx } = useKidAudio()

const isEn = computed(() => language.value === 'en')
const activeTab = ref<'stickers' | 'mascot' | 'accessory' | 'badge'>('stickers')
const bouncingStickerId = ref<string | null>(null)
const toastMessage = ref('')
const toastError = ref(false)

watch(language, () => {
  toastMessage.value = ''
})

const filteredShopItems = computed(() =>
  SHOP_ITEMS.filter(i => i.category === activeTab.value)
)

const collectorBadges = computed(() =>
  SHOP_ITEMS.filter(i => i.category === 'badge')
)

function switchTab(tab: 'stickers' | 'mascot' | 'accessory' | 'badge') {
  activeTab.value = tab
  playSfx('click')
}

function tapSticker(sticker: Sticker) {
  if (!unlockedStickers.value.includes(sticker.id)) {
    playSfx('click')
    showToast(
      isEn.value
        ? `🔒 How to unlock "${sticker.name}": ${sticker.howToUnlock}`
        : `🔒 Cara membuka "${sticker.nameId}": ${sticker.howToUnlockId}`,
      false,
    )
    return
  }
  playSfx('star')
  bouncingStickerId.value = sticker.id
  setTimeout(() => {
    bouncingStickerId.value = null
  }, 600)
}

function isEquipped(item: ShopItem): boolean {
  if (item.category === 'mascot') return equippedMascot.value === item.animal
  if (item.category === 'accessory') return equippedAccessory.value === item.id
  return false
}

function showToast(msg: string, isErr = false) {
  toastMessage.value = msg
  toastError.value = isErr
  setTimeout(() => {
    toastMessage.value = ''
  }, 3000)
}

function handleBuy(item: ShopItem) {
  if (gems.value < item.costGems) {
    playSfx('incorrect')
    showToast(
      isEn.value
        ? `You need ${item.costGems - gems.value} more gems! Play an adventure or claim a Daily Quest! 💎`
        : `Kurang ${item.costGems - gems.value} berlian lagi! Ayo main petualangan atau klaim Tantangan Harian! 💎`,
      true,
    )
    return
  }

  const ok = buyShopItem(item.id)
  if (ok) {
    playSfx('complete')
    showToast(
      isEn.value
        ? `🎉 Yay! You unlocked ${item.name}!`
        : `🎉 Hore! Kamu berhasil membuka ${item.nameId}!`,
      false,
    )
  }
}

function handleEquip(item: ShopItem) {
  playSfx('star')
  if (item.category === 'mascot' && item.animal) {
    equipMascot(item.animal)
  } else if (item.category === 'accessory') {
    equipAccessory(item.id)
  }
  showToast(
    isEn.value ? `✨ Now wearing ${item.name}!` : `✨ Sekarang memakai ${item.nameId}!`,
    false,
  )
}

function removeAccessory() {
  playSfx('click')
  equipAccessory(null)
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
