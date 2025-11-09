import { atom } from "jotai"

interface AnalysisResult {
  predictions: Array<{ value: number; confidence: number }>
  analysis: any
  hmacValidation: any
}

export const analysisResultAtom = atom<AnalysisResult | null>(null)
export const datasetsAtom = atom<Array<{ name: string; numbers: number[] }>>([])
