<template>
  <div class="ai-generate-container">
    <div class="page-header">
      <h2 class="page-title">AI 智能生成测试用例</h2>
      <p class="page-desc">用自然语言描述你的测试需求，AI 将自动为你生成完整的接口测试用例</p>
    </div>

    <el-card shadow="never" class="main-card">
      <div v-if="!userStore.hasApiKey" class="api-key-warning">
        <el-alert
          title="未配置 API Key"
          type="warning"
          description="使用 AI 功能前，请先在用户设置中绑定您的 API Key"
          show-icon
          :closable="false"
        >
          <template #default>
            <el-button type="warning" size="small" @click="goSettings" style="margin-top: 8px;">
              前往设置
            </el-button>
          </template>
        </el-alert>
      </div>

      <div v-else class="generate-form-area">
        <el-form
          ref="formRef"
          :model="form"
          :rules="rules"
          label-position="top"
        >
          <el-form-item label="测试需求描述" prop="description">
            <el-input
              v-model="form.description"
              type="textarea"
              :rows="8"
              placeholder="请用自然语言描述你想测试的接口场景，例如：&#10;&#10;创建一个用户注册接口，路径为 /api/users，使用 POST 方法，请求体包含 username、email 和 password 三个必填字段，返回 201 状态码表示创建成功。"
              maxlength="5000"
              show-word-limit
            />
          </el-form-item>
          <el-form-item label="Base URL（可选）">
            <el-input
              v-model="form.baseUrl"
              placeholder="接口基础 URL，例如 https://api.example.com"
              clearable
            />
          </el-form-item>
          <el-form-item>
            <el-button
              type="primary"
              size="large"
              :loading="generating"
              @click="handleGenerate"
            >
              <el-icon v-if="!generating"><MagicStick /></el-icon>
              {{ generating ? '生成中...' : '生成用例' }}
            </el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 生成结果 -->
      <div v-if="result" class="result-section">
        <el-divider />
        <h3>生成结果</h3>
        <el-card shadow="hover" class="result-card">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="接口 ID">
              {{ result.interface_id }}
            </el-descriptions-item>
            <el-descriptions-item label="接口名称">
              <el-tag>{{ result.interface_name }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="来源">
              <el-tag type="info">{{ result.generated_from }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="状态">
              <el-tag :type="result.success ? 'success' : 'danger'">
                {{ result.success ? '生成成功' : '生成失败' }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="消息" :span="2">
              {{ result.message }}
            </el-descriptions-item>
          </el-descriptions>
        </el-card>

        <div class="result-actions">
          <el-button type="primary" @click="goToInterface">
            <el-icon><View /></el-icon>
            查看接口
          </el-button>
          <el-button @click="resetForm">
            <el-icon><RefreshRight /></el-icon>
            继续生成
          </el-button>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { MagicStick, View, RefreshRight } from '@element-plus/icons-vue'
import { aiApi } from '@/api/ai'
import { useUserStore } from '@/stores/user'
import type { GenerateTestResp } from '@/types/ai'

const router = useRouter()
const userStore = useUserStore()

const formRef = ref<FormInstance>()
const generating = ref(false)
const result = ref<GenerateTestResp | null>(null)

const form = reactive({
  description: '',
  baseUrl: '',
})

const rules: FormRules = {
  description: [
    { required: true, message: '请输入测试需求描述', trigger: 'blur' },
    { min: 10, message: '描述至少需要10个字符', trigger: 'blur' },
  ],
}

function goSettings(): void {
  router.push('/settings')
}

async function handleGenerate(): Promise<void> {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
  } catch {
    return
  }

  generating.value = true
  result.value = null

  try {
    const resp = await aiApi.generate({
      description: form.description,
      base_url: form.baseUrl || undefined,
    })
    result.value = resp
    if (resp.success) {
      ElMessage.success('测试用例生成成功')
    } else {
      ElMessage.warning(resp.message || '生成失败')
    }
  } catch {
    // Error handled by axios interceptor
  } finally {
    generating.value = false
  }
}

function goToInterface(): void {
  if (result.value?.interface_id) {
    router.push('/interfaces')
  }
}

function resetForm(): void {
  result.value = null
  form.description = ''
  form.baseUrl = ''
  formRef.value?.resetFields()
}
</script>

<style scoped>
.ai-generate-container {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-title {
  font-size: 22px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 8px 0;
}

.page-desc {
  font-size: 14px;
  color: #909399;
  margin: 0;
}

.main-card {
  border-radius: 8px;
}

.api-key-warning {
  margin-bottom: 0;
}

.generate-form-area {
  max-width: 700px;
}

.result-section {
  margin-top: 8px;
}

.result-section h3 {
  font-size: 17px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 16px 0;
}

.result-card {
  max-width: 700px;
  border-radius: 8px;
}

.result-actions {
  margin-top: 20px;
  display: flex;
  gap: 12px;
}
</style>
