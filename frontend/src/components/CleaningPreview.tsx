import type { CleaningResponse } from '../types'

interface Props {
  result: CleaningResponse
  datasetId: string
}

export default function CleaningPreview({ result, datasetId }: Props) {
  const { summary, preview } = result
  const columns = preview.length > 0 ? Object.keys(preview[0]) : []

  const handleDownload = () => {
    window.open(`/api/download/${datasetId}`, '_blank')
  }

  return (
    <div className="flex flex-col gap-6">

      {/* ---- Summary Cards ---- */}
      <div className="bg-gray-900 border border-gray-700 rounded-xl p-6">
        <h3 className="text-white font-semibold text-sm mb-4">
          ✅ Cleaning Complete
        </h3>
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="bg-gray-800 rounded-lg p-4">
            <span className="text-gray-400 text-xs">Original Rows</span>
            <p className="text-white text-2xl font-bold mt-1">
              {summary.original_rows}
            </p>
          </div>
          <div className="bg-gray-800 rounded-lg p-4">
            <span className="text-gray-400 text-xs">Rows Removed</span>
            <p className="text-red-400 text-2xl font-bold mt-1">
              -{summary.rows_removed}
            </p>
          </div>
          <div className="bg-gray-800 rounded-lg p-4">
            <span className="text-gray-400 text-xs">Final Rows</span>
            <p className="text-green-400 text-2xl font-bold mt-1">
              {summary.final_rows}
            </p>
          </div>
        </div>

        {/* Operations applied */}
        {summary.operations.length > 0 && (
          <div className="flex flex-col gap-2">
            <p className="text-gray-400 text-xs font-medium uppercase tracking-wide">
              Operations Applied
            </p>
            {summary.operations.map((op, index) => (
              <div
                key={index}
                className="flex items-start gap-2 text-gray-300 text-xs"
              >
                <span className="text-green-400 mt-0.5">✓</span>
                {op}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ---- Data Preview ---- */}
      {preview.length > 0 && (
        <div className="bg-gray-900 border border-gray-700 rounded-xl p-6">
          <h3 className="text-white font-semibold text-sm mb-4">
            👁️ Preview (first 5 rows)
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-gray-700">
                  {columns.map((col) => (
                    <th
                      key={col}
                      className="pb-2 pr-4 text-gray-400 font-medium whitespace-nowrap"
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {preview.map((row, i) => (
                  <tr
                    key={i}
                    className="border-b border-gray-800 hover:bg-gray-800 transition-colors"
                  >
                    {columns.map((col) => (
                      <td key={col} className="py-2 pr-4 whitespace-nowrap">
                        {row[col] === null ? (
                          <span className="text-red-400 italic">null</span>
                        ) : (
                          <span className="text-gray-300">
                            {String(row[col])}
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ---- Download Button ---- */}
      <button
        onClick={handleDownload}
        className="w-full bg-green-700 hover:bg-green-600 transition-colors text-white font-semibold py-3 rounded-xl text-sm flex items-center justify-center gap-2"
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
            d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
          />
        </svg>
        Download Cleaned CSV
      </button>
    </div>
  )
}