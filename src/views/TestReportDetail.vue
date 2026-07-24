<template>
  <div class="report-detail-container">
    <div class="page-header">
      <el-button @click="goBack" :icon="ArrowLeft" type="default">返回列表</el-button>
      <h2 class="page-title">报告详情 #{{ reportId }}</h2>
    </div>

    <div v-loading="loading" class="detail-content">
      <template v-if="report && !loading">
        <!-- 基本信息 -->
        <el-card class="detail-card" shadow="never">
          <template #header>
            <span class="card-title">基本信息</span>
          </template>
          <el-descriptions :column="3" border>
            <el-descriptions-item label="执行状态">
              <el-tag :type="report.success ? 'success' : 'danger'">
                {{ report.success ? '成功' : '失败' }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="状态码">
              {{ report.status_code ?? '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="预期状态码">
              {{ report.expected_status_code ?? '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="响应时间">
              {{ report.execution_time != null ? report.execution_time + ' ms' : '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="测试环境">
              {{ report.environment }}
            </el-descriptions-item>
            <el-descriptions-item label="创建时间">
              {{ formatDateTime(report.created_at) }}
            </el-descriptions-item>
          </el-descriptions>
        </el-card>

        <!-- 请求详情 -->
        <el-card class="detail-card" shadow="never">
          <template #header>
            <span class="card-title">请求详情</span>
          </template>

          <div v-if="report.request_headers" class="sub-section">
            <h4>请求头</h4>
            <el-table :data="objectToTable(report.request_headers)" size="small" border>
              <el-table-column prop="key" label="Key" width="200" />
              <el-table-column prop="value" label="Value" />
            </el-table>
          </div>
          <el-empty v-else description="无请求头" :image-size="40" />

          <div v-if="report.request_params" class="sub-section">
            <h4>请求参数</h4>
            <el-table :data="objectToTable(report.request_params)" size="small" border>
              <el-table-column prop="key" label="Key" width="200" />
              <el-table-column prop="value" label="Value" />
            </el-table>
          </div>
          <el-empty v-else description="无请求参数" :image-size="40" />

          <div v-if="report.request_body" class="sub-section">
            <h4>请求体</h4>
            <pre class="json-viewer">{{ formatJsonStr(report.request_body) }}</pre>
          </div>
          <el-empty v-else description="无请求体" :image-size="40" />
        </el-card>

        <!-- 响应详情 -->
        <el-card class="detail-card" shadow="never">
          <template #header>
            <span class="card-title">响应详情</span>
          </template>

          <el-descriptions :column="1" border class="response-summary">
            <el-descriptions-item label="状态码">
              {{ report.status_code ?? '-' }}
            </el-descriptions-item>
          </el-descriptions>

          <div v-if="report.response_headers" class="sub-section">
            <h4>响应头</h4>
            <el-table :data="objectToTable(report.response_headers)" size="small" border>
              <el-table-column prop="key" label="Key" width="200" />
              <el-table-column prop="value" label="Value" />
            </el-table>
          </div>

          <div v-if="report.response_body" class="sub-section">
            <h4>响应体</h4>
            <pre class="json-viewer">{{ formatJsonStr(report.response_body) }}</pre>
          </div>
          <el-empty v-else description="无响应内容" :image-size="40" />
        </el-card>

        <!-- 错误信息 -->
        <el-card
          v-if="!report.success && report.error_message"
          class="detail-card"
          shadow="never"
        >
          <template #header>
            <span class="card-title error-title">错误信息</span>
          </template>
          <el-alert
            type="error"
            :title="report.error_message"
            :closable="false"
            show-icon
          />
        </el-card>

        <!-- AI 分析 -->
        <el-card class="detail-card" shadow="never">
          <template #header>
            <div class="card-header-row">
              <span class="card-title">AI 分析</span>
              <el-button
                type="primary"
                :loading="aiLoading"
                :disabled="report.success"
                @click="analyzeFailure"
              >
                <el-icon v-if="!aiLoading"><Cpu /></el-icon>
                {{ aiLoading ? '分析中...' : 'AI 分析' }}
              </el-button>
            </div>
          </template>

          <div v-if="aiResult" class="ai-result">
            <el-collapse v-model="aiCollapseActive">
              <el-collapse-item title="AI 分析结果" name="analysis">
                <div class="markdown-body" v-html="renderedMarkdown" />
              </el-collapse-item>
            </el-collapse>
          </div>
          <el-empty
            v-else
            :description="report.success ? '测试通过，无需分析' : '点击 AI 分析 按钮获取失败原因分析'"
            :image-size="40"
          />
        </el-card>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowLeft, Cpu } from '@element-plus/icons-vue'
import { reportApi } from '@/api/reports'
import { aiApi } from '@/api/ai'
import type { TestReportResp } from '@/types/report'
import { formatDateTime } from '@/utils/format'
import { marked } from 'marked'

const route = useRoute()
const router = useRouter()

const reportId = computed(() => Number(route.params.id))
const loading = ref(false)
const report = ref<TestReportResp | null>(null)
const aiLoading = ref(false)
const aiResult = ref<string | null>(null)
const aiCollapseActive = ref<string[]>(['analysis'])

const renderedMarkdown = computed(() => {
  if (!aiResult.value) return ''
  return marked.parse(aiResult.value) as string
})

function objectToTable(obj: Record<string, unknown>): Array<{ key: string; value: string }> {
  return Object.entries(obj).map(([key, value]) => ({
    key,
    value: typeof value === 'object' ? JSON.stringify(value) : String(value),
  }))
}

function formatJsonStr(data: unknown): string {
  if (data === null || data === undefined) return '-'
  if (typeof data === 'string') {
    try {
      return JSON.stringify(JSON.parse(data), null, 2)
    } catch {
      return data
    }
  }
  try {
    return JSON.stringify(data, null, 2)
  } catch {
    return String(data)
  }
}

function goBack(): void {
  router.push('/reports')
}

async function fetchReport(): Promise<void> {
  loading.value = true
  try {
    report.value = await reportApi.getById(reportId.value)
  } catch {
    ElMessage.error('获取报告详情失败')
  } finally {
    loading.value = false
  }
}

async function analyzeFailure(): Promise<void> {
  aiLoading.value = true
  try {
    const resp = await aiApi.analyzeFailure({ report_id: reportId.value })
    aiResult.value = resp.analysis
    aiCollapseActive.value = ['analysis']
    ElMessage.success('AI 分析完成')
  } catch {
    // Error handled by axios interceptor
  } finally {
    aiLoading.value = false
  }
}

onMounted(async () => {
  await fetchReport()
})
</script>

<style scoped>
.report-detail-container {
  padding: 20px;
}

.page-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
}

.page-title {
  font-size: 22px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.detail-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.detail-card {
  border-radius: 8px;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.error-title {
  color: #f56c6c;
}

.card-header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
}

.sub-section {
  margin-top: 16px;
}

.sub-section h4 {
  font-size: 13px;
  color: #606266;
  margin: 0 0 8px 0;
}

.response-summary {
  margin-bottom: 0;
}

.json-viewer {
  background: #f5f7fa;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  padding: 12px;
  font-size: 12px;
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-all;
  max-height: 500px;
  overflow-y: auto;
  margin: 0;
}

.ai-result {
  margin-top: 0;
}

.markdown-body {
  padding: 12px;
  line-height: 1.7;
  color: #303133;
  font-size: 14px;
}

.markdown-body :deep(h1),
.markdown-body :deep(h2),
.markdown-body :deep(h3),
.markdown-body :deep(h4) {
  margin-top: 16px;
  margin-bottom: 8px;
  color: #303133;
}

.markdown-body :deep(p) {
  margin: 8px 0;
}

.markdown-body :deep(pre) {
  background: #f5f7fa;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  padding: 12px;
  overflow-x: auto;
  font-size: 12px;
  line-height: 1.5;
}

.markdown-body :deep(code) {
  font-family: 'Menlo', 'Monaco', 'Consolas', monospace;
  font-size: 12px;
}

.markdown-body :deep(ul),
.markdown-body :deep(ol) {
  padding-left: 20px;
  margin: 8px 0;
}

.markdown-body :deep(li) {
  margin: 4px 0;
}

.markdown-body :deep(blockquote) {
  border-left: 3px solid #409eff;
  padding-left: 12px;
  margin: 8px 0;
  color: #606266;
}
</style>
