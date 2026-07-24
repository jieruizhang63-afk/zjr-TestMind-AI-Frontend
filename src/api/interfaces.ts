import request from './index'
import type {
  InterfaceCreateReq,
  InterfaceUpdateReq,
  InterfaceResp,
  InterfaceListResp,
  ParseSwaggerReq,
  ParseSwaggerResp,
  TestStatsResp,
  DeleteResult,
} from '@/types/interface'

export const interfaceApi = {
  create(data: InterfaceCreateReq): Promise<InterfaceResp> {
    return request.post('/interfaces', data)
  },

  getList(params?: {
    skip?: number
    limit?: number
    search?: string
    method?: string
  }): Promise<InterfaceListResp> {
    return request.get('/interfaces', { params })
  },

  getById(id: number): Promise<InterfaceResp> {
    return request.get(`/interfaces/${id}`)
  },

  update(id: number, data: InterfaceUpdateReq): Promise<InterfaceResp> {
    return request.put(`/interfaces/${id}`, data)
  },

  delete(ids: number[]): Promise<DeleteResult> {
    return request.delete('/interfaces', { params: { ids: ids.join(',') } })
  },

  getStats(id: number): Promise<TestStatsResp> {
    return request.get(`/interfaces/${id}/stats`)
  },

  parseSwagger(data: ParseSwaggerReq): Promise<ParseSwaggerResp> {
    return request.post('/interfaces/parse-swagger', data)
  },
}
