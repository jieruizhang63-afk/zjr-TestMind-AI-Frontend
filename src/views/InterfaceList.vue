<template>
  <div class="interface-list-page">
    <!-- 统计卡片 -->
    <div class="stats-row">
      <el-card shadow="hover" class="stat-card">
        <el-statistic title="接口总数" :value="statsTotal" />
      </el-card>
      <el-card shadow="hover" class="stat-card stat-passed">
        <el-statistic title="通过数" :value="statsPassed" />
      </el-card>
      <el-card shadow="hover" class="stat-card stat-failed">
        <el-statistic title="失败数" :value="statsFailed" />
      </el-card>
      <el-card shadow="hover" class="stat-card stat-rate">
        <el-statistic title="通过率" :value="statsRate" suffix="%" :precision="1" />
      </el-card>
    </div>

    <!-- 搜索栏 -->
    <div class="toolbar">
      <div class="toolbar-left">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索接口名称或路径"
          :prefix-icon="Search"
          clearable
          class="search-input"
          @keyup.enter="handleSearch"
          @clear="handleSearch"
        />
        <el-select
          v-model="searchMethod"
          placeholder="请求方法"
          clearable
          class="method-select"
          @change="handleSearch"
        >
          <el-option
            v-for="m in httpMethods"
            :key="m"
            :label="m"
            :value="m"
          />
        </el-select>
        <el-button type="primary" :icon="Search" @click="handleSearch">
          搜索
        </el-button>
      </div>
      <div class="toolbar-right">
        <el-button type="primary" :icon="Plus" @click="handleCreate">
          创建接口
        </el-button>
        <el-button :icon="Document" @click="handleParseOpenApi">
          解析 OpenAPI
        </el-button>
      </div>
    </div>

    <!-- 批量操作栏 -->
    <div v-if="selectedIds.length > 0" class="batch-bar">
      <span class="batch-info">已选择 {{ selectedIds.length }} 项</span>
      <el-button type="danger" plain size="small" @click="handleBatchDelete">
        批量删除
      </el-button>
      <el-button size="small" @click="selectedIds = []">
        取消选择
      </el-button>
    </div>

    <!-- 接口表格 -->
    <div class="table-container">
      <el-table
        v-loading="loading"
        :data="interfaceList"
        stripe
        border
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="50" align="center" />
        <el-table-column prop="name" label="接口名称" min-width="180" show-overflow-tooltip />
        <el-table-column prop="path" label="请求路径" min-width="220" show-overflow-tooltip />
        <el-table-column prop="method" label="请求方法" width="120" align="center">
          <template #default="{ row }">
            <el-tag :type="methodTagType(row.method)" effect="dark" size="small">
              {{ row.method }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="expected_status_code" label="期望状态码" width="120" align="center">
          <template #default="{ row }">
            <span v-if="row.expected_status_code">{{ row.expected_status_code }}</span>
            <span v-else class="text-muted">未设置</span>
          </template>
        </el-table-column>
        <el-table-column prop="created_at" label="创建时间" width="180" align="center">
          <template #default="{ row }">
            {{ formatDateTime(row.created_at) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="260" align="center" fixed="right">
          <template #default="{ row }">
            <el-button
              type="success"
              size="small"
              :icon="VideoPlay"
              link
              @click="handleTest(row)"
            >
              测试
            </el-button>
            <el-button
              type="primary"
              size="small"
              :icon="Edit"
              link
              @click="handleEdit(row)"
            >
              编辑
            </el-button>
            <el-button
              type="danger"
              size="small"
              :icon="Delete"
              link
              @click="handleDelete(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 空状态 -->
      <el-empty
        v-if="!loading && interfaceList.length === 0"
        description="暂无接口数据，点击「创建接口」开始"
      />
    </div>

    <!-- 分页 -->
    <div class="pagination-container">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :total="total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        background
        @size-change="handleSizeChange"
        @current-change="handlePageChange"
      />
    </div>

    <!-- 创建/编辑对话框 -->
    <InterfaceFormDialog
      v-model="dialogVisible"
      :interface-data="editTarget"
      @saved="handleSaved"
    />

    <!-- OpenAPI 解析对话框 -->
    <el-dialog
      v-model="openApiDialogVisible"
      title="解析 OpenAPI"
      width="600px"
      :close-on-click-modal="false"
      destroy-on-close
    >
      <el-input
        v-model="openApiContent"
        type="textarea"
        :rows="12"
        placeholder="请粘贴 OpenAPI / Swagger JSON 内容"
      />
      <template #footer>
        <el-button @click="openApiDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="parseLoading" @click="handleParseOpenApiConfirm">
          解析并导入
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Search,
  Plus,
  Document,
  VideoPlay,
  Edit,
  Delete,
} from '@element-plus/icons-vue'
import { useInterfaceStore } from '@/stores/interface'
import { formatDateTime } from '@/utils/format'
import type { InterfaceResp, HttpMethod } from '@/types/interface'
import InterfaceFormDialog from '@/views/InterfaceFormDialog.vue'

const router = useRouter()
const interfaceStore = useInterfaceStore()

// 列表数据
const loading = ref(false)
const interfaceList = ref<InterfaceResp[]>([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(20)
const selectedIds = ref<number[]>([])

// 搜索
const searchKeyword = ref('')
const searchMethod = ref('')

// 创建/编辑对话框
const dialogVisible = ref(false)
const editTarget = ref<InterfaceResp | null>(null)

// OpenAPI 解析
const openApiDialogVisible = ref(false)
const openApiContent = ref('')
const parseLoading = ref(false)

// 统计（聚合当前列表接口 - 实际应用中应从后端获取全局统计）
const statsTotal = computed(() => total.value)
const statsPassed = computed(() => interfaceList.value.filter((item) => item.expected_status_code !== null).length)
const statsFailed = computed(() => interfaceList.value.filter((item) => item.expected_status_code === null).length)
const statsRate = computed(() => {
  if (total.value === 0) return 0
  return (statsPassed.value / total.value) * 100
})

const httpMethods: HttpMethod[] = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH']

const methodTagMap: Record<string, string> = {
  GET: 'success',
  POST: 'primary',
  PUT: 'warning',
  DELETE: 'danger',
  PATCH: 'info',
}

function methodTagType(method: string): string {
  return methodTagMap[method] || 'info'
}

function handleSelectionChange(rows: InterfaceResp[]): void {
  selectedIds.value = rows.map((r) => r.id)
}

async function fetchList(): Promise<void> {
  loading.value = true
  try {
    await interfaceStore.fetchList({
      skip: (currentPage.value - 1) * pageSize.value,
      limit: pageSize.value,
      search: searchKeyword.value || undefined,
      method: searchMethod.value || undefined,
    })
    interfaceList.value = interfaceStore.interfaces
    total.value = interfaceStore.total
  } catch {
    // Error handled by interceptor
  } finally {
    loading.value = false
  }
}

function handleSearch(): void {
  currentPage.value = 1
  fetchList()
}

function handlePageChange(page: number): void {
  currentPage.value = page
  fetchList()
}

function handleSizeChange(size: number): void {
  pageSize.value = size
  currentPage.value = 1
  fetchList()
}

function handleCreate(): void {
  editTarget.value = null
  dialogVisible.value = true
}

function handleEdit(row: InterfaceResp): void {
  editTarget.value = { ...row }
  dialogVisible.value = true
}

function handleSaved(): void {
  fetchList()
}

async function handleTest(row: InterfaceResp): Promise<void> {
  router.push({ name: 'TestExecute', query: { interfaceId: String(row.id) } })
}

async function handleDelete(row: InterfaceResp): Promise<void> {
  try {
    await ElMessageBox.confirm(
      `确定要删除接口「${row.name}」吗？此操作不可恢复。`,
      '确认删除',
      {
        confirmButtonText: '删除',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )
    await interfaceStore.remove([row.id])
    ElMessage.success('删除成功')
    fetchList()
  } catch {
    // User cancelled or error handled by interceptor
  }
}

async function handleBatchDelete(): Promise<void> {
  if (selectedIds.value.length === 0) {
    ElMessage.warning('请先选择要删除的接口')
    return
  }

  try {
    await ElMessageBox.confirm(
      `确定要删除选中的 ${selectedIds.value.length} 个接口吗？此操作不可恢复。`,
      '批量删除',
      {
        confirmButtonText: '删除',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )
    await interfaceStore.remove(selectedIds.value)
    ElMessage.success(`成功删除 ${selectedIds.value.length} 个接口`)
    selectedIds.value = []
    fetchList()
  } catch {
    // User cancelled or error handled by interceptor
  }
}

function handleParseOpenApi(): void {
  openApiContent.value = ''
  openApiDialogVisible.value = true
}

async function handleParseOpenApiConfirm(): Promise<void> {
  if (!openApiContent.value.trim()) {
    ElMessage.warning('请输入 OpenAPI / Swagger JSON 内容')
    return
  }

  // Validate JSON
  try {
    JSON.parse(openApiContent.value)
  } catch {
    ElMessage.error('JSON 格式不正确，请检查后重试')
    return
  }

  parseLoading.value = true
  try {
    const { interfaceApi } = await import('@/api/interfaces')
    const resp = await interfaceApi.parseSwagger({
      content: openApiContent.value,
    })
    ElMessage.success(
      `解析完成：创建 ${resp.created} 个，更新 ${resp.updated} 个，跳过 ${resp.skipped} 个`
    )
    openApiDialogVisible.value = false
    fetchList()
  } catch {
    // Error handled by interceptor
  } finally {
    parseLoading.value = false
  }
}

onMounted(() => {
  fetchList()
})
</script>

<style scoped>
.interface-list-page {
  padding: 20px;
}

.stats-row {
  display: flex;
  gap: 16px;
  margin-bottom: 20px;
}

.stat-card {
  flex: 1;
  text-align: center;
}

.stat-card.stat-passed :deep(.el-statistic__number) {
  color: #67c23a;
}

.stat-card.stat-failed :deep(.el-statistic__number) {
  color: #f56c6c;
}

.stat-card.stat-rate :deep(.el-statistic__number) {
  color: #409eff;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  flex-wrap: wrap;
  gap: 12px;
}

.toolbar-left {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.toolbar-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.search-input {
  width: 280px;
}

.method-select {
  width: 140px;
}

.batch-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 16px;
  margin-bottom: 16px;
  background: #ecf5ff;
  border: 1px solid #b3d8ff;
  border-radius: 4px;
  font-size: 14px;
}

.batch-info {
  color: #409eff;
  font-weight: 500;
}

.table-container {
  background: #fff;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

.text-muted {
  color: #c0c4cc;
  font-size: 13px;
}
</style>
