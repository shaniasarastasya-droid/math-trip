// ============================================
// MathQuest Kids — Shared Type Definitions
// ============================================

/** Supported grade levels */
export type GradeLevel = 1 | 2 | 3 | 4 | 5 | 6

/** Cute animal mascot species */
export type MascotAnimal = 'fox' | 'bunny' | 'owl' | 'panda' | 'turtle'

/** Math topic categories mapped to themed islands */
export type MathTopic =
  | 'counting'
  | 'place-value'
  | 'addition'
  | 'subtraction'
  | 'multiplication'
  | 'division'
  | 'fractions'
  | 'geometry'
  | 'patterns'
  | 'measurement'

/** Themed island identifiers */
export type IslandId =
  | 'number-lagoon'
  | 'operation-peaks'
  | 'fraction-archipelago'
  | 'pattern-bridge'
  | 'geometry-garden'
  | 'measurement-cove'

/** Type of visual manipulative to display */
export type ManipulativeType =
  | 'blocks'          // Place-value blocks
  | 'counters'        // Dot counters
  | 'fraction-bar'    // Visual fraction bars
  | 'fraction-circle' // Pie/circle fraction
  | 'array'           // Multiplication array
  | 'number-line'     // Number line
  | 'shape'           // Interactive geometry polygon/circle explorer
  | 'ruler'           // Interactive centimeter measurement ruler
  | 'none'

/** A step in a step-by-step hint */
export interface HintStep {
  text: string
  visualDescription?: string
}

/** A generated math question (fully bilingual ID & EN for instant language switching) */
export interface MathQuestion {
  id: string
  topic: MathTopic
  grade: GradeLevel
  /** Question text in Indonesian */
  questionText: string
  /** Question text in English */
  questionTextEn?: string
  /** Narration text in Indonesian */
  narrationText: string
  /** Narration text in English */
  narrationTextEn?: string
  /** Correct answer (always a number) */
  correctAnswer: number
  /** Multiple-choice options (4 choices) */
  choices: number[]
  /** Step-by-step hints in Indonesian */
  hints: HintStep[]
  /** Step-by-step hints in English */
  hintsEn?: HintStep[]
  /** Type of visual manipulative to show */
  manipulativeType: ManipulativeType
  /** Data for the visual manipulative */
  manipulativeData: Record<string, unknown>
  /** Difficulty within the grade (1=easy, 2=medium, 3=hard) */
  difficulty: 1 | 2 | 3
}

/** Island/world definition */
export interface Island {
  id: IslandId
  name: string
  nameId: string        // Indonesian name
  emoji: string
  description: string
  descriptionId: string // Indonesian description
  introStory: string    // English opening mini-story (2-3 sentences)
  introStoryId: string  // Indonesian opening mini-story (2-3 sentences)
  outroStory: string    // English closing mini-story (2-3 sentences)
  outroStoryId: string  // Indonesian closing mini-story (2-3 sentences)
  mascotAnimal: MascotAnimal
  topics: MathTopic[]
  color: string         // Tailwind gradient class
  softBg: string        // Soft pastel card background gradient
  borderColor: string   // Cheerful border accent
  bgEmoji: string       // Background decorative emoji
  stagesCount: number
  minGrade: GradeLevel
}

/** A quest stage within an island */
export interface QuestStage {
  stageNumber: number
  title: string
  titleId: string
  questionsCount: number
  isBonusChallenge: boolean
  isMinigame: boolean
  unlocked: boolean
}

/** Badge earned by completing challenges */
export interface Badge {
  id: string
  name: string
  nameId: string
  emoji: string
  description: string
  descriptionId: string
  earnedAt?: number // timestamp
}

/** Shop item for student customization & rewards */
export interface ShopItem {
  id: string
  category: 'mascot' | 'accessory' | 'badge'
  animal?: MascotAnimal
  name: string
  nameId: string
  description: string
  descriptionId: string
  emoji: string
  costGems: number
  colorClass: string
}

/** Daily quest mission item */
export interface DailyQuestItem {
  id: 'answer-5' | 'combo-3' | 'explore-1'
  title: string
  titleId: string
  emoji: string
  target: number
  rewardStars: number
  rewardGems: number
  rewardXp: number
}

/** Daily quest state stored per client date */
export interface DailyQuestState {
  dateKey: string // YYYY-MM-DD (local client date)
  answeredCorrectToday: number
  bestComboToday: number
  activitiesCompletedToday: number // lessons read or stages finished
  claimedIds: string[]
}

/** Saved mistake for "Latihan Ulang Soal Keliru" */
export interface MistakeRecord {
  id: string
  question: MathQuestion
  islandId?: IslandId
  wrongCount: number
  lastWrongAt: number
}

/** Per-topic accuracy tracking */
export interface TopicAccuracy {
  topic: MathTopic
  correct: number
  total: number
  lastPracticed?: number
}

/** Step in a guided lesson example */
export interface LessonExampleStep {
  stepNumber: number
  instruction: string
  instructionEn?: string
  explanation: string
  explanationEn?: string
  highlight?: string
  highlightEn?: string
}

/** Guided lesson example */
export interface LessonExample {
  title: string
  titleEn?: string
  problem: string
  problemEn?: string
  steps: LessonExampleStep[]
  finalAnswer: string
  finalAnswerEn?: string
}

/** Core concept card */
export interface LessonConcept {
  title: string
  titleEn?: string
  explanation: string
  explanationEn?: string
  rulesOrFormulas?: string[]
  rulesOrFormulasEn?: string[]
  funTip?: string
  funTipEn?: string
}

/** Complete lesson structure for an island at a grade level */
export interface IslandLesson {
  islandId: IslandId
  grade: GradeLevel
  title: string
  titleEn?: string
  subtitle: string
  subtitleEn?: string
  emoji: string
  concepts: LessonConcept[]
  examples: LessonExample[]
  manipulativeType: ManipulativeType
  manipulativeData: Record<string, unknown>
  speechText: string
  speechTextEn?: string
}

/** Student mood check-in options */
export type MoodType = 'excited' | 'happy' | 'curious' | 'chill' | 'tired'

/** Collectible album sticker */
export interface Sticker {
  id: string
  emoji: string
  name: string
  nameId: string
  howToUnlock: string
  howToUnlockId: string
  colorClass: string
}

/** Kid-friendly math & nature fun fact */
export interface FunFact {
  id: string
  emoji: string
  category: string
  categoryId: string
  title: string
  titleId: string
  fact: string
  factId: string
  colorClass: string
}

/** Relaxed personal best stats for mini-games */
export interface MiniGamePersonalBest {
  bestMatchMoves: number | null  // Fewest flips to match all pairs
  bestOrderStreak: number        // Longest streak in Pattern/Order Builder
  minigamesCompleted: number
}

/** Saved daily mood check-in */
export interface DailyMoodRecord {
  dateKey: string
  mood: MoodType
}

/** Full game progress stored in localStorage & optionally synced */
export interface GameProgress {
  playerId?: string
  playerName?: string
  grade: GradeLevel
  stars: number
  gems: number
  xp: number
  streak: number
  bestStreak: number
  totalQuestionsAnswered: number
  totalCorrect: number
  /** Per-island stage completion (islandId → highest completed stage) */
  islandProgress: Record<string, number>
  /** Completed lessons (key: `${islandId}-g${grade}`) */
  completedLessons?: Record<string, boolean>
  /** Per-topic accuracy */
  topicAccuracy: Record<string, TopicAccuracy>
  /** Earned badge IDs */
  badges: string[]
  /** Equipped cute animal mascot */
  equippedMascot: MascotAnimal
  /** Equipped mascot accessory item ID */
  equippedAccessory: string | null
  /** Unlocked shop item IDs */
  unlockedItems: string[]
  /** Unlocked album sticker IDs */
  unlockedStickers?: string[]
  /** Relaxed mini-game personal best records */
  personalBest?: MiniGamePersonalBest
  /** Daily mood check-in (client-date scoped) */
  dailyMood?: DailyMoodRecord
  /** Daily quest progress (client-date scoped) */
  dailyQuests?: DailyQuestState
  /** Saved missed questions for review mode */
  mistakes: MistakeRecord[]
  /** Total hints viewed */
  hintsUsedCount?: number
  /** Timestamp of last session */
  lastPlayed: number
  /** Language preference */
  language: 'id' | 'en'
  /** Day / Night eye-friendly theme */
  theme?: ThemeMode
  /** Sound muted? */
  muted: boolean
}

/** Day / Night theme mode */
export type ThemeMode = 'day' | 'night'

/** Mascot mood states */
export type MascotMood = 'happy' | 'thinking' | 'celebrating' | 'encouraging' | 'waving' | 'sleeping'

/** Sound effect types */
export type SoundEffect = 'correct' | 'incorrect' | 'star' | 'badge' | 'click' | 'whoosh' | 'complete'
