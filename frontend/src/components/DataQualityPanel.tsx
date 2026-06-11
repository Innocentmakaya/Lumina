import { useEffect, useState } from 'react'
import { cleanDataset, getQualityReport } from '../api/client'
import type { CleaningResponse, QualityReport } from '../types'

interface Props {
  datasetId: string
  onCleaningComplete: (result: CleaningResponse) => void
}

export default function DataQualityPanel({
  datasetId,
  onCleaningComplete,
}: Props) {
  const [report, setReport] = useState<QualityReport | null>(null)
  const [loading, setLoading] = useState(true)
  const [applying, setApplying] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // User choices
  const [duplicateAction, setDuplicateAction] = useState('keep')
  const [missingActions, setMissingActions] = useState<Record<string, string>>({})
  const [outlierActions, setOutlierActions] = useState<Record<string, string>>({})

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const result = await getQualityReport(datasetId)
        setReport(result.issues)

        // Set defaults for missing values
        const missingDefaults: Record<string, string> = {}
        Object.keys(result.issues.missing_values).forEach((col) => {
          missingDefaults[col] = 'fill_median'
        })
        setMissingActions(missingDefaults)

        // Set defaults for outliers
        const outlierDefaults: Record<string, string> = {}
        Object.keys(result.issues.outliers).forEach((col) => {
          outlierDefaults[col] = 'keep'
        })
        setOutlierActions(outlierDefaults)
      } catch (err) {
        setError('Failed to load quality report.')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchReport()
  }, [datasetId])

  const handleApply = async () => {
    setApplying(true)
    setError(null)
    try {
      const result = await cleanDataset(datasetId, {
        duplicates: duplicateAction,
        missing_values: missingActions,
        outliers: outlierActions,
      })
      onCleaningComplete(result)
    } catch (err) {
      setError('Failed to apply cleaning. Please try again.')
      console.error(err)
    } finally {
      setApplying(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-blue-400 text-sm">
        <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10"
            stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
        </svg>
        Scanning for issues...
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-900/20 border border-red-700 rounded-xl px-4 py-3">
        <p className="text-red-400 text-sm">⚠️ {error}</p>
      </div>
    )
  }

  if (!report) return null

  const hasMissing = Object.keys(report.missing_values).length > 0
  const hasOutliers = Object.keys(report.outliers).length > 0
  const hasDuplicates = report.duplicates.count > 0
  const hasNoIssues = !hasMissing && !hasOutliers && !hasDuplicates

  return (
    <div className="flex flex-col gap-6">

      {/* ---- No Issues ---- */}
      {hasNoIssues && (
        <div className="bg-green-900/20 border border-green-700 rounded-xl px-6 py-4">
          <p className="text-green-400 text-sm font-medium">
            ✅ No data quality issues found. Your dataset looks clean!
          </p>
        </div>
      )}

      {/* ---- Duplicates ---- */}
      {hasDuplicates && (
        <div className="bg-gray-900 border border-gray-700 rounded-xl p-6">
          <h3 className="text-white font-semibold text-sm mb-1">
            🔁 Duplicate Rows
          </h3>
          <p className="text-gray-400 text-xs mb-4">
            {report.duplicates.count} duplicate rows found (
            {report.duplicates.percentage} of dataset)
          </p>
          <div className="flex gap-3">
            <ChoiceButton
              label="Keep duplicates"
              active={duplicateAction === 'keep'}
              onClick={() => setDuplicateAction('keep')}
            />
            <ChoiceButton
              label="Remove duplicates"
              active={duplicateAction === 'remove'}
              onClick={() => setDuplicateAction('remove')}
            />
          </div>
        </div>
      )}

      {/* ---- Missing Values ---- */}
      {hasMissing && (
        <div className="bg-gray-900 border border-gray-700 rounded-xl p-6">
          <h3 className="text-white font-semibold text-sm mb-1">
            ❓ Missing Values
          </h3>
          <p className="text-gray-400 text-xs mb-4">
            Choose how to handle missing values in each column
          </p>
          <div className="flex flex-col gap-4">
            {Object.entries(report.missing_values).map(([col, info]) => (
              <div
                key={col}
                className="flex items-center justify-between gap-4 bg-gray-800 rounded-lg px-4 py-3"
              >
                <div className="flex flex-col gap-0.5">
                  <span className="text-white text-sm font-medium">{col}</span>
                  <span className="text-gray-400 text-xs">
                    {info.count} missing ({info.percentage})
                    {info.dtype && ` · ${info.dtype}`}
                  </span>
                </div>
                <select
                  value={missingActions[col] || 'fill_median'}
                  onChange={(e) =>
                    setMissingActions((prev) => ({
                      ...prev,
                      [col]: e.target.value,
                    }))
                  }
                  className="bg-gray-700 border border-gray-600 text-white text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500"
                >
                  <option value="drop">Drop rows</option>
                  {info.dtype !== 'str' && (
                    <>
                      <option value="fill_mean">Fill with mean</option>
                      <option value="fill_median">Fill with median</option>
                    </>
                  )}
                  <option value="fill_mode">Fill with mode</option>
                </select>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ---- Outliers ---- */}
      {hasOutliers && (
        <div className="bg-gray-900 border border-gray-700 rounded-xl p-6">
          <h3 className="text-white font-semibold text-sm mb-1">
            📊 Outliers Detected
          </h3>
          <p className="text-gray-400 text-xs mb-4">
            Outliers detected using the IQR method. Choose how to handle each.
          </p>
          <div className="flex flex-col gap-4">
            {Object.entries(report.outliers).map(([col, info]) => (
              <div
                key={col}
                className="flex items-center justify-between gap-4 bg-gray-800 rounded-lg px-4 py-3"
              >
                <div className="flex flex-col gap-0.5">
                  <span className="text-white text-sm font-medium">{col}</span>
                  <span className="text-gray-400 text-xs">
                    {info.count} outliers ({info.percentage}) · bounds [
                    {info.lower_bound}, {info.upper_bound}]
                  </span>
                </div>
                <select
                  value={outlierActions[col] || 'keep'}
                  onChange={(e) =>
                    setOutlierActions((prev) => ({
                      ...prev,
                      [col]: e.target.value,
                    }))
                  }
                  className="bg-gray-700 border border-gray-600 text-white text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500"
                >
                  <option value="keep">Keep outliers</option>
                  <option value="cap">Cap at boundaries</option>
                  <option value="remove">Remove rows</option>
                </select>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ---- Apply Button ---- */}
      {!hasNoIssues && (
        <button
          onClick={handleApply}
          disabled={applying}
          className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700 disabled:text-gray-500 transition-colors text-white font-semibold py-3 rounded-xl text-sm flex items-center justify-center gap-2"
        >
          {applying ? (
            <>
              <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10"
                  stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor"
                  d="M4 12a8 8 0 018-8v8z" />
              </svg>
              Applying...
            </>
          ) : (
            '✨ Apply Cleaning'
          )}
        </button>
      )}
    </div>
  )
}

// ---- Small choice button ----
interface ChoiceButtonProps {
  label: string
  active: boolean
  onClick: () => void
}

function ChoiceButton({ label, active, onClick }: ChoiceButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors border ${
        active
          ? 'bg-blue-600 border-blue-500 text-white'
          : 'bg-gray-800 border-gray-600 text-gray-400 hover:text-white hover:border-gray-500'
      }`}
    >
      {label}
    </button>
  )
}