<template>
  <div class="environment-list-container">
    <div class="page-header">
      <div class="header-left">
        <h2 class="page-title">环境管理</h2>
        <p class="page-desc">管理测试环境配置，支持开发、测试、生产等多套环境</p>
      </div>
      <el-button type="primary" @click="openCreateDialog">
        <el-icon><Plus /></el-icon>
        添加环境
      </el-button>
    </div>

    <el-table
      v-loading="envStore.loading"
      :data="envStore.environments"
      border
      stripe
      class="env-table"
    >
      <el-table-column prop="id" label="ID" width="70" />
      <el-table-column prop="name" label="环境名称" min-width="120" />
      <el-table-column prop="display_name" label="显示名称" min-width="130">
        <template #default="{ row }">
          {{ row.display_name || '-' }}
        </template>
      </el-table-column>
      <el-table-column prop="base_url" label="Base URL" min-width="200" />
      <el-table-column label="变量数量" width="100" align="center">
        <template #default="{ row }">
          {{ row.variables ? Object.keys(row.variables).length : 0 }}
        </template>
      </el-table-column>
      <el-table-column label="默认" width="80" align="center">
        <template #default="{ row }">
          <el-tag v-if="row.is_default === 1" type="success" size="small">默认</el-tag>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column prop="created_at" label="创建时间" width="170">
        <template #default="{ row }">
          {{ formatDateTime(row.created_at) }}
        </template>
      </el-table-column>
      <el-table-column label="操作" width="220" fixed="right">
        <template #default="{ row }">
          <el-button
            v-if="row.is_default !== 1"
            size="small"
            type="success"
            link
            @click="handleSetDefault(row)"
          >
            设为默认
          </el-button>
          <el-button size="small" type="primary" link @click="openEditDialog(row)">
            编辑
          </el-button>
          <el-button size="small" type="danger" link @click="handleDeleteClick(row)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 环境表单对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogMode === 'create' ? '添加环境' : '编辑环境'"
      width="620px"
      :close-on-click-modal="false"
      @closed="resetForm"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
        class="env-form"
      >
        <el-form-item label="环境名称" prop="name">
          <el-input
            v-model="form.name"
            placeholder="例如：dev、staging、prod"
            :maxlength="50"
          />
        </el-form-item>
        <el-form-item label="显示名称" prop="displayName">
          <el-input
            v-model="form.displayName"
            placeholder="例如：开发环境、测试环境"
            :maxlength="100"
          />
        </el-form-item>
        <el-form-item label="Base URL" prop="baseUrl">
          <el-input
            v-model="form.baseUrl"
            placeholder="例如：https://api-dev.example.com"
          />
        </el-form-item>
        <el-form-item label="描述">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="2"
            placeholder="可选描述信息"
            :maxlength="500"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="变量配置">
          <div class="variables-editor">
            <div
              v-for="(item, idx) in form.variables"
              :key="idx"
              class="variable-row"
            >
              <el-input
                v-model="item.key"
                placeholder="变量名"
                class="variable-key"
                :maxlength="50"
              />
              <span class="variable-separator">=</span>
              <el-input
                v-model="item.value"
                placeholder="变量值"
                class="variable-value"
                :maxlength="200"
              />
              <el-button
                type="danger"
                :icon="Delete"
                circle
                size="small"
                @click="removeVariable(idx)"
              />
            </div>
            <el-button type="primary" link @click="addVariable">
              <el-icon><Plus /></el-icon>
              添加变量
            </el-button>
          </div>
        </el-form-item>
        <el-form-item label="设为默认">
          <el-switch v-model="form.isDefault" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">
          {{ dialogMode === 'create' ? '创建' : '保存' }}
        </el-button>
      </template>
    </el-dialog>

    <!-- 删除确认对话框 -->
    <el-dialog
      v-model="deleteDialogVisible"
      title="确认删除"
      width="420px"
    >
      <div class="delete-confirm-content">
        <el-alert
          type="warning"
          :title="`确定要删除环境「${deleteTarget?.display_name || deleteTarget?.name}」吗？`"
          :closable="false"
          show-icon
        />
        <p class="delete-hint">删除后不可恢复，关联的测试报告仍会保留。</p>
      </div>
      <template #footer>
        <el-button @click="deleteDialogVisible = false">取消</el-button>
        <el-button type="danger" :loading="deleteLoading" @click="confirmDelete">
          确认删除
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { Plus, Delete } from '@element-plus/icons-vue'
import { useEnvironmentStore } from '@/stores/environment'
import type { EnvironmentResp } from '@/types/environment'
import { formatDateTime } from '@/utils/format'

interface VariableItem {
  key: string
  value: string
}

const envStore = useEnvironmentStore()

const formRef = ref<FormInstance>()
const dialogVisible = ref(false)
const dialogMode = ref<'create' | 'edit'>('create')
const editingId = ref<number | null>(null)
const submitLoading = ref(false)

const deleteDialogVisible = ref(false)
const deleteTarget = ref<EnvironmentResp | null>(null)
const deleteLoading = ref(false)

const form = reactive({
  name: '',
  displayName: '',
  baseUrl: '',
  description: '',
  variables: [] as VariableItem[],
  isDefault: false,
})

const rules: FormRules = {
  name: [
    { required: true, message: '请输入环境名称', trigger: 'blur' },
    { pattern: /^[a-zA-Z0-9_-]+$/, message: '环境名称只能包含字母、数字、下划线和连字符', trigger: 'blur' },
  ],
  baseUrl: [
    { required: true, message: '请输入 Base URL', trigger: 'blur' },
    { type: 'url', message: '请输入有效的 URL', trigger: 'blur' },
  ],
}

function openCreateDialog(): void {
  dialogMode.value = 'create'
  editingId.value = null
  form.name = ''
  form.displayName = ''
  form.baseUrl = ''
  form.description = ''
  form.variables = []
  form.isDefault = false
  dialogVisible.value = true
}

function openEditDialog(row: EnvironmentResp): void {
  dialogMode.value = 'edit'
  editingId.value = row.id
  form.name = row.name
  form.displayName = row.display_name || ''
  form.baseUrl = row.base_url
  form.description = row.description || ''
  form.variables = row.variables
    ? Object.entries(row.variables).map(([key, value]) => ({ key, value }))
    : []
  form.isDefault = row.is_default === 1
  dialogVisible.value = true
}

function resetForm(): void {
  formRef.value?.resetFields()
}

function addVariable(): void {
  form.variables.push({ key: '', value: '' })
}

function removeVariable(idx: number): void {
  form.variables.splice(idx, 1)
}

function buildVariablesObject(): Record<string, string> | null {
  const valid = form.variables.filter((v) => v.key.trim() !== '')
  if (valid.length === 0) return null
  const obj: Record<string, string> = {}
  for (const v of valid) {
    obj[v.key.trim()] = v.value
  }
  return obj
}

async function handleSubmit(): Promise<void> {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
  } catch {
    return
  }

  submitLoading.value = true
  try {
    if (dialogMode.value === 'create') {
      await envStore.create({
        name: form.name,
        display_name: form.displayName || undefined,
        base_url: form.baseUrl,
        description: form.description || undefined,
        variables: buildVariablesObject() || undefined,
        is_default: form.isDefault ? 1 : 0,
      })
      ElMessage.success('环境创建成功')
    } else {
      await envStore.update(editingId.value!, {
        name: form.name,
        display_name: form.displayName || undefined,
        base_url: form.baseUrl,
        description: form.description || undefined,
        variables: buildVariablesObject() || undefined,
        is_default: form.isDefault ? 1 : 0,
      })
      ElMessage.success('环境更新成功')
    }
    dialogVisible.value = false
    await envStore.fetchAll()
  } catch {
    // Error handled by axios interceptor
  } finally {
    submitLoading.value = false
  }
}

async function handleSetDefault(row: EnvironmentResp): Promise<void> {
  try {
    await envStore.update(row.id, { is_default: 1 })
    ElMessage.success(`已将「${row.display_name || row.name}」设为默认环境`)
    await envStore.fetchAll()
  } catch {
    // Error handled by axios interceptor
  }
}

function handleDeleteClick(row: EnvironmentResp): void {
  deleteTarget.value = row
  deleteDialogVisible.value = true
}

async function confirmDelete(): Promise<void> {
  if (!deleteTarget.value) return

  deleteLoading.value = true
  try {
    await envStore.remove(deleteTarget.value.id)
    ElMessage.success('环境已删除')
    deleteDialogVisible.value = false
    deleteTarget.value = null
  } catch {
    // Error handled by axios interceptor
  } finally {
    deleteLoading.value = false
  }
}

onMounted(async () => {
  await envStore.fetchAll()
})
</script>

<style scoped>
.environment-list-container {
  padding: 20px;
}

.page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 20px;
}

.header-left {
  flex: 1;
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

.env-table {
  background: #fff;
  border-radius: 8px;
}

.env-form {
  padding-right: 12px;
}

.variables-editor {
  width: 100%;
}

.variable-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.variable-key {
  flex: 1;
}

.variable-separator {
  color: #909399;
  font-weight: 600;
  flex-shrink: 0;
}

.variable-value {
  flex: 2;
}

.delete-confirm-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.delete-hint {
  font-size: 13px;
  color: #909399;
  margin: 0;
}
</style>
