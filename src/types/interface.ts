export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' | 'HEAD' | 'OPTIONS'

export interface RequestParamItem {
  name: string
  in: 'query' | 'header' | 'path' | 'body' | 'form'
  required: boolean
  param_type?: string
  description?: string
}

export type FieldAssertionMode = 'eq' | 'contains' | 'in' | 'regex' | 'exists'

export interface FieldAssertion {
  path: string
  mode: FieldAssertionMode
  expected?: string
  expected_list?: string[]
}

export interface AssertionConfig {
  expected_body_status?: number
  expected_body_status_path?: string
  expected_fields?: Record<string, unknown>
  field_assertions?: FieldAssertion[]
  expected_json_paths?: string[]
}

export interface InterfaceCreateReq {
  name: string
  path: string
  method: HttpMethod
  description?: string
  request_headers?: Record<string, string>
  request_params?: RequestParamItem[]
  request_body?: string
  response_schema?: string
  expected_status_code?: number
  assertion_config?: AssertionConfig
  base_url?: string
  extract_variables?: Record<string, string>
}

export type InterfaceUpdateReq = Partial<InterfaceCreateReq>

export interface InterfaceResp {
  id: number
  user_id: number
  name: string
  path: string
  method: string
  description: string | null
  request_headers: Record<string, unknown> | null
  request_params: Record<string, unknown> | null
  request_body: string | null
  response_schema: string | null
  expected_status_code: number | null
  assertion_config: Record<string, unknown> | null
  extract_variables: Record<string, unknown> | null
  base_url: string | null
  created_at: string
  updated_at: string
}

export interface InterfaceListResp {
  total: number
  items: InterfaceResp[]
}

export interface ParseSwaggerReq {
  content: string
  base_url?: string
}

export interface ParseSwaggerResp {
  total: number
  created: number
  updated: number
  skipped: number
  interfaces: InterfaceResp[]
  errors?: string[]
}

export interface TestStatsResp {
  total_tests: number
  passed: number
  failed: number
  pass_rate: number
  avg_response_time: number
  last_test_time: string | null
}
