// ============================================
// Let's Math-Trip! — Kid-Safe Natural Audio Composable
// Tier 1: Authentic Natural Indonesian (id) & English (en) MP3 Audio via /api/tts
// Tier 2: Strict Accent-Separated Browser SpeechSynthesis Fallback + Web Audio SFX
// ============================================
import { ref } from 'vue'
import type { SoundEffect } from '~~/shared/types/math'

const isMutedGlobal = ref(false)
const isSpeakingGlobal = ref(false)
const activeVoiceNameGlobal = ref<string>('')
const voicesLoadedGlobal = ref(false)

// AudioContext singleton (created on demand client-side)
let audioCtx: AudioContext | null = null

function getAudioCtx(): AudioContext {
  if (!audioCtx) {
    audioCtx = new AudioContext()
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {})
  }
  return audioCtx
}

// Cached browser voices & active playback controls
let cachedVoices: SpeechSynthesisVoice[] = []
let activeUtteranceQueue: SpeechSynthesisUtterance[] = []
let activeHtmlAudio: HTMLAudioElement | null = null
let activeAbortController: AbortController | null = null
let pauseTimer: ReturnType<typeof setTimeout> | null = null
let speechSessionId = 0
let voicesListenerBound = false

/**
 * Initialize and load speech synthesis voices safely on client
 */
function initVoices(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return

  const update = () => {
    const list = window.speechSynthesis.getVoices()
    if (list && list.length > 0) {
      cachedVoices = list
      voicesLoadedGlobal.value = true
    }
  }

  update()

  if (!voicesListenerBound) {
    voicesListenerBound = true
    if (typeof window.speechSynthesis.addEventListener === 'function') {
      window.speechSynthesis.addEventListener('voiceschanged', update)
    } else if ('onvoiceschanged' in window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = update
    }
  }
}

/**
 * Strictly pick a browser voice matching the active language (fallback only)
 */
function findBestVoice(lang: 'id' | 'en'): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null

  const freshVoices = window.speechSynthesis.getVoices()
  if (freshVoices.length > 0) {
    cachedVoices = freshVoices
    voicesLoadedGlobal.value = true
  }

  if (lang === 'id') {
    const idVoices = cachedVoices.filter((v) => {
      const l = v.lang.toLowerCase().replace('_', '-')
      const n = v.name.toLowerCase()
      return (
        l === 'id-id' ||
        l === 'id' ||
        l.startsWith('id-') ||
        n.includes('indonesia') ||
        n.includes('gadis') ||
        n.includes('ardi') ||
        n.includes('damayanti')
      )
    })

    if (idVoices.length > 0) {
      const preferred =
        idVoices.find(v => /gadis|natural|neural/i.test(v.name)) ||
        idVoices.find(v => /google\s+bahasa\s+indonesia|google.*indonesia/i.test(v.name)) ||
        idVoices.find(v => /ardi|damayanti/i.test(v.name)) ||
        idVoices.find(v => v.lang.toLowerCase().replace('_', '-') === 'id-id') ||
        idVoices[0]
      return preferred ?? null
    }

    const msVoice = cachedVoices.find((v) => {
      const l = v.lang.toLowerCase().replace('_', '-')
      const n = v.name.toLowerCase()
      return l === 'ms-my' || l === 'ms' || l.startsWith('ms-') || n.includes('malay')
    })
    if (msVoice) return msVoice

    return null
  }

  const enVoices = cachedVoices.filter((v) => {
    const l = v.lang.toLowerCase().replace('_', '-')
    return l === 'en-us' || l === 'en-gb' || l.startsWith('en-') || l === 'en'
  })

  if (enVoices.length > 0) {
    const preferredEn =
      enVoices.find(v => /jenny|aria|natural|neural/i.test(v.name) && v.lang.toLowerCase().includes('us')) ||
      enVoices.find(v => /google\s+us\s+english/i.test(v.name)) ||
      enVoices.find(v => /samantha|zira|david|google\s+uk\s+english/i.test(v.name)) ||
      enVoices.find(v => v.lang.toLowerCase().replace('_', '-') === 'en-us') ||
      enVoices.find(v => v.lang.toLowerCase().replace('_', '-') === 'en-gb') ||
      enVoices[0]
    return preferredEn ?? null
  }

  return null
}

/**
 * Strip emojis & decorative icons so TTS sounds smooth and natural
 */
function stripEmojis(text: string): string {
  return text
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{1F1E0}-\u{1F1FF}]/gu, '')
    .replace(/[⭐💎🔥🦊🐰🦉🐼🐢🤔🥳💪👋😴🎉💖💭✨🏆🍕⚡🔍💡📌📝🧪🎯📖🚀🌟🏝️⛰️🏖️🌉🌸⚓✓✖️🎨🚂🃏💛]/g, '')
}

/**
 * Normalize mathematical expressions into natural spoken words
 */
export function normalizeMathSpeech(text: string, lang: 'id' | 'en' = 'id'): string {
  let cleaned = stripEmojis(text)

  if (lang === 'id') {
    cleaned = cleaned
      .replace(/\b1\/2\b/g, 'setengah')
      .replace(/\b1\/4\b/g, 'seperempat')
      .replace(/\b1\/3\b/g, 'sepertiga')
      .replace(/\b2\/3\b/g, 'dua pertiga')
      .replace(/\b2\/4\b/g, 'dua perempat')
      .replace(/\b3\/4\b/g, 'tiga perempat')
      .replace(/\b1\/5\b/g, 'seperlima')
      .replace(/\b5\/6\b/g, 'lima perenam')
      .replace(/\b(\d+)\/(\d+)\b/g, '$1 per $2')
      .replace(/(\d+)[.,](\d+)/g, '$1 koma $2')

    for (let i = 0; i < 2; i++) {
      cleaned = cleaned
        .replace(/(\d+)\s*\+\s*(\d+)/g, '$1 tambah $2')
        .replace(/(\d+)\s*[-−–]\s*(\d+)/g, '$1 kurang $2')
        .replace(/(\d+)\s*[×*]\s*(\d+)/g, '$1 kali $2')
        .replace(/(\d+)\s*[÷:]\s*(\d+)/g, '$1 bagi $2')
    }

    cleaned = cleaned
      .replace(/\s*\+\s*/g, ' tambah ')
      .replace(/\s*×\s*/g, ' kali ')
      .replace(/\s*÷\s*/g, ' bagi ')
      .replace(/\s*−\s*/g, ' kurang ')
      .replace(/(^|\s)-(\d+)/g, '$1minus $2')
      .replace(/\s*=\s*\?/g, ' sama dengan berapa?')
      .replace(/\s*=\s*/g, ' sama dengan ')
      .replace(/\s*≠\s*/g, ' tidak sama dengan ')
      .replace(/\s*≥\s*/g, ' lebih dari atau sama dengan ')
      .replace(/\s*≤\s*/g, ' kurang dari atau sama dengan ')
      .replace(/\s*>\s*/g, ' lebih dari ')
      .replace(/\s*<\s*/g, ' kurang dari ')
      .replace(/km\/jam/gi, ' kilometer per jam')
      .replace(/cm²/gi, ' sentimeter persegi')
      .replace(/m²/gi, ' meter persegi')
      .replace(/cm³/gi, ' sentimeter kubik')
      .replace(/dm³/gi, ' desimeter kubik')
      .replace(/°C/gi, ' derajat Celcius')
      .replace(/\bkg\b/gi, ' kilogram')
      .replace(/\bkm\b/gi, ' kilometer')
      .replace(/\bcm\b/gi, ' sentimeter')
      .replace(/\bmL\b/gi, ' mililiter')
      .replace(/\bL\b/g, ' liter')
      .replace(/%/g, ' persen')
  } else {
    cleaned = cleaned
      .replace(/\b1\/2\b/g, 'one half')
      .replace(/\b1\/4\b/g, 'one quarter')
      .replace(/\b1\/3\b/g, 'one third')
      .replace(/\b2\/3\b/g, 'two thirds')
      .replace(/\b2\/4\b/g, 'two fourths')
      .replace(/\b3\/4\b/g, 'three quarters')
      .replace(/\b1\/5\b/g, 'one fifth')
      .replace(/\b(\d+)\/(\d+)\b/g, '$1 over $2')
      .replace(/(\d+)\.(\d+)/g, '$1 point $2')

    for (let i = 0; i < 2; i++) {
      cleaned = cleaned
        .replace(/(\d+)\s*\+\s*(\d+)/g, '$1 plus $2')
        .replace(/(\d+)\s*[-−–]\s*(\d+)/g, '$1 minus $2')
        .replace(/(\d+)\s*[×*]\s*(\d+)/g, '$1 times $2')
        .replace(/(\d+)\s*[÷:]\s*(\d+)/g, '$1 divided by $2')
    }

    cleaned = cleaned
      .replace(/\s*\+\s*/g, ' plus ')
      .replace(/\s*×\s*/g, ' times ')
      .replace(/\s*÷\s*/g, ' divided by ')
      .replace(/\s*−\s*/g, ' minus ')
      .replace(/(^|\s)-(\d+)/g, '$1negative $2')
      .replace(/\s*=\s*\?/g, ' equals what?')
      .replace(/\s*=\s*/g, ' equals ')
      .replace(/\s*≠\s*/g, ' is not equal to ')
      .replace(/\s*≥\s*/g, ' is greater than or equal to ')
      .replace(/\s*≤\s*/g, ' is less than or equal to ')
      .replace(/\s*>\s*/g, ' is greater than ')
      .replace(/\s*<\s*/g, ' is less than ')
      .replace(/km\/h/gi, ' kilometers per hour')
      .replace(/cm²/gi, ' square centimeters')
      .replace(/m²/gi, ' square meters')
      .replace(/cm³/gi, ' cubic centimeters')
      .replace(/°C/gi, ' degrees Celsius')
      .replace(/\bkg\b/gi, ' kilograms')
      .replace(/\bkm\b/gi, ' kilometers')
      .replace(/\bcm\b/gi, ' centimeters')
      .replace(/\bmL\b/gi, ' milliliters')
      .replace(/\bL\b/g, ' liters')
      .replace(/%/g, ' percent')
  }

  return cleaned.replace(/\s+/g, ' ').trim()
}

function splitIntoSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?;\n])\s+/)
    .map(s => s.trim())
    .filter(s => s.length > 0)
}

// ---- Gentle Kid-Friendly Web Audio Sound Effect Generators ----

function playChime(): void {
  const ctx = getAudioCtx()
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.type = 'sine'
  osc.frequency.setValueAtTime(587.33, ctx.currentTime)
  osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.09)
  osc.frequency.setValueAtTime(1046.5, ctx.currentTime + 0.18)
  gain.gain.setValueAtTime(0.26, ctx.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.48)
  osc.start(ctx.currentTime)
  osc.stop(ctx.currentTime + 0.48)
}

function playBoing(): void {
  const ctx = getAudioCtx()
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.type = 'triangle'
  osc.frequency.setValueAtTime(280, ctx.currentTime)
  osc.frequency.exponentialRampToValueAtTime(140, ctx.currentTime + 0.24)
  gain.gain.setValueAtTime(0.2, ctx.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25)
  osc.start(ctx.currentTime)
  osc.stop(ctx.currentTime + 0.25)
}

function playSparkle(): void {
  const ctx = getAudioCtx()
  const notes = [880, 1047, 1319, 1568]
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.07)
    gain.gain.setValueAtTime(0.14, ctx.currentTime + i * 0.07)
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + i * 0.07 + 0.28)
    osc.start(ctx.currentTime + i * 0.07)
    osc.stop(ctx.currentTime + i * 0.07 + 0.28)
  })
}

function playClick(): void {
  const ctx = getAudioCtx()
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.type = 'sine'
  osc.frequency.setValueAtTime(620, ctx.currentTime)
  gain.gain.setValueAtTime(0.12, ctx.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.07)
  osc.start(ctx.currentTime)
  osc.stop(ctx.currentTime + 0.07)
}

function playWhoosh(): void {
  const ctx = getAudioCtx()
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.type = 'sine'
  osc.frequency.setValueAtTime(240, ctx.currentTime)
  osc.frequency.exponentialRampToValueAtTime(720, ctx.currentTime + 0.14)
  osc.frequency.exponentialRampToValueAtTime(320, ctx.currentTime + 0.26)
  gain.gain.setValueAtTime(0.1, ctx.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.27)
  osc.start(ctx.currentTime)
  osc.stop(ctx.currentTime + 0.27)
}

function playComplete(): void {
  const ctx = getAudioCtx()
  const melody = [523.25, 659.25, 783.99, 1046.5]
  melody.forEach((freq, i) => {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.13)
    gain.gain.setValueAtTime(0.22, ctx.currentTime + i * 0.13)
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + i * 0.13 + 0.36)
    osc.start(ctx.currentTime + i * 0.13)
    osc.stop(ctx.currentTime + i * 0.13 + 0.36)
  })
}

export function useKidAudio() {
  const isMuted = isMutedGlobal
  const isSpeaking = isSpeakingGlobal
  const activeVoiceName = activeVoiceNameGlobal

  if (import.meta.client) {
    initVoices()
  }

  function toggleMute(): void {
    isMuted.value = !isMuted.value
    if (isMuted.value) {
      stopSpeaking()
    }
  }

  function playSfx(effect: SoundEffect): void {
    if (isMuted.value || typeof window === 'undefined') return
    try {
      switch (effect) {
        case 'correct': playChime(); break
        case 'incorrect': playBoing(); break
        case 'star':
        case 'badge': playSparkle(); break
        case 'click': playClick(); break
        case 'whoosh': playWhoosh(); break
        case 'complete': playComplete(); break
      }
    } catch {
      // Audio not supported — silent fail
    }
  }

  /** Stop any ongoing HTML Audio, abort pending TTS fetch, and clear speechSynthesis */
  function stopSpeaking(): void {
    speechSessionId++

    if (pauseTimer) {
      clearTimeout(pauseTimer)
      pauseTimer = null
    }

    if (activeAbortController) {
      activeAbortController.abort()
      activeAbortController = null
    }

    if (activeHtmlAudio) {
      try {
        activeHtmlAudio.pause()
        activeHtmlAudio.src = ''
      } catch {
        // ignore cleanup error
      }
      activeHtmlAudio = null
    }

    activeUtteranceQueue = []
    isSpeakingGlobal.value = false

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }
  }

  /**
   * Play natural server-synthesized MP3 audio chunks sequentially
   */
  function playAudioChunks(
    chunks: string[],
    lang: 'id' | 'en',
    sessionId: number,
    onEndCallback?: () => void,
  ): void {
    let idx = 0

    const playNext = () => {
      if (sessionId !== speechSessionId || isMuted.value) {
        isSpeakingGlobal.value = false
        return
      }

      if (idx >= chunks.length) {
        activeHtmlAudio = null
        isSpeakingGlobal.value = false
        if (onEndCallback) onEndCallback()
        return
      }

      const src = chunks[idx]
      idx++
      if (!src) {
        playNext()
        return
      }

      const audio = new Audio(src)
      audio.playbackRate = lang === 'id' ? 0.96 : 0.98
      audio.volume = 0.95
      activeHtmlAudio = audio

      audio.onended = () => {
        if (sessionId !== speechSessionId) return
        if (idx < chunks.length) {
          pauseTimer = setTimeout(() => {
            playNext()
          }, 150)
        } else {
          activeHtmlAudio = null
          isSpeakingGlobal.value = false
          if (onEndCallback) onEndCallback()
        }
      }

      audio.onerror = () => {
        if (sessionId !== speechSessionId) return
        activeHtmlAudio = null
        isSpeakingGlobal.value = false
      }

      audio.play().catch(() => {
        if (sessionId !== speechSessionId) return
        activeHtmlAudio = null
        isSpeakingGlobal.value = false
      })
    }

    playNext()
  }

  /**
   * Browser SpeechSynthesis fallback (only when server audio is unavailable)
   */
  function speakWithBrowserFallback(
    rawText: string,
    lang: 'id' | 'en',
    sessionId: number,
    onEndCallback?: () => void,
  ): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      isSpeakingGlobal.value = false
      return
    }

    const normalized = normalizeMathSpeech(rawText, lang)
    const sentences = splitIntoSentences(normalized)
    if (sentences.length === 0) {
      isSpeakingGlobal.value = false
      return
    }

    const voice = findBestVoice(lang)
    activeVoiceNameGlobal.value = voice
      ? `${voice.name} (${voice.lang})`
      : (lang === 'id' ? 'id-ID (Browser)' : 'en-US (Browser)')

    activeUtteranceQueue = sentences.map((sentence) => {
      const u = new SpeechSynthesisUtterance(sentence)
      u.lang = lang === 'id' ? (voice?.lang || 'id-ID') : (voice?.lang || 'en-US')
      if (voice) {
        u.voice = voice
      }
      u.rate = lang === 'id' ? 0.92 : 0.95
      u.pitch = lang === 'id' ? 1.05 : 1.03
      u.volume = 0.95
      return u
    })

    let currentIndex = 0

    const speakNext = () => {
      if (sessionId !== speechSessionId || isMuted.value) return

      if (currentIndex >= activeUtteranceQueue.length) {
        isSpeakingGlobal.value = false
        if (onEndCallback) onEndCallback()
        return
      }

      const utterance = activeUtteranceQueue[currentIndex]
      if (!utterance) {
        isSpeakingGlobal.value = false
        return
      }
      currentIndex++

      utterance.onend = () => {
        if (sessionId !== speechSessionId) return
        if (currentIndex < activeUtteranceQueue.length) {
          pauseTimer = setTimeout(() => {
            speakNext()
          }, 180)
        } else {
          isSpeakingGlobal.value = false
          if (onEndCallback) onEndCallback()
        }
      }

      utterance.onerror = () => {
        if (sessionId !== speechSessionId) return
        isSpeakingGlobal.value = false
      }

      window.speechSynthesis.speak(utterance)
    }

    speakNext()
  }

  /**
   * Speak text naturally:
   * Uses genuine native Indonesian (id) / English (en) audio via /api/tts first,
   * guaranteeing natural Indonesian pronunciation on EVERY OS/browser, with safe offline fallback.
   */
  async function speak(rawText: string, lang: 'id' | 'en' = 'id', onEndCallback?: () => void): Promise<void> {
    if (isMuted.value || typeof window === 'undefined') return
    const cleanedCheck = stripEmojis(rawText).trim()
    if (!cleanedCheck) return

    stopSpeaking()
    const currentSession = speechSessionId
    isSpeakingGlobal.value = true

    const controller = new AbortController()
    activeAbortController = controller

    try {
      const res = await $fetch<{
        success: boolean
        audioChunks?: string[]
        provider?: string
      }>('/api/tts', {
        method: 'POST',
        signal: controller.signal,
        body: {
          text: rawText,
          lang,
          includeAudio: true,
        },
      })

      if (currentSession !== speechSessionId || isMuted.value) return

      if (res?.success && Array.isArray(res.audioChunks) && res.audioChunks.length > 0) {
        activeVoiceNameGlobal.value = lang === 'id' ? 'Bahasa Indonesia Natural' : 'English Natural'
        playAudioChunks(res.audioChunks, lang, currentSession, onEndCallback)
        return
      }
    } catch {
      if (currentSession !== speechSessionId || isMuted.value) return
    }

    // Offline / fallback path
    speakWithBrowserFallback(rawText, lang, currentSession, onEndCallback)
  }

  return {
    isMuted,
    isSpeaking,
    activeVoiceName,
    toggleMute,
    playSfx,
    speak,
    stopSpeaking,
    normalizeMathSpeech,
  }
}
