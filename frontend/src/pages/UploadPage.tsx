import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { uploadFile, analyseDataset } from '../api/client'
import type { AnalyseResponse, UploadResponse } from '../types'

interface Props {
  onAnalysisComplete: (upload: UploadResponse, analysis: AnalyseResponse) => void
}

export default function UploadPage({ onAnalysisComplete }: Props) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const navigate = useNavigate()

  const handleFile = async (file: File) => {
    setLoading(true)
    setError(null)

    try {
      const uploadResult = await uploadFile(file)
      const analysisResult = await analyseDataset(uploadResult.dataset_id)
      onAnalysisComplete(uploadResult, analysisResult)
    } catch (err) {
      setError('Something went wrong. Please check your file and try again.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files?.[0]
    if (file) handleFile(file)
  }

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col">
      {/* Nav */}
      <nav className="px-8 py-5 flex items-center justify-between border-b border-gray-800/50">
        <span
          onClick={() => navigate('/')}
          className="text-white font-bold text-lg tracking-tight cursor-pointer hover:text-blue-400 transition-colors"
        >
          Lumina
        </span>
        <button
          onClick={() => navigate('/')}
          className="text-sm text-gray-400 hover:text-white transition-colors"
        >
          ← Back
        </button>
      </nav>

      {/* Upload Area */}
      <div className="flex-1 flex flex-col items-center justify-center px-8 gap-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <h2 className="text-2xl font-bold text-white">Upload your dataset</h2>
          <p className="text-gray-400 text-sm">
            Supports CSV and XLSX files up to 50MB
          </p>
        </div>

        <label className="w-full max-w-lg cursor-pointer">
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-2xl p-12 flex flex-col items-center gap-4 transition-colors ${
              dragOver
                ? 'border-blue-500 bg-blue-500/5'
                : 'border-gray-700 hover:border-gray-500'
            }`}
          >
            <div className="bg-gray-800 rounded-full p-4">
              <svg
                className="w-8 h-8 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
                />
              </svg>
            </div>
            <div className="flex flex-col items-center gap-1">
              <span className="text-white text-sm font-medium">
                Drop your file here or click to browse
              </span>
              <span className="text-gray-500 text-xs">CSV, XLSX</span>
            </div>
          </div>
          <input
            type="file"
            accept=".csv,.xlsx"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>

        {loading && (
          <div className="flex flex-col items-center gap-3">
            <div className="flex items-center gap-2 text-blue-400 text-sm">
              <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                <circle
                  className="opacity-25"
                  cx="12" cy="12" r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v8z"
                />
              </svg>
              Uploading and analysing your dataset...
            </div>
            <p className="text-gray-500 text-xs">This may take a few seconds</p>
          </div>
        )}

        {error && (
          <div className="bg-red-900/20 border border-red-700 rounded-xl px-6 py-3">
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}
      </div>
    </div>
  )
}