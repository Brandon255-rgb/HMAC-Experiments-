"use client"

import { useAtom } from "jotai"
import { analysisResultAtom } from "@/lib/atoms"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@workspace/ui/components/card"
import { Badge } from "@workspace/ui/components/badge"
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, LineChart, Line } from "recharts"

export default function PredictionVisualizer() {
  const [result] = useAtom(analysisResultAtom)

  if (!result) return null

  const { predictions, analysis, hmacValidation, advancedAnalysis } = result

  return (
    <div className="space-y-6">
      {/* Predictions */}
      <Card>
        <CardHeader>
          <CardTitle>Predictions</CardTitle>
          <CardDescription>Expected next values based on pattern analysis</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-3">
            {predictions.slice(0, 5).map((pred, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <span className="font-semibold">Next {i + 1}:</span>
                <div className="flex gap-2 items-center">
                  <span className="text-2xl font-bold text-primary">{Math.round(pred.value)}</span>
                  <Badge variant={pred.confidence > 0.7 ? "default" : "secondary"}>
                    {(pred.confidence * 100).toFixed(0)}% confidence
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Pattern Analysis */}
      <Card>
        <CardHeader>
          <CardTitle>Pattern Analysis</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">Mean</p>
              <p className="text-2xl font-bold">{analysis.mean.toFixed(2)}</p>
            </div>
            <div className="p-3 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">Std Dev</p>
              <p className="text-2xl font-bold">{analysis.stdDev.toFixed(2)}</p>
            </div>
            <div className="p-3 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">Trend</p>
              <p className="text-2xl font-bold">{analysis.trend > 0 ? "📈" : "📉"}</p>
            </div>
            <div className="p-3 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">Volatility</p>
              <p className="text-2xl font-bold">{(analysis.volatility * 100).toFixed(1)}%</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* HMAC Validation */}
      <Card>
        <CardHeader>
          <CardTitle>HMAC Validation</CardTitle>
          <CardDescription>Accuracy metrics for pattern prediction</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="p-3 bg-muted rounded-lg">
            <p className="text-sm text-muted-foreground mb-1">Overall Accuracy</p>
            <div className="flex items-center gap-2">
              <div className="flex-1 bg-background rounded-full h-2 overflow-hidden">
                <div
                  className="bg-primary h-full transition-all"
                  style={{ width: `${hmacValidation.accuracy * 100}%` }}
                />
              </div>
              <span className="font-bold text-sm">{(hmacValidation.accuracy * 100).toFixed(1)}%</span>
            </div>
          </div>
          <div className="text-sm text-muted-foreground">
            <p>Deviation: {hmacValidation.meanDeviation.toFixed(4)}</p>
            <p>Max Error: {hmacValidation.maxError.toFixed(2)}</p>
          </div>
        </CardContent>
      </Card>

      {/* Weighted Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>Weighted Distribution by Interval</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={analysis.weightedIntervals}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="interval" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="weight" fill="var(--color-primary)" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {advancedAnalysis && (
        <>
          {/* Fourier Peaks */}
          <Card>
            <CardHeader>
              <CardTitle>Fourier Frequency Peaks</CardTitle>
              <CardDescription>Dominant frequency components in the sequence</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-1 gap-2">
                {advancedAnalysis.fourierPeaks.map((peak, i) => (
                  <div key={i} className="flex items-center justify-between p-2 bg-muted rounded">
                    <span className="text-sm">Freq {(peak.frequency * 100).toFixed(1)}%</span>
                    <div className="flex-1 mx-3 bg-background rounded h-1.5">
                      <div
                        className="bg-blue-500 h-full rounded transition-all"
                        style={{ width: `${Math.min(peak.magnitude / 10, 1) * 100}%` }}
                      />
                    </div>
                    <span className="text-sm font-mono">{peak.magnitude.toFixed(3)}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Entropy & Chaos */}
          <Card>
            <CardHeader>
              <CardTitle>Entropy & Chaos Analysis</CardTitle>
              <CardDescription>Randomness and dynamical system characteristics</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-gradient-to-br from-purple-500/10 to-blue-500/10 rounded-lg border border-purple-500/20">
                <p className="text-sm text-muted-foreground mb-2">Shannon Entropy</p>
                <p className="text-3xl font-bold">{advancedAnalysis.entropy.toFixed(3)}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Randomness: {advancedAnalysis.entropy > 0.5 ? "High" : "Low"}
                </p>
              </div>

              <div className="p-4 bg-gradient-to-br from-red-500/10 to-orange-500/10 rounded-lg border border-red-500/20">
                <p className="text-sm text-muted-foreground mb-2">Lyapunov Exponent</p>
                <p className="text-3xl font-bold">{advancedAnalysis.lyapunovExponent.toFixed(3)}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Chaos: {advancedAnalysis.lyapunovExponent > 0.5 ? "Chaotic" : "Stable"}
                </p>
              </div>

              <div className="p-4 bg-gradient-to-br from-cyan-500/10 to-blue-500/10 rounded-lg border border-cyan-500/20">
                <p className="text-sm text-muted-foreground mb-2">Quantum Ensemble Score</p>
                <p className="text-3xl font-bold">{advancedAnalysis.quantumEnsembleScore.toFixed(3)}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Coherence: {advancedAnalysis.quantumEnsembleScore > 0.5 ? "High" : "Low"}
                </p>
              </div>

              <div className="p-4 bg-gradient-to-br from-green-500/10 to-emerald-500/10 rounded-lg border border-green-500/20">
                <p className="text-sm text-muted-foreground mb-2">Spectral Density</p>
                <p className="text-3xl font-bold">{advancedAnalysis.spectralDensity.toFixed(3)}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Power: {advancedAnalysis.spectralDensity > 5 ? "Strong" : "Weak"}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Autocorrelation */}
          <Card>
            <CardHeader>
              <CardTitle>Autocorrelation Analysis</CardTitle>
              <CardDescription>Periodic patterns and lag correlations</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={advancedAnalysis.autocorrelation}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="lag" />
                  <YAxis domain={[-1, 1]} />
                  <Tooltip />
                  <Line type="monotone" dataKey="correlation" stroke="var(--color-primary)" dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Recurrence Patterns */}
          {advancedAnalysis.recurrencePatterns.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Recurrence Patterns</CardTitle>
                <CardDescription>Most frequently appearing subsequences</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {advancedAnalysis.recurrencePatterns.map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <span className="font-mono text-sm">[{item.pattern.join(", ")}]</span>
                    <div className="flex items-center gap-2">
                      <div className="w-24 bg-background rounded h-2">
                        <div
                          className="bg-amber-500 h-full rounded transition-all"
                          style={{ width: `${Math.min(item.frequency / 3, 1) * 100}%` }}
                        />
                      </div>
                      <Badge variant="outline">{item.frequency}x</Badge>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Markov Predictions */}
          <Card>
            <CardHeader>
              <CardTitle>Markov Chain Predictions</CardTitle>
              <CardDescription>State-based transition predictions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3">
                {advancedAnalysis.markovPredictions.slice(0, 5).map((pred, i) => (
                  <div key={i} className="p-3 bg-muted rounded-lg">
                    <p className="text-xs text-muted-foreground mb-1">Step {i + 1}</p>
                    <p className="text-2xl font-bold">{Math.round(pred)}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
