import request from './index'
import type { GenerateTestReq, GenerateTestResp, ParseDocumentResp, AnalyzeFailureReq, AnalyzeFailureResp } from '@/types/ai'

export const aiApi = {
  generate(data: GenerateTestReq): Promise<GenerateTestResp> {
    return request.post('/ai/generate', data)
  },

  parseDocument(formData: FormData): Promise<ParseDocumentResp> {
    return request.post('/ai/parse-document', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 120000,
    })
  },

  analyzeFailure(data: AnalyzeFailureReq): Promise<AnalyzeFailureResp> {
    return request.post('/ai/analyze-failure', data)
  },
}
