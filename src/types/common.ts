export interface ApiResponse<T = unknown> {
  success?: boolean
  code?: number
  message?: string
  data?: T
  errors?: Array<{ field: string; message: string; type: string }>
}

export interface PaginationParams {
  skip?: number
  limit?: number
}

export interface DeleteResult {
  success: boolean
  deleted_count: number
  deleted_ids: number[]
  not_found_ids: number[]
  message: string
}
