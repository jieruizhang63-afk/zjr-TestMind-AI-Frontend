import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authApi } from '@/api/auth'
import type { UserInfoResp, LoginReq, RegisterReq, TokenResp, ApiKeyBindReq } from '@/types/auth'

export const useUserStore = defineStore('user', () => {
  const token = ref<string>('')
  const userInfo = ref<UserInfoResp | null>(null)

  const isLoggedIn = computed(() => !!token.value)
  const hasApiKey = computed(() => userInfo.value?.has_api_key ?? false)

  async function login(data: LoginReq): Promise<TokenResp> {
    const resp = await authApi.login(data)
    token.value = resp.access_token
    localStorage.setItem('token', resp.access_token)
    await fetchUserInfo()
    return resp
  }

  async function register(data: RegisterReq): Promise<UserInfoResp> {
    return await authApi.register(data)
  }

  async function fetchUserInfo(): Promise<void> {
    try {
      const info = await authApi.getMe()
      userInfo.value = info
    } catch {
      clearUser()
      throw new Error('获取用户信息失败')
    }
  }

  async function bindApiKey(data: ApiKeyBindReq): Promise<void> {
    const resp = await authApi.bindApiKey(data)
    if (userInfo.value) {
      userInfo.value.has_api_key = resp.has_api_key
    }
  }

  async function unbindApiKey(): Promise<void> {
    const resp = await authApi.unbindApiKey()
    if (userInfo.value) {
      userInfo.value.has_api_key = resp.has_api_key
    }
  }

  function clearUser(): void {
    token.value = ''
    userInfo.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  // Restore token from localStorage on init
  function restoreSession(): void {
    const savedToken = localStorage.getItem('token')
    if (savedToken) {
      token.value = savedToken
    }
  }

  return {
    token,
    userInfo,
    isLoggedIn,
    hasApiKey,
    login,
    register,
    fetchUserInfo,
    bindApiKey,
    unbindApiKey,
    clearUser,
    restoreSession,
  }
}, {
  persist: {
    key: 'user-store',
    storage: localStorage,
    pick: ['token', 'userInfo'],
  },
})
