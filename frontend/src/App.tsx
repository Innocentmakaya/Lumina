import { useState } from 'react'
import { Route, Routes, useNavigate } from 'react-router-dom'
import type { AnalyseResponse, UploadResponse } from './types'
import LandingPage from './pages/LandingPage.tsx'
import UploadPage from './pages/UploadPage.tsx'
import DashboardPage from './pages/DashboardPage.tsx'

export default function App() {
  const [uploadData, setUploadData] = useState<UploadResponse | null>(null)
  const [analysisData, setAnalysisData] = useState<AnalyseResponse | null>(null)
  const navigate = useNavigate()

  const handleAnalysisComplete = (
    upload: UploadResponse,
    analysis: AnalyseResponse
  ) => {
    setUploadData(upload)
    setAnalysisData(analysis)
    navigate('/dashboard')
  }

  const handleReset = () => {
    setUploadData(null)
    setAnalysisData(null)
    navigate('/')
  }

  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route
        path="/upload"
        element={<UploadPage onAnalysisComplete={handleAnalysisComplete} />}
      />
      <Route
        path="/dashboard"
        element={
          uploadData && analysisData ? (
            <DashboardPage
              upload={uploadData}
              analysis={analysisData}
              onReset={handleReset}
            />
          ) : (
            <LandingPage />
          )
        }
      />
    </Routes>
  )
}