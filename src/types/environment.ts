export interface EnvironmentCreateReq {
  name: string
  display_name?: string
  base_url: string
  description?: string
  variables?: Record<string, string>
  is_default?: number
}

export type EnvironmentUpdateReq = Partial<EnvironmentCreateReq>

export interface EnvironmentResp {
  id: number
  user_id: number
  name: string
  display_name: string | null
  base_url: string
  description: string | null
  variables: Record<string, string> | null
  is_default: number
  created_at: string
  updated_at: string
}
