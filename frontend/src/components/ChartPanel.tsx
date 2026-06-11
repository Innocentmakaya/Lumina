import { useEffect, useState } from 'react'
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Label,
} from 'recharts'
import { getCharts } from '../api/client'
import type { ChartData } from '../types'

interface Props {
  datasetId: string
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-xs">
        <p className="text-gray-400 mb-1">{label}</p>
        <p className="text-white font-medium">{payload[0].value}</p>
      </div>
    )
  }
  return null
}

const CustomScatterTooltip = ({ active, payload, xKey, yKey }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-xs">
        <p className="text-white">
          {xKey}:{' '}
          <span className="text-blue-400">{payload[0]?.value}</span>
        </p>
        <p className="text-white">
          {yKey}:{' '}
          <span className="text-blue-400">{payload[1]?.value}</span>
        </p>
      </div>
    )
  }
  return null
}

// -------------------------
// Heatmap Color
// -------------------------
function getHeatmapColor(value: number): string {
  if (value >= 0.7) return '#1d4ed8'
  if (value >= 0.4) return '#3b82f6'
  if (value >= 0.1) return '#93c5fd'
  if (value > -0.1) return '#1f2937'
  if (value > -0.4) return '#fca5a5'
  if (value > -0.7) return '#ef4444'
  return '#b91c1c'
}

// -------------------------
// Chart Components
// -------------------------
function BarChartCard({ chart }: { chart: ChartData }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart
        data={chart.data}
        margin={{ top: 8, right: 16, left: 8, bottom: 60 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" />
        <XAxis
          dataKey={chart.x_key}
          tick={{ fill: '#6B7280', fontSize: 10 }}
          angle={-35}
          textAnchor="end"
          interval={0}
        >
          <Label
            value={chart.x_label || chart.x_key}
            offset={-45}
            position="insideBottom"
            style={{ fill: '#6B7280', fontSize: 11 }}
          />
        </XAxis>
        <YAxis tick={{ fill: '#6B7280', fontSize: 10 }}>
          <Label
            value={chart.y_label || chart.y_key}
            angle={-90}
            position="insideLeft"
            offset={-2}
            style={{ fill: '#6B7280', fontSize: 11 }}
          />
        </YAxis>
        <Tooltip content={<CustomTooltip />} />
        <Bar dataKey={chart.y_key!} fill="#3B82F6" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}

function LineChartCard({ chart }: { chart: ChartData }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart
        data={chart.data}
        margin={{ top: 8, right: 16, left: 8, bottom: 60 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" />
        <XAxis
          dataKey={chart.x_key}
          tick={{ fill: '#6B7280', fontSize: 10 }}
          angle={-35}
          textAnchor="end"
          interval={0}
        >
          <Label
            value={chart.x_label || chart.x_key}
            offset={-45}
            position="insideBottom"
            style={{ fill: '#6B7280', fontSize: 11 }}
          />
        </XAxis>
        <YAxis tick={{ fill: '#6B7280', fontSize: 10 }}>
          <Label
            value={chart.y_label || chart.y_key}
            angle={-90}
            position="insideLeft"
            offset={-2}
            style={{ fill: '#6B7280', fontSize: 11 }}
          />
        </YAxis>
        <Tooltip
          contentStyle={{
            backgroundColor: '#1F2937',
            border: '1px solid #374151',
            borderRadius: '8px',
            color: '#F9FAFB',
            fontSize: '12px',
          }}
        />
        <Line
          type="monotone"
          dataKey={chart.y_key!}
          stroke="#3B82F6"
          strokeWidth={2}
          dot={{ fill: '#3B82F6', r: 3 }}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}

function ScatterChartCard({ chart }: { chart: ChartData }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <ScatterChart margin={{ top: 8, right: 16, left: 8, bottom: 40 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" />
        <XAxis
          dataKey={chart.x_key}
          name={chart.x_key}
          tick={{ fill: '#6B7280', fontSize: 10 }}
          type="number"
        >
          <Label
            value={chart.x_label || chart.x_key}
            offset={-30}
            position="insideBottom"
            style={{ fill: '#6B7280', fontSize: 11 }}
          />
        </XAxis>
        <YAxis
          dataKey={chart.y_key}
          name={chart.y_key}
          tick={{ fill: '#6B7280', fontSize: 10 }}
          type="number"
        >
          <Label
            value={chart.y_label || chart.y_key}
            angle={-90}
            position="insideLeft"
            offset={10}
            style={{ fill: '#6B7280', fontSize: 11 }}
          />
        </YAxis>
        <Tooltip
          content={
            <CustomScatterTooltip
              xKey={chart.x_key}
              yKey={chart.y_key}
            />
          }
        />
        <Scatter data={chart.data} fill="#3B82F6" opacity={0.6} />
      </ScatterChart>
    </ResponsiveContainer>
  )
}

// -------------------------
// Custom SVG Heatmap
// -------------------------
function HeatmapCard({ chart }: { chart: ChartData }) {
  if (!chart.columns || chart.columns.length === 0) return null

  const cols = chart.columns
  const cellSize = Math.min(Math.floor(520 / cols.length), 60)
  const labelWidth = 100
  const topPadding = 80
  const svgWidth = labelWidth + cols.length * cellSize + 16
  const svgHeight = topPadding + cols.length * cellSize + 16

  function getValue(x: string, y: string): number {
    const cell = chart.data.find((d) => d['x'] === x && d['y'] === y)
    return cell ? (cell['value'] as number) : 0
  }

  function truncate(str: string, max: number): string {
    return str.length > max ? str.slice(0, max) + '…' : str
  }

  return (
    <div className="w-full overflow-x-auto">
      <svg width={svgWidth} height={svgHeight}>
        {/* Column labels (top, rotated) */}
        {cols.map((col, i) => (
          <text
            key={`xlabel-${i}`}
            x={labelWidth + i * cellSize + cellSize / 2}
            y={topPadding - 4}
            textAnchor="start"
            fontSize={9}
            fill="#9CA3AF"
            transform={`rotate(-45, ${labelWidth + i * cellSize + cellSize / 2}, ${topPadding - 4})`}
          >
            {truncate(col, 12)}
          </text>
        ))}

        {/* Rows */}
        {cols.map((rowCol, rowIdx) => (
          <g key={`row-${rowIdx}`}>
            {/* Row label */}
            <text
              x={labelWidth - 6}
              y={topPadding + rowIdx * cellSize + cellSize / 2 + 4}
              textAnchor="end"
              fontSize={9}
              fill="#9CA3AF"
            >
              {truncate(rowCol, 14)}
            </text>

            {/* Cells */}
            {cols.map((colCol, colIdx) => {
              const val = getValue(rowCol, colCol)
              return (
                <g key={`cell-${rowIdx}-${colIdx}`}>
                  <rect
                    x={labelWidth + colIdx * cellSize + 1}
                    y={topPadding + rowIdx * cellSize + 1}
                    width={cellSize - 2}
                    height={cellSize - 2}
                    fill={getHeatmapColor(val)}
                    rx={3}
                  />
                  {cellSize >= 28 && (
                    <text
                      x={labelWidth + colIdx * cellSize + cellSize / 2}
                      y={topPadding + rowIdx * cellSize + cellSize / 2 + 4}
                      textAnchor="middle"
                      fontSize={9}
                      fill="#ffffff"
                    >
                      {val.toFixed(2)}
                    </text>
                  )}
                </g>
              )
            })}
          </g>
        ))}
      </svg>

      {/* Legend */}
      <div className="flex items-center gap-2 mt-4 justify-center flex-wrap">
        <span className="text-gray-500 text-xs">Strong negative</span>
        {[-0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9].map((v) => (
          <div
            key={v}
            className="w-5 h-5 rounded flex items-center justify-center"
            style={{ backgroundColor: getHeatmapColor(v) }}
            title={String(v)}
          />
        ))}
        <span className="text-gray-500 text-xs">Strong positive</span>
      </div>
    </div>
  )
}

// -------------------------
// Main Component
// -------------------------
export default function ChartPanel({ datasetId }: Props) {
  const [charts, setCharts] = useState<ChartData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchCharts = async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await getCharts(datasetId)
      setCharts(result.charts)
    } catch (err) {
      setError('Failed to load charts. Please try again.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCharts()
  }, [datasetId])

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-blue-400 text-sm">
        <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10"
            stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor"
            d="M4 12a8 8 0 018-8v8z" />
        </svg>
        Generating charts...
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col gap-4">
        <div className="bg-red-900/20 border border-red-700 rounded-xl px-4 py-3">
          <p className="text-red-400 text-sm">⚠️ {error}</p>
        </div>
        <button
          onClick={fetchCharts}
          className="self-start flex items-center gap-2 bg-gray-800 hover:bg-gray-700 transition-colors text-white text-sm font-medium px-4 py-2 rounded-lg border border-gray-600"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor"
            viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Try Again
        </button>
      </div>
    )
  }

  if (charts.length === 0) {
    return (
      <div className="bg-gray-900 border border-gray-700 rounded-xl p-8 flex items-center justify-center">
        <p className="text-gray-500 text-sm">
          No charts could be generated for this dataset.
        </p>
      </div>
    )
  }

  const heatmap = charts.find((c) => c.chart_type === 'heatmap')
  const regularCharts = charts.filter((c) => c.chart_type !== 'heatmap')

  return (
    <div className="flex flex-col gap-8">

      {/* Regular charts — 2 column grid */}
      {regularCharts.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {regularCharts.map((chart, index) => (
            <div
              key={index}
              className="bg-gray-900 border border-gray-700 rounded-xl p-6 flex flex-col gap-2"
            >
              <h3 className="text-white font-semibold text-sm">
                {chart.title}
              </h3>
              {chart.subtitle && (
                <p className="text-gray-500 text-xs leading-relaxed mb-2">
                  {chart.subtitle}
                </p>
              )}
              {chart.chart_type === 'bar' && <BarChartCard chart={chart} />}
              {chart.chart_type === 'line' && <LineChartCard chart={chart} />}
              {chart.chart_type === 'scatter' && <ScatterChartCard chart={chart} />}
            </div>
          ))}
        </div>
      )}

      {/* Heatmap — full width */}
      {heatmap && (
        <div className="bg-gray-900 border border-gray-700 rounded-xl p-6 flex flex-col gap-2">
          <h3 className="text-white font-semibold text-sm">
            {heatmap.title}
          </h3>
          {heatmap.subtitle && (
            <p className="text-gray-500 text-xs leading-relaxed mb-2">
              {heatmap.subtitle}
            </p>
          )}
          <HeatmapCard chart={heatmap} />
        </div>
      )}
    </div>
  )
}