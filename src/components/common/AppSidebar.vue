<template>
  <div class="app-sidebar" :class="{ collapsed: collapsed }">
    <div class="sidebar-logo">
      <el-icon class="logo-icon" :size="28">
        <Cpu />
      </el-icon>
      <span v-show="!collapsed" class="logo-text">TestMind AI</span>
    </div>

    <el-scrollbar>
      <el-menu
        :default-active="activeMenu"
        :collapse="collapsed"
        :collapse-transition="false"
        background-color="#304156"
        text-color="#bfcbd9"
        active-text-color="#409eff"
        router
        class="sidebar-menu"
      >
        <el-menu-item index="/dashboard">
          <el-icon><Odometer /></el-icon>
          <template #title>仪表盘</template>
        </el-menu-item>

        <el-menu-item index="/interfaces">
          <el-icon><Link /></el-icon>
          <template #title>接口管理</template>
        </el-menu-item>

        <el-menu-item index="/test-execute">
          <el-icon><VideoPlay /></el-icon>
          <template #title>测试执行</template>
        </el-menu-item>

        <el-menu-item index="/reports">
          <el-icon><Document /></el-icon>
          <template #title>测试报告</template>
        </el-menu-item>

        <el-menu-item index="/ai-doc-parse">
          <el-icon><Upload /></el-icon>
          <template #title>AI 文档解析</template>
        </el-menu-item>

        <el-menu-item index="/ai-generate">
          <el-icon><MagicStick /></el-icon>
          <template #title>AI 生成用例</template>
        </el-menu-item>

        <el-menu-item index="/environments">
          <el-icon><Setting /></el-icon>
          <template #title>环境管理</template>
        </el-menu-item>

        <el-menu-item index="/settings">
          <el-icon><User /></el-icon>
          <template #title>用户设置</template>
        </el-menu-item>
      </el-menu>
    </el-scrollbar>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import {
  Odometer,
  Link,
  VideoPlay,
  Document,
  Upload,
  MagicStick,
  Setting,
  User,
  Cpu,
} from '@element-plus/icons-vue'

defineProps<{
  collapsed: boolean
}>()

const route = useRoute()

const activeMenu = computed(() => {
  const path = route.path
  // Match top-level menu items to their base paths
  if (path.startsWith('/dashboard')) return '/dashboard'
  if (path.startsWith('/interfaces')) return '/interfaces'
  if (path.startsWith('/test-execute')) return '/test-execute'
  if (path.startsWith('/reports')) return '/reports'
  if (path.startsWith('/ai-doc-parse')) return '/ai-doc-parse'
  if (path.startsWith('/ai-generate')) return '/ai-generate'
  if (path.startsWith('/environments')) return '/environments'
  if (path.startsWith('/settings')) return '/settings'
  return path
})
</script>

<style scoped>
.app-sidebar {
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  width: 220px;
  background-color: #304156;
  transition: width 0.3s ease;
  z-index: 1001;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.app-sidebar.collapsed {
  width: 64px;
}

.sidebar-logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  flex-shrink: 0;
}

.logo-icon {
  color: #409eff;
  flex-shrink: 0;
}

.logo-text {
  color: #fff;
  font-size: 18px;
  font-weight: 700;
  white-space: nowrap;
}

.sidebar-menu {
  border-right: none;
}

:deep(.el-scrollbar) {
  flex: 1;
}

:deep(.el-scrollbar__view) {
  height: 100%;
}
</style>
