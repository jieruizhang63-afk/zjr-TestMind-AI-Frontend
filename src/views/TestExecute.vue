<template>
  <div class="test-execute-container">
    <div class="page-header">
      <h2 class="page-title">测试执行</h2>
      <p class="page-desc">支持单接口测试、链路测试和批量测试三种模式</p>
    </div>

    <el-tabs v-model="activeTab" type="border-card" class="execute-tabs">
      <!-- 单接口测试 -->
      <el-tab-pane label="单接口测试" name="single">
        <div class="tab-content">
          <el-form :model="singleForm" label-width="100px" class="execute-form">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="选择接口" required>
                  <el-select
                    v-model="singleForm.interfaceId"
                    filterable
                    placeholder="请搜索并选择接口"
                    :loading="interfaceLoading"
                    class="full-width"
                  >
                    <el-option
                      v-for="item in interfaceList"
                      :key="item.id"
                      :label="`[${item.method}] ${item.name} (${item.path})`"
                      :value="item.id"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="选择环境" required>
                  <el-select
                    v-model="singleForm.environment"
                    placeholder="请选择测试环境"
                    class="full-width"
                  >
                    <el-option
                      v-for="env in envStore.environments"
                      :key="env.id"
                      :label="env.display_name || env.name"
                      :value="env.name"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <el-form-item>
              <el-button
                type="primary"
                :loading="singleLoading"
                :disabled="!singleForm.interfaceId || !singleForm.environment"
                @click="runSingle"
              >
                <el-icon v-if="!singleLoading"><CaretRight /></el-icon>
                {{ singleLoading ? '执行中...' : '执 行' }}
              </el-button>
            </el-form-item>
          </el-form>

          <div v-if="singleResult" class="result-area">
            <el-divider />
            <h3>执行结果</h3>
            <el-descriptions :column="2" border class="result-summary">
              <el-descriptions-item label="接口名称">
                {{ singleResult.interface_name }}
              </el-descriptions-item>
              <el-descriptions-item label="执行状态">
                <el-tag :type="singleResult.success ? 'success' : 'danger'">
                  {{ singleResult.success ? '成功' : '失败' }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="状态码">
                {{ singleResult.status_code ?? '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="预期状态码">
                {{ singleResult.expected_status_code ?? '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="响应时间">
                {{ singleResult.execution_time != null ? singleResult.execution_time + ' ms' : '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="测试环境">
                {{ singleResult.environment }}
              </el-descriptions-item>
            </el-descriptions>

            <el-collapse class="result-detail">
              <el-collapse-item title="请求详情" name="request">
                <div v-if="singleResult.request_headers" class="sub-section">
                  <h4>请求头</h4>
                  <el-table :data="objectToTable(singleResult.request_headers)" size="small" border>
                    <el-table-column prop="key" label="Key" />
                    <el-table-column prop="value" label="Value" />
                  </el-table>
                </div>
                <div v-if="singleResult.request_params" class="sub-section">
                  <h4>请求参数</h4>
                  <el-table :data="objectToTable(singleResult.request_params)" size="small" border>
                    <el-table-column prop="key" label="Key" />
                    <el-table-column prop="value" label="Value" />
                  </el-table>
                </div>
                <div v-if="singleResult.request_body" class="sub-section">
                  <h4>请求体</h4>
                  <pre class="json-viewer">{{ formatJsonStr(singleResult.request_body) }}</pre>
                </div>
              </el-collapse-item>
              <el-collapse-item title="响应内容" name="response">
                <pre class="json-viewer">{{ formatJsonStr(singleResult.response_body) }}</pre>
              </el-collapse-item>
              <el-collapse-item
                v-if="!singleResult.success && singleResult.error_message"
                title="错误信息"
                name="error"
              >
                <el-alert type="error" :title="singleResult.error_message" :closable="false" show-icon />
              </el-collapse-item>
            </el-collapse>
          </div>
        </div>
      </el-tab-pane>

      <!-- 链路测试 -->
      <el-tab-pane label="链路测试" name="chain">
        <div class="tab-content">
          <el-form :model="chainForm" label-width="100px" class="execute-form">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="选择接口">
                  <el-select
                    v-model="chainForm.interfaceIds"
                    multiple
                    filterable
                    placeholder="请按顺序选择接口"
                    :loading="interfaceLoading"
                    class="full-width"
                  >
                    <el-option
                      v-for="item in interfaceList"
                      :key="item.id"
                      :label="`[${item.method}] ${item.name} (${item.path})`"
                      :value="item.id"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="选择环境" required>
                  <el-select
                    v-model="chainForm.environment"
                    placeholder="请选择测试环境"
                    class="full-width"
                  >
                    <el-option
                      v-for="env in envStore.environments"
                      :key="env.id"
                      :label="env.display_name || env.name"
                      :value="env.name"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <div v-if="chainForm.interfaceIds.length > 0" class="chain-order">
              <h4>执行顺序</h4>
              <el-tag
                v-for="(id, idx) in chainForm.interfaceIds"
                :key="id"
                class="chain-tag"
                :type="idx === 0 ? 'primary' : 'info'"
                closable
                @close="removeChainInterface(idx)"
              >
                {{ idx + 1 }}. {{ getInterfaceNameById(id) }}
              </el-tag>
            </div>
            <el-form-item>
              <el-button
                type="primary"
                :loading="chainLoading"
                :disabled="chainForm.interfaceIds.length === 0 || !chainForm.environment"
                @click="runChain"
              >
                <el-icon v-if="!chainLoading"><CaretRight /></el-icon>
                {{ chainLoading ? '执行中...' : '执行链路' }}
              </el-button>
            </el-form-item>
          </el-form>

          <div v-if="chainResult" class="result-area">
            <el-divider />
            <div class="chain-summary">
              <el-statistic title="总步骤" :value="chainResult.total" />
              <el-statistic title="成功" :value="chainResult.passed">
                <template #suffix>
                  <el-tag type="success" size="small">{{ chainResult.passed }}</el-tag>
                </template>
              </el-statistic>
              <el-statistic title="失败" :value="chainResult.failed">
                <template #suffix>
                  <el-tag type="danger" size="small">{{ chainResult.failed }}</el-tag>
                </template>
              </el-statistic>
            </div>
            <el-table :data="chainResult.reports" border stripe class="chain-table">
              <el-table-column type="index" label="#" width="50" />
              <el-table-column prop="interface_name" label="接口名称" min-width="140" />
              <el-table-column label="状态" width="80">
                <template #default="{ row }">
                  <el-tag :type="row.success ? 'success' : 'danger'" size="small">
                    {{ row.success ? '成功' : '失败' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="status_code" label="状态码" width="90" />
              <el-table-column label="响应体" min-width="200">
                <template #default="{ row }">
                  <el-popover placement="left" :width="500" trigger="click">
                    <template #reference>
                      <el-button size="small" link type="primary">查看响应</el-button>
                    </template>
                    <pre class="json-viewer-popover">{{ formatJsonStr(row.response_body) }}</pre>
                  </el-popover>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </el-tab-pane>

      <!-- 批量测试 -->
      <el-tab-pane label="批量测试" name="batch">
        <div class="tab-content">
          <el-form :model="batchForm" label-width="100px" class="execute-form">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="选择接口">
                  <el-select
                    v-model="batchForm.interfaceIds"
                    multiple
                    filterable
                    placeholder="请选择要测试的接口"
                    :loading="interfaceLoading"
                    class="full-width"
                  >
                    <el-option
                      v-for="item in interfaceList"
                      :key="item.id"
                      :label="`[${item.method}] ${item.name} (${item.path})`"
                      :value="item.id"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="选择环境" required>
                  <el-select
                    v-model="batchForm.environment"
                    placeholder="请选择测试环境"
                    class="full-width"
                  >
                    <el-option
                      v-for="env in envStore.environments"
                      :key="env.id"
                      :label="env.display_name || env.name"
                      :value="env.name"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <el-form-item>
              <el-button
                type="primary"
                :loading="batchLoading"
                :disabled="batchForm.interfaceIds.length === 0 || !batchForm.environment"
                @click="runBatch"
              >
                <el-icon v-if="!batchLoading"><CaretRight /></el-icon>
                {{ batchLoading ? '执行中...' : '批量执行' }}
              </el-button>
            </el-form-item>
          </el-form>

          <div v-if="batchResult" class="result-area">
            <el-divider />
            <div class="chain-summary">
              <el-statistic title="总数" :value="batchResult.total" />
              <el-statistic title="成功" :value="batchResult.passed" />
              <el-statistic title="失败" :value="batchResult.failed" />
            </div>
            <el-table :data="batchResult.reports" border stripe class="chain-table">
              <el-table-column type="index" label="#" width="50" />
              <el-table-column prop="interface_name" label="接口名称" min-width="140" />
              <el-table-column label="状态" width="80">
                <template #default="{ row }">
                  <el-tag :type="row.success ? 'success' : 'danger'" size="small">
                    {{ row.success ? '成功' : '失败' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="status_code" label="状态码" width="90" />
              <el-table-column label="响应体" min-width="200">
                <template #default="{ row }">
                  <el-popover placement="left" :width="500" trigger="click">
                    <template #reference>
                      <el-button size="small" link type="primary">查看响应</el-button>
                    </template>
                    <pre class="json-viewer-popover">{{ formatJsonStr(row.response_body) }}</pre>
                  </el-popover>
                </template>
              </el-table-column>
              <el-table-column label="错误" min-width="200">
                <template #default="{ row }">
                  <span v-if="row.error_message" class="error-text">{{ row.error_message }}</span>
                  <span v-else>-</span>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { CaretRight } from '@element-plus/icons-vue'
import { testApi } from '@/api/tests'
import { useEnvironmentStore } from '@/stores/environment'
import { useInterfaceStore } from '@/stores/interface'
import type { InterfaceResp } from '@/types/interface'
import type { TestRunResp, ChainRunResp, BatchRunResp } from '@/types/test'

const envStore = useEnvironmentStore()
const interfaceStore = useInterfaceStore()

const activeTab = ref('single')
const interfaceLoading = ref(false)
const interfaceList = ref<InterfaceResp[]>([])

// Single form
const singleForm = reactive({
  interfaceId: null as number | null,
  environment: '',
})
const singleLoading = ref(false)
const singleResult = ref<TestRunResp | null>(null)

// Chain form
const chainForm = reactive({
  interfaceIds: [] as number[],
  environment: '',
})
const chainLoading = ref(false)
const chainResult = ref<ChainRunResp | null>(null)

// Batch form
const batchForm = reactive({
  interfaceIds: [] as number[],
  environment: '',
})
const batchLoading = ref(false)
const batchResult = ref<BatchRunResp | null>(null)

async function fetchInterfaces(): Promise<void> {
  interfaceLoading.value = true
  try {
    await interfaceStore.fetchList({ limit: 1000 })
    interfaceList.value = interfaceStore.interfaces
  } finally {
    interfaceLoading.value = false
  }
}

function getInterfaceNameById(id: number): string {
  const item = interfaceList.value.find((i) => i.id === id)
  return item ? `[${item.method}] ${item.name}` : `ID:${id}`
}

function removeChainInterface(idx: number): void {
  chainForm.interfaceIds.splice(idx, 1)
}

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

async function runSingle(): Promise<void> {
  if (!singleForm.interfaceId || !singleForm.environment) return
  singleLoading.value = true
  singleResult.value = null
  try {
    const resp = await testApi.run({
      interface_id: singleForm.interfaceId,
      environment: singleForm.environment as 'dev' | 'staging' | 'prod',
    })
    singleResult.value = resp
    if (resp.success) {
      ElMessage.success('测试执行成功')
    } else {
      ElMessage.warning('测试执行失败，请查看详情')
    }
  } catch {
    // Error handled by axios interceptor
  } finally {
    singleLoading.value = false
  }
}

async function runChain(): Promise<void> {
  if (chainForm.interfaceIds.length === 0 || !chainForm.environment) return
  chainLoading.value = true
  chainResult.value = null
  try {
    const resp = await testApi.chain({
      interface_ids: chainForm.interfaceIds,
      environment: chainForm.environment as 'dev' | 'staging' | 'prod',
    })
    chainResult.value = resp
    if (resp.all_success) {
      ElMessage.success(`链路测试全部通过 (${resp.passed}/${resp.total})`)
    } else {
      ElMessage.warning(`链路测试部分失败 (${resp.failed}/${resp.total} 失败)`)
    }
  } catch {
    // Error handled by axios interceptor
  } finally {
    chainLoading.value = false
  }
}

async function runBatch(): Promise<void> {
  if (batchForm.interfaceIds.length === 0 || !batchForm.environment) return
  batchLoading.value = true
  batchResult.value = null
  try {
    const resp = await testApi.batch({
      interface_ids: batchForm.interfaceIds,
      environment: batchForm.environment as 'dev' | 'staging' | 'prod',
    })
    batchResult.value = resp
    if (resp.failed === 0) {
      ElMessage.success(`批量测试全部通过 (${resp.passed}/${resp.total})`)
    } else {
      ElMessage.warning(`批量测试完成 (${resp.passed}/${resp.total} 通过, ${resp.failed} 失败)`)
    }
  } catch {
    // Error handled by axios interceptor
  } finally {
    batchLoading.value = false
  }
}

onMounted(async () => {
  await Promise.all([fetchInterfaces(), envStore.fetchAll()])
})
</script>

<style scoped>
.test-execute-container {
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

.execute-tabs {
  background: #fff;
}

.tab-content {
  padding: 20px;
}

.execute-form {
  max-width: 100%;
}

.full-width {
  width: 100%;
}

.chain-order {
  margin-bottom: 16px;
}

.chain-order h4 {
  font-size: 14px;
  color: #606266;
  margin: 0 0 8px 0;
}

.chain-tag {
  margin-right: 8px;
  margin-bottom: 8px;
}

.result-area {
  margin-top: 8px;
}

.result-area h3 {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 12px 0;
}

.result-summary {
  margin-bottom: 16px;
}

.result-detail {
  margin-top: 8px;
}

.sub-section {
  margin-bottom: 16px;
}

.sub-section h4 {
  font-size: 13px;
  color: #606266;
  margin: 0 0 6px 0;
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
  max-height: 400px;
  overflow-y: auto;
  margin: 0;
}

.json-viewer-popover {
  font-size: 12px;
  line-height: 1.5;
  white-space: pre-wrap;
  word-break: break-all;
  max-height: 400px;
  overflow-y: auto;
  margin: 0;
}

.chain-summary {
  display: flex;
  gap: 40px;
  margin-bottom: 20px;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
}

.chain-summary :deep(.el-statistic__head) {
  font-size: 13px;
  color: #909399;
}

.chain-summary :deep(.el-statistic__content) {
  font-size: 24px;
}

.chain-table {
  margin-top: 12px;
}

.error-text {
  color: #f56c6c;
  font-size: 12px;
}
</style>
