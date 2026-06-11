import axios from 'axios'
import type {
  AnalyseResponse,
  AskResponse,
  ChartsResponse,
  CleaningResponse,
  InsightsResponse,
  QualityResponse,
  UploadResponse,
} from '../types'

const BASE_URL = '/api'

const api = axios.create({
  baseURL: BASE_URL,
})

export const uploadFile = async (file: File): Promise<UploadResponse> => {
  const formData = new FormData()
  formData.append('file', file)
  const response = await api.post<UploadResponse>('/upload', formData)
  return response.data
}

export const analyseDataset = async (
  datasetId: string
): Promise<AnalyseResponse> => {
  const response = await api.post<AnalyseResponse>(`/analyse/${datasetId}`)
  return response.data
}

export const getInsights = async (
  datasetId: string
): Promise<InsightsResponse> => {
  const response = await api.post<InsightsResponse>(`/insights/${datasetId}`)
  return response.data
}

export const askQuestion = async (
  datasetId: string,
  question: string
): Promise<AskResponse> => {
  const response = await api.post<AskResponse>(`/ask/${datasetId}`, {
    question,
  })
  return response.data
}

export const getCharts = async (
  datasetId: string
): Promise<ChartsResponse> => {
  const response = await api.post<ChartsResponse>(`/charts/${datasetId}`)
  return response.data
}

export const getQualityReport = async (
  datasetId: string
): Promise<QualityResponse> => {
  const response = await api.post<QualityResponse>(`/quality/${datasetId}`)
  return response.data
}

export const cleanDataset = async (
  datasetId: string,
  instructions: {
    duplicates: string
    missing_values: Record<string, string>
    outliers: Record<string, string>
  }
): Promise<CleaningResponse> => {
  const response = await api.post<CleaningResponse>(
    `/clean/${datasetId}`,
    instructions
  )
  return response.data
}