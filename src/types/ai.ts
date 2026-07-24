import type { InterfaceResp } from './interface'

export interface GenerateTestReq {
  description: string
  base_url?: string
}

export interface GenerateTestResp {
  success: boolean
  interface_id: number
  interface_name: string
  message: string
  generated_from: string
}

export interface ParseDocumentResp {
  success: boolean
  total: number
  created: number
  failed: number
  interfaces: InterfaceResp[]
  failed_details: Array<{ name: string; reason: string }>
}

export interface AnalyzeFailureReq {
  report_id: number
}

export interface AnalyzeFailureResp {
  report_id: number
  analysis: string
}
