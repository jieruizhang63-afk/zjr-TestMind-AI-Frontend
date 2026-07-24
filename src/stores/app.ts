import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAppStore = defineStore('app', () => {
  const sidebarCollapsed = ref(false)
  const globalLoading = ref(false)

  function toggleSidebar(): void {
    sidebarCollapsed.value = !sidebarCollapsed.value
  }

  function setGlobalLoading(val: boolean): void {
    globalLoading.value = val
  }

  return {
    sidebarCollapsed,
    globalLoading,
    toggleSidebar,
    setGlobalLoading,
  }
})
