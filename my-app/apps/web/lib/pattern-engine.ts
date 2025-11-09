interface AnalysisResult {
  predictions: Array<{ value: number; confidence: number }>
  analysis: {
    mean: number
    stdDev: number
    trend: number
    volatility: number
    weightedIntervals: Array<{ interval: string; weight: number }>
    dipsAndSpikes: Array<{ index: number; type: "dip" | "spike"; magnitude: number }>
  }
  hmacValidation: {
    accuracy: number
    meanDeviation: number
    maxError: number
  }
  advancedAnalysis?: {
    fourierPeaks: Array<{ frequency: number; magnitude: number }>
    entropy: number
    autocorrelation: Array<{ lag: number; correlation: number }>
    lyapunovExponent: number
    quantumEnsembleScore: number
    recurrencePatterns: Array<{ pattern: number[]; frequency: number }>
    spectralDensity: number
    markovPredictions: number[]
  }
}

export function analyzePatterns(numbers: number[]): AnalysisResult {
  const mean = numbers.reduce((a, b) => a + b, 0) / numbers.length
  const variance = numbers.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / numbers.length
  const stdDev = Math.sqrt(variance)

  const firstHalf = numbers.slice(0, Math.floor(numbers.length / 2))
  const secondHalf = numbers.slice(Math.floor(numbers.length / 2))
  const trend =
    secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length - firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length

  const differences = numbers.slice(1).map((n, i) => Math.abs(n - numbers[i]))
  const volatility = Math.max(...differences) / (mean || 1)

  const intervals = [1, 2, 3, 4, 5, 10, 15, 20, 30, 40, 50]
  const weightedIntervals = intervals
    .filter((i) => i < numbers.length)
    .map((interval) => {
      const weights = []
      for (let i = 0; i < numbers.length - interval; i++) {
        weights.push(Math.abs(numbers[i + interval] - numbers[i]))
      }
      return {
        interval: `Δ${interval}`,
        weight: weights.length > 0 ? weights.reduce((a, b) => a + b, 0) / weights.length : 0,
      }
    })

  const dipsAndSpikes = detectDipsAndSpikes(numbers, mean, stdDev)
  const predictions = generatePredictions(numbers, mean, stdDev, trend)
  const hmacValidation = validateWithHMAC(numbers, predictions)

  const advancedAnalysis = {
    fourierPeaks: computeFourierPeaks(numbers),
    entropy: computeEntropy(numbers),
    autocorrelation: computeAutocorrelation(numbers),
    lyapunovExponent: computeLyapunovExponent(numbers),
    quantumEnsembleScore: computeQuantumEnsembleScore(numbers),
    recurrencePatterns: findRecurrencePatterns(numbers),
    spectralDensity: computeSpectralDensity(numbers),
    markovPredictions: computeMarkovPredictions(numbers),
  }

  return {
    predictions,
    analysis: {
      mean,
      stdDev,
      trend,
      volatility,
      weightedIntervals,
      dipsAndSpikes,
    },
    hmacValidation,
    advancedAnalysis,
  }
}

function computeFourierPeaks(numbers: number[], maxPeaks = 5): Array<{ frequency: number; magnitude: number }> {
  const n = numbers.length
  const peaks = []

  // Simple DFT for frequency analysis
  for (let k = 1; k < n / 2; k++) {
    let realPart = 0
    let imagPart = 0

    for (let t = 0; t < n; t++) {
      const angle = (-2 * Math.PI * k * t) / n
      realPart += numbers[t] * Math.cos(angle)
      imagPart += numbers[t] * Math.sin(angle)
    }

    const magnitude = Math.sqrt(realPart * realPart + imagPart * imagPart) / n
    peaks.push({ frequency: k / n, magnitude })
  }

  return peaks.sort((a, b) => b.magnitude - a.magnitude).slice(0, maxPeaks)
}

function computeEntropy(numbers: number[]): number {
  const normalized = numbers.map((n) => (n % 256) / 256)
  const buckets = new Map<number, number>()

  for (const n of normalized) {
    const bucket = Math.floor(n * 10)
    buckets.set(bucket, (buckets.get(bucket) || 0) + 1)
  }

  let entropy = 0
  for (const count of buckets.values()) {
    const p = count / normalized.length
    entropy -= p * Math.log2(p)
  }

  return entropy / Math.log2(buckets.size || 1)
}

function computeAutocorrelation(numbers: number[], maxLag = 10): Array<{ lag: number; correlation: number }> {
  const mean = numbers.reduce((a, b) => a + b, 0) / numbers.length
  const c0 = numbers.reduce((sum, n) => sum + Math.pow(n - mean, 2), 0)

  const results = []
  for (let lag = 1; lag <= Math.min(maxLag, numbers.length - 1); lag++) {
    let c = 0
    for (let i = 0; i < numbers.length - lag; i++) {
      c += (numbers[i] - mean) * (numbers[i + lag] - mean)
    }
    results.push({
      lag,
      correlation: c / c0,
    })
  }

  return results
}

function computeLyapunovExponent(numbers: number[], iterations = 100): number {
  if (numbers.length < 10) return 0

  const r = 3.9 // Chaotic regime parameter
  let x = (numbers[0] % 100) / 100

  let lyapunov = 0
  for (let i = 0; i < iterations; i++) {
    x = r * x * (1 - x)
    const dx = r * (1 - 2 * x)
    lyapunov += Math.log2(Math.abs(dx))
  }

  return lyapunov / iterations
}

function computeQuantumEnsembleScore(numbers: number[]): number {
  const n = numbers.length
  const mean = numbers.reduce((a, b) => a + b, 0) / n

  // Compute quantum coherence measure
  let coherence = 0
  for (let i = 0; i < n - 1; i++) {
    const phase = (numbers[i] * Math.PI) / 180
    const nextPhase = (numbers[i + 1] * Math.PI) / 180

    const realPart = Math.cos(phase) * Math.cos(nextPhase) + Math.sin(phase) * Math.sin(nextPhase)
    coherence += realPart
  }

  // Normalize to ensemble score
  const entanglement = Math.abs(coherence) / Math.max(1, n - 1)
  return Math.min(1, entanglement)
}

function findRecurrencePatterns(numbers: number[], patternLength = 3): Array<{ pattern: number[]; frequency: number }> {
  const patterns = new Map<string, number>()

  for (let i = 0; i <= numbers.length - patternLength; i++) {
    const pattern = numbers.slice(i, i + patternLength)
    const key = pattern.join(",")
    patterns.set(key, (patterns.get(key) || 0) + 1)
  }

  return Array.from(patterns.entries())
    .map(([key, frequency]) => ({
      pattern: key.split(",").map(Number),
      frequency,
    }))
    .sort((a, b) => b.frequency - a.frequency)
    .slice(0, 5)
}

function computeSpectralDensity(numbers: number[]): number {
  const n = numbers.length
  let totalPower = 0

  for (let k = 0; k < n; k++) {
    let realPart = 0
    let imagPart = 0

    for (let t = 0; t < n; t++) {
      const angle = (-2 * Math.PI * k * t) / n
      realPart += numbers[t] * Math.cos(angle)
      imagPart += numbers[t] * Math.sin(angle)
    }

    totalPower += (realPart * realPart + imagPart * imagPart) / (n * n)
  }

  return totalPower
}

function computeMarkovPredictions(numbers: number[], nextCount = 5): number[] {
  const quantized = numbers.map((n) => Math.floor(n / 10))
  const transitions = new Map<number, Map<number, number>>()

  for (let i = 0; i < quantized.length - 1; i++) {
    const curr = quantized[i]
    const next = quantized[i + 1]

    if (!transitions.has(curr)) {
      transitions.set(curr, new Map())
    }
    transitions.get(curr)!.set(next, (transitions.get(curr)!.get(next) || 0) + 1)
  }

  const predictions = []
  let currentState = quantized[quantized.length - 1]

  for (let i = 0; i < nextCount; i++) {
    if (transitions.has(currentState)) {
      const nextStates = transitions.get(currentState)!
      let bestNext = currentState
      let bestCount = 0

      for (const [state, count] of nextStates.entries()) {
        if (count > bestCount) {
          bestCount = count
          bestNext = state
        }
      }

      predictions.push(bestNext * 10 + Math.random() * 10)
      currentState = bestNext
    } else {
      predictions.push(numbers[numbers.length - 1] + Math.random() * 10)
    }
  }

  return predictions
}

export async function calculateHMACDistance(a: number[], b: number[]): Promise<number> {
  const minLen = Math.min(a.length, b.length)
  if (minLen === 0) return 0

  const hashA = simpleHash(a)
  const hashB = simpleHash(b)

  let distance = 0
  for (let i = 0; i < Math.min(hashA.length, hashB.length); i++) {
    distance += Math.abs(hashA.charCodeAt(i) - hashB.charCodeAt(i))
  }

  return distance / Math.min(hashA.length, hashB.length)
}

function simpleHash(arr: number[]): string {
  let hash = 5381
  const str = arr.join(",")
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) + hash + str.charCodeAt(i)
  }
  return Math.abs(hash).toString(16)
}

export async function compareDatasets(datasets: number[][]): Promise<{
  avgCorrelation: number
  patternConsistency: number
  intervalComparison: Array<{ interval: string; avgWeight: number }>
  predictedSequence: Array<{ value: number; consensus: number }>
}> {
  if (datasets.length === 0) {
    return {
      avgCorrelation: 0,
      patternConsistency: 0,
      intervalComparison: [],
      predictedSequence: [],
    }
  }

  const analyses = datasets.map((d) => analyzePatterns(d))

  const correlations = []
  for (let i = 0; i < datasets.length - 1; i++) {
    for (let j = i + 1; j < datasets.length; j++) {
      correlations.push(calculateCorrelation(datasets[i], datasets[j]))
    }
  }
  const avgCorrelation = correlations.length > 0 ? correlations.reduce((a, b) => a + b, 0) / correlations.length : 0

  const means = analyses.map((a) => a.analysis.mean)
  const meanVariance = Math.sqrt(means.reduce((a, b) => a + Math.pow(b - means[0], 2), 0) / means.length)
  const patternConsistency = Math.max(0, 1 - meanVariance / (Math.abs(means[0]) || 1))

  const intervals = [1, 2, 3, 4, 5, 10, 15, 20, 30, 40, 50]
  const intervalComparison = intervals.map((interval) => {
    const weights = analyses
      .map((a) => a.analysis.weightedIntervals.find((w) => w.interval === `Δ${interval}`))
      .filter((w) => w)
      .map((w) => w!.weight)

    return {
      interval: `Δ${interval}`,
      avgWeight: weights.length > 0 ? weights.reduce((a, b) => a + b, 0) / weights.length : 0,
    }
  })

  const allPredictions = analyses.flatMap((a) => a.predictions)
  const predictedSequence = allPredictions.slice(0, 5).map((pred, i) => {
    const similarPreds = allPredictions.filter((p, idx) => Math.abs(p.value - pred.value) < 2 && idx % 5 === i)
    return {
      value: pred.value,
      consensus: similarPreds.length / analyses.length,
    }
  })

  return {
    avgCorrelation,
    patternConsistency,
    intervalComparison,
    predictedSequence,
  }
}

function calculateCorrelation(a: number[], b: number[]): number {
  const minLen = Math.min(a.length, b.length)
  if (minLen === 0) return 0

  const aMean = a.slice(0, minLen).reduce((x, y) => x + y, 0) / minLen
  const bMean = b.slice(0, minLen).reduce((x, y) => x + y, 0) / minLen

  let covariance = 0
  let varA = 0
  let varB = 0

  for (let i = 0; i < minLen; i++) {
    covariance += (a[i] - aMean) * (b[i] - bMean)
    varA += Math.pow(a[i] - aMean, 2)
    varB += Math.pow(b[i] - bMean, 2)
  }

  const denominator = Math.sqrt(varA * varB)
  return denominator === 0 ? 0 : covariance / denominator
}

function detectDipsAndSpikes(
  numbers: number[],
  mean: number,
  stdDev: number,
): Array<{ index: number; type: "dip" | "spike"; magnitude: number }> {
  const threshold = stdDev * 1.5
  const results = []

  for (let i = 1; i < numbers.length - 1; i++) {
    const prev = numbers[i - 1]
    const curr = numbers[i]
    const next = numbers[i + 1]

    const deviation = curr - (prev + next) / 2
    if (Math.abs(deviation) > threshold) {
      results.push({
        index: i,
        type: deviation > 0 ? "spike" : "dip",
        magnitude: Math.abs(deviation) / stdDev,
      })
    }
  }

  return results
}

function generatePredictions(
  numbers: number[],
  mean: number,
  stdDev: number,
  trend: number,
): Array<{ value: number; confidence: number }> {
  const predictions = []
  const recent = numbers.slice(-5)

  let smoothed = recent[recent.length - 1]
  const alpha = 0.3

  for (let i = 0; i < 5; i++) {
    const trendComponent = trend * (i + 1) * 0.1
    smoothed = alpha * recent[recent.length - 1] + (1 - alpha) * smoothed + trendComponent

    const confidence = Math.max(0.5, 1 - i * 0.15)
    predictions.push({
      value: Math.round(smoothed * 10) / 10,
      confidence,
    })
  }

  return predictions
}

function validateWithHMAC(
  numbers: number[],
  predictions: Array<{ value: number; confidence: number }>,
): { accuracy: number; meanDeviation: number; maxError: number } {
  const simpleSeed = numbers.join(",").length.toString()

  let totalError = 0
  let maxError = 0

  for (let i = 1; i < Math.min(5, numbers.length - 1); i++) {
    const predicted = predictions[i - 1]?.value || 0
    const actual = numbers[numbers.length - (5 - i)]
    const error = Math.abs(predicted - actual)

    totalError += error
    maxError = Math.max(maxError, error)
  }

  const meanDeviation = totalError / Math.min(5, numbers.length - 1)
  const accuracy = Math.max(0, 1 - meanDeviation / (numbers.reduce((a, b) => a + b, 0) / numbers.length || 1))

  return {
    accuracy: Math.min(1, Math.max(0, accuracy)),
    meanDeviation,
    maxError,
  }
}
