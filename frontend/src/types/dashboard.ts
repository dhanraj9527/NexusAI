
export interface DashboardData {
  application: string
  message: string
  statistics: {
    documents_indexed: number
    questions_asked: number
    sources_available: number
  }
}
