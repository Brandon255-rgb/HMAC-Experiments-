"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@workspace/ui/components/card"
import { Button } from "@workspace/ui/components/button"
import { Textarea } from "@workspace/ui/components/textarea"
import { analyzePatterns } from "@/lib/pattern-engine"
import { useAtom } from "jotai"
import { analysisResultAtom } from "@/lib/atoms"

interface PatternAnalyzerProps {
  onAnalysisComplete: () => void
  onDatasetAdd?: (name: string, numbers: number[]) => void
}

export default function PatternAnalyzer({ onAnalysisComplete, onDatasetAdd }: PatternAnalyzerProps) {
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [, setResult] = useAtom(analysisResultAtom)

  const handleAnalyze = async () => {
    if (!input.trim()) return

    setLoading(true)
    try {
      const numbers = input
        .split(/[\s,\n]+/)
        .map((n) => Number.parseInt(n, 10))
        .filter((n) => !isNaN(n))

      if (numbers.length < 5) {
        alert("Need at least 5 numbers to analyze")
        setLoading(false)
        return
      }

      const result = analyzePatterns(numbers)
      setResult(result)

      if (onDatasetAdd) {
        onDatasetAdd(`Dataset ${new Date().getTime()}`, numbers)
      }

      onAnalysisComplete()
    } catch (error) {
      console.error("Analysis error:", error)
      alert("Error analyzing patterns")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>Input Numbers</CardTitle>
        <CardDescription>Paste your number sequence (space, comma, or newline separated)</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col gap-4">
        <Textarea
          placeholder="1 2 3 5 8 13 21 34 55 89..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="flex-1 font-mono text-sm"
        />
        <Button onClick={handleAnalyze} disabled={loading} size="lg" className="w-full">
          {loading ? "Analyzing..." : "Analyze Patterns"}
        </Button>
      </CardContent>
    </Card>
  )
}
