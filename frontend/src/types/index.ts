export interface UploadResponse {
  dataset_id: string
  filename: string
  rows: number
  columns: number
  column_names: string[]
}

export interface AnalyseResponse {
  dataset_id: string
  profile: Profile
}

export interface Profile {
  rows: number
  columns: number
  missing_cells_total: number
  duplicate_rows: number
  numeric_summary: Record<string, NumericStats>
  categorical_summary: Record<string, CategoricalStats>
  significant_correlations: Record<string, number>
}

export interface NumericStats {
  missing_values: number
  missing_percentage: string
  unique_values: number
  type: string
  mean: number
  std_dev: number
  min: number
  max: number
  median: number
  zeros_count?: number
  warning?: string
}

export interface CategoricalStats {
  [key: string]: string
}

export interface InsightsResponse {
  dataset_id: string
  insights: string
}

export interface AskResponse {
  dataset_id: string
  question: string
  answer: string
}

export interface ChartData {
  chart_type: 'bar' | 'line' | 'scatter' | 'heatmap'
  title: string
  subtitle?: string
  x_key?: string
  y_key?: string
  x_label?: string
  y_label?: string
  columns?: string[]
  data: Record<string, string | number>[]
}

export interface ChartsResponse {
  dataset_id: string
  charts: ChartData[]
}

export interface QualityIssue {
  count: number
  percentage: string
  dtype?: string
  lower_bound?: number
  upper_bound?: number
}

export interface QualityReport {
  missing_values: Record<string, QualityIssue>
  duplicates: {
    count: number
    percentage: string
  }
  outliers: Record<string, QualityIssue>
}

export interface QualityResponse {
  dataset_id: string
  issues: QualityReport
}

export interface CleaningSummary {
  original_rows: number
  final_rows: number
  rows_removed: number
  operations: string[]
}

export interface CleaningResponse {
  dataset_id: string
  summary: CleaningSummary
  cleaned_profile: Profile
  preview: Record<string, string | number | null>[]
}