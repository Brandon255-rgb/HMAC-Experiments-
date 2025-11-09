"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@workspace/ui/components/card"
import { Badge } from "@workspace/ui/components/badge"
import { analyzePatterns, compareDatasets, calculateHMACDistance } from "@/lib/pattern-engine"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

interface DatasetComparatorProps {
  datasets: Array<{ name: string; numbers: number[] }>
}

export default function DatasetComparator({ datasets }: DatasetComparatorProps) {
  const [comparison, setComparison] = useState<any>(null)
  const [hmacDistances, setHmacDistances] = useState<Array<{ pair: string; distance: number }>>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const performComparison = async () => {
      if (datasets.length < 2) return
      setLoading(true)
      try {
        const result = await compareDatasets(datasets.map((d) => d.numbers))
        setComparison(result)
      } catch (error) {
        console.error("Comparison error:", error)
      } finally {
        setLoading(false)
      }
    }
    performComparison()
  }, [datasets])

  useEffect(() => {
    const calculateDistances = async () => {
      if (datasets.length < 2) return
      const distances = []
      for (let i = 0; i < datasets.length; i++) {
        for (let j = i + 1; j < datasets.length; j++) {
          const distance = await calculateHMACDistance(datasets[i].numbers, datasets[j].numbers)
          distances.push({
            pair: `${datasets[i].name.slice(0, 8)} vs ${datasets[j].name.slice(0, 8)}`,
            distance,
          })
        }
      }
      setHmacDistances(distances)
    }
    calculateDistances()
  }, [datasets])

  const analyses = datasets.map((d) => analyzePatterns(d.numbers))

  if (!comparison) return null

  return (
    <div className="space-y-6">
      {/* Overall Metrics */}
      <Card>
        <CardHeader>
          <CardTitle>Cross-Dataset Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-3 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">Datasets</p>
              <p className="text-2xl font-bold">{datasets.length}</p>
            </div>
            <div className="p-3 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">Avg Correlation</p>
              <p className="text-2xl font-bold">{(comparison.avgCorrelation * 100).toFixed(1)}%</p>
            </div>
            <div className="p-3 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">Pattern Consistency</p>
              <p className="text-2xl font-bold">{(comparison.patternConsistency * 100).toFixed(1)}%</p>
            </div>
            <div className="p-3 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">Avg Trend</p>
              <p className="text-2xl font-bold">
                {analyses.reduce((a, b) => a + b.analysis.trend, 0) / analyses.length > 0 ? "📈" : "📉"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* HMAC Distance Analysis */}
      {hmacDistances.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>HMAC Distance Between Datasets</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={hmacDistances}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="pair" angle={-45} textAnchor="end" height={80} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="distance" fill="var(--color-primary)" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Weighted Intervals Comparison */}
      <Card>
        <CardHeader>
          <CardTitle>Interval Patterns Across Datasets</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {comparison.intervalComparison.map((ic, i) => (
              <div key={i} className="flex justify-between items-center p-2 bg-muted rounded">
                <span className="font-mono text-sm">{ic.interval}</span>
                <div className="flex-1 mx-4 bg-background rounded-full h-2 overflow-hidden">
                  <div className="bg-primary h-full" style={{ width: `${Math.min(100, ic.avgWeight * 10)}%` }} />
                </div>
                <span className="text-sm font-semibold">{ic.avgWeight.toFixed(2)}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Consensus Predictions */}
      <Card>
        <CardHeader>
          <CardTitle>Consensus Predictions</CardTitle>
          <p className="text-sm text-muted-foreground">Agreement across all dataset analyses</p>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {comparison.predictedSequence.map((pred, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <span className="font-semibold">Position {i + 1}:</span>
                <div className="flex gap-3 items-center">
                  <span className="text-2xl font-bold text-primary">{Math.round(pred.value)}</span>
                  <Badge variant={pred.consensus > 0.7 ? "default" : "secondary"}>
                    {(pred.consensus * 100).toFixed(0)}% agreement
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Individual Dataset Stats */}
      <Card>
        <CardHeader>
          <CardTitle>Individual Dataset Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {analyses.map((analysis, i) => (
              <div key={i} className="p-3 border rounded-lg space-y-2">
                <p className="font-semibold text-sm">{datasets[i].name}</p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                  <div>
                    <p className="text-muted-foreground">Mean</p>
                    <p className="font-mono">{analysis.analysis.mean.toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">StdDev</p>
                    <p className="font-mono">{analysis.analysis.stdDev.toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Trend</p>
                    <p className="font-mono">{analysis.analysis.trend.toFixed(3)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Accuracy</p>
                    <p className="font-mono">{(analysis.hmacValidation.accuracy * 100).toFixed(1)}%</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
