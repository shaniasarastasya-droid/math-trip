// ============================================
// Let's Math-Trip! — Fully Bilingual Math Question Generator
// Every generated question includes BOTH Indonesian & English text, narration,
// hints, and manipulative labels so switching ID <-> EN mid-quiz updates instantly!
// ============================================
import type { MathQuestion, GradeLevel, MathTopic } from '~~/shared/types/math'

function uid(): string {
  return Math.random().toString(36).substring(2, 10)
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const tmp = copy[i]!
    copy[i] = copy[j]!
    copy[j] = tmp
  }
  return copy
}

function generateDistractors(correct: number, count: number = 3): number[] {
  const distractors = new Set<number>()
  const range = Math.max(3, Math.min(20, Math.abs(correct) + 3))

  let guard = 0
  while (distractors.size < count && guard < 100) {
    guard++
    const offset = Math.floor(Math.random() * range) + 1
    const sign = Math.random() > 0.5 ? 1 : -1
    const distractor = correct + offset * sign
    if (distractor !== correct && distractor >= 0) {
      distractors.add(distractor)
    }
  }

  let fallback = correct + 1
  while (distractors.size < count) {
    if (fallback !== correct) distractors.add(fallback)
    fallback++
  }

  return Array.from(distractors).slice(0, count)
}

function maxForGrade(grade: GradeLevel, base: number = 10): number {
  const multipliers: Record<GradeLevel, number> = {
    1: 1,
    2: 2,
    3: 5,
    4: 10,
    5: 50,
    6: 100,
  }
  return base * multipliers[grade]
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

// ============================================
// TOPIC GENERATORS (DUAL ID + EN FIELDS)
// ============================================

function generateCounting(grade: GradeLevel): MathQuestion {
  const max = maxForGrade(grade, 10)
  const count = randInt(2, Math.min(max, 18))

  return {
    id: uid(),
    topic: 'counting',
    grade,
    questionText: `Berapa banyak bintangnya? ${'⭐'.repeat(Math.min(count, 10))}${count > 10 ? ` (+${count - 10} lagi)` : ''}`,
    questionTextEn: `How many stars are there? ${'⭐'.repeat(Math.min(count, 10))}${count > 10 ? ` (+${count - 10} more)` : ''}`,
    narrationText: `Ayo hitung bintangnya bersama-sama. Ada berapa bintang?`,
    narrationTextEn: `Count the stars carefully. How many stars are there?`,
    correctAnswer: count,
    choices: shuffle([count, ...generateDistractors(count)]),
    hints: [
      { text: `Sentuh bintangnya satu per satu: 1, 2, 3...`, visualDescription: 'counting' },
      { text: `Hitung pelan-pelan agar tidak ada yang terlewat!` },
      { text: `Jumlah seluruhnya ada ${count} bintang! 🌟` },
    ],
    hintsEn: [
      { text: `Tap each star counter one by one: 1, 2, 3...`, visualDescription: 'counting' },
      { text: `Keep counting without skipping any star!` },
      { text: `There are ${count} stars in total! 🌟` },
    ],
    manipulativeType: 'counters',
    manipulativeData: { count, emoji: '⭐' },
    difficulty: count <= 6 ? 1 : count <= 12 ? 2 : 3,
  }
}

function generatePlaceValue(grade: GradeLevel): MathQuestion {
  const maxDigits = Math.min(grade + 1, 5)
  const max = Math.pow(10, maxDigits) - 1
  const number = randInt(12, max)
  const digitsRev = String(number).split('').reverse()
  const digitPos = randInt(0, Math.min(maxDigits - 1, digitsRev.length - 1))
  const posNamesId = ['satuan', 'puluhan', 'ratusan', 'ribuan', 'puluh ribuan']
  const posNamesEn = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands']
  const posLabelId = posNamesId[digitPos] ?? 'satuan'
  const posLabelEn = posNamesEn[digitPos] ?? 'ones'
  const digitValue = parseInt(digitsRev[digitPos] ?? '0', 10) || 0

  const choicesSet = new Set<number>([digitValue])
  while (choicesSet.size < 4) {
    choicesSet.add(randInt(0, 9))
  }

  return {
    id: uid(),
    topic: 'place-value',
    grade,
    questionText: `Pada bilangan ${number}, angka berapa yang menempati nilai ${posLabelId}?`,
    questionTextEn: `In the number ${number}, which digit is in the ${posLabelEn} place?`,
    narrationText: `Lihat bilangan ${number}. Angka berapa yang ada di tempat ${posLabelId}?`,
    narrationTextEn: `Look at the number ${number}. Which digit is in the ${posLabelEn} place?`,
    correctAnswer: digitValue,
    choices: shuffle(Array.from(choicesSet)),
    hints: [
      { text: `Bilangan ${number} memiliki ${digitsRev.length} angka (digit).` },
      { text: `Tempat ${posLabelId} berada di urutan ke-${digitPos + 1} dari kanan.` },
      { text: `Jadi angka di tempat ${posLabelId} adalah ${digitValue}! ✨` },
    ],
    hintsEn: [
      { text: `The number ${number} has ${digitsRev.length} digits.` },
      { text: `The ${posLabelEn} place is position #${digitPos + 1} counting from the right.` },
      { text: `So the digit is ${digitValue}! ✨` },
    ],
    manipulativeType: 'blocks',
    manipulativeData: { number, highlightPosition: digitPos },
    difficulty: digitPos <= 1 ? 1 : digitPos <= 2 ? 2 : 3,
  }
}

function generateAddition(grade: GradeLevel): MathQuestion {
  const max = maxForGrade(grade, 10)
  const a = randInt(1, max)
  const b = randInt(1, max)
  const answer = a + b

  return {
    id: uid(),
    topic: 'addition',
    grade,
    questionText: `${a} + ${b} = ?`,
    questionTextEn: `${a} + ${b} = ?`,
    narrationText: `Berapa ${a} tambah ${b}?`,
    narrationTextEn: `What is ${a} plus ${b}?`,
    correctAnswer: answer,
    choices: shuffle([answer, ...generateDistractors(answer)]),
    hints: [
      { text: `Mulai dari angka ${a}, lalu hitung maju sebanyak ${b}.` },
      { text: `${a} + ${b} = ${answer} ✨` },
    ],
    hintsEn: [
      { text: `Start from ${a}, then count forward by ${b}.` },
      { text: `${a} + ${b} = ${answer} ✨` },
    ],
    manipulativeType: grade <= 2 && answer <= 20 ? 'counters' : 'none',
    manipulativeData: { count: Math.min(answer, 20), a, b, operation: '+', emoji: '🍎' },
    difficulty: answer <= 10 ? 1 : answer <= 50 ? 2 : 3,
  }
}

function generateSubtraction(grade: GradeLevel): MathQuestion {
  const max = maxForGrade(grade, 10)
  const b = randInt(1, Math.max(1, Math.floor(max / 2)))
  const a = randInt(b, max)
  const answer = a - b

  return {
    id: uid(),
    topic: 'subtraction',
    grade,
    questionText: `${a} − ${b} = ?`,
    questionTextEn: `${a} − ${b} = ?`,
    narrationText: `Berapa ${a} kurang ${b}?`,
    narrationTextEn: `What is ${a} minus ${b}?`,
    correctAnswer: answer,
    choices: shuffle([answer, ...generateDistractors(answer)]),
    hints: [
      { text: `Mulai dari ${a}, lalu hitung mundur sebanyak ${b}.` },
      { text: `${a} − ${b} = ${answer} ✨` },
    ],
    hintsEn: [
      { text: `Start at ${a}, then take away ${b} step by step.` },
      { text: `${a} − ${b} = ${answer} ✨` },
    ],
    manipulativeType: grade <= 2 && a <= 20 ? 'counters' : 'none',
    manipulativeData: { count: Math.min(a, 20), a, b, operation: '-', emoji: '🎈' },
    difficulty: a <= 10 ? 1 : a <= 50 ? 2 : 3,
  }
}

function generateMultiplication(grade: GradeLevel): MathQuestion {
  const maxFactor = grade <= 2 ? 5 : grade <= 4 ? 10 : 12
  const a = randInt(2, maxFactor)
  const b = randInt(2, maxFactor)
  const answer = a * b

  return {
    id: uid(),
    topic: 'multiplication',
    grade,
    questionText: `${a} × ${b} = ?`,
    questionTextEn: `${a} × ${b} = ?`,
    narrationText: `Berapa ${a} kali ${b}?`,
    narrationTextEn: `What is ${a} times ${b}?`,
    correctAnswer: answer,
    choices: shuffle([answer, ...generateDistractors(answer)]),
    hints: [
      { text: `${a} × ${b} artinya ${a} dijumlahkan sebanyak ${b} kali.` },
      { text: `${Array.from({ length: Math.min(b, 6) }, () => a).join(' + ')}${b > 6 ? ' + ...' : ''} = ${answer}` },
      { text: `Jawabannya adalah ${answer}! ✨` },
    ],
    hintsEn: [
      { text: `${a} × ${b} means adding ${a} together ${b} times.` },
      { text: `${Array.from({ length: Math.min(b, 6) }, () => a).join(' + ')}${b > 6 ? ' + ...' : ''} = ${answer}` },
      { text: `The answer is ${answer}! ✨` },
    ],
    manipulativeType: a <= 8 && b <= 8 ? 'array' : 'none',
    manipulativeData: { rows: a, cols: b },
    difficulty: answer <= 25 ? 1 : answer <= 60 ? 2 : 3,
  }
}

function generateDivision(grade: GradeLevel): MathQuestion {
  const maxFactor = grade <= 3 ? 5 : grade <= 4 ? 10 : 12
  const divisor = randInt(2, maxFactor)
  const quotient = randInt(1, maxFactor)
  const dividend = divisor * quotient

  return {
    id: uid(),
    topic: 'division',
    grade,
    questionText: `${dividend} ÷ ${divisor} = ?`,
    questionTextEn: `${dividend} ÷ ${divisor} = ?`,
    narrationText: `Berapa ${dividend} bagi ${divisor}?`,
    narrationTextEn: `What is ${dividend} divided by ${divisor}?`,
    correctAnswer: quotient,
    choices: shuffle([quotient, ...generateDistractors(quotient)]),
    hints: [
      { text: `Pikirkan: ${divisor} dikali berapa supaya hasilnya ${dividend}?` },
      { text: `${divisor} × ${quotient} = ${dividend}, jadi jawabannya ${quotient}! ✨` },
    ],
    hintsEn: [
      { text: `Think: ${divisor} times what number equals ${dividend}?` },
      { text: `${divisor} × ${quotient} = ${dividend}, so the answer is ${quotient}! ✨` },
    ],
    manipulativeType: 'none',
    manipulativeData: { total: dividend, groups: divisor, emoji: '🍬' },
    difficulty: dividend <= 20 ? 1 : dividend <= 60 ? 2 : 3,
  }
}

function generateFractions(grade: GradeLevel): MathQuestion {
  const denominators = grade <= 3 ? [2, 3, 4] : [2, 3, 4, 5, 6, 8]
  const denominator = denominators[randInt(0, denominators.length - 1)] ?? 4
  const numerator = randInt(1, denominator - 1)

  const choiceSet = new Set<number>([numerator])
  for (let n = 1; n <= denominator + 2 && choiceSet.size < 4; n++) {
    choiceSet.add(n)
  }

  return {
    id: uid(),
    topic: 'fractions',
    grade,
    questionText: `Ada ${numerator} bagian diarsir dari ${denominator} bagian sama besar. Berapa pembilangnya (angka atas)?`,
    questionTextEn: `${numerator} out of ${denominator} equal parts are shaded. What is the numerator (top number)?`,
    narrationText: `Ada ${denominator} bagian sama besar, dan ${numerator} bagian diarsir. Berapa pembilangnya?`,
    narrationTextEn: `${numerator} out of ${denominator} equal parts are shaded. What is the numerator?`,
    correctAnswer: numerator,
    choices: shuffle(Array.from(choiceSet)),
    hints: [
      { text: `Pecahan ditulis pembilang (atas) per penyebut (bawah).` },
      { text: `Hitung kotak berwarna ungu: ada ${numerator} bagian dari total ${denominator}.` },
      { text: `Jadi pecahannya ${numerator}/${denominator}, pembilangnya adalah ${numerator}! ✨` },
    ],
    hintsEn: [
      { text: `A fraction has a numerator on top and a denominator on the bottom.` },
      { text: `Count the purple shaded bars: there are ${numerator} shaded out of ${denominator}.` },
      { text: `So the fraction is ${numerator}/${denominator}, and the numerator is ${numerator}! ✨` },
    ],
    manipulativeType: 'fraction-bar',
    manipulativeData: { numerator, denominator },
    difficulty: denominator <= 3 ? 1 : denominator <= 5 ? 2 : 3,
  }
}

function generatePatterns(grade: GradeLevel): MathQuestion {
  const step = randInt(1, grade <= 2 ? 3 : grade <= 4 ? 5 : 10)
  const start = randInt(1, 10)
  const length = 5
  const missingIdx = randInt(2, length - 1)
  const sequence = Array.from({ length }, (_, i) => start + step * i)
  const answer = sequence[missingIdx] ?? (start + step * missingIdx)
  const prevNum = sequence[missingIdx - 1] ?? (answer - step)

  const display = sequence.map((n, i) => (i === missingIdx ? '?' : n)).join(', ')

  return {
    id: uid(),
    topic: 'patterns',
    grade,
    questionText: `Temukan angka yang hilang pada pola: ${display}`,
    questionTextEn: `Find the missing number in the pattern: ${display}`,
    narrationText: `Perhatikan pola angka berikut: ${display}. Berapa angka yang hilang?`,
    narrationTextEn: `Look at the number pattern: ${display}. What is the missing number?`,
    correctAnswer: answer,
    choices: shuffle([answer, ...generateDistractors(answer)]),
    hints: [
      { text: `Lihat selisih tiap angka: setiap langkah bertambah ${step}.` },
      { text: `${prevNum} + ${step} = ${answer} ✨` },
    ],
    hintsEn: [
      { text: `Look at how much each number grows: every step adds ${step}.` },
      { text: `${prevNum} + ${step} = ${answer} ✨` },
    ],
    manipulativeType: 'number-line',
    manipulativeData: { sequence, missingIdx, step },
    difficulty: step <= 2 ? 1 : step <= 5 ? 2 : 3,
  }
}

function generateGeometry(grade: GradeLevel): MathQuestion {
  const shapes = [
    { nameId: 'segitiga', sides: 3, nameEn: 'triangle', emoji: '🔺' },
    { nameId: 'persegi', sides: 4, nameEn: 'square', emoji: '🟦' },
    { nameId: 'persegi panjang', sides: 4, nameEn: 'rectangle', emoji: '🟩' },
    { nameId: 'segi lima', sides: 5, nameEn: 'pentagon', emoji: '⬠' },
    { nameId: 'segi enam', sides: 6, nameEn: 'hexagon', emoji: '⬡' },
    { nameId: 'lingkaran', sides: 0, nameEn: 'circle', emoji: '🔵' },
  ]
  const shape = shapes[randInt(0, Math.min(shapes.length - 1, grade + 1))] ?? shapes[0]!

  const choiceSet = new Set<number>([shape.sides])
  for (const candidate of [0, 3, 4, 5, 6, 8]) {
    if (choiceSet.size < 4) choiceSet.add(candidate)
  }

  return {
    id: uid(),
    topic: 'geometry',
    grade,
    questionText: `Berapa banyak sisi lurus pada ${shape.emoji} ${shape.nameId}?`,
    questionTextEn: `How many straight sides does a ${shape.emoji} ${shape.nameEn} have?`,
    narrationText: `Berapa jumlah sisi lurus pada bangun ${shape.nameId}?`,
    narrationTextEn: `How many straight sides does a ${shape.nameEn} have?`,
    correctAnswer: shape.sides,
    choices: shuffle(Array.from(choiceSet)),
    hints: [
      { text: `Bayangkan bentuk ${shape.nameId} ${shape.emoji} dan hitung garis tepi lurusnya.` },
      { text: `Bangun ${shape.nameId} memiliki ${shape.sides} sisi lurus! ✨` },
    ],
    hintsEn: [
      { text: `Picture a ${shape.nameEn} ${shape.emoji} and trace each straight edge.` },
      { text: `A ${shape.nameEn} has ${shape.sides} straight sides! ✨` },
    ],
    manipulativeType: 'none',
    manipulativeData: { shape: shape.nameId, shapeId: shape.nameId, shapeEn: shape.nameEn, sides: shape.sides, emoji: shape.emoji },
    difficulty: shape.sides <= 4 ? 1 : 2,
  }
}

function generateMeasurement(grade: GradeLevel): MathQuestion {
  const lowerItems = [
    {
      qId: '1 meter = berapa sentimeter (cm)?',
      qEn: '1 meter = how many centimeters (cm)?',
      a: 100,
      choices: [100, 10, 50, 1000],
      hintId: 'Ingat ya: 1 meter selalu sama dengan 100 sentimeter!',
      hintEn: 'Remember: 1 meter is always equal to 100 centimeters!',
    },
    {
      qId: '1 jam = berapa menit?',
      qEn: '1 hour = how many minutes?',
      a: 60,
      choices: [60, 30, 100, 24],
      hintId: 'Jarum menit berputar 60 kali dalam 1 jam!',
      hintEn: 'There are 60 minutes in 1 full hour!',
    },
    {
      qId: '1 kilogram (kg) = berapa gram?',
      qEn: '1 kilogram (kg) = how many grams?',
      a: 1000,
      choices: [1000, 100, 500, 10],
      hintId: 'Kata "kilo" artinya seribu, jadi 1 kg = 1000 gram!',
      hintEn: '"Kilo" means one thousand, so 1 kg = 1000 grams!',
    },
  ]

  const upperItems = [
    {
      qId: '2.5 km = berapa meter?',
      qEn: '2.5 km = how many meters?',
      a: 2500,
      choices: [2500, 250, 25000, 25],
      hintId: '1 km = 1000 m, jadi 2.5 × 1000 = 2500 meter!',
      hintEn: '1 km = 1000 m, so 2.5 × 1000 = 2500 meters!',
    },
    {
      qId: '3 jam 30 menit = berapa menit?',
      qEn: '3 hours 30 minutes = how many minutes?',
      a: 210,
      choices: [210, 180, 330, 200],
      hintId: '3 × 60 = 180 menit, lalu 180 + 30 = 210 menit!',
      hintEn: '3 × 60 = 180 minutes, then 180 + 30 = 210 minutes!',
    },
    {
      qId: '1.5 liter = berapa mililiter (mL)?',
      qEn: '1.5 liters = how many milliliters (mL)?',
      a: 1500,
      choices: [1500, 150, 15000, 15],
      hintId: '1 liter = 1000 mL, jadi 1.5 × 1000 = 1500 mL!',
      hintEn: '1 liter = 1000 mL, so 1.5 × 1000 = 1500 mL!',
    },
  ]

  const pool = grade <= 3 ? lowerItems : upperItems
  const item = pool[randInt(0, pool.length - 1)] ?? pool[0]!

  return {
    id: uid(),
    topic: 'measurement',
    grade,
    questionText: item.qId,
    questionTextEn: item.qEn,
    narrationText: item.qId,
    narrationTextEn: item.qEn,
    correctAnswer: item.a,
    choices: shuffle(item.choices),
    hints: [{ text: item.hintId }],
    hintsEn: [{ text: item.hintEn }],
    manipulativeType: 'none',
    manipulativeData: { emoji: '📏' },
    difficulty: grade <= 3 ? 1 : 2,
  }
}

// ============================================
// MAIN COMPOSABLE
// ============================================

const generators: Record<MathTopic, (grade: GradeLevel) => MathQuestion> = {
  'counting': generateCounting,
  'place-value': generatePlaceValue,
  'addition': generateAddition,
  'subtraction': generateSubtraction,
  'multiplication': generateMultiplication,
  'division': generateDivision,
  'fractions': generateFractions,
  'patterns': generatePatterns,
  'geometry': generateGeometry,
  'measurement': generateMeasurement,
}

export function useMathGenerator() {
  function generateQuestion(topic: MathTopic, grade: GradeLevel, _lang: 'id' | 'en' = 'id'): MathQuestion {
    return generators[topic](grade)
  }

  function generateBatch(
    topics: MathTopic[],
    grade: GradeLevel,
    count: number = 5,
    _lang: 'id' | 'en' = 'id',
  ): MathQuestion[] {
    const questions: MathQuestion[] = []
    if (topics.length === 0) return questions
    for (let i = 0; i < count; i++) {
      const topic = topics[i % topics.length] ?? 'addition'
      questions.push(generateQuestion(topic, grade))
    }
    return questions
  }

  function getTopicsForGrade(grade: GradeLevel): MathTopic[] {
    const all: MathTopic[] = ['counting', 'addition', 'subtraction', 'patterns']
    if (grade >= 2) all.push('place-value', 'fractions', 'geometry', 'measurement')
    if (grade >= 3) all.push('multiplication', 'division')
    return all
  }

  return {
    generateQuestion,
    generateBatch,
    getTopicsForGrade,
  }
}
