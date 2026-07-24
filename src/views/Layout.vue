<template>
  <div class="layout-container">
    <AppSidebar :collapsed="appStore.sidebarCollapsed" />
    <div class="layout-main" :class="{ collapsed: appStore.sidebarCollapsed }">
      <AppHeader @toggle-sidebar="appStore.toggleSidebar()" />
      <div class="layout-content">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import AppHeader from '@/components/common/AppHeader.vue'
import AppSidebar from '@/components/common/AppSidebar.vue'
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()
</script>

<style scoped>
.layout-container {
  display: flex;
  height: 100vh;
  width: 100vw;
  overflow: hidden;
}

.layout-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  margin-left: 220px;
  transition: margin-left 0.3s ease;
  overflow: hidden;
}

.layout-main.collapsed {
  margin-left: 64px;
}

.layout-content {
  flex: 1;
  padding: 20px;
  background: #f0f2f5;
  overflow-y: auto;
  overflow-x: hidden;
}
</style>
