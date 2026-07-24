import request from './index'
import type { RegisterReq, LoginReq, TokenResp, UserInfoResp, ApiKeyBindReq, ApiKeyBindResp, ApiKeyUnbindResp } from '@/types/auth'

export const authApi = {
  register(data: RegisterReq): Promise<UserInfoResp> {
    return request.post('/auth/register', data)
  },

  login(data: LoginReq): Promise<TokenResp> {
    return request.post('/auth/login', data)
  },

  getMe(): Promise<UserInfoResp> {
    return request.get('/auth/me')
  },

  bindApiKey(data: ApiKeyBindReq): Promise<ApiKeyBindResp> {
    return request.post('/auth/bind-api-key', data)
  },

  unbindApiKey(): Promise<ApiKeyUnbindResp> {
    return request.delete('/auth/api-key')
  },
}
