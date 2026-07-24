<template>
  <div v-loading="loading" class="test-result-display">
    <template v-if="result">
      <!-- Success / Failure banner -->
      <el-alert
        :title="result.success ? '测试通过' : '测试失败'"
        :type="result.success ? 'success' : 'error'"
        :description="result.error_message || ''"
        show-icon
        :closable="false"
        class="mb-20"
      />

      <!-- Basic info -->
      <el-descriptions :column="3" border size="small" class="mb-20">
        <el-descriptions-item label="接口名称">
          {{ result.interface_name }}
        </el-descriptions-item>
        <el-descriptions-item label="实际状态码">
          <span :class="result.success ? 'status-success' : 'status-fail'">
            {{ result.status_code ?? '--' }}
          </span>
        </el-descriptions-item>
        <el-descriptions-item label="期望状态码">
          {{ result.expected_status_code ?? '--' }}
        </el-descriptions-item>
        <el-descriptions-item label="响应时间">
          {{ result.execution_time != null ? result.execution_time + 'ms' : '--' }}
        </el-descriptions-item>
        <el-descriptions-item label="环境">
          <el-tag size="small">{{ result.environment }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="接口 ID">
          {{ result.interface_id }}
        </el-descriptions-item>
      </el-descriptions>

      <!-- Request details -->
      <el-collapse v-model="activeNames" class="mb-20">
        <el-collapse-item title="请求详情" name="request">
          <template v-if="result.request_headers">
            <h4 class="section-title">请求头</h4>
            <div class="json-display">{{ formatJson(result.request_headers) }}</div>
          </template>
          <template v-if="result.request_params">
            <h4 class="section-title mt-16">请求参数</h4>
            <div class="json-display">{{ formatJson(result.request_params) }}</div>
          </template>
          <template v-if="result.request_body">
            <h4 class="section-title mt-16">请求体</h4>
            <div class="json-display">{{ formatJson(result.request_body) }}</div>
          </template>
          <div v-if="!result.request_headers && !result.request_params && !result.request_body" class="text-muted">
            无请求详情
          </div>
        </el-collapse-item>

        <el-collapse-item title="响应详情" name="response">
          <template v-if="result.response_body">
            <h4 class="section-title">响应体</h4>
            <div class="json-display">{{ tryFormatJson(result.response_body) }}</div>
          </template>
          <div v-else class="text-muted">
            无响应数据
          </div>
        </el-collapse-item>
      </el-collapse>

      <!-- Error message -->
      <el-alert
        v-if="result.error_message && !result.success"
        title="错误信息"
        :description="result.error_message"
        type="error"
        show-icon
        :closable="false"
      />
    </template>

    <div v-else-if="!loading" class="empty-state">
      <div class="empty-icon">
        <el-icon :size="64"><VideoCamera /></el-icon>
      </div>
      <div class="empty-text">暂无测试结果</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { VideoCamera } from '@element-plus/icons-vue'
import { formatJson } from '@/utils/format'
import type { TestRunResp } from '@/types/test'

defineProps<{
  result: TestRunResp | null
  loading?: boolean
}>()

const activeNames = ref<string[]>(['request'])

function tryFormatJson(raw: string): string {
  try {
    const parsed = JSON.parse(raw)
    return JSON.stringify(parsed, null, 2)
  } catch {
    return raw
  }
}
</script>

<style scoped>
.test-result-display {
  width: 100%;
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 8px;
}
</style>
