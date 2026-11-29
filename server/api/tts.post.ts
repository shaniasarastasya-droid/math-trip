// ============================================
// POST /api/tts
// Genuine Natural Indonesian (id) & English (en) Speech Synthesis
// Synthesizes & caches real MP3 audio chunks with natural math normalization
// ============================================

interface CachedChunk {
  dataUrl: string
  createdAt: number
}

// In-memory LRU caches (server-side)
const audioChunkCache = new Map<string, CachedChunk>()
const MAX_CACHE_ITEMS = 400

function stripEmojis(text: string): string {
  return text
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{1F1E0}-\u{1F1FF}]/gu, '')
    .replace(/[⭐💎🔥🦊🐰🦉🐼🐢🤔🥳💪👋😴🎉💖💭✨🏆🍕⚡🔍💡📌📝🧪🎯📖🚀🌟🏝️⛰️🏖️🌉🌸⚓✓✖️🎨🚂🃏💛]/g, '')
}

function normalizeText(text: string, lang: 'id' | 'en'): string {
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

/**
 * Split normalized text into natural chunks <= maxLen characters for clean TTS synthesis
 */
function chunkSentences(text: string, maxLen = 165): string[] {
  const rawSentences = text
    .split(/(?<=[.!?;\n])\s+/)
    .map(s => s.trim())
    .filter(Boolean)

  const chunks: string[] = []
  for (const sentence of rawSentences) {
    if (sentence.length <= maxLen) {
      chunks.push(sentence)
      continue
    }
    // Split long sentence gently on commas or word boundaries
    const parts = sentence.split(/(?<=,)\s+/)
    let current = ''
    for (const part of parts) {
      if ((current + ' ' + part).trim().length <= maxLen) {
        current = (current + ' ' + part).trim()
      } else {
        if (current) chunks.push(current)
        if (part.length <= maxLen) {
          current = part
        } else {
          // Word-boundary fallback
          const words = part.split(/\s+/)
          let buf = ''
          for (const w of words) {
            if ((buf + ' ' + w).trim().length <= maxLen) {
              buf = (buf + ' ' + w).trim()
            } else {
              if (buf) chunks.push(buf)
              buf = w
            }
          }
          current = buf
        }
      }
    }
    if (current) chunks.push(current)
  }

  return chunks.slice(0, 12) // safety cap
}

/**
 * Fetch authentic native TTS MP3 audio for a chunk with in-memory caching
 */
async function fetchNativeAudioChunk(chunk: string, lang: 'id' | 'en'): Promise<string | null> {
  const cacheKey = `${lang}::${chunk}`
  const existing = audioChunkCache.get(cacheKey)
  if (existing) return existing.dataUrl

  const tl = lang === 'id' ? 'id' : 'en'
  const url = `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=${tl}&q=${encodeURIComponent(chunk)}`

  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 6000)

    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
        'Referer': 'https://translate.google.com/',
        'Accept': 'audio/mpeg, audio/*;q=0.9, */*;q=0.5',
      },
    })

    clearTimeout(timeout)

    if (!response.ok) return null
    const arrayBuffer = await response.arrayBuffer()
    if (!arrayBuffer || arrayBuffer.byteLength < 100) return null

    const base64 = Buffer.from(arrayBuffer).toString('base64')
    const dataUrl = `data:audio/mpeg;base64,${base64}`

    if (audioChunkCache.size >= MAX_CACHE_ITEMS) {
      const oldestKey = audioChunkCache.keys().next().value
      if (oldestKey) audioChunkCache.delete(oldestKey)
    }
    audioChunkCache.set(cacheKey, { dataUrl, createdAt: Date.now() })

    return dataUrl
  } catch {
    return null
  }
}

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const text = typeof body?.text === 'string' ? body.text : ''
  const lang: 'id' | 'en' = body?.lang === 'en' ? 'en' : 'id'
  const includeAudio = body?.includeAudio !== false

  if (!text.trim()) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Text is required',
    })
  }

  const normalized = normalizeText(text, lang)
  const sentences = chunkSentences(normalized, 165)

  let audioChunks: string[] = []
  if (includeAudio && sentences.length > 0) {
    const fetched = await Promise.all(
      sentences.map(chunk => fetchNativeAudioChunk(chunk, lang))
    )
    // Only use server audio if all chunks succeeded so playback isn't cut off
    if (fetched.every((c): c is string => typeof c === 'string' && c.length > 0)) {
      audioChunks = fetched
    }
  }

  return {
    success: true,
    lang,
    normalized,
    sentences,
    audioChunks,
    provider: audioChunks.length > 0 ? 'native-server-tts' : 'client-fallback',
  }
})
