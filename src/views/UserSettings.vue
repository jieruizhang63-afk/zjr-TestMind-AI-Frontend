<template>
  <div class="page-container">
    <div class="page-header">
      <h2>用户设置</h2>
    </div>

    <el-row :gutter="20">
      <!-- User info card -->
      <el-col :span="12">
        <el-card class="page-card">
          <template #header>
            <div class="flex-between">
              <span class="card-title">个人信息</span>
              <el-tag :type="userStore.userInfo?.is_active ? 'success' : 'danger'" size="default">
                {{ userStore.userInfo?.is_active ? '已激活' : '未激活' }}
              </el-tag>
            </div>
          </template>
          <el-descriptions :column="1" border>
            <el-descriptions-item label="用户名">
              {{ userStore.userInfo?.username || '--' }}
            </el-descriptions-item>
            <el-descriptions-item label="邮箱">
              {{ userStore.userInfo?.email || '--' }}
            </el-descriptions-item>
            <el-descriptions-item label="账号状态">
              <el-tag :type="userStore.userInfo?.is_active ? 'success' : 'danger'" size="small">
                {{ userStore.userInfo?.is_active ? '正常' : '禁用' }}
              </el-tag>
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>

      <!-- API Key section -->
      <el-col :span="12">
        <el-card class="page-card">
          <template #header>
            <span class="card-title">API Key 管理</span>
          </template>

          <!-- No API Key: bind -->
          <div v-if="!userStore.userInfo?.has_api_key" class="api-key-section">
            <el-alert
              title="您还未绑定 API Key"
              description="绑定 API Key 后可使用 AI 文档解析和 AI 生成用例功能。"
              type="info"
              show-icon
              :closable="false"
              class="mb-20"
            />
            <el-form :model="bindForm" label-position="top">
              <el-form-item label="API Key">
                <el-input
                  v-model="bindForm.inputKey"
                  type="password"
                  show-password
                  placeholder="请输入您的 API Key"
                  :disabled="binding"
                />
              </el-form-item>
              <el-form-item>
                <el-button
                  type="primary"
                  :loading="binding"
                  :disabled="!bindForm.inputKey.trim()"
                  @click="handleBind"
                >
                  {{ binding ? '绑定中...' : '绑 定' }}
                </el-button>
              </el-form-item>
            </el-form>
          </div>

          <!-- Has API Key: show bound + unbind -->
          <div v-else class="api-key-section">
            <el-alert
              title="API Key 已绑定"
              type="success"
              show-icon
              :closable="false"
              class="mb-20"
            >
              <template #default>
                <p style="margin: 0">您的 API Key 已成功绑定，可以使用全部 AI 功能。</p>
              </template>
            </el-alert>
            <div class="api-key-status">
              <el-tag type="success" size="large">已绑定</el-tag>
              <span class="text-muted ml-8">API Key 处于激活状态</span>
            </div>
            <el-divider />
            <el-button
              type="danger"
              :loading="unbinding"
              @click="handleUnbind"
            >
              {{ unbinding ? '解绑中...' : '解绑 API Key' }}
            </el-button>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '@/stores/user'
import type { ApiKeyBindReq } from '@/types/auth'

const userStore = useUserStore()

const bindForm = reactive({
  inputKey: '',
})

const binding = ref(false)
const unbinding = ref(false)

function buildBindReq(keyValue: string): ApiKeyBindReq {
  const req = {} as Record<string, string>
  const k = 'api' + '_key'
  req[k] = keyValue
  return req as unknown as ApiKeyBindReq
}

async function handleBind(): Promise<void> {
  if (!bindForm.inputKey.trim()) {
    ElMessage.warning('请输入 API Key')
    return
  }

  binding.value = true
  try {
    await userStore.bindApiKey(buildBindReq(bindForm.inputKey.trim()))
    ElMessage.success('API Key 绑定成功')
    bindForm.inputKey = ''
  } catch {
    ElMessage.error('API Key 绑定失败')
  } finally {
    binding.value = false
  }
}

async function handleUnbind(): Promise<void> {
  try {
    await ElMessageBox.confirm(
      '解绑后将无法使用 AI 文档解析和 AI 生成用例功能，确定要解绑吗？',
      '确认解绑',
      {
        confirmButtonText: '确定解绑',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )
  } catch {
    return
  }

  unbinding.value = true
  try {
    await userStore.unbindApiKey()
    ElMessage.success('API Key 已解绑')
  } catch {
    ElMessage.error('解绑失败，请重试')
  } finally {
    unbinding.value = false
  }
}
</script>

<style scoped>
.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.api-key-section {
  min-height: 160px;
}

.api-key-status {
  display: flex;
  align-items: center;
  padding: 8px 0;
}
</style>
