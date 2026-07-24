import request from './index'
import type { EnvironmentCreateReq, EnvironmentUpdateReq, EnvironmentResp } from '@/types/environment'

export const environmentApi = {
  create(data: EnvironmentCreateReq): Promise<EnvironmentResp> {
    return request.post('/environments', data)
  },

  getAll(): Promise<EnvironmentResp[]> {
    return request.get('/environments')
  },

  getDefault(): Promise<EnvironmentResp> {
    return request.get('/environments/default')
  },

  update(id: number, data: EnvironmentUpdateReq): Promise<EnvironmentResp> {
    return request.put(`/environments/${id}`, data)
  },

  delete(id: number): Promise<{ success: boolean; message: string }> {
    return request.delete(`/environments/${id}`)
  },
}
