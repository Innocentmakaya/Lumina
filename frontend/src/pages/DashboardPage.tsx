import { useState } from 'react'
import type { AnalyseResponse, CleaningResponse, UploadResponse } from '../types'
import DataSummary from '../components/DataSummary'
import InsightsPanel from '../components/InsightsPanel'
import ChatBox from '../components/ChatBox'
import ChartPanel from '../components/ChartPanel'
import DataQualityPanel from '../components/DataQualityPanel'
import CleaningPreview from '../components/CleaningPreview'

interface Props {
  upload: UploadResponse
  analysis: AnalyseResponse
  onReset: () => void
}

type Tab = 'overview' | 'insights' | 'charts' | 'clean'

const tabs: { key: Tab; label: string; icon: React.ReactNode }[] = [
  {
    key: 'overview',
    label: 'Overview',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
      </svg>
    ),
  },
  {
    key: 'insights',
    label: 'Insights',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
      </svg>
    ),
  },
  {
    key: 'charts',
    label: 'Charts',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
  },
  {
    key: 'clean',
    label: 'Clean',
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
      </svg>
    ),
  },
]

export default function DashboardPage({ upload, analysis, onReset }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('overview')
  const [cleaningResult, setCleaningResult] = useState<CleaningResponse | null>(null)
  const [animating, setAnimating] = useState(false)

  const handleTabChange = (tab: Tab) => {
    if (tab === activeTab) return
    setAnimating(true)
    setTimeout(() => {
      setActiveTab(tab)
      setAnimating(false)
    }, 150)
  }

  const handleCleaningComplete = (result: CleaningResponse) => {
    setCleaningResult(result)
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col">

      {/* ---- Top Nav ---- */}
      <nav className="px-8 py-4 flex items-center justify-between border-b border-gray-800/50">
        <span className="text-white font-bold text-lg tracking-tight">
          Lumina
        </span>
        <div className="flex items-center gap-2 text-gray-400 text-sm">
          <svg className="w-3.5 h-3.5 text-gray-500" fill="none"
            stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <span>{upload.filename}</span>
          <span className="text-gray-700">·</span>
          <span>{upload.rows.toLocaleString()} rows</span>
          <span className="text-gray-700">·</span>
          <span>{upload.columns} columns</span>
        </div>
        <button
          onClick={onReset}
          className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-white transition-colors group"
        >
          <svg className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform"
            fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
          </svg>
          New file
        </button>
      </nav>

      {/* ---- Pill Tabs ---- */}
      <div className="px-8 py-4 border-b border-gray-800/50">
        <div className="inline-flex items-center bg-gray-900 border border-gray-800 rounded-xl p-1 gap-1">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key
            return (
              <button
                key={tab.key}
                onClick={() => handleTabChange(tab.key)}
                className={`
                  relative flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium
                  transition-all duration-200 ease-in-out
                  ${isActive
                    ? 'bg-white text-gray-950 shadow-md scale-[1.02]'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800 active:scale-95'
                  }
                `}
              >
                <span className={`transition-transform duration-200 ${isActive ? 'scale-110' : ''}`}>
                  {tab.icon}
                </span>
                {tab.label}

                {/* Active dot indicator */}
                {isActive && (
                  <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-blue-500 rounded-full" />
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* ---- Tab Content ---- */}
      <div className="flex-1 max-w-6xl mx-auto w-full px-8 py-8">
        <div
          className={`transition-all duration-150 ${
            animating
              ? 'opacity-0 translate-y-1'
              : 'opacity-100 translate-y-0'
          }`}
        >
          {activeTab === 'overview' && (
            <DataSummary upload={upload} analysis={analysis} />
          )}

          {activeTab === 'insights' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <InsightsPanel datasetId={upload.dataset_id} />
              <ChatBox datasetId={upload.dataset_id} />
            </div>
          )}

          {activeTab === 'charts' && (
            <ChartPanel datasetId={upload.dataset_id} />
          )}

          {activeTab === 'clean' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <DataQualityPanel
                datasetId={upload.dataset_id}
                onCleaningComplete={handleCleaningComplete}
              />
              {cleaningResult ? (
                <CleaningPreview
                  result={cleaningResult}
                  datasetId={upload.dataset_id}
                />
              ) : (
                <div className="flex items-center justify-center h-48 bg-gray-900 border border-gray-700 rounded-xl">
                  <p className="text-gray-500 text-sm">
                    Results will appear here after applying cleaning
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}