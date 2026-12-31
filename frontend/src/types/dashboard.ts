
export interface DashboardData {
  application: string
  message: string
  statistics: {
    documents_indexed: number
    questions_asked: number
    sources_available: number
  }
}


export interface Document {
  id: string
  filename: string
  file_type: string
  file_size_bytes: number
  total_chunks: number
  created_at: string
}

export interface DocumentListResponse {
  total_documents: number
  documents: Document[]
}

export interface DocumentDetailsResponse {
  document: Document
}
