import { defineStore } from 'pinia'
import { ref } from 'vue'
import { environmentApi } from '@/api/environments'
import type { EnvironmentResp, EnvironmentCreateReq, EnvironmentUpdateReq } from '@/types/environment'

export const useEnvironmentStore = defineStore('environment', () => {
  const environments = ref<EnvironmentResp[]>([])
  const defaultEnvironment = ref<EnvironmentResp | null>(null)
  const loading = ref(false)

  async function fetchAll(): Promise<void> {
    loading.value = true
    try {
      environments.value = await environmentApi.getAll()
    } finally {
      loading.value = false
    }
  }

  async function fetchDefault(): Promise<EnvironmentResp> {
    const resp = await environmentApi.getDefault()
    defaultEnvironment.value = resp
    return resp
  }

  async function create(data: EnvironmentCreateReq): Promise<EnvironmentResp> {
    return await environmentApi.create(data)
  }

  async function update(id: number, data: EnvironmentUpdateReq): Promise<EnvironmentResp> {
    return await environmentApi.update(id, data)
  }

  async function remove(id: number): Promise<void> {
    await environmentApi.delete(id)
    environments.value = environments.value.filter((e) => e.id !== id)
  }

  return {
    environments,
    defaultEnvironment,
    loading,
    fetchAll,
    fetchDefault,
    create,
    update,
    remove,
  }
})
