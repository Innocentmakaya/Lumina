import type { AnalyseResponse, UploadResponse } from '../types'

interface Props {
  upload: UploadResponse
  analysis: AnalyseResponse
}

export default function DataSummary({ upload, analysis }: Props) {
  const { profile } = analysis

  return (
    <div className="flex flex-col gap-6">

      {/* ---- File Header ---- */}
      <div className="bg-gray-900 border border-gray-700 rounded-xl p-6">
        <h2 className="text-lg font-semibold text-white mb-4">
          📄 {upload.filename}
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Rows" value={profile.rows} />
          <StatCard label="Columns" value={profile.columns} />
          <StatCard
            label="Missing Cells"
            value={profile.missing_cells_total}
            highlight={profile.missing_cells_total > 0 ? 'warning' : 'good'}
          />
          <StatCard
            label="Duplicate Rows"
            value={profile.duplicate_rows}
            highlight={profile.duplicate_rows > 0 ? 'warning' : 'good'}
          />
        </div>
      </div>

      {/* ---- Numeric Summary ---- */}
      {Object.keys(profile.numeric_summary).length > 0 && (
        <div className="bg-gray-900 border border-gray-700 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4">
            🔢 Numeric Columns
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="text-gray-400 border-b border-gray-700">
                  <th className="pb-3 pr-4 font-medium">Column</th>
                  <th className="pb-3 pr-4 font-medium">Mean</th>
                  <th className="pb-3 pr-4 font-medium">Min</th>
                  <th className="pb-3 pr-4 font-medium">Max</th>
                  <th className="pb-3 pr-4 font-medium">Std Dev</th>
                  <th className="pb-3 pr-4 font-medium">Median</th>
                  <th className="pb-3 font-medium">Missing</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(profile.numeric_summary).map(([col, stats]) => (
                  <tr
                    key={col}
                    className="border-b border-gray-800 hover:bg-gray-800 transition-colors"
                  >
                    <td className="py-3 pr-4 text-white font-medium">{col}</td>
                    <td className="py-3 pr-4 text-gray-300">{String(stats.mean)}</td>
                    <td className="py-3 pr-4 text-gray-300">{String(stats.min)}</td>
                    <td className="py-3 pr-4 text-gray-300">{String(stats.max)}</td>
                    <td className="py-3 pr-4 text-gray-300">{String(stats.std_dev)}</td>
                    <td className="py-3 pr-4 text-gray-300">{String(stats.median)}</td>
                    <td className="py-3">
                      <span
                        className={
                          stats.missing_values > 0
                            ? 'text-yellow-400'
                            : 'text-green-400'
                        }
                      >
                        {stats.missing_percentage}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Warnings */}
          {Object.entries(profile.numeric_summary).some(
            ([, stats]) => stats.warning
          ) && (
            <div className="mt-4 flex flex-col gap-2">
              {Object.entries(profile.numeric_summary).map(
                ([col, stats]) =>
                  stats.warning && (
                    <div
                      key={col}
                      className="bg-yellow-900/30 border border-yellow-700 rounded-lg px-4 py-2 text-yellow-300 text-xs"
                    >
                      ⚠️ <span className="font-semibold">{col}</span>:{' '}
                      {stats.warning}
                    </div>
                  )
              )}
            </div>
          )}
        </div>
      )}

      {/* ---- Categorical Summary ---- */}
      {Object.keys(profile.categorical_summary).length > 0 && (
        <div className="bg-gray-900 border border-gray-700 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4">
            🏷️ Categorical Columns
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(profile.categorical_summary).map(([col, dist]) => {
              // Safely get entries — dist might be a nested object or flat key/value
              const entries = Object.entries(dist).filter(
                ([key]) => key !== 'missing_values' &&
                           key !== 'missing_percentage' &&
                           key !== 'unique_values' &&
                           key !== 'type' &&
                           key !== 'top_categories'
              )

              // If dist has top_categories, use those instead
              const topCategories =
                (dist as any).top_categories
                  ? Object.entries((dist as any).top_categories)
                  : entries

              return (
                <div
                  key={col}
                  className="bg-gray-800 rounded-lg p-4 flex flex-col gap-2"
                >
                  <p className="text-white font-medium text-sm">{col}</p>
                  {topCategories.map(([val, pct]) => {
                    const pctStr = String(pct)
                    const pctNum = parseFloat(pctStr)
                    const barWidth = isNaN(pctNum) ? '0%' : `${pctNum}%`

                    return (
                      <div key={String(val)} className="flex items-center gap-2">
                        <div className="flex-1 bg-gray-700 rounded-full h-1.5">
                          <div
                            className="bg-blue-500 h-1.5 rounded-full"
                            style={{ width: barWidth }}
                          />
                        </div>
                        <span className="text-gray-400 text-xs w-16 text-right truncate">
                          {String(val)}
                        </span>
                        <span className="text-gray-300 text-xs w-12 text-right">
                          {pctStr}
                        </span>
                      </div>
                    )
                  })}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* ---- Correlations ---- */}
      {Object.keys(profile.significant_correlations).length > 0 && (
        <div className="bg-gray-900 border border-gray-700 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4">
            🔗 Strongest Correlations
          </h2>
          <div className="flex flex-col gap-3">
            {Object.entries(profile.significant_correlations).map(
              ([pair, score]) => (
                <div key={pair} className="flex items-center gap-4">
                  <span className="text-gray-300 text-sm flex-1">{pair}</span>
                  <div className="w-32 bg-gray-700 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        score > 0 ? 'bg-blue-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${Math.abs(score) * 100}%` }}
                    />
                  </div>
                  <span
                    className={`text-sm font-medium w-12 text-right ${
                      score > 0 ? 'text-blue-400' : 'text-red-400'
                    }`}
                  >
                    {score}
                  </span>
                </div>
              )
            )}
          </div>
        </div>
      )}
    </div>
  )
}

// ---- Small reusable stat card ----
interface StatCardProps {
  label: string
  value: number
  highlight?: 'good' | 'warning'
}

function StatCard({ label, value, highlight }: StatCardProps) {
  return (
    <div className="bg-gray-800 rounded-lg p-4 flex flex-col gap-1">
      <span className="text-gray-400 text-xs">{label}</span>
      <span
        className={`text-2xl font-bold ${
          highlight === 'good'
            ? 'text-green-400'
            : highlight === 'warning'
            ? 'text-yellow-400'
            : 'text-white'
        }`}
      >
        {value}
      </span>
    </div>
  )
}