import { useState } from 'react'
import { analyseDataset, uploadFile } from '../api/client'
import type { AnalyseResponse, UploadResponse } from '../types'

interface Props {
  onAnalysisComplete: (
    upload: UploadResponse,
    analysis: AnalyseResponse
  ) => void
}

export default function FileUpload({ onAnalysisComplete }: Props) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setLoading(true)
    setError(null)

    try {
      // Step 1 — upload
      const uploadResult = await uploadFile(file)

      // Step 2 — analyse
      const analysisResult = await analyseDataset(uploadResult.dataset_id)

      onAnalysisComplete(uploadResult, analysisResult)
    } catch (err) {
      setError('Something went wrong. Please try again.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-950">
      <div className="bg-gray-900 border border-gray-700 rounded-2xl p-10 flex flex-col items-center gap-6 w-full max-w-md">
        <h1 className="text-3xl font-bold text-white tracking-tight">
          Palantir
        </h1>
        <p className="text-gray-400 text-sm text-center">
          Upload a CSV or XLSX file to begin autonomous analysis
        </p>

        <label className="w-full cursor-pointer">
          <div className="border-2 border-dashed border-gray-600 hover:border-blue-500 transition-colors rounded-xl p-8 flex flex-col items-center gap-3">
            <span className="text-4xl">📂</span>
            <span className="text-gray-300 text-sm font-medium">
              Click to upload your file
            </span>
            <span className="text-gray-500 text-xs">CSV or XLSX</span>
          </div>
          <input
            type="file"
            accept=".csv,.xlsx"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>

        {loading && (
          <div className="flex items-center gap-2 text-blue-400 text-sm">
            <svg
              className="animate-spin h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
            >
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
            Uploading and analysing...
          </div>
        )}

        {error && (
          <p className="text-red-400 text-sm text-center">{error}</p>
        )}
      </div>
    </div>
  )
}