// ============================================
// MathQuest Kids — Student Game Progress Composable
// SSR-safe localStorage persistence + Daily Quests + Combo + Shop + Mistake Bank
// ============================================
import { ref, computed, watch } from 'vue'
import type {
  GameProgress,
  GradeLevel,
  MathTopic,
  TopicAccuracy,
  IslandId,
  MascotAnimal,
  DailyQuestState,
  MathQuestion,
  MistakeRecord,
  MoodType,
  MiniGamePersonalBest,
  ThemeMode,
} from '~~/shared/types/math'
import { ALL_BADGES } from '~/data/islands'
import { DAILY_QUESTS, SHOP_ITEMS } from '~/data/shop'

const STORAGE_KEY = 'mathquest-kids-progress'

/** Local client date key (YYYY-MM-DD), safe only on client */
function getClientDateKey(): string {
  if (typeof window === 'undefined') return ''
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function createFreshDailyQuests(dateKey: string): DailyQuestState {
  return {
    dateKey,
    answeredCorrectToday: 0,
    bestComboToday: 0,
    activitiesCompletedToday: 0,
    claimedIds: [],
  }
}

/** Default fresh progress (deterministic for SSR to avoid hydration mismatch) */
function createDefaultProgress(): GameProgress {
  return {
    playerId: '',
    playerName: 'Petualang Cilik',
    grade: 1,
    stars: 0,
    gems: 15, // Starter gems so kids can try the reward shop soon!
    xp: 0,
    streak: 0,
    bestStreak: 0,
    totalQuestionsAnswered: 0,
    totalCorrect: 0,
    islandProgress: {},
    completedLessons: {},
    topicAccuracy: {},
    badges: [],
    equippedMascot: 'fox',
    equippedAccessory: null,
    unlockedItems: ['mascot-fox'],
    unlockedStickers: ['sticker-welcome'],
    personalBest: {
      bestMatchMoves: null,
      bestOrderStreak: 0,
      minigamesCompleted: 0,
    },
    dailyMood: undefined,
    dailyQuests: undefined,
    mistakes: [],
    hintsUsedCount: 0,
    lastPlayed: 0,
    language: 'id',
    theme: 'day',
    muted: false,
  }
}

// Global reactive singleton state
const progress = ref<GameProgress>(createDefaultProgress())
const isHydrated = ref(false)
const cloudSyncStatus = ref<'idle' | 'syncing' | 'synced' | 'error'>('idle')
const lastCloudSync = ref<string | null>(null)
let watcherRegistered = false

/** Ensure dailyQuests is initialized & reset for today's client date */
function ensureTodayQuests(): DailyQuestState {
  const today = getClientDateKey()
  if (!progress.value.dailyQuests || progress.value.dailyQuests.dateKey !== today) {
    progress.value.dailyQuests = createFreshDailyQuests(today)
  }
  return progress.value.dailyQuests
}

/** Load progress from localStorage (client-only) */
function loadProgress(): void {
  if (typeof window === 'undefined') return
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<GameProgress>
      const merged: GameProgress = {
        ...createDefaultProgress(),
        ...parsed,
        unlockedItems: Array.from(new Set(['mascot-fox', ...(parsed.unlockedItems || [])])),
        unlockedStickers: Array.from(new Set(['sticker-welcome', ...(parsed.unlockedStickers || [])])),
        personalBest: {
          bestMatchMoves: parsed.personalBest?.bestMatchMoves ?? null,
          bestOrderStreak: parsed.personalBest?.bestOrderStreak ?? 0,
          minigamesCompleted: parsed.personalBest?.minigamesCompleted ?? 0,
        },
        mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes : [],
      }
      if (!merged.playerId) {
        merged.playerId = 'mqk_' + Math.random().toString(36).substring(2, 10)
      }
      progress.value = merged
    } else {
      progress.value.playerId = 'mqk_' + Math.random().toString(36).substring(2, 10)
    }
  } catch {
    progress.value = createDefaultProgress()
    progress.value.playerId = 'mqk_' + Math.random().toString(36).substring(2, 10)
  }

  ensureTodayQuests()
  isHydrated.value = true
  // Silent background sync if available
  syncToCloud()
}

/** Sync progress to TiDB Cloud silently in background */
async function syncToCloud(): Promise<boolean> {
  if (typeof window === 'undefined') return false
  if (!progress.value.playerId) return false

  try {
    cloudSyncStatus.value = 'syncing'
    const res = await $fetch<{ success: boolean; syncedAt: string }>('/api/players/save', {
      method: 'POST',
      body: {
        id: progress.value.playerId,
        name: progress.value.playerName || 'Petualang Cilik',
        grade: progress.value.grade,
        stars: progress.value.stars,
        gems: progress.value.gems,
        streak: progress.value.streak,
        bestStreak: progress.value.bestStreak,
        totalQuestionsAnswered: progress.value.totalQuestionsAnswered,
        totalCorrect: progress.value.totalCorrect,
        islandProgress: progress.value.islandProgress,
        completedLessons: progress.value.completedLessons,
        topicAccuracy: progress.value.topicAccuracy,
        badges: progress.value.badges,
        language: progress.value.language,
        lastPlayed: progress.value.lastPlayed,
      },
    })

    if (res?.success) {
      cloudSyncStatus.value = 'synced'
      lastCloudSync.value = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
      return true
    }
    cloudSyncStatus.value = 'error'
    return false
  } catch {
    cloudSyncStatus.value = 'error'
    return false
  }
}

/** Load progress from TiDB Cloud */
async function loadFromCloud(targetId?: string): Promise<boolean> {
  const idToLoad = targetId || progress.value.playerId
  if (!idToLoad) return false

  try {
    cloudSyncStatus.value = 'syncing'
    const res = await $fetch<{ found: boolean; player: Record<string, unknown> }>(`/api/players/${idToLoad}`)
    if (res?.found && res.player) {
      progress.value = {
        ...createDefaultProgress(),
        ...(res.player as Partial<GameProgress>),
        playerId: String(res.player.id || idToLoad),
        playerName: String(res.player.name || 'Petualang Cilik'),
      }
      ensureTodayQuests()
      saveProgress()
      cloudSyncStatus.value = 'synced'
      lastCloudSync.value = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
      return true
    }
    cloudSyncStatus.value = 'idle'
    return false
  } catch {
    cloudSyncStatus.value = 'error'
    return false
  }
}

/** Save progress to localStorage */
function saveProgress(): void {
  if (typeof window === 'undefined') return
  try {
    progress.value.lastPlayed = Date.now()
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress.value))
  } catch {
    // Storage full or unavailable
  }
}

/** Safe client-only hydration entry point (called inside onMounted in app.vue) */
export function hydrateProgress(): void {
  if (import.meta.client && !isHydrated.value) {
    loadProgress()
  }
}

export function useGameProgress() {
  if (import.meta.client && !watcherRegistered) {
    watcherRegistered = true
    watch(progress, saveProgress, { deep: true })
  }

  // ---- Computed helpers ----

  const grade = computed({
    get: () => progress.value.grade,
    set: (v: GradeLevel) => { progress.value.grade = v },
  })

  const stars = computed(() => progress.value.stars)
  const gems = computed(() => progress.value.gems)
  const xp = computed(() => progress.value.xp ?? 0)
  const level = computed(() => Math.floor((progress.value.xp ?? 0) / 100) + 1)
  const levelProgressPercent = computed(() => (progress.value.xp ?? 0) % 100)
  const streak = computed(() => progress.value.streak)
  const equippedMascot = computed<MascotAnimal>(() => progress.value.equippedMascot || 'fox')
  const equippedAccessory = computed<string | null>(() => progress.value.equippedAccessory ?? null)
  const unlockedItems = computed<string[]>(() => progress.value.unlockedItems || ['mascot-fox'])
  const mistakes = computed<MistakeRecord[]>(() => progress.value.mistakes || [])

  const isMuted = computed({
    get: () => progress.value.muted,
    set: (v: boolean) => { progress.value.muted = v },
  })
  const language = computed({
    get: () => progress.value.language,
    set: (v: 'id' | 'en') => { progress.value.language = v },
  })
  const theme = computed<ThemeMode>({
    get: () => progress.value.theme ?? 'day',
    set: (v: ThemeMode) => { progress.value.theme = v },
  })
  const isNightMode = computed(() => theme.value === 'night')

  function toggleTheme(): void {
    theme.value = theme.value === 'day' ? 'night' : 'day'
  }

  const dailyQuestsState = computed<DailyQuestState>(() => {
    if (!import.meta.client) {
      return createFreshDailyQuests('')
    }
    return ensureTodayQuests()
  })

  // ---- Actions ----

  /** Record a correct answer (with automatic Combo Streak bonus!) */
  function recordCorrect(
    topic: MathTopic,
    starsEarned: number = 1,
    gemsEarned: number = 2,
    xpEarned: number = 10,
  ): { comboBonusGems: number; comboTier: number } {
    progress.value.totalQuestionsAnswered++
    progress.value.totalCorrect++
    progress.value.streak++
    if (progress.value.streak > progress.value.bestStreak) {
      progress.value.bestStreak = progress.value.streak
    }

    // Combo bonus calculation (encouraging rewards, no timer pressure!)
    const combo = progress.value.streak
    const comboBonusGems = combo >= 8 ? 3 : combo >= 5 ? 2 : combo >= 3 ? 1 : 0
    const comboTier = combo >= 8 ? 3 : combo >= 5 ? 2 : combo >= 3 ? 1 : 0

    progress.value.stars += starsEarned
    progress.value.gems += gemsEarned + comboBonusGems
    progress.value.xp = (progress.value.xp ?? 0) + xpEarned + comboBonusGems * 5

    // Update daily quests
    if (import.meta.client) {
      const dq = ensureTodayQuests()
      dq.answeredCorrectToday++
      if (combo > dq.bestComboToday) {
        dq.bestComboToday = combo
      }
    }

    updateTopicAccuracy(topic, true)
    checkBadges()
    return { comboBonusGems, comboTier }
  }

  /** Record an incorrect answer & optionally save question to Mistake Bank */
  function recordIncorrect(topic: MathTopic, question?: MathQuestion, islandId?: IslandId): void {
    progress.value.totalQuestionsAnswered++
    progress.value.streak = 0
    updateTopicAccuracy(topic, false)

    if (question) {
      recordMistake(question, islandId)
    }
  }

  /** Save a missed question for "Latihan Ulang Soal Keliru" */
  function recordMistake(question: MathQuestion, islandId?: IslandId): void {
    if (!Array.isArray(progress.value.mistakes)) {
      progress.value.mistakes = []
    }
    const existing = progress.value.mistakes.find(
      m => m.question.questionText === question.questionText && m.question.topic === question.topic
    )
    if (existing) {
      existing.wrongCount++
      existing.lastWrongAt = Date.now()
      existing.question = question
    } else {
      progress.value.mistakes.unshift({
        id: `m_${question.id}`,
        question,
        islandId,
        wrongCount: 1,
        lastWrongAt: Date.now(),
      })
      // Keep the most recent 20 mistakes so review stays friendly & doable
      if (progress.value.mistakes.length > 20) {
        progress.value.mistakes = progress.value.mistakes.slice(0, 20)
      }
    }
  }

  /** Remove a mastered question from the Mistake Bank and award bonus rewards */
  function resolveMistake(questionId: string): boolean {
    if (!Array.isArray(progress.value.mistakes)) return false
    const idx = progress.value.mistakes.findIndex(
      m => m.id === questionId || m.question.id === questionId
    )
    if (idx !== -1) {
      progress.value.mistakes.splice(idx, 1)
      progress.value.stars += 2
      progress.value.gems += 5
      progress.value.xp = (progress.value.xp ?? 0) + 20
      awardBadge('mistake-crusher')
      unlockSticker('sticker-bounce')
      checkBadges()
      return true
    }
    return false
  }

  /** Track hint usage for Curious Mind badge */
  function recordHintUsed(): void {
    progress.value.hintsUsedCount = (progress.value.hintsUsedCount ?? 0) + 1
    if (progress.value.hintsUsedCount >= 5) {
      awardBadge('helper')
    }
  }

  /** Update per-topic accuracy */
  function updateTopicAccuracy(topic: MathTopic, correct: boolean): void {
    const key = topic
    if (!progress.value.topicAccuracy[key]) {
      progress.value.topicAccuracy[key] = { topic, correct: 0, total: 0 }
    }
    const entry = progress.value.topicAccuracy[key]
    if (entry) {
      entry.total++
      if (correct) entry.correct++
      entry.lastPracticed = Date.now()
    }
  }

  /** Mark island stage as completed */
  function completeStage(islandId: IslandId, stageNumber: number): void {
    const current = progress.value.islandProgress[islandId] ?? 0
    if (stageNumber > current) {
      progress.value.islandProgress[islandId] = stageNumber
    }
    if (import.meta.client) {
      const dq = ensureTodayQuests()
      dq.activitiesCompletedToday++
    }
  }

  /** Get completed stage for an island */
  function getIslandCompletedStage(islandId: string): number {
    return progress.value.islandProgress[islandId] ?? 0
  }

  /** Daily quest helpers */
  function getDailyQuestProgress(questId: string): number {
    const dq = dailyQuestsState.value
    switch (questId) {
      case 'answer-5': return dq.answeredCorrectToday
      case 'combo-3': return dq.bestComboToday
      case 'explore-1': return dq.activitiesCompletedToday
      default: return 0
    }
  }

  function isDailyQuestClaimed(questId: string): boolean {
    return dailyQuestsState.value.claimedIds.includes(questId)
  }

  function claimDailyQuest(questId: string): { stars: number; gems: number; xp: number } | null {
    if (!import.meta.client) return null
    const quest = DAILY_QUESTS.find(q => q.id === questId)
    if (!quest) return null

    const dq = ensureTodayQuests()
    if (dq.claimedIds.includes(questId)) return null
    if (getDailyQuestProgress(questId) < quest.target) return null

    dq.claimedIds.push(questId)
    progress.value.stars += quest.rewardStars
    progress.value.gems += quest.rewardGems
    progress.value.xp = (progress.value.xp ?? 0) + quest.rewardXp
    unlockSticker('sticker-quest')
    checkBadges()

    return {
      stars: quest.rewardStars,
      gems: quest.rewardGems,
      xp: quest.rewardXp,
    }
  }

  /** Reward Shop actions */
  function isItemUnlocked(itemId: string): boolean {
    return unlockedItems.value.includes(itemId)
  }

  function buyShopItem(itemId: string): boolean {
    const item = SHOP_ITEMS.find(i => i.id === itemId)
    if (!item) return false
    if (isItemUnlocked(itemId)) return true
    if (progress.value.gems < item.costGems) return false

    progress.value.gems -= item.costGems
    progress.value.unlockedItems = [...unlockedItems.value, itemId]
    unlockSticker('sticker-shop')

    // Auto-equip mascot or accessory on purchase!
    if (item.category === 'mascot' && item.animal) {
      progress.value.equippedMascot = item.animal
    } else if (item.category === 'accessory') {
      progress.value.equippedAccessory = item.id
    } else if (item.category === 'badge') {
      awardBadge(item.id)
    }

    return true
  }

  function equipMascot(animal: MascotAnimal): void {
    progress.value.equippedMascot = animal
  }

  function equipAccessory(accessoryId: string | null): void {
    progress.value.equippedAccessory = accessoryId
  }

  /** Check and award milestone badges */
  function checkBadges(): void {
    const owned = new Set(progress.value.badges)
    const award = (id: string) => {
      if (!owned.has(id)) {
        progress.value.badges.push(id)
      }
    }

    if (progress.value.stars >= 1) award('first-star')
    if (progress.value.streak >= 3) unlockSticker('sticker-combo')
    if (progress.value.streak >= 5) award('five-streak')
    if (progress.value.streak >= 10) award('ten-streak')
    if (progress.value.stars >= 50) award('math-wizard')
    if (progress.value.gems >= 100) award('gem-collector')
  }

  /** Sticker Album helpers */
  const unlockedStickers = computed<string[]>(() =>
    progress.value.unlockedStickers ?? ['sticker-welcome']
  )

  function unlockSticker(stickerId: string): boolean {
    const current = progress.value.unlockedStickers ?? ['sticker-welcome']
    if (!current.includes(stickerId)) {
      progress.value.unlockedStickers = [...current, stickerId]
      return true
    }
    return false
  }

  /** Relaxed Mini-Game Personal Best helpers */
  const personalBest = computed<MiniGamePersonalBest>(() => ({
    bestMatchMoves: progress.value.personalBest?.bestMatchMoves ?? null,
    bestOrderStreak: progress.value.personalBest?.bestOrderStreak ?? 0,
    minigamesCompleted: progress.value.personalBest?.minigamesCompleted ?? 0,
  }))

  function recordMatchGameWin(moves: number): { isNewBest: boolean; starsEarned: number; gemsEarned: number } {
    const pb = progress.value.personalBest ?? { bestMatchMoves: null, bestOrderStreak: 0, minigamesCompleted: 0 }
    const isNewBest = pb.bestMatchMoves === null || moves < pb.bestMatchMoves
    progress.value.personalBest = {
      bestMatchMoves: isNewBest ? moves : pb.bestMatchMoves,
      bestOrderStreak: pb.bestOrderStreak,
      minigamesCompleted: pb.minigamesCompleted + 1,
    }
    const starsEarned = isNewBest ? 4 : 3
    const gemsEarned = isNewBest ? 8 : 5
    progress.value.stars += starsEarned
    progress.value.gems += gemsEarned
    progress.value.xp = (progress.value.xp ?? 0) + 25
    if (import.meta.client) {
      const dq = ensureTodayQuests()
      dq.activitiesCompletedToday++
    }
    unlockSticker('sticker-match')
    checkBadges()
    return { isNewBest, starsEarned, gemsEarned }
  }

  function recordOrderGameStreak(currentStreak: number): { isNewBest: boolean } {
    const pb = progress.value.personalBest ?? { bestMatchMoves: null, bestOrderStreak: 0, minigamesCompleted: 0 }
    const isNewBest = currentStreak > pb.bestOrderStreak
    progress.value.personalBest = {
      bestMatchMoves: pb.bestMatchMoves,
      bestOrderStreak: isNewBest ? currentStreak : pb.bestOrderStreak,
      minigamesCompleted: pb.minigamesCompleted + 1,
    }
    progress.value.stars += 1
    progress.value.gems += isNewBest ? 4 : 2
    progress.value.xp = (progress.value.xp ?? 0) + 12
    if (import.meta.client) {
      const dq = ensureTodayQuests()
      dq.answeredCorrectToday++
    }
    if (currentStreak >= 3) {
      unlockSticker('sticker-order')
    }
    checkBadges()
    return { isNewBest }
  }

  /** Lightweight daily Mood Check-In */
  const todayMood = computed<MoodType | null>(() => {
    if (!import.meta.client) return null
    const today = getClientDateKey()
    if (progress.value.dailyMood && progress.value.dailyMood.dateKey === today) {
      return progress.value.dailyMood.mood
    }
    return null
  })

  function setTodayMood(mood: MoodType): boolean {
    if (!import.meta.client) return false
    const today = getClientDateKey()
    progress.value.dailyMood = { dateKey: today, mood }
    return unlockSticker('sticker-mood')
  }

  /** Award a specific badge */
  function awardBadge(badgeId: string): boolean {
    if (!progress.value.badges.includes(badgeId)) {
      progress.value.badges.push(badgeId)
      return true
    }
    return false
  }

  /** Get all earned milestone badge objects */
  function getEarnedBadges() {
    return ALL_BADGES.filter(b => progress.value.badges.includes(b.id))
  }

  /** Get accuracy for a topic */
  function getTopicAccuracy(topic: MathTopic): TopicAccuracy | null {
    return progress.value.topicAccuracy[topic] ?? null
  }

  /** Get overall accuracy percentage */
  function getOverallAccuracy(): number {
    if (progress.value.totalQuestionsAnswered === 0) return 0
    return Math.round((progress.value.totalCorrect / progress.value.totalQuestionsAnswered) * 100)
  }

  /** Get weak topics (accuracy < 60%) */
  function getWeakTopics(): TopicAccuracy[] {
    return Object.values(progress.value.topicAccuracy)
      .filter(t => t.total >= 3 && (t.correct / t.total) < 0.6)
  }

  /** Mark a lesson as completed */
  function markLessonCompleted(islandId: IslandId, gradeLevel?: GradeLevel): boolean {
    const targetGrade = gradeLevel ?? progress.value.grade
    const key = `${islandId}-g${targetGrade}`
    if (!progress.value.completedLessons) {
      progress.value.completedLessons = {}
    }
    const wasAlreadyDone = !!progress.value.completedLessons[key]
    progress.value.completedLessons[key] = true

    if (import.meta.client) {
      const dq = ensureTodayQuests()
      if (!wasAlreadyDone) {
        dq.activitiesCompletedToday++
      }
    }

    if (!wasAlreadyDone) {
      progress.value.stars += 2
      progress.value.gems += 4
      progress.value.xp = (progress.value.xp ?? 0) + 15
      unlockSticker('sticker-reader')
      checkBadges()
      return true
    }
    return false
  }

  /** Check if a lesson is completed */
  function isLessonCompleted(islandId: IslandId, gradeLevel?: GradeLevel): boolean {
    const targetGrade = gradeLevel ?? progress.value.grade
    const key = `${islandId}-g${targetGrade}`
    return !!progress.value.completedLessons?.[key]
  }

  /** Get total completed lessons count */
  function getCompletedLessonsCount(): number {
    return Object.values(progress.value.completedLessons ?? {}).filter(Boolean).length
  }

  /** Reset all progress */
  function resetProgress(): void {
    progress.value = createDefaultProgress()
    if (import.meta.client) {
      progress.value.playerId = 'mqk_' + Math.random().toString(36).substring(2, 10)
      ensureTodayQuests()
    }
    saveProgress()
  }

  /** Export progress as JSON string */
  function exportProgress(): string {
    return JSON.stringify(progress.value, null, 2)
  }

  /** Set grade level */
  function setGrade(g: GradeLevel): void {
    progress.value.grade = g
  }

  /** Set player name */
  function setPlayerName(name: string): void {
    progress.value.playerName = name
    syncToCloud()
  }

  return {
    progress,
    isHydrated,
    playerId: computed(() => progress.value.playerId),
    playerName: computed({
      get: () => progress.value.playerName || 'Petualang Cilik',
      set: (val: string) => setPlayerName(val),
    }),
    cloudSyncStatus,
    lastCloudSync,
    syncToCloud,
    loadFromCloud,
    setPlayerName,
    grade,
    stars,
    gems,
    xp,
    level,
    levelProgressPercent,
    streak,
    equippedMascot,
    equippedAccessory,
    unlockedItems,
    unlockedStickers,
    personalBest,
    todayMood,
    mistakes,
    dailyQuestsState,
    isMuted,
    language,
    theme,
    isNightMode,
    toggleTheme,
    recordCorrect,
    recordIncorrect,
    recordMistake,
    resolveMistake,
    recordHintUsed,
    completeStage,
    getIslandCompletedStage,
    getDailyQuestProgress,
    isDailyQuestClaimed,
    claimDailyQuest,
    isItemUnlocked,
    buyShopItem,
    equipMascot,
    equipAccessory,
    unlockSticker,
    recordMatchGameWin,
    recordOrderGameStreak,
    setTodayMood,
    checkBadges,
    awardBadge,
    getEarnedBadges,
    getTopicAccuracy,
    getOverallAccuracy,
    getWeakTopics,
    resetProgress,
    exportProgress,
    setGrade,
    markLessonCompleted,
    isLessonCompleted,
    getCompletedLessonsCount,
  }
}
