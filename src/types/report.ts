export interface TestReportResp {
  id: number
  interface_id: number
  user_id: number
  success: boolean
  status_code: number | null
  expected_status_code: number | null
  request_headers: Record<string, unknown> | null
  request_body: Record<string, unknown> | null
  request_params: Record<string, unknown> | null
  response_body: string | null
  response_headers: Record<string, unknown> | null
  execution_time: number | null
  error_message: string | null
  environment: string
  created_at: string
}

export interface ReportListParams {
  interface_id: number
  skip?: number
  limit?: number
  success_only?: boolean
}

export interface ReportExportParams {
  interface_id: number
}
