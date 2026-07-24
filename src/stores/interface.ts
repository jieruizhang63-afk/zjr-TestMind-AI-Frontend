import { defineStore } from 'pinia'
import { ref } from 'vue'
import { interfaceApi } from '@/api/interfaces'
import type { InterfaceResp, InterfaceListResp, InterfaceCreateReq, InterfaceUpdateReq, TestStatsResp, DeleteResult } from '@/types/interface'

export const useInterfaceStore = defineStore('interface', () => {
  const interfaces = ref<InterfaceResp[]>([])
  const total = ref(0)
  const loading = ref(false)
  const currentInterface = ref<InterfaceResp | null>(null)
  const stats = ref<TestStatsResp | null>(null)

  async function fetchList(params?: { skip?: number; limit?: number; search?: string; method?: string }): Promise<void> {
    loading.value = true
    try {
      const resp: InterfaceListResp = await interfaceApi.getList(params)
      interfaces.value = resp.items
      total.value = resp.total
    } finally {
      loading.value = false
    }
  }

  async function fetchById(id: number): Promise<InterfaceResp> {
    const resp = await interfaceApi.getById(id)
    currentInterface.value = resp
    return resp
  }

  async function create(data: InterfaceCreateReq): Promise<InterfaceResp> {
    return await interfaceApi.create(data)
  }

  async function update(id: number, data: InterfaceUpdateReq): Promise<InterfaceResp> {
    const resp = await interfaceApi.update(id, data)
    if (currentInterface.value?.id === id) {
      currentInterface.value = resp
    }
    return resp
  }

  async function remove(ids: number[]): Promise<DeleteResult> {
    return await interfaceApi.delete(ids)
  }

  async function fetchStats(id: number): Promise<TestStatsResp> {
    const resp = await interfaceApi.getStats(id)
    stats.value = resp
    return resp
  }

  return {
    interfaces,
    total,
    loading,
    currentInterface,
    stats,
    fetchList,
    fetchById,
    create,
    update,
    remove,
    fetchStats,
  }
})
