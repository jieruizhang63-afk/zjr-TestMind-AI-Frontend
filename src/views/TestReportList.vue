<template>
  <div class="report-list-container">
    <div class="page-header">
      <h2 class="page-title">测试报告</h2>
      <p class="page-desc">查看历史测试执行记录与结果</p>
    </div>

    <div class="filter-bar">
      <el-form :inline="true" :model="filterForm" class="filter-form">
        <el-form-item label="筛选接口">
          <el-select
            v-model="filterForm.interfaceId"
            filterable
            clearable
            placeholder="全部接口"
            :loading="interfaceLoading"
            style="width: 280px"
            @change="handleFilterChange"
          >
            <el-option
              v-for="item in interfaceList"
              :key="item.id"
              :label="`[${item.method}] ${item.name}`"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="仅看成功">
          <el-checkbox
            v-model="filterForm.successOnly"
            @change="handleFilterChange"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :loading="exportLoading" @click="handleExport" :disabled="!filterForm.interfaceId">
            <el-icon><Download /></el-icon>
            导出数据
          </el-button>
        </el-form-item>
      </el-form>
    </div>

    <el-table
      v-loading="loading"
      :data="reportList"
      border
      stripe
      class="report-table"
    >
      <el-table-column prop="id" label="ID" width="70" />
      <el-table-column label="接口名称" min-width="160">
        <template #default="{ row }">
          {{ getInterfaceNameById(row.interface_id) }}
        </template>
      </el-table-column>
      <el-table-column label="状态" width="80">
        <template #default="{ row }">
          <el-tag :type="row.success ? 'success' : 'danger'" size="small">
            {{ row.success ? '成功' : '失败' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="status_code" label="状态码" width="90">
        <template #default="{ row }">
          {{ row.status_code ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column label="预期状态码" width="110">
        <template #default="{ row }">
          {{ row.expected_status_code ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column label="响应时间" width="100">
        <template #default="{ row }">
          {{ row.execution_time != null ? row.execution_time + ' ms' : '-' }}
        </template>
      </el-table-column>
      <el-table-column prop="environment" label="环境" width="90" />
      <el-table-column label="创建时间" width="170">
        <template #default="{ row }">
          {{ formatDateTime(row.created_at) }}
        </template>
      </el-table-column>
      <el-table-column label="操作" width="160" fixed="right">
        <template #default="{ row }">
          <el-button size="small" type="primary" link @click="goDetail(row.id)">
            详情
          </el-button>
          <el-button
            size="small"
            type="success"
            link
            :disabled="!row.interface_id"
            @click="handleExportSingle(row.interface_id)"
          >
            导出
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <div class="pagination-bar">
      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.pageSize"
        :total="total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handlePageChange"
        @current-change="handlePageChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Download } from '@element-plus/icons-vue'
import { reportApi } from '@/api/reports'
import { useInterfaceStore } from '@/stores/interface'
import type { InterfaceResp } from '@/types/interface'
import type { TestReportResp } from '@/types/report'
import { formatDateTime } from '@/utils/format'

const router = useRouter()
const interfaceStore = useInterfaceStore()

const loading = ref(false)
const exportLoading = ref(false)
const interfaceLoading = ref(false)
const interfaceList = ref<InterfaceResp[]>([])
const reportList = ref<TestReportResp[]>([])
const total = ref(0)

const filterForm = reactive({
  interfaceId: null as number | null,
  successOnly: false,
})

const pagination = reactive({
  page: 1,
  pageSize: 20,
})

function getInterfaceNameById(id: number): string {
  const item = interfaceList.value.find((i) => i.id === id)
  return item ? `[${item.method}] ${item.name}` : `接口#${id}`
}

async function fetchInterfaces(): Promise<void> {
  interfaceLoading.value = true
  try {
    await interfaceStore.fetchList({ limit: 1000 })
    interfaceList.value = interfaceStore.interfaces
  } finally {
    interfaceLoading.value = false
  }
}

async function fetchReports(): Promise<void> {
  if (!filterForm.interfaceId) {
    reportList.value = []
    total.value = 0
    return
  }

  loading.value = true
  try {
    const resp = await reportApi.getList({
      interface_id: filterForm.interfaceId,
      skip: (pagination.page - 1) * pagination.pageSize,
      limit: pagination.pageSize,
      success_only: filterForm.successOnly || undefined,
    })
    reportList.value = Array.isArray(resp) ? resp : (resp as unknown as { items: TestReportResp[]; total: number }).items ?? resp
    if (Array.isArray(resp)) {
      total.value = resp.length
    } else if ((resp as unknown as { total: number }).total !== undefined) {
      total.value = (resp as unknown as { total: number }).total
    } else {
      total.value = reportList.value.length
    }
  } catch {
    reportList.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

function handleFilterChange(): void {
  pagination.page = 1
  fetchReports()
}

function handlePageChange(): void {
  fetchReports()
}

function goDetail(id: number): void {
  router.push(`/reports/${id}`)
}

async function handleExport(): Promise<void> {
  if (!filterForm.interfaceId) {
    ElMessage.warning('请先选择要导出的接口')
    return
  }

  exportLoading.value = true
  try {
    const data = await reportApi.exportData({ interface_id: filterForm.interfaceId })
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `reports_interface_${filterForm.interfaceId}.json`
    link.click()
    URL.revokeObjectURL(url)
    ElMessage.success('导出成功')
  } catch {
    // Error handled by axios interceptor
  } finally {
    exportLoading.value = false
  }
}

async function handleExportSingle(interfaceId: number): Promise<void> {
  exportLoading.value = true
  try {
    const data = await reportApi.exportData({ interface_id: interfaceId })
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `reports_interface_${interfaceId}.json`
    link.click()
    URL.revokeObjectURL(url)
    ElMessage.success('导出成功')
  } catch {
    // Error handled by axios interceptor
  } finally {
    exportLoading.value = false
  }
}

onMounted(async () => {
  await fetchInterfaces()
})
</script>

<style scoped>
.report-list-container {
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

.filter-bar {
  background: #fff;
  padding: 16px;
  border-radius: 8px;
  margin-bottom: 16px;
}

.filter-form {
  margin-bottom: 0;
}

.report-table {
  background: #fff;
  border-radius: 8px;
}

.pagination-bar {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
  padding: 12px 0;
}
</style>
