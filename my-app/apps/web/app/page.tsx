"use client"

import { useState } from "react"
import PatternAnalyzer from "@/components/pattern-analyzer"
import PredictionVisualizer from "@/components/prediction-visualizer"
import DatasetComparator from "@/components/dataset-comparator"

export default function Home() {
  const [analyzed, setAnalyzed] = useState(false)
  const [datasets, setDatasets] = useState<Array<{ name: string; numbers: number[] }>>([])

  const handleDatasetAdd = (name: string, numbers: number[]) => {
    setDatasets((prev) => [...prev, { name, numbers }])
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-background to-card p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="space-y-2 text-center">
          <h1 className="text-4xl font-bold tracking-tight">RNG Pattern Detector</h1>
          <p className="text-muted-foreground">
            Analyze number sequences and predict upcoming values using statistical pattern recognition
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <PatternAnalyzer onAnalysisComplete={() => setAnalyzed(true)} onDatasetAdd={handleDatasetAdd} />
          </div>
          {analyzed && (
            <div>
              <PredictionVisualizer />
            </div>
          )}
        </div>

        {datasets.length > 1 && (
          <div>
            <DatasetComparator datasets={datasets} />
          </div>
        )}
      </div>
    </main>
  )
}
