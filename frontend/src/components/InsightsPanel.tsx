import { useEffect, useState } from 'react'
import { getInsights } from '../api/client'

interface Props {
  datasetId: string
}

export default function InsightsPanel({ datasetId }: Props) {
  const [insights, setInsights] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchInsights = async () => {
    setLoading(true)
    setError(null)
    setInsights(null)

    try {
      const result = await getInsights(datasetId)

      // Check if Gemini returned an error string instead of insights
      if (result.insights.startsWith('LLM Error:')) {
        setError(result.insights)
      } else {
        setInsights(result.insights)
      }
    } catch (err) {
      setError('Failed to load insights. The model may be temporarily unavailable.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchInsights()
  }, [datasetId])

  return (
    <div className="bg-gray-900 border border-gray-700 rounded-xl p-6">
      <h2 className="text-lg font-semibold text-white mb-4">
        🤖 AI Insights
      </h2>

      {loading && (
        <div className="flex items-center gap-2 text-blue-400 text-sm">
          <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8v8z"
            />
          </svg>
          Generating insights...
        </div>
      )}

      {error && !loading && (
        <div className="flex flex-col gap-4">
          <div className="bg-red-900/20 border border-red-700 rounded-xl px-4 py-3">
            <p className="text-red-400 text-sm">
              ⚠️ The AI model is temporarily unavailable. Please try again.
            </p>
          </div>
          <button
            onClick={fetchInsights}
            className="self-start flex items-center gap-2 bg-gray-800 hover:bg-gray-700 transition-colors text-white text-sm font-medium px-4 py-2 rounded-lg border border-gray-600"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            Try Again
          </button>
        </div>
      )}

      {insights && !loading && (
        <div className="flex flex-col gap-3">
          {insights
            .split('\n')
            .filter((line) => line.trim() !== '')
            .map((line, index) => (
              <div
                key={index}
                className="bg-gray-800 rounded-lg px-4 py-3 text-gray-300 text-sm leading-relaxed"
              >
                {line.replace(/^[-•*]\s*/, '')}
              </div>
            ))}
        </div>
      )}
    </div>
  )
}