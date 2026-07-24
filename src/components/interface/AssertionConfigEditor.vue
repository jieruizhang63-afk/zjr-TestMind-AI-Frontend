<template>
  <div class="assertion-config-editor">
    <!-- Status code assertion -->
    <el-collapse v-model="activeSections">
      <el-collapse-item title="HTTP 状态码断言" name="status">
        <el-form label-position="left" label-width="180px" size="small">
          <el-form-item label="期望状态码">
            <el-input-number
              v-model="config.expected_body_status"
              :min="100"
              :max="599"
              placeholder="如 200"
              @change="emitChange"
            />
          </el-form-item>
          <el-form-item label="状态码字段路径">
            <el-input
              v-model="config.expected_body_status_path"
              placeholder="响应体中状态码字段路径 (默认 status)"
              @input="emitChange"
            />
          </el-form-item>
        </el-form>
      </el-collapse-item>

      <!-- Field assertions -->
      <el-collapse-item title="字段断言" name="field_assertions">
        <FieldAssertionEditor
          :model-value="fieldAssertions"
          @update:model-value="onFieldAssertionsChange"
        />
      </el-collapse-item>

      <!-- Legacy: expected fields (key-value) -->
      <el-collapse-item title="期望字段 (简单模式)" name="expected_fields">
        <el-alert
          title="提示"
          description="简单模式：仅验证字段是否存在及值是否相等。推荐使用上方「字段断言」获得更强大的断言能力。"
          type="info"
          :closable="false"
          show-icon
          class="mb-16"
        />
        <KeyValueEditor
          :model-value="expectedFields"
          @update:model-value="onExpectedFieldsChange"
        />
      </el-collapse-item>
    </el-collapse>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import FieldAssertionEditor from './FieldAssertionEditor.vue'
import KeyValueEditor from './KeyValueEditor.vue'
import type { FieldAssertion } from '@/types/interface'

interface AssertionConfig {
  expected_body_status?: number
  expected_body_status_path?: string
  expected_fields?: Record<string, string> | null
  field_assertions?: FieldAssertion[]
}

const props = defineProps<{
  modelValue: Record<string, unknown> | null
}>()

const emit = defineEmits<{
  'update:modelValue': [value: Record<string, unknown> | null]
}>()

const activeSections = ref<string[]>([])

const config = ref<AssertionConfig>({
  expected_body_status: undefined,
  expected_body_status_path: 'status',
  expected_fields: null,
  field_assertions: [],
})

const fieldAssertions = ref<FieldAssertion[]>([])
const expectedFields = ref<Record<string, string> | null>(null)

function initFromProps(): void {
  const source = props.modelValue
  if (!source || typeof source !== 'object' || Array.isArray(source)) {
    config.value = {
      expected_body_status: undefined,
      expected_body_status_path: 'status',
      expected_fields: null,
      field_assertions: [],
    }
    fieldAssertions.value = []
    expectedFields.value = null
    return
  }

  config.value.expected_body_status = source.expected_body_status as number | undefined
  config.value.expected_body_status_path = (source.expected_body_status_path as string) || 'status'

  // Handle field_assertions
  if (Array.isArray(source.field_assertions)) {
    fieldAssertions.value = source.field_assertions as FieldAssertion[]
  } else {
    fieldAssertions.value = []
  }

  // Handle expected_fields (legacy)
  if (source.expected_fields && typeof source.expected_fields === 'object' && !Array.isArray(source.expected_fields)) {
    const kv: Record<string, string> = {}
    for (const [k, v] of Object.entries(source.expected_fields as Record<string, unknown>)) {
      kv[k] = String(v ?? '')
    }
    expectedFields.value = kv
  } else {
    expectedFields.value = null
  }
}

function emitChange(): void {
  const result: Record<string, unknown> = {}

  if (config.value.expected_body_status !== undefined && config.value.expected_body_status !== null) {
    result.expected_body_status = config.value.expected_body_status
  }

  if (config.value.expected_body_status_path && config.value.expected_body_status_path !== 'status') {
    result.expected_body_status_path = config.value.expected_body_status_path
  }

  if (fieldAssertions.value && fieldAssertions.value.length > 0) {
    result.field_assertions = fieldAssertions.value
  }

  if (expectedFields.value && Object.keys(expectedFields.value).length > 0) {
    result.expected_fields = expectedFields.value
  }

  emit('update:modelValue', Object.keys(result).length > 0 ? result : null)
}

function onFieldAssertionsChange(val: FieldAssertion[]): void {
  fieldAssertions.value = val
  emitChange()
}

function onExpectedFieldsChange(val: Record<string, string> | null): void {
  expectedFields.value = val
  emitChange()
}

watch(() => props.modelValue, () => {
  initFromProps()
}, { deep: true })

onMounted(() => {
  initFromProps()
})
</script>

<style scoped>
.assertion-config-editor {
  width: 100%;
}
</style>
