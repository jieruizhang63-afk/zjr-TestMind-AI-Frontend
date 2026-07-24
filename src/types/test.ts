export interface TestRunReq {
  interface_id: number
  environment?: 'dev' | 'staging' | 'prod'
}

export interface TestRunResp {
  report_id: number
  success: boolean
  interface_id: number
  interface_name: string
  status_code: number | null
  expected_status_code: number | null
  request_headers: Record<string, unknown> | null
  request_body: Record<string, unknown> | null
  request_params: Record<string, unknown> | null
  response_body: string | null
  execution_time: number | null
  environment: string
  error_message: string | null
}

export interface ChainRunReq {
  interface_ids: number[]
  environment?: 'dev' | 'staging' | 'prod'
}

export type BatchRunReq = ChainRunReq

export interface ChainReportItem {
  report_id: number
  interface_id: number
  interface_name: string
  success: boolean
  status_code: number | null
  response_body: string | null
  extracted_variables: Record<string, unknown> | null
}

export interface BatchReportItem {
  report_id: number
  interface_id: number
  interface_name: string
  success: boolean
  status_code: number | null
  response_body: string | null
  error_message: string | null
}

export interface ChainRunResp {
  total: number
  passed: number
  failed: number
  reports: ChainReportItem[]
  all_success: boolean
}

export interface BatchRunResp {
  total: number
  passed: number
  failed: number
  reports: BatchReportItem[]
}
