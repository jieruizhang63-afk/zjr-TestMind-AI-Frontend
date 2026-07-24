<template>
  <el-dialog
    :model-value="modelValue"
    :title="isEdit ? '编辑接口' : '创建接口'"
    width="720px"
    :close-on-click-modal="false"
    destroy-on-close
    @update:model-value="emit('update:modelValue', $event)"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="110px"
      label-position="right"
      size="default"
    >
      <el-tabs v-model="activeTab" type="border-card">
        <!-- 基本信息 -->
        <el-tab-pane label="基本信息" name="basic">
          <el-form-item label="接口名称" prop="name">
            <el-input v-model="form.name" placeholder="请输入接口名称" clearable />
          </el-form-item>
          <el-form-item label="请求路径" prop="path">
            <el-input v-model="form.path" placeholder="例如：/api/v1/users" clearable />
          </el-form-item>
          <el-form-item label="请求方法" prop="method">
            <el-select v-model="form.method" placeholder="选择请求方法" style="width: 100%">
              <el-option
                v-for="m in httpMethods"
                :key="m"
                :label="m"
                :value="m"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="描述" prop="description">
            <el-input
              v-model="form.description"
              type="textarea"
              :rows="3"
              placeholder="请输入接口描述（可选）"
            />
          </el-form-item>
        </el-tab-pane>

        <!-- 请求配置 -->
        <el-tab-pane label="请求配置" name="request">
          <el-form-item label="请求头">
            <div class="kv-editor">
              <div
                v-for="(item, index) in headerPairs"
                :key="'header-' + index"
                class="kv-row"
              >
                <el-input
                  v-model="item.key"
                  placeholder="Key"
                  class="kv-key"
                  clearable
                />
                <el-input
                  v-model="item.value"
                  placeholder="Value"
                  class="kv-value"
                  clearable
                />
                <el-button
                  type="danger"
                  :icon="Delete"
                  circle
                  size="small"
                  @click="removeHeader(index)"
                />
              </div>
              <el-button type="primary" link @click="addHeader">
                + 添加请求头
              </el-button>
            </div>
          </el-form-item>
          <el-form-item label="请求参数">
            <div class="kv-editor">
              <div
                v-for="(item, index) in paramPairs"
                :key="'param-' + index"
                class="kv-row"
              >
                <el-input
                  v-model="item.key"
                  placeholder="Key"
                  class="kv-key"
                  clearable
                />
                <el-input
                  v-model="item.value"
                  placeholder="Value"
                  class="kv-value"
                  clearable
                />
                <el-button
                  type="danger"
                  :icon="Delete"
                  circle
                  size="small"
                  @click="removeParam(index)"
                />
              </div>
              <el-button type="primary" link @click="addParam">
                + 添加请求参数
              </el-button>
            </div>
          </el-form-item>
          <el-form-item label="请求体">
            <el-input
              v-model="form.requestBody"
              type="textarea"
              :rows="6"
              placeholder='请输入JSON格式的请求体，例如：{"name": "test"}'
            />
          </el-form-item>
        </el-tab-pane>

        <!-- 响应断言 -->
        <el-tab-pane label="响应断言" name="assertion">
          <el-form-item label="期望状态码">
            <el-input-number
              v-model="form.expectedStatusCode"
              :min="100"
              :max="599"
              placeholder="例如：200"
              style="width: 200px"
            />
          </el-form-item>
          <el-form-item label="断言配置">
            <el-input
              v-model="assertionConfigStr"
              type="textarea"
              :rows="6"
              placeholder='请输入JSON格式的断言配置'
            />
          </el-form-item>
        </el-tab-pane>

        <!-- 其他 -->
        <el-tab-pane label="其他" name="other">
          <el-form-item label="基础URL">
            <el-input
              v-model="form.baseUrl"
              placeholder="例如：https://api.example.com（可选）"
              clearable
            />
          </el-form-item>
          <el-form-item label="提取变量">
            <div class="kv-editor">
              <div
                v-for="(item, index) in extractVarPairs"
                :key="'extract-' + index"
                class="kv-row"
              >
                <el-input
                  v-model="item.key"
                  placeholder="变量名"
                  class="kv-key"
                  clearable
                />
                <el-input
                  v-model="item.value"
                  placeholder="JSONPath 表达式"
                  class="kv-value"
                  clearable
                />
                <el-button
                  type="danger"
                  :icon="Delete"
                  circle
                  size="small"
                  @click="removeExtractVar(index)"
                />
              </div>
              <el-button type="primary" link @click="addExtractVar">
                + 添加提取变量
              </el-button>
            </div>
          </el-form-item>
        </el-tab-pane>
      </el-tabs>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="emit('update:modelValue', false)">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">
          {{ isEdit ? '更新' : '创建' }}
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, watch, computed } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { Delete } from '@element-plus/icons-vue'
import { useInterfaceStore } from '@/stores/interface'
import type { InterfaceResp, InterfaceCreateReq, HttpMethod } from '@/types/interface'

interface Props {
  modelValue: boolean
  interfaceData: InterfaceResp | null
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  interfaceData: null,
})

interface Emits {
  (e: 'update:modelValue', value: boolean): void
  (e: 'saved'): void
}

const emit = defineEmits<Emits>()

const interfaceStore = useInterfaceStore()

const formRef = ref<FormInstance>()
const activeTab = ref('basic')
const submitting = ref(false)

const httpMethods: HttpMethod[] = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS']

const isEdit = computed(() => props.interfaceData !== null && props.interfaceData.id > 0)

interface KvPair {
  key: string
  value: string
}

function recordToPairs(record: Record<string, unknown> | null | undefined): KvPair[] {
  if (!record) return []
  return Object.entries(record).map(([key, value]) => ({
    key,
    value: typeof value === 'string' ? value : JSON.stringify(value),
  }))
}

function pairsToRecord(pairs: KvPair[]): Record<string, string> {
  const record: Record<string, string> = {}
  for (const pair of pairs) {
    if (pair.key.trim()) {
      record[pair.key.trim()] = pair.value
    }
  }
  return record
}

interface FormData {
  name: string
  path: string
  method: HttpMethod | ''
  description: string
  requestBody: string
  expectedStatusCode: number | undefined
  baseUrl: string
}

const form = reactive<FormData>({
  name: '',
  path: '',
  method: '' as HttpMethod | '',
  description: '',
  requestBody: '',
  expectedStatusCode: undefined,
  baseUrl: '',
})

const headerPairs = ref<KvPair[]>([])
const paramPairs = ref<KvPair[]>([])
const extractVarPairs = ref<KvPair[]>([])
const assertionConfigStr = ref('')

const rules: FormRules = {
  name: [
    { required: true, message: '请输入接口名称', trigger: 'blur' },
  ],
  path: [
    { required: true, message: '请输入请求路径', trigger: 'blur' },
  ],
  method: [
    { required: true, message: '请选择请求方法', trigger: 'change' },
  ],
}

function resetForm(): void {
  form.name = ''
  form.path = ''
  form.method = '' as HttpMethod | ''
  form.description = ''
  form.requestBody = ''
  form.expectedStatusCode = undefined
  form.baseUrl = ''
  headerPairs.value = []
  paramPairs.value = []
  extractVarPairs.value = []
  assertionConfigStr.value = ''
  activeTab.value = 'basic'
  formRef.value?.resetFields()
}

function loadInterfaceData(data: InterfaceResp): void {
  form.name = data.name
  form.path = data.path
  form.method = data.method as HttpMethod
  form.description = data.description || ''
  form.requestBody = data.request_body || ''
  form.expectedStatusCode = data.expected_status_code ?? undefined
  form.baseUrl = data.base_url || ''
  headerPairs.value = recordToPairs(data.request_headers as Record<string, unknown> | null)
  paramPairs.value = recordToPairs(data.request_params as Record<string, unknown> | null)
  extractVarPairs.value = recordToPairs(data.extract_variables as Record<string, unknown> | null)
  assertionConfigStr.value = data.assertion_config
    ? JSON.stringify(data.assertion_config, null, 2)
    : ''
}

watch(
  () => props.modelValue,
  (visible) => {
    if (visible) {
      if (props.interfaceData) {
        loadInterfaceData(props.interfaceData)
      } else {
        resetForm()
      }
    }
  }
)

watch(
  () => props.interfaceData,
  (data) => {
    if (props.modelValue && data) {
      loadInterfaceData(data)
    }
  }
)

function addHeader(): void {
  headerPairs.value.push({ key: '', value: '' })
}

function removeHeader(index: number): void {
  headerPairs.value.splice(index, 1)
}

function addParam(): void {
  paramPairs.value.push({ key: '', value: '' })
}

function removeParam(index: number): void {
  paramPairs.value.splice(index, 1)
}

function addExtractVar(): void {
  extractVarPairs.value.push({ key: '', value: '' })
}

function removeExtractVar(index: number): void {
  extractVarPairs.value.splice(index, 1)
}

function parseAssertionConfig(): Record<string, unknown> | undefined {
  const raw = assertionConfigStr.value.trim()
  if (!raw) return undefined
  try {
    const parsed = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      ElMessage.warning('断言配置必须是有效的 JSON 对象')
      return undefined
    }
    return parsed as Record<string, unknown>
  } catch {
    ElMessage.warning('断言配置 JSON 格式不正确')
    return undefined
  }
}

function buildCreateReq(): InterfaceCreateReq {
  const assertionConfig = parseAssertionConfig()

  return {
    name: form.name,
    path: form.path,
    method: form.method as HttpMethod,
    description: form.description || undefined,
    request_headers: pairsToRecord(headerPairs.value),
    request_params: [],
    request_body: form.requestBody || undefined,
    expected_status_code: form.expectedStatusCode ?? undefined,
    assertion_config: assertionConfig,
    base_url: form.baseUrl || undefined,
    extract_variables: pairsToRecord(extractVarPairs.value),
  }
}

async function handleSubmit(): Promise<void> {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
  } catch {
    return
  }

  submitting.value = true
  try {
    if (isEdit.value && props.interfaceData) {
      const updateData = buildCreateReq()
      await interfaceStore.update(props.interfaceData.id, updateData)
      ElMessage.success('接口更新成功')
    } else {
      const createData = buildCreateReq()
      await interfaceStore.create(createData)
      ElMessage.success('接口创建成功')
    }
    emit('saved')
    emit('update:modelValue', false)
  } catch {
    // Error handled by axios interceptor
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.kv-editor {
  width: 100%;
}

.kv-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.kv-key {
  flex: 1;
}

.kv-value {
  flex: 1;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>
